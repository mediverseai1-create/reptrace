import { NextResponse } from "next/server";
import { createAdmin } from "@/lib/supabase/admin";
import { verifyStripeSignature } from "@/lib/stripe";
import { planForAmount } from "@/lib/plans";

// The only path that grants paid access. Browser redirects are never trusted.
export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const admin = createAdmin();
  if (!secret || !admin) return NextResponse.json({ error: "Webhook not configured" }, { status: 503 });
  const payload = await request.text();
  if (!verifyStripeSignature(payload, request.headers.get("stripe-signature") ?? "", secret)) {
    return NextResponse.json({ error: "Bad signature" }, { status: 400 });
  }
  const event = JSON.parse(payload);
  const { data: done } = await admin.from("stripe_events").select("id").eq("id", event.id).maybeSingle();
  if (done) return NextResponse.json({ received: true });
  const o = event.data.object;
  let error: { message: string } | null = null;

  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const plan = planForAmount(o.amount_total);
    const orgId = String(o.client_reference_id ?? "");
    if (o.payment_status === "paid" && o.currency === "usd" && plan && /^[0-9a-f-]{36}$/i.test(orgId)) {
      ({ error } = await admin.from("organizations").update({ plan, plan_status: "active", stripe_customer_id: o.customer, stripe_subscription_id: o.subscription }).eq("id", orgId));
    } else console.warn("Unmatched checkout session", o.id);
  } else if (event.type === "customer.subscription.updated" || event.type === "customer.subscription.deleted") {
    const status = event.type.endsWith("deleted") ? "canceled" : ["active", "trialing"].includes(o.status) ? "active" : o.status === "canceled" ? "canceled" : "past_due";
    const plan = planForAmount(o.items?.data?.[0]?.price?.unit_amount ?? 0);
    ({ error } = await admin.from("organizations").update({ plan_status: status, ...(plan ? { plan } : {}) }).eq("stripe_subscription_id", o.id));
  }
  if (error) return NextResponse.json({ error: error.message }, { status: 500 }); // Stripe retries.
  await admin.from("stripe_events").insert({ id: event.id });
  return NextResponse.json({ received: true });
}
