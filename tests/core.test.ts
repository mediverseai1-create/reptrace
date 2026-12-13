import { test } from "node:test";
import assert from "node:assert/strict";
import { scoreDeal, forecast, type Deal } from "../src/lib/scoring.ts";
import { parseCsv, toCsv } from "../src/lib/csv.ts";
import { effectivePlan, planForAmount } from "../src/lib/plans.ts";

const now = new Date("2026-06-30T12:00:00Z");
const deal: Deal = { id: "d", account_id: "a", name: "Expansion", amount: 200000, stage: "Negotiation", close_date: "2026-09-30", owner: "Sam", next_step: "" };

test("silent late-stage deal with no buyer is at risk", () => {
  const s = scoreDeal(deal, [], [], now);
  assert.equal(s.band, "at_risk");
  assert.deepEqual(s.risks.map((r) => r.code).sort(), ["no_activity", "no_buyer", "no_next_step", "single_thread"]);
});

test("multi-threaded recent deal is healthy", () => {
  const contacts = [
    { id: "b", account_id: "a", name: "B", title: "CFO", buying_role: "economic_buyer" },
    { id: "c", account_id: "a", name: "C", title: "Dir", buying_role: "champion" },
  ];
  const acts = contacts.map((c, i) => ({ id: String(i), account_id: "a", deal_id: "d", contact_id: c.id, type: "meeting", direction: "inbound", occurred_at: "2026-06-28T10:00:00Z", subject: "", body: "" }));
  const s = scoreDeal({ ...deal, next_step: "Legal review" }, acts, contacts, now);
  assert.equal(s.health, 100);
});

test("forecast weights by stage and health", () => {
  const f = forecast([deal], new Map([["d", { health: 50, band: "watch", risks: [], daysSilent: 1, engaged: 1, last: null }]]));
  assert.deepEqual([f.pipeline, f.weighted, f.adjusted], [200000, 130000, 65000]);
});

test("csv handles quotes and blocks formula injection", () => {
  assert.deepEqual(parseCsv('Account,Deal Name\r\n"Acme, Inc","Say ""hi"""\r\n'), [{ account: "Acme, Inc", deal_name: 'Say "hi"' }]);
  assert.equal(toCsv([{ a: "=1+1" }]), "a\n'=1+1");
});

test("plan enforcement", () => {
  assert.equal(effectivePlan({ plan: "scale", plan_status: "canceled" }).id, "free");
  assert.equal(planForAmount(5700), "growth");
  assert.equal(planForAmount(100), null);
});
