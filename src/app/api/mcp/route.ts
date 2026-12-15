import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { createAdmin } from "@/lib/supabase/admin";
import { effectivePlan } from "@/lib/plans";
import { loadPipeline } from "@/lib/pipeline";
import { forecast, isOpen } from "@/lib/scoring";

// Minimal Model Context Protocol server over Streamable HTTP (JSON responses, read-only tools).
const TOOLS = [
  { name: "list_deals", description: "Open deals with health score and risks, worst first.", inputSchema: { type: "object", properties: { only_at_risk: { type: "boolean" } } } },
  { name: "get_deal", description: "One deal with contacts and recent activity.", inputSchema: { type: "object", properties: { deal_id: { type: "string" } }, required: ["deal_id"] } },
  { name: "get_forecast", description: "Pipeline, stage-weighted, health-adjusted, at-risk and won totals in USD.", inputSchema: { type: "object", properties: {} } },
];

export async function POST(request: Request) {
  const admin = createAdmin();
  if (!admin) return NextResponse.json({ error: "The MCP endpoint is temporarily unavailable." }, { status: 503 });
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  const hash = createHash("sha256").update(token).digest("hex");
  const { data: apiKey } = await admin.from("api_keys").select("id, org_id").eq("key_hash", hash).maybeSingle();
  if (!apiKey) return NextResponse.json({ error: "Invalid API key" }, { status: 401 });
  const { data: org } = await admin.from("organizations").select("*").eq("id", apiKey.org_id).single();
  if (!org || !effectivePlan(org).mcp) return NextResponse.json({ error: "MCP needs a Growth or Scale plan" }, { status: 402 });

  const msg = await request.json().catch(() => null);
  if (!msg || msg.jsonrpc !== "2.0") return NextResponse.json({ jsonrpc: "2.0", id: null, error: { code: -32600, message: "Invalid request" } }, { status: 400 });
  if (msg.id === undefined) return new Response(null, { status: 202 });
  const ok = (result: unknown) => NextResponse.json({ jsonrpc: "2.0", id: msg.id, result });
  const bad = (code: number, message: string) => NextResponse.json({ jsonrpc: "2.0", id: msg.id, error: { code, message } });

  if (msg.method === "initialize") return ok({ protocolVersion: msg.params?.protocolVersion ?? "2025-06-18", capabilities: { tools: {} }, serverInfo: { name: "reptrace", version: "1.0.0" } });
  if (msg.method === "ping") return ok({});
  if (msg.method === "tools/list") return ok({ tools: TOOLS });
  if (msg.method !== "tools/call") return bad(-32601, "Method not found");

  await admin.from("api_keys").update({ last_used_at: new Date().toISOString() }).eq("id", apiKey.id);
  // The service client bypasses row-level security; loadPipeline filters every read by this key's org.
  const p = await loadPipeline(admin, apiKey.org_id);
  const { name, arguments: args = {} } = msg.params ?? {};
  const summary = (id: string) => {
    const d = p.deals.find((x) => x.id === id)!;
    const s = p.scores.get(id)!;
    return { id, account: p.accountName.get(d.account_id), name: d.name, amount: Number(d.amount), stage: d.stage, close_date: d.close_date, next_step: d.next_step, health: s.health, band: s.band, risks: s.risks.map((r) => r.detail) };
  };
  let out: unknown;
  if (name === "list_deals") {
    out = p.deals.filter(isOpen).map((d) => summary(d.id)).filter((d) => !args.only_at_risk || d.band === "at_risk").sort((a, b) => a.health - b.health).slice(0, 100);
  } else if (name === "get_deal") {
    const d = p.deals.find((x) => x.id === args.deal_id);
    if (!d) return ok({ content: [{ type: "text", text: "Deal not found" }], isError: true });
    out = {
      ...summary(d.id),
      contacts: p.contacts.filter((c) => c.account_id === d.account_id).map((c) => ({ name: c.name, title: c.title, role: c.buying_role })),
      activity: p.activities.filter((a) => a.deal_id === d.id).slice(0, 20).map((a) => ({ type: a.type, date: a.occurred_at, subject: a.subject, direction: a.direction })),
    };
  } else if (name === "get_forecast") out = forecast(p.deals, p.scores);
  else return bad(-32602, "Unknown tool");
  return ok({ content: [{ type: "text", text: JSON.stringify(out) }] });
}
