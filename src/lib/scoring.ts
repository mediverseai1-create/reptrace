// Deterministic deal-risk and forecast maths. The AI explains these figures; it never produces them.
export type Deal = { id: string; account_id: string; name: string; amount: number; stage: string; close_date: string | null; owner: string; next_step: string };
export type Contact = { id: string; account_id: string; name: string; title: string; buying_role: string };
export type Activity = { id: string; account_id: string; deal_id: string | null; contact_id: string | null; type: string; direction: string; occurred_at: string; subject: string; body: string };
export type Risk = { code: string; label: string; detail: string; points: number };
export type Score = { health: number; band: "healthy" | "watch" | "at_risk"; risks: Risk[]; daysSilent: number | null; engaged: number; last: string | null };

export const STAGE_WEIGHT: Record<string, number> = { Discovery: 0.1, Qualification: 0.25, Proposal: 0.45, Negotiation: 0.65, Commit: 0.85, "Closed Won": 1, "Closed Lost": 0 };
export const isOpen = (d: Pick<Deal, "stage">) => !d.stage.startsWith("Closed");
const DAY = 86_400_000;

export function scoreDeal(deal: Deal, activities: Activity[], contacts: Contact[], now = new Date()): Score {
  const acts = activities
    .filter((a) => a.deal_id === deal.id || (!a.deal_id && a.account_id === deal.account_id))
    .filter((a) => new Date(a.occurred_at).getTime() <= now.getTime() + DAY)
    .sort((a, b) => b.occurred_at.localeCompare(a.occurred_at));
  const last = acts[0]?.occurred_at ?? null;
  const daysSilent = last ? Math.max(0, Math.floor((now.getTime() - new Date(last).getTime()) / DAY)) : null;
  const people = contacts.filter((c) => c.account_id === deal.account_id);
  const recent = acts.filter((a) => now.getTime() - new Date(a.occurred_at).getTime() <= 30 * DAY);
  const engaged = new Set(recent.map((a) => a.contact_id).filter(Boolean)).size;
  const late = ["Proposal", "Negotiation", "Commit"].includes(deal.stage);
  // Bigger deals tolerate less silence.
  const silentLimit = deal.amount >= 100_000 ? 10 : 14;
  const risks: Risk[] = [];
  const add = (code: string, label: string, detail: string, points: number) => risks.push({ code, label, detail, points });

  if (isOpen(deal)) {
    if (daysSilent === null) add("no_activity", "No activity captured", "Nothing has been logged against this deal or account.", 35);
    else if (daysSilent >= silentLimit) add("silent", "Gone quiet", `${daysSilent} days since the last touch (limit ${silentLimit} for this deal size).`, daysSilent >= silentLimit * 2 ? 35 : 25);
    if (engaged < 2) add("single_thread", "Single-threaded", `${engaged} contact${engaged === 1 ? "" : "s"} engaged in the last 30 days.`, deal.amount >= 100_000 ? 20 : 15);
    if (late && !people.some((p) => p.buying_role === "economic_buyer")) add("no_buyer", "No economic buyer", "No contact is marked as the person who signs.", 20);
    else if (late) {
      const buyers = new Set(people.filter((p) => p.buying_role === "economic_buyer").map((p) => p.id));
      if (!recent.some((a) => a.contact_id && buyers.has(a.contact_id))) add("buyer_absent", "Economic buyer quiet", "The signer has had no activity in 30 days.", 12);
    }
    const champs = people.filter((p) => p.buying_role === "champion");
    for (const c of champs) {
      const seen = acts.find((a) => a.contact_id === c.id);
      if (!seen || now.getTime() - new Date(seen.occurred_at).getTime() > 21 * DAY) { add("champion_quiet", "Champion quiet", `${c.name} has not engaged in over 21 days.`, 15); break; }
    }
    if (!deal.next_step.trim()) add("no_next_step", "No next step", "The next step field is blank.", 10);
    if (!deal.close_date) add("no_date", "No close date", "A forecast needs a date.", 8);
    else if (new Date(deal.close_date + "T23:59:59Z") < now) add("past_due", "Close date passed", `Close date ${deal.close_date} is in the past.`, 20);
    const inbound = recent.filter((a) => a.direction === "inbound").length;
    if (recent.length >= 3 && inbound === 0) add("one_way", "One-way outreach", `${recent.length} touches in 30 days and no reply.`, 15);
  }
  const health = Math.max(0, 100 - risks.reduce((s, r) => s + r.points, 0));
  return { health, band: health >= 70 ? "healthy" : health >= 45 ? "watch" : "at_risk", risks: risks.sort((a, b) => b.points - a.points), daysSilent, engaged, last };
}

export function forecast(deals: Deal[], scores: Map<string, Score>) {
  let pipeline = 0, weighted = 0, adjusted = 0, atRisk = 0, won = 0;
  for (const d of deals) {
    const amount = Number(d.amount);
    if (d.stage === "Closed Won") { won += amount; continue; }
    if (!isOpen(d)) continue;
    const w = STAGE_WEIGHT[d.stage] ?? 0;
    const s = scores.get(d.id);
    pipeline += amount;
    weighted += amount * w;
    adjusted += amount * w * ((s?.health ?? 100) / 100);
    if (s?.band === "at_risk") atRisk += amount;
  }
  return { pipeline, weighted: Math.round(weighted), adjusted: Math.round(adjusted), atRisk, won };
}
