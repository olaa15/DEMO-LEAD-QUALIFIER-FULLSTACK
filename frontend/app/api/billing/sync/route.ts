import { NextResponse } from "next/server";
import { createSupabaseServerClient, createSupabaseServiceClient } from "@/lib/supabase/server";
import { stripe } from "@/lib/stripe";

// Called after Stripe checkout success to force-sync subscription state
// directly from Stripe — does not depend on webhook timing.
export async function POST() {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const serviceClient = createSupabaseServiceClient();

  // Find or resolve the Stripe customer for this user
  const { data: sub } = await serviceClient
    .from("user_subscriptions")
    .select("stripe_customer_id")
    .eq("user_id", user.id)
    .maybeSingle();

  let customerId = sub?.stripe_customer_id;

  // Fall back to looking up by email if no customer ID stored yet
  if (!customerId) {
    const customers = await stripe.customers.list({ email: user.email, limit: 1 });
    customerId = customers.data[0]?.id ?? null;
  }

  if (!customerId) {
    return NextResponse.json({ plan: "free", synced: false });
  }

  // Fetch active subscriptions directly from Stripe
  const subscriptions = await stripe.subscriptions.list({
    customer: customerId,
    status: "active",
    limit: 1,
  });

  const activeSub = subscriptions.data[0];

  if (!activeSub) {
    return NextResponse.json({ plan: "free", synced: false });
  }

  // current_period_end is an ISO string in API v2026+, a Unix timestamp in older versions
  const rawEnd = (activeSub as unknown as { current_period_end: number | string }).current_period_end;
  const periodEnd = rawEnd
    ? typeof rawEnd === "number"
      ? new Date(rawEnd * 1000).toISOString()
      : new Date(rawEnd).toISOString()
    : null;

  // Write the confirmed pro status to Supabase
  await serviceClient.from("user_subscriptions").upsert(
    {
      user_id: user.id,
      stripe_customer_id: customerId,
      stripe_sub_id: activeSub.id,
      plan: "pro",
      status: "active",
      current_period_end: periodEnd,
    },
    { onConflict: "user_id" }
  );

  return NextResponse.json({ plan: "pro", synced: true });
}
