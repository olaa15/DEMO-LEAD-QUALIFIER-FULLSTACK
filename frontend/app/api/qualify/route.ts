import { NextRequest, NextResponse } from "next/server";
import { LeadPayload } from "@/lib/types";
import { createSupabaseServerClient, createSupabaseServiceClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const serviceClient = createSupabaseServiceClient();

  // Check subscription tier
  const { data: sub } = await serviceClient
    .from("user_subscriptions")
    .select("plan, status")
    .eq("user_id", user.id)
    .maybeSingle();

  const isPro = sub?.plan === "pro" && sub?.status === "active";

  // Enforce free-tier daily limit with an atomic RPC
  if (!isPro) {
    const { data: usage, error: rpcError } = await serviceClient
      .rpc("check_and_increment_daily_usage", { p_user_id: user.id });

    if (rpcError) {
      console.error("Usage RPC error:", rpcError.message);
      return NextResponse.json({ error: "Usage check failed" }, { status: 500 });
    }

    const row = Array.isArray(usage) ? usage[0] : usage;
    if (!row?.allowed) {
      return NextResponse.json(
        {
          error: "free_limit_reached",
          message: "You've used your 2 free qualifications for today. Upgrade to Pro for unlimited access.",
          currentCount: row?.current_count ?? 2,
          limit: 2,
        },
        { status: 402 }
      );
    }
  }

  const payload: LeadPayload = await req.json();

  const triggerUrl = process.env.TRIGGER_API_URL ?? "https://api.trigger.dev";
  const secretKey = process.env.TRIGGER_SECRET_KEY;

  if (!secretKey) {
    return NextResponse.json({ error: "Server misconfiguration: missing TRIGGER_SECRET_KEY" }, { status: 500 });
  }

  const response = await fetch(`${triggerUrl}/api/v1/tasks/qualify-lead/trigger`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${secretKey}`,
    },
    body: JSON.stringify({ payload }),
  });

  if (!response.ok) {
    const text = await response.text();
    return NextResponse.json({ error: `Failed to trigger task: ${text}` }, { status: response.status });
  }

  const run = await response.json();
  return NextResponse.json({ runId: run.id });
}
