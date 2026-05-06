export interface LeadPayload {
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

export interface QualificationResult {
  score: number;
  category: "Hot" | "Warm" | "Cold";
  reasoning: string;
  nextSteps: string[];
  qualifiedAt: string;
}

export interface SubscriptionStatus {
  plan: "free" | "pro";
  status: string;
  currentPeriodEnd: string | null;
}

export interface UsageStatus {
  count: number;
  limit: number | null;
  allowed: boolean;
}
