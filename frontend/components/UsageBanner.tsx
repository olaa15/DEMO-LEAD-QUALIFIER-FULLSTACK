"use client";

interface UsageBannerProps {
  count: number;
  limit: number;
}

export default function UsageBanner({ count, limit }: UsageBannerProps) {
  const atLimit = count >= limit;

  if (atLimit) {
    return (
      <div style={{
        border: "1px solid rgba(255,77,46,0.3)",
        borderRadius: "12px",
        background: "rgba(255,77,46,0.06)",
        padding: "20px 24px",
        marginBottom: "24px",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={{
            width: "8px", height: "8px", borderRadius: "50%",
            background: "#ff4d2e", display: "inline-block", flexShrink: 0,
          }} />
          <span style={{ fontWeight: 700, fontSize: "13px", color: "#ff4d2e", letterSpacing: "0.05em", textTransform: "uppercase" }}>
            Daily limit reached
          </span>
        </div>
        <p style={{ margin: 0, fontSize: "14px", color: "rgba(255,255,255,0.7)", lineHeight: 1.6 }}>
          You&apos;ve used both free qualifications for today. Upgrade to Pro for unlimited access — cancel any time.
        </p>
        <form action="/api/billing/checkout" method="POST" style={{ marginTop: "4px" }}>
          <button
            type="submit"
            style={{
              background: "#ff4d2e",
              color: "#fff",
              border: "none",
              borderRadius: "8px",
              padding: "10px 20px",
              fontWeight: 700,
              fontSize: "14px",
              cursor: "pointer",
              letterSpacing: "0.02em",
            }}
          >
            Upgrade to Pro — £29/month →
          </button>
        </form>
      </div>
    );
  }

  const remaining = limit - count;

  return (
    <div style={{
      display: "flex",
      alignItems: "center",
      gap: "12px",
      marginBottom: "20px",
      padding: "10px 16px",
      borderRadius: "8px",
      background: "rgba(255,255,255,0.04)",
      border: "1px solid rgba(255,255,255,0.08)",
      width: "fit-content",
    }}>
      <span style={{ fontSize: "13px", color: "rgba(255,255,255,0.5)" }}>
        {remaining} free qualification{remaining !== 1 ? "s" : ""} remaining today
      </span>
      <div style={{ display: "flex", gap: "5px" }}>
        {Array.from({ length: limit }).map((_, i) => (
          <span
            key={i}
            style={{
              width: "8px",
              height: "8px",
              borderRadius: "50%",
              background: i < count ? "rgba(255,255,255,0.2)" : "#ff4d2e",
              display: "inline-block",
            }}
          />
        ))}
      </div>
    </div>
  );
}
