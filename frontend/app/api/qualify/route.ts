import { NextRequest, NextResponse } from "next/server";
import { LeadPayload } from "@/lib/types";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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
