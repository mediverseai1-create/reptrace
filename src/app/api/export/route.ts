import { createClient } from "@/lib/supabase/server";
import { configured } from "@/lib/env";
import { effectivePlan } from "@/lib/plans";
import { loadPipeline } from "@/lib/pipeline";
import { toCsv } from "@/lib/csv";

export async function GET(request: Request) {
  if (!configured) return new Response("Exports are temporarily unavailable.", { status: 503 });
  const db = await createClient();
  const { data: { user } } = await db.auth.getUser();
  if (!user) return new Response("Sign in first", { status: 401 });
  const { data: me } = await db.from("memberships").select("org_id").eq("user_id", user.id).single();
  const { data: org } = await db.from("organizations").select("*").eq("id", me?.org_id ?? "").single();
  if (!org) return new Response("No workspace", { status: 403 });
  if (effectivePlan(org).id === "free") return new Response("CSV export needs a paid plan.", { status: 402 });
  const type = new URL(request.url).searchParams.get("type") === "activities" ? "activities" : "deals";
  const p = await loadPipeline(db, org.id);
  const rows = type === "deals"
    ? p.deals.map((d) => { const s = p.scores.get(d.id)!; return { account: p.accountName.get(d.account_id), deal_name: d.name, amount: d.amount, stage: d.stage, close_date: d.close_date, owner: d.owner, next_step: d.next_step, health: s.health, band: s.band, risks: s.risks.map((r) => r.label).join("; ") }; })
    : p.activities.map((a) => ({ account: p.accountName.get(a.account_id), type: a.type, direction: a.direction, date: a.occurred_at, subject: a.subject }));
  return new Response(toCsv(rows), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="reptrace-${type}.csv"` } });
}
