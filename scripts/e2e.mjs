// Live end-to-end check against the configured Supabase project and Gemini. Run after `npm run build`:
//   node --env-file=.env.local scripts/e2e.mjs
// Creates one temporary confirmed user, exercises the running app over HTTP, then deletes everything it made.
import { spawn } from "node:child_process";
import { createHmac, randomBytes } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";

const { NEXT_PUBLIC_SUPABASE_URL: url, NEXT_PUBLIC_SUPABASE_ANON_KEY: anon, SUPABASE_SERVICE_ROLE_KEY: service } = process.env;
const BASE = "http://localhost:3100";
const WEBHOOK = `whsec_local_${randomBytes(12).toString("hex")}`;
const admin = createClient(url, service, { auth: { persistSession: false } });
const email = `reptrace-e2e-${Date.now()}@example.com`;
const password = randomBytes(18).toString("base64url");
const jar = new Map();
const cookie = () => [...jar].map(([k, v]) => `${k}=${v}`).join("; ");
let failures = 0;
const check = (name, ok, detail = "") => {
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `  -> ${String(detail).slice(0, 300)}`}`);
};

const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", "3100"], {
  env: { ...process.env, STRIPE_WEBHOOK_SECRET: WEBHOOK, NEXT_PUBLIC_SITE_URL: BASE }, stdio: ["ignore", "pipe", "pipe"],
});
let log = "";
server.stdout.on("data", (d) => (log += d));
server.stderr.on("data", (d) => (log += d));

const request = (path, init = {}) => fetch(BASE + path, { redirect: "manual", ...init, headers: { cookie: cookie(), origin: BASE, ...init.headers } });
const page = async (path) => { const r = await request(path); return { status: r.status, html: (await r.text()).replaceAll("<!-- -->", "") }; };
const decode = (s) => s.replaceAll("&quot;", '"').replaceAll("&#x27;", "'").replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");

/** Submits a server-rendered form the way a browser without JavaScript would. */
async function submit(path, match, fields = {}) {
  const { html } = await page(path);
  const form = [...html.matchAll(/<form[\s\S]*?<\/form>/g)].map((m) => m[0]).find((f) => match(f));
  if (!form) return { status: 0, html: "form not found" };
  const body = new FormData();
  for (const [tag] of form.matchAll(/<input[^>]*type="hidden"[^>]*>/g)) {
    const name = tag.match(/name="([^"]*)"/)?.[1];
    if (name) body.append(decode(name), decode(tag.match(/value="([^"]*)"/)?.[1] ?? ""));
  }
  for (const [k, v] of Object.entries(fields)) v instanceof Blob ? body.append(k, v, v.name) : body.set(k, v);
  const r = await request(path, { method: "POST", body });
  return { status: r.status, html: (await r.text()).replaceAll("<!-- -->", "") };
}

let userId, orgId;
const leadEmail = `lead-${Date.now()}@example.com`;
const eventId = `evt_e2e_${Date.now()}`;
try {
  for (let i = 0; i < 60; i++) { if (await fetch(BASE).then((r) => r.ok, () => false)) break; await new Promise((r) => setTimeout(r, 500)); }

  const made = await admin.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: "E2E Tester", company: "E2E Workspace" } });
  check("create test user", !made.error, made.error?.message);
  userId = made.data.user?.id;
  orgId = (await admin.from("memberships").select("org_id").eq("user_id", userId).single()).data?.org_id;
  check("signup trigger creates a workspace", Boolean(orgId));

  check("signed-out visitor is redirected from /app", (await request("/app")).status === 307);
  const session = createServerClient(url, anon, { cookies: { getAll: () => [...jar].map(([name, value]) => ({ name, value })), setAll: (l) => l.forEach(({ name, value }) => (value ? jar.set(name, value) : jar.delete(name))) } });
  const login = await session.auth.signInWithPassword({ email, password });
  await new Promise((r) => setTimeout(r, 300));
  check("sign in", !login.error && jar.size > 0, login.error?.message);

  const empty = await page("/app");
  check("empty dashboard loads", empty.status === 200 && empty.html.includes("Load labelled sample data"), `${empty.status} ${log.slice(-300)}`);
  await submit("/app", (f) => f.includes("Load labelled sample data"));
  const dash = await page("/app");
  check("sample data loads and dashboard totals it", dash.html.includes("$286,000") && dash.html.includes("Halden Freight (sample)"));

  for (const [path, text] of [["/app/deals", "Platform expansion"], ["/app/risks", "Halden"], ["/app/forecast", "By owner"], ["/app/accounts", "Arvale"], ["/app/contacts", "Priya Nair"], ["/app/reports", "No next step"], ["/app/billing", "Free plan"], ["/app/settings", "E2E Workspace"], ["/app/import", "Download template"], ["/app/ask", "0 of 10"]]) {
    const r = await page(path);
    check(`page ${path}`, r.status === 200 && r.html.includes(text), r.status);
  }

  const dealId = (await admin.from("deals").select("id").eq("org_id", orgId).eq("name", "Platform expansion").single()).data?.id;
  await submit("/app/deals", (f) => f.includes("Deal name"), { account: "Cedar Works (sample)", name: "New logo", amount: "25000", stage: "Discovery", close_date: "", owner: "Sam", next_step: "" });
  check("add a deal by hand", (await page("/app/deals?q=Cedar")).html.includes("New logo"));

  const file = new File(["Priya: finance review is booked for Friday."], "call.txt", { type: "text/plain" });
  await submit(`/app/deals/${dealId}`, (f) => f.includes("Paste the email"), { type: "call", direction: "inbound", occurred_at: new Date().toISOString().slice(0, 10), contact_id: "", subject: "E2E transcript", body: "", file });
  const act = (await admin.from("activities").select("body, file_path").eq("org_id", orgId).eq("subject", "E2E transcript").maybeSingle()).data;
  check("upload a transcript to a deal", act?.body.includes("finance review") && Boolean(act.file_path));

  const csv = new File(["account,deal_name,amount,stage\nDune Supply (sample),Starter,9000,Proposal\nBad Row,,x,Nope\n"], "d.csv", { type: "text/csv" });
  const imported = await submit("/app/import", (f) => f.includes('value="deals"'), { file: csv });
  check("CSV import reports added rows and errors", imported.html.includes("1 added") && imported.html.includes("Row 3"), imported.status);
  const over = await submit("/app/deals", (f) => f.includes("Deal name"), { account: "Elm (sample)", name: "Over limit", amount: "1", stage: "Discovery", close_date: "", owner: "", next_step: "" });
  check("free plan blocks a sixth open deal", over.html.includes("limit reached"), over.status);

  const ask = (body) => request("/api/ask", { method: "POST", body: JSON.stringify(body) }).then(async (r) => ({ status: r.status, ...(await r.json()) }));
  const first = await ask({ question: "Which deals are most at risk and why?" });
  check("AI answer from live Gemini with sources", first.status === 200 && first.answer && first.sources?.length > 0, first.error ?? JSON.stringify(first));
  if (first.status === 200) console.log(`      answer: ${first.answer.slice(0, 220)}`);
  const again = await ask({ question: "Which deals are most at risk and why?" });
  check("repeat question is served from storage", again.cached === true, again.error);
  const used = (await admin.from("ai_usage").select("id", { count: "exact" }).eq("org_id", orgId)).count;
  check("exactly one AI credit used", used === 1, used);

  check("CSV export is blocked on free", (await request("/api/export?type=deals")).status === 402);
  const t = Math.floor(Date.now() / 1000);
  const event = JSON.stringify({ id: eventId, type: "checkout.session.completed", data: { object: { id: "cs_e2e", payment_status: "paid", currency: "usd", amount_total: 5700, client_reference_id: orgId, customer: "cus_e2e", subscription: `sub_${orgId}` } } });
  const hook = (sig) => request("/api/stripe/webhook", { method: "POST", body: event, headers: { "stripe-signature": sig } });
  check("forged payment event is rejected", (await hook(`t=${t},v1=${"0".repeat(64)}`)).status === 400);
  check("signed payment event is accepted", (await hook(`t=${t},v1=${createHmac("sha256", WEBHOOK).update(`${t}.${event}`).digest("hex")}`)).status === 200);
  check("plan becomes Growth", (await page("/app/billing")).html.includes("Growth plan"));
  const exported = await request("/api/export?type=deals");
  check("CSV export works on Growth", exported.status === 200 && (await exported.text()).startsWith("account,deal_name"));

  const keyed = await submit("/app/settings", (f) => f.includes("Key name"), { name: "e2e" });
  const apiKey = keyed.html.match(/rt_[A-Za-z0-9_-]{40,}/)?.[0];
  check("create an MCP key", Boolean(apiKey), keyed.status);
  const mcp = await fetch(`${BASE}/api/mcp`, { method: "POST", headers: { authorization: `Bearer ${apiKey}` }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "get_forecast" } }) }).then((r) => r.json());
  check("MCP returns the forecast", mcp.result?.content?.[0]?.text.includes("pipeline"), JSON.stringify(mcp));

  const direct = await session.from("organizations").update({ plan: "scale" }).eq("id", orgId);
  check("signed-in user cannot change own plan", Boolean(direct.error));
  const outsider = createClient(url, anon, { auth: { persistSession: false } });
  check("anonymous visitor cannot read deals", Boolean((await outsider.from("deals").select("id")).error));

  const lead = await request("/api/leads", { method: "POST", body: JSON.stringify({ kind: "contact", email: leadEmail }) });
  check("contact form stores a lead", lead.status === 200, lead.status);
} catch (e) {
  check("script", false, e.stack);
} finally {
  if (orgId) {
    const files = (await admin.storage.from("uploads").list(orgId)).data ?? [];
    if (files.length) await admin.storage.from("uploads").remove(files.map((f) => `${orgId}/${f.name}`));
    await admin.from("organizations").delete().eq("id", orgId);
  }
  await admin.from("leads").delete().eq("email", leadEmail);
  await admin.from("stripe_events").delete().eq("id", eventId);
  if (userId) await admin.auth.admin.deleteUser(userId);
  const left = (await admin.auth.admin.listUsers()).data.users.filter((u) => u.email === email).length;
  check("test account and its data removed", left === 0);
  server.kill();
  if (failures) console.log("\nserver log:\n" + log.slice(-1500));
  console.log(`\n${failures} failure(s)`);
}
