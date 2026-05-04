import { task } from "@trigger.dev/sdk/v3";
import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic();

interface LeadPayload {
  companyName: string;
  contactName: string;
  email: string;
  companySize: "1-10" | "11-50" | "51-200" | "201-1000" | "1000+";
  industry: string;
  estimatedBudget: number;
  timeline: "immediate" | "1-3months" | "3-6months" | "6months+";
  painPoints: string;
  additionalNotes?: string;
}

interface QualificationResult {
  score: number;
  category: "Hot" | "Warm" | "Cold";
  reasoning: string;
  nextSteps: string[];
  qualifiedAt: string;
}

function buildPrompt(lead: LeadPayload): string {
  return `You are an experienced B2B sales qualification specialist.

Evaluate the following lead using the BANT framework (Budget, Authority, Need, Timeline).

Lead details:
- Company: ${lead.companyName} (${lead.companySize} employees, ${lead.industry} industry)
- Contact: ${lead.contactName} (${lead.email})
- Estimated budget: ${lead.estimatedBudget != null ? `$${Number(lead.estimatedBudget).toLocaleString()}` : "Not specified"}
- Timeline: ${lead.timeline}
- Pain points: ${lead.painPoints}
${lead.additionalNotes ? `- Additional notes: ${lead.additionalNotes}` : ""}

Return a JSON object with exactly these fields:
{
  "score": <number 1-10, where 10 is the strongest lead>,
  "category": <"Hot" | "Warm" | "Cold">,
  "reasoning": "<2-4 sentences explaining the score>",
  "nextSteps": ["<action 1>", "<action 2>", "<action 3>"]
}

Scoring guide:
- 8-10 (Hot): Strong budget, clear authority, urgent need, near-term timeline
- 5-7 (Warm): Some gaps but clear potential; needs nurturing
- 1-4 (Cold): Significant gaps in budget, authority, need, or timeline

Return only valid JSON. No markdown fences, no explanation outside the JSON.`;
}

export const qualifyLead = task({
  id: "qualify-lead",
  maxDuration: 300,
  run: async (payload: LeadPayload): Promise<QualificationResult> => {
    console.log(`Qualifying lead: ${payload.contactName} at ${payload.companyName}`);

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      messages: [{ role: "user", content: buildPrompt(payload) }],
    });

    const text = message.content[0].type === "text" ? message.content[0].text : "";

    let parsed: Omit<QualificationResult, "qualifiedAt">;
    try {
      parsed = JSON.parse(text);
    } catch {
      throw new Error(`Claude returned invalid JSON: ${text}`);
    }

    if (
      typeof parsed.score !== "number" ||
      !["Hot", "Warm", "Cold"].includes(parsed.category) ||
      typeof parsed.reasoning !== "string" ||
      !Array.isArray(parsed.nextSteps)
    ) {
      throw new Error(`Claude returned unexpected shape: ${JSON.stringify(parsed)}`);
    }

    console.log(`Result: ${parsed.category} (score: ${parsed.score}/10)`);

    return {
      ...parsed,
      qualifiedAt: new Date().toISOString(),
    };
  },
});
