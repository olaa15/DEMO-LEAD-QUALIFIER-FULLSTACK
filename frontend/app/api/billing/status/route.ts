import { NextResponse } from "next/server";
import { createSupabaseServerClient, createSupabaseServiceClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const serviceClient = createSupabaseServiceClient();
  const today = new Date().toISOString().split("T")[0];

  const [{ data: sub }, { data: usage }] = await Promise.all([
    serviceClient
      .from("user_subscriptions")
      .select("plan, status, current_period_end")
      .eq("user_id", user.id)
      .maybeSingle(),
    serviceClient
      .from("daily_usage")
      .select("count")
      .eq("user_id", user.id)
      .eq("usage_date", today)
      .maybeSingle(),
  ]);

  const plan = (sub?.plan ?? "free") as "free" | "pro";
  const status = sub?.status ?? "inactive";
  const isPro = plan === "pro" && status === "active";
  const count = usage?.count ?? 0;

  return NextResponse.json({
    plan,
    status,
    currentPeriodEnd: sub?.current_period_end ?? null,
    usage: {
      count,
      limit: isPro ? null : 2,
      allowed: isPro || count < 2,
    },
  });
}
