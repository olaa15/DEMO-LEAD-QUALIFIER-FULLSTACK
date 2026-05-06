import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { createSupabaseServiceClient } from "@/lib/supabase/server";
import Stripe from "stripe";

export const dynamic = "force-dynamic";

function toISOPeriodEnd(raw: number | string | undefined | null): string | null {
  if (!raw) return null;
  const d = typeof raw === "number" ? new Date(raw * 1000) : new Date(raw);
  return isNaN(d.getTime()) ? null : d.toISOString();
}

async function getRawBody(req: NextRequest): Promise<Buffer> {
  const chunks: Uint8Array[] = [];
  const reader = req.body?.getReader();
  if (!reader) return Buffer.alloc(0);
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) chunks.push(value);
  }
  return Buffer.concat(chunks);
}

async function resolveUserId(
  serviceClient: ReturnType<typeof createSupabaseServiceClient>,
  stripeSubId: string,
  metadataUserId?: string
): Promise<string | null> {
  if (metadataUserId) return metadataUserId;
  const { data } = await serviceClient
    .from("user_subscriptions")
    .select("user_id")
    .eq("stripe_sub_id", stripeSubId)
    .maybeSingle();
  return data?.user_id ?? null;
}

export async function POST(req: NextRequest) {
  const rawBody = await getRawBody(req);
  const sig = req.headers.get("stripe-signature");

  if (!sig) {
    return NextResponse.json({ error: "Missing stripe-signature header" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const serviceClient = createSupabaseServiceClient();

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      if (session.mode !== "subscription") break;

      const userId =
        (session as unknown as { subscription_data?: { metadata?: { supabase_user_id?: string } } })
          .subscription_data?.metadata?.supabase_user_id ?? session.metadata?.supabase_user_id;

      const subId = session.subscription as string;
      const customerId = session.customer as string;

      if (!userId) {
        console.error("checkout.session.completed: missing supabase_user_id in metadata");
        break;
      }

      const stripeSub = await stripe.subscriptions.retrieve(subId);

      await serviceClient.from("user_subscriptions").upsert(
        {
          user_id: userId,
          stripe_customer_id: customerId,
          stripe_sub_id: subId,
          plan: "pro",
          status: "active",
          current_period_end: toISOPeriodEnd((stripeSub as unknown as { current_period_end: number | string }).current_period_end),
        },
        { onConflict: "user_id" }
      );
      break;
    }

    case "customer.subscription.updated": {
      const sub = event.data.object as Stripe.Subscription;
      const userId = await resolveUserId(serviceClient, sub.id, sub.metadata?.supabase_user_id);
      if (!userId) break;

      await serviceClient
        .from("user_subscriptions")
        .update({
          status: sub.status,
          plan: sub.status === "active" ? "pro" : "free",
          current_period_end: toISOPeriodEnd((sub as unknown as { current_period_end: number | string }).current_period_end),
        })
        .eq("user_id", userId);
      break;
    }

    case "customer.subscription.deleted": {
      const sub = event.data.object as Stripe.Subscription;
      await serviceClient
        .from("user_subscriptions")
        .update({ plan: "free", status: "canceled", stripe_sub_id: null, current_period_end: null })
        .eq("stripe_sub_id", sub.id);
      break;
    }

    case "invoice.payment_failed": {
      const invoice = event.data.object as Stripe.Invoice;
      const subId = (invoice as unknown as { subscription: string }).subscription;
      if (!subId) break;
      await serviceClient
        .from("user_subscriptions")
        .update({ status: "past_due" })
        .eq("stripe_sub_id", subId);
      break;
    }

    default:
      console.log(`Unhandled Stripe event: ${event.type}`);
  }

  return NextResponse.json({ received: true });
}
