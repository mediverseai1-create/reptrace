export type PlanId = "free" | "starter" | "growth" | "scale";
export type Plan = { id: PlanId; name: string; price: number; deals: number; answers: number; seats: number; mcp: boolean; link: string; blurb: string; features: string[] };

export const PLANS: Record<PlanId, Plan> = {
  free: { id: "free", name: "Free", price: 0, deals: 5, answers: 10, seats: 1, mcp: false, link: "", blurb: "Try the workflow on a few real deals.", features: ["5 open deals", "10 AI answers a month", "1 user", "CSV import and risk scoring"] },
  starter: { id: "starter", name: "Starter", price: 47, deals: 50, answers: 150, seats: 3, mcp: false, link: process.env.NEXT_PUBLIC_STRIPE_LINK_STARTER || "https://buy.stripe.com/test_bJe9AT7cYdBH3Fx5NE2Ji00", blurb: "For a founder or first sales lead watching the pipeline.", features: ["50 open deals", "150 AI answers a month", "3 users", "Transcript and email uploads", "CSV export"] },
  growth: { id: "growth", name: "Growth", price: 57, deals: 250, answers: 600, seats: 10, mcp: true, link: process.env.NEXT_PUBLIC_STRIPE_LINK_GROWTH || "https://buy.stripe.com/test_aFa8wP7cYdBHgsjgsi2Ji01", blurb: "For a team that runs a weekly deal review.", features: ["250 open deals", "600 AI answers a month", "10 users", "MCP access for your AI tools", "Forecast and coverage reports"] },
  scale: { id: "scale", name: "Scale", price: 97, deals: 2000, answers: 2500, seats: 50, mcp: true, link: process.env.NEXT_PUBLIC_STRIPE_LINK_SCALE || "https://buy.stripe.com/test_3cIeVdgNyeFL2Bt4JA2Ji02", blurb: "For revenue orgs with several segments and regions.", features: ["2,000 open deals", "2,500 AI answers a month", "50 users", "Everything in Growth"] },
};

export const PAID: PlanId[] = ["starter", "growth", "scale"];

/** The plan actually enforced: a canceled or unpaid subscription falls back to free limits. */
export function effectivePlan(org: { plan: string; plan_status: string }): Plan {
  return org.plan_status === "active" ? PLANS[org.plan as PlanId] ?? PLANS.free : PLANS.free;
}

export function planForAmount(cents: number): PlanId | null {
  return PAID.find((p) => PLANS[p].price * 100 === cents) ?? null;
}
