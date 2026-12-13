import type { SupabaseClient } from "@supabase/supabase-js";
import { scoreDeal, type Activity, type Contact, type Deal, type Score } from "./scoring";

/** PostgREST caps a response at 1000 rows, so page through. Always filtered by org. */
export async function fetchAll<T>(db: SupabaseClient, table: string, orgId: string, order = "created_at"): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; from < 20000; from += 1000) {
    const { data, error } = await db.from(table).select("*").eq("org_id", orgId).order(order, { ascending: false }).order("id").range(from, from + 999);
    if (error) throw new Error(error.message);
    rows.push(...(data as T[]));
    if (data.length < 1000) break;
  }
  return rows;
}

export type Account = { id: string; name: string; domain: string; industry: string };

export async function loadPipeline(db: SupabaseClient, orgId: string) {
  const [accounts, deals, contacts, activities] = await Promise.all([
    fetchAll<Account>(db, "accounts", orgId), fetchAll<Deal>(db, "deals", orgId),
    fetchAll<Contact>(db, "contacts", orgId), fetchAll<Activity>(db, "activities", orgId, "occurred_at"),
  ]);
  const scores = new Map<string, Score>(deals.map((d) => [d.id, scoreDeal(d, activities, contacts)]));
  const accountName = new Map(accounts.map((a) => [a.id, a.name]));
  return { accounts, deals, contacts, activities, scores, accountName };
}
