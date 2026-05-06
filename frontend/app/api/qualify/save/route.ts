import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient, createSupabaseServiceClient } from "@/lib/supabase/server";
import { LeadPayload, QualificationResult } from "@/lib/types";

interface SaveBody {
  lead: LeadPayload;
  result: QualificationResult;
}

export async function POST(req: NextRequest) {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body: SaveBody = await req.json();
  const { lead, result } = body;

  const serviceClient = createSupabaseServiceClient();

  const { error: insertError } = await serviceClient
    .from("lead_qualifications")
    .insert({
      user_id: user.id,
      company_name: lead.companyName,
      contact_name: lead.contactName,
      email: lead.email,
      company_size: lead.companySize,
      industry: lead.industry,
      estimated_budget: lead.estimatedBudget,
      timeline: lead.timeline,
      pain_points: lead.painPoints,
      additional_notes: lead.additionalNotes ?? null,
      score: result.score,
      category: result.category,
      reasoning: result.reasoning,
      next_steps: result.nextSteps,
      qualified_at: result.qualifiedAt,
    });

  if (insertError) {
    console.error("Failed to save qualification:", insertError.message);
    return NextResponse.json({ saved: false, error: insertError.message });
  }

  return NextResponse.json({ saved: true });
}
