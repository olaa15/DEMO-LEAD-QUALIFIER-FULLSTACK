"use client";

import { useState, useEffect } from "react";
import LeadQualifier from "./LeadQualifier";
import LeadHistory from "./LeadHistory";
import UsageBanner from "./UsageBanner";
import BillingBadge from "./BillingBadge";

interface BillingState {
  plan: "free" | "pro";
  usage: { count: number; limit: number | null; allowed: boolean };
  billingMessage?: string;
}

interface LeadAppProps {
  billingMessage?: string;
}

export default function LeadApp({ billingMessage }: LeadAppProps) {
  const [refreshKey, setRefreshKey] = useState(0);
  const [billing, setBilling] = useState<BillingState | null>(null);
  const [showBillingToast, setShowBillingToast] = useState(!!billingMessage);

  useEffect(() => {
    async function init() {
      // After a successful checkout, force-sync from Stripe directly
      // before reading status — avoids depending on webhook timing.
      if (billingMessage === "success") {
        await fetch("/api/billing/sync", { method: "POST" }).catch(() => {});
      }

      fetch("/api/billing/status")
        .then((r) => r.json())
        .then((data) => setBilling({ plan: data.plan, usage: data.usage }))
        .catch(() => {});
    }

    init();
  }, [billingMessage]);

  function handleSaved() {
    setRefreshKey((k) => k + 1);
    if (billing?.plan === "free") {
      setBilling((prev) =>
        prev ? { ...prev, usage: { ...prev.usage, count: prev.usage.count + 1 } } : prev
      );
    }
  }

  function handleLimitReached(currentCount: number) {
    setBilling((prev) =>
      prev ? { ...prev, usage: { ...prev.usage, count: currentCount, allowed: false } } : prev
    );
  }

  const isPro = billing?.plan === "pro";
  const usageCount = billing?.usage.count ?? 0;
  const atLimit = !isPro && usageCount >= 2;

  return (
    <>
      {showBillingToast && billingMessage && (
        <div
          style={{
            marginBottom: "16px",
            padding: "12px 20px",
            borderRadius: "10px",
            background: billingMessage === "success"
              ? "rgba(79,195,247,0.1)"
              : "rgba(255,255,255,0.05)",
            border: `1px solid ${billingMessage === "success" ? "rgba(79,195,247,0.3)" : "rgba(255,255,255,0.1)"}`,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: "14px",
            color: billingMessage === "success" ? "#4fc3f7" : "rgba(255,255,255,0.5)",
          }}
        >
          <span>
            {billingMessage === "success"
              ? "Welcome to Pro! Unlimited qualifications are now active."
              : "Checkout was canceled — you remain on the free plan."}
          </span>
          <button
            onClick={() => setShowBillingToast(false)}
            style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", fontSize: "16px", padding: "0 4px" }}
          >
            ×
          </button>
        </div>
      )}

      <section className="form-section">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "4px" }}>
          <div className="section-eyebrow">LEAD INTELLIGENCE</div>
          {billing && <BillingBadge plan={billing.plan} />}
        </div>
        <h2 className="section-title">Qualify Your Lead</h2>
        <p className="section-desc">
          Fill in the lead details below. Our AI will score the lead using the BANT framework and return actionable
          next steps in under 30 seconds.
        </p>

        {billing?.plan === "free" && (
          <UsageBanner count={usageCount} limit={2} />
        )}

        <LeadQualifier
          onSaved={handleSaved}
          onLimitReached={handleLimitReached}
          disableForm={atLimit}
        />
      </section>

      <section className="form-section" style={{ marginTop: "64px" }}>
        <LeadHistory refreshKey={refreshKey} />
      </section>
    </>
  );
}
