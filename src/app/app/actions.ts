"use server";
import { createHash, randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getWorkspace } from "@/lib/workspace";
import { importCsv, type ImportKind, type ImportResult } from "@/lib/import";

export type State = { error?: string; ok?: string; key?: string; result?: ImportResult } | null;
const text = (max: number) => z.string().trim().max(max).default("");
const done = (ok: string): State => { revalidatePath("/app", "layout"); return { ok }; };
const firstError = (e: z.ZodError): State => ({ error: `${e.issues[0].path.join(".")}: ${e.issues[0].message}` });

const DealInput = z.object({
  account: z.string().trim().min(1).max(160), name: z.string().trim().min(1).max(160), amount: z.coerce.number().min(0).max(1e11),
  stage: z.enum(["Discovery", "Qualification", "Proposal", "Negotiation", "Commit", "Closed Won", "Closed Lost"]),
  close_date: z.union([z.literal(""), z.iso.date()]).default(""), owner: text(120), next_step: text(500),
});

export async function saveDeal(_: State, form: FormData): Promise<State> {
  const { db, org } = await getWorkspace();
  const id = String(form.get("id") ?? "");
  const parsed = DealInput.safeParse({ ...Object.fromEntries(form), account: form.get("account") ?? "existing" });
  if (!parsed.success) return firstError(parsed.error);
  const { account, ...deal } = parsed.data;
  const values = { ...deal, close_date: deal.close_date || null };
  if (id) {
    const { error } = await db.from("deals").update(values).eq("id", id).eq("org_id", org.id);
    return error ? { error: error.message } : done("Deal saved.");
  }
  let { data: acc } = await db.from("accounts").select("id").eq("org_id", org.id).eq("name", account).maybeSingle();
  if (!acc) {
    const res = await db.from("accounts").insert({ org_id: org.id, name: account }).select("id").single();
    if (res.error) return { error: res.error.message };
    acc = res.data;
  }
  const { error } = await db.from("deals").insert({ ...values, org_id: org.id, account_id: acc!.id });
  return error ? { error: error.code === "23505" ? "That account already has a deal with this name." : error.message } : done("Deal added.");
}

export async function deleteRecord(form: FormData) {
  const { db, org } = await getWorkspace();
  const table = z.enum(["deals", "accounts", "contacts", "activities", "answers", "api_keys", "invitations"]).parse(form.get("table"));
  if (table === "activities") {
    const { data } = await db.from("activities").select("file_path").eq("id", String(form.get("id"))).eq("org_id", org.id).maybeSingle();
    if (data?.file_path) await db.storage.from("uploads").remove([data.file_path]);
  }
  const { error } = await db.from(table).delete().eq("id", String(form.get("id"))).eq("org_id", org.id);
  if (error) throw new Error(error.message);
  revalidatePath("/app", "layout");
  if (table === "deals") redirect("/app/deals");
}

export async function addContact(_: State, form: FormData): Promise<State> {
  const { db, org } = await getWorkspace();
  const parsed = z.object({
    account_id: z.uuid(), name: z.string().trim().min(1).max(120), email: z.union([z.literal(""), z.email()]).default(""), title: text(120),
    buying_role: z.enum(["economic_buyer", "champion", "decision_maker", "influencer", "blocker", "other"]),
  }).safeParse(Object.fromEntries(form));
  if (!parsed.success) return firstError(parsed.error);
  const { error } = await db.from("contacts").insert({ ...parsed.data, email: parsed.data.email.toLowerCase(), org_id: org.id });
  return error ? { error: error.message } : done("Contact added.");
}

export async function addActivity(_: State, form: FormData): Promise<State> {
  const { db, org } = await getWorkspace();
  const parsed = z.object({
    deal_id: z.uuid(), contact_id: z.union([z.literal(""), z.uuid()]).default(""), type: z.enum(["email", "call", "meeting", "note"]),
    direction: z.enum(["inbound", "outbound"]), occurred_at: z.iso.date(), subject: text(300), body: text(60000),
  }).safeParse(Object.fromEntries(form));
  if (!parsed.success) return firstError(parsed.error);
  const { data: deal } = await db.from("deals").select("account_id").eq("id", parsed.data.deal_id).eq("org_id", org.id).single();
  if (!deal) return { error: "Deal not found." };

  let { body } = parsed.data;
  let file_path: string | null = null;
  const file = form.get("file");
  if (file instanceof File && file.size) {
    const ext = file.name.toLowerCase().match(/\.(txt|md|vtt|srt|eml|csv)$/)?.[1];
    if (!ext) return { error: "Upload a .txt, .md, .vtt, .srt, .eml or .csv file." };
    if (file.size > 900_000) return { error: "Files must be under 900 KB." };
    file_path = `${org.id}/${crypto.randomUUID()}.${ext}`;
    const upload = await db.storage.from("uploads").upload(file_path, file, { contentType: "text/plain" });
    if (upload.error) return { error: `Upload failed: ${upload.error.message}` };
    body = `${body}\n${await file.text()}`.trim().slice(0, 60000);
  }
  const { error } = await db.from("activities").insert({
    ...parsed.data, body, file_path, org_id: org.id, account_id: deal.account_id,
    contact_id: parsed.data.contact_id || null, occurred_at: `${parsed.data.occurred_at}T12:00:00Z`,
    subject: parsed.data.subject || (file instanceof File && file.size ? file.name.slice(0, 300) : ""),
  });
  return error ? { error: error.message } : done("Activity added.");
}

