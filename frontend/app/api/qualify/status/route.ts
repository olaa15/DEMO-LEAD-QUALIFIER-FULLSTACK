import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const runId = req.nextUrl.searchParams.get("runId");

  if (!runId) {
    return NextResponse.json({ error: "Missing runId parameter" }, { status: 400 });
  }

  const triggerUrl = process.env.TRIGGER_API_URL ?? "https://api.trigger.dev";
  const secretKey = process.env.TRIGGER_SECRET_KEY;

  if (!secretKey) {
    return NextResponse.json({ error: "Server misconfiguration: missing TRIGGER_SECRET_KEY" }, { status: 500 });
  }

  const response = await fetch(`${triggerUrl}/api/v3/runs/${runId}`, {
    headers: {
      Authorization: `Bearer ${secretKey}`,
    },
  });

  if (!response.ok) {
    const text = await response.text();
    return NextResponse.json({ error: `Failed to fetch run status: ${text}` }, { status: response.status });
  }

  const run = await response.json();
  return NextResponse.json({ status: run.status, output: run.output ?? null });
}
