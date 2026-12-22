// Kam BI: Stripe webhook. Sets each person's plan when they pay, change plan or cancel.
// Deploy: supabase functions deploy stripe-webhook --no-verify-jwt
// Secrets: supabase secrets set STRIPE_SECRET_KEY=sk_live_... STRIPE_WEBHOOK_SECRET=whsec_... PRICE_PRO=price_... PRICE_PREMIUM=price_...
import Stripe from "npm:stripe@17";
import { createClient } from "npm:@supabase/supabase-js@2";

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY")!);
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const planOf = (priceId?: string) =>
  priceId === Deno.env.get("PRICE_PREMIUM") ? "premium" : priceId === Deno.env.get("PRICE_PRO") ? "pro" : "free";

Deno.serve(async (req) => {
  const sig = req.headers.get("stripe-signature");
  const body = await req.text();
  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(body, sig!, Deno.env.get("STRIPE_WEBHOOK_SECRET")!);
  } catch (e) {
    return new Response("Bad signature", { status: 400 });
  }
  try {
    if (event.type === "checkout.session.completed") {
      const s = event.data.object as Stripe.Checkout.Session;
      const userId = s.client_reference_id;
      if (userId && s.subscription) {
        const sub = await stripe.subscriptions.retrieve(String(s.subscription));
        await db.from("profiles").update({
          plan: planOf(sub.items.data[0]?.price.id), stripe_customer: String(s.customer), updated_at: new Date().toISOString(),
        }).eq("id", userId);
      }
    }
    if (event.type === "customer.subscription.updated" || event.type === "customer.subscription.deleted") {
      const sub = event.data.object as Stripe.Subscription;
      const active = event.type === "customer.subscription.updated" && ["active", "trialing", "past_due"].includes(sub.status);
      await db.from("profiles").update({
        plan: active ? planOf(sub.items.data[0]?.price.id) : "free", updated_at: new Date().toISOString(),
      }).eq("stripe_customer", String(sub.customer));
    }
  } catch (e) {
    return new Response("Error: " + (e as Error).message, { status: 500 });
  }
  return new Response("ok");
});
