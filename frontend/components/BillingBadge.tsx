"use client";

interface BillingBadgeProps {
  plan: "free" | "pro";
}

export default function BillingBadge({ plan }: BillingBadgeProps) {
  if (plan === "pro") {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <span style={{
          background: "rgba(255,77,46,0.15)",
          border: "1px solid rgba(255,77,46,0.4)",
          color: "#ff4d2e",
          borderRadius: "6px",
          padding: "3px 8px",
          fontSize: "11px",
          fontWeight: 700,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
        }}>
          Pro
        </span>
        <form action="/api/billing/portal" method="POST" style={{ display: "inline" }}>
          <button
            type="submit"
            style={{
              background: "none",
              border: "none",
              color: "rgba(255,255,255,0.4)",
              fontSize: "12px",
              cursor: "pointer",
              padding: "2px 4px",
              textDecoration: "underline",
              textDecorationColor: "rgba(255,255,255,0.2)",
            }}
          >
            Manage
          </button>
        </form>
      </div>
    );
  }

  return (
    <span style={{
      background: "rgba(255,255,255,0.06)",
      border: "1px solid rgba(255,255,255,0.12)",
      color: "rgba(255,255,255,0.4)",
      borderRadius: "6px",
      padding: "3px 8px",
      fontSize: "11px",
      fontWeight: 600,
      letterSpacing: "0.08em",
      textTransform: "uppercase",
    }}>
      Free
    </span>
  );
}
