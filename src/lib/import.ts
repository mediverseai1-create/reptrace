import type { SupabaseClient } from "@supabase/supabase-js";
import { parseCsv } from "./csv";
import { fetchAll } from "./pipeline";

export type ImportKind = "deals" | "contacts" | "activities";
export type ImportResult = { added: number; updated: number; skipped: number; errors: string[] };
const STAGES = ["Discovery", "Qualification", "Proposal", "Negotiation", "Commit", "Closed Won", "Closed Lost"];
const ROLES = ["economic_buyer", "champion", "decision_maker", "influencer", "blocker", "other"];
const key = (...parts: string[]) => parts.join("|").toLowerCase();
type Row = { id: string; account_id: string; name: string; email: string; type: string; occurred_at: string; subject: string };

export async function importCsv(db: SupabaseClient, orgId: string, kind: ImportKind, text: string): Promise<ImportResult> {
  const rows = parseCsv(text);
  const result: ImportResult = { added: 0, updated: 0, skipped: 0, errors: [] };
  if (!rows.length) return { ...result, errors: ["The file has no data rows."] };
  if (rows.length > 2000) return { ...result, errors: ["Import at most 2,000 rows at a time."] };
  const fail = (i: number, why: string) => { if (result.errors.length < 50) result.errors.push(`Row ${i + 2}: ${why}`); };

  const accounts = new Map((await fetchAll<Row>(db, "accounts", orgId)).map((a) => [key(a.name), a.id]));
  async function accountId(name: string) {
    let id = accounts.get(key(name));
    if (!id) {
      const { data, error } = await db.from("accounts").insert({ org_id: orgId, name: name.slice(0, 160) }).select("id").single();
      if (error) throw new Error(error.message);
      id = data.id as string;
      accounts.set(key(name), id);
    }
    return id;
  }
  const dealMap = new Map((await fetchAll<Row>(db, "deals", orgId)).map((d) => [key(d.account_id, d.name), d.id]));
  const contactMap = new Map((await fetchAll<Row>(db, "contacts", orgId)).map((c) => [key(c.account_id, c.email || c.name), c.id]));
  const seen = new Set(
    kind === "activities" ? (await fetchAll<Row>(db, "activities", orgId)).map((a) => key(a.account_id, a.type, new Date(a.occurred_at).toISOString(), a.subject)) : [],
  );

  for (const [i, r] of rows.entries()) {
    const account = r.account || r.account_name;
    if (!account) { fail(i, "missing account"); continue; }
    try {
      if (kind === "deals") {
        const name = (r.deal_name || r.deal || r.name || "").slice(0, 160);
        const amount = Number((r.amount || "0").replace(/[$,\s]/g, ""));
        const stage = r.stage ? STAGES.find((s) => s.toLowerCase() === r.stage.toLowerCase()) : "Discovery";
        if (!name) { fail(i, "missing deal_name"); continue; }
        if (!Number.isFinite(amount) || amount < 0) { fail(i, "amount is not a number"); continue; }
        if (!stage) { fail(i, `unknown stage "${r.stage}"`); continue; }
        if (r.close_date && !/^\d{4}-\d{2}-\d{2}$/.test(r.close_date)) { fail(i, "close_date must be YYYY-MM-DD"); continue; }
        const aid = await accountId(account);
        const values = { org_id: orgId, account_id: aid, name, amount, stage, close_date: r.close_date || null, owner: r.owner || "", next_step: r.next_step || "" };
        const id = dealMap.get(key(aid, name));
        const { data, error } = id
          ? await db.from("deals").update(values).eq("id", id).select("id").single()
          : await db.from("deals").insert(values).select("id").single();
        if (error) { fail(i, error.message); continue; }
        dealMap.set(key(aid, name), data.id);
        if (id) result.updated++; else result.added++;
      } else if (kind === "contacts") {
        const name = (r.name || r.contact_name || "").slice(0, 120);
        const email = (r.email || "").toLowerCase();
        const role = (r.role || r.buying_role || "other").toLowerCase().replace(/[\s-]+/g, "_");
        if (!name) { fail(i, "missing name"); continue; }
        const aid = await accountId(account);
        if (contactMap.has(key(aid, email || name))) { result.skipped++; continue; }
        const { data, error } = await db.from("contacts").insert({ org_id: orgId, account_id: aid, name, email, title: r.title || "", buying_role: ROLES.includes(role) ? role : "other" }).select("id").single();
        if (error) { fail(i, error.message); continue; }
        contactMap.set(key(aid, email || name), data.id);
        result.added++;
      } else {
        const type = (r.type || "").toLowerCase();
        const when = new Date(r.date || r.occurred_at || "");
        if (!["email", "call", "meeting", "note"].includes(type)) { fail(i, "type must be email, call, meeting or note"); continue; }
        if (Number.isNaN(when.getTime())) { fail(i, "date is not readable (use YYYY-MM-DD)"); continue; }
        const aid = await accountId(account);
        const subject = (r.subject || "").slice(0, 300);
        const dedupe = key(aid, type, when.toISOString(), subject);
        if (seen.has(dedupe)) { result.skipped++; continue; }
        const dealName = r.deal_name || r.deal || "";
        const email = (r.contact_email || "").toLowerCase();
        if (dealName && !dealMap.has(key(aid, dealName))) fail(i, `deal "${dealName}" not found, linked to the account only`);
        if (email && !contactMap.has(key(aid, email))) fail(i, `contact ${email} not found, linked without a person`);
        const { error } = await db.from("activities").insert({
          org_id: orgId, account_id: aid, deal_id: dealMap.get(key(aid, dealName)) ?? null, contact_id: contactMap.get(key(aid, email)) ?? null,
          type, direction: r.direction?.toLowerCase() === "inbound" ? "inbound" : "outbound", occurred_at: when.toISOString(), subject, body: (r.body || "").slice(0, 60000),
        });
        if (error) { fail(i, error.message); continue; }
        seen.add(dedupe);
        result.added++;
      }
    } catch (e) { fail(i, e instanceof Error ? e.message : "failed"); }
  }
  return result;
}