export async function runImport(_: State, form: FormData): Promise<State> {
  const { db, org } = await getWorkspace();
  const kind = z.enum(["deals", "contacts", "activities"]).safeParse(form.get("kind"));
  const file = form.get("file");
  if (!kind.success || !(file instanceof File) || !file.size) return { error: "Choose a CSV file." };
  if (file.size > 900_000) return { error: "Files must be under 900 KB. Split larger exports." };
  const result = await importCsv(db, org.id, kind.data as ImportKind, await file.text());
  revalidatePath("/app", "layout");
  return { result };
}

/** Sample records so a new workspace can be explored. Every account is marked "(sample)". */
export async function loadSample() {
  const { db, org } = await getWorkspace();
  const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
  await importCsv(db, org.id, "deals", `account,deal_name,amount,stage,close_date,owner,next_step
Halden Freight (sample),Platform expansion,180000,Negotiation,${day(30)},Jordan,
Arvale Health (sample),Annual renewal,64000,Commit,${day(14)},Sam,Countersign order form
Brightmoor Labs (sample),Pilot to rollout,42000,Proposal,${day(-5)},Jordan,Send revised quote`);
  await importCsv(db, org.id, "contacts", `account,name,email,title,role
Halden Freight (sample),Priya Nair,priya@halden.example,Operations Director,champion
Arvale Health (sample),Tom Ellery,tom@arvale.example,CFO,economic_buyer
Arvale Health (sample),Mina Roux,mina@arvale.example,IT Lead,champion
Brightmoor Labs (sample),Lee Osei,lee@brightmoor.example,Head of Research,champion`);
  await importCsv(db, org.id, "activities", `account,deal_name,contact_email,type,direction,date,subject,body
Halden Freight (sample),Platform expansion,priya@halden.example,meeting,inbound,${day(-24)},Pricing review,Priya said finance needs to review before signing and will confirm timing.
Halden Freight (sample),Platform expansion,priya@halden.example,email,outbound,${day(-9)},Following up on finance review,Checking whether the review has a date.
Arvale Health (sample),Annual renewal,tom@arvale.example,call,inbound,${day(-3)},Renewal terms agreed,Tom confirmed budget and asked for the order form.
Arvale Health (sample),Annual renewal,mina@arvale.example,email,inbound,${day(-2)},Security review complete,No further questions from IT.
Brightmoor Labs (sample),Pilot to rollout,lee@brightmoor.example,meeting,inbound,${day(-18)},Pilot results,Positive results. Rollout depends on a revised quote.`);
  revalidatePath("/app", "layout");
  redirect("/app");
}

export async function updateWorkspace(_: State, form: FormData): Promise<State> {
  const { db, org, me } = await getWorkspace();
  if (me.role !== "owner") return { error: "Only the owner can change workspace settings." };
  const parsed = z.object({ name: z.string().trim().min(1).max(120), methodology: z.string().trim().max(60) }).safeParse(Object.fromEntries(form));
  if (!parsed.success) return firstError(parsed.error);
  const { error } = await db.from("organizations").update(parsed.data).eq("id", org.id);
  return error ? { error: error.message } : done("Settings saved.");
}

export async function invite(_: State, form: FormData): Promise<State> {
  const { db, org, me, plan } = await getWorkspace();
  if (me.role !== "owner") return { error: "Only the owner can invite people." };
  const email = z.email().safeParse(String(form.get("email") ?? "").trim().toLowerCase());
  if (!email.success) return { error: "Enter a valid email." };
  const [{ count: members }, { count: pending }] = await Promise.all([
    db.from("memberships").select("*", { count: "exact", head: true }).eq("org_id", org.id),
    db.from("invitations").select("*", { count: "exact", head: true }).eq("org_id", org.id),
  ]);
  if ((members ?? 0) + (pending ?? 0) >= plan.seats) return { error: `The ${plan.name} plan includes ${plan.seats} user(s). Upgrade to invite more.` };
  const { error } = await db.from("invitations").insert({ org_id: org.id, email: email.data });
  return error ? { error: error.code === "23505" ? "Already invited." : error.message } : done("Invitation saved. Ask them to sign up with that email, then accept it in Settings.");
}

export async function acceptInvitation(form: FormData) {
  const { db } = await getWorkspace();
  const { error } = await db.rpc("accept_invitation", { invite: String(form.get("id")) });
  if (error) throw new Error(error.message);
  revalidatePath("/app", "layout");
  redirect("/app");
}

export async function createApiKey(_: State, form: FormData): Promise<State> {
  const { db, org, plan } = await getWorkspace();
  if (!plan.mcp) return { error: "MCP access is part of Growth and Scale." };
  const name = String(form.get("name") ?? "").trim().slice(0, 60) || "MCP key";
  const key = `rt_${randomBytes(32).toString("base64url")}`;
  const { error } = await db.from("api_keys").insert({ org_id: org.id, name, prefix: key.slice(0, 8), key_hash: createHash("sha256").update(key).digest("hex") });
  if (error) return { error: error.message };
  revalidatePath("/app/settings");
  return { ok: "Copy this key now. It will not be shown again.", key };
}

export async function signOut() {
  const { db } = await getWorkspace();
  await db.auth.signOut();
  redirect("/");
}
