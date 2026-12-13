import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdmin } from "@/lib/supabase/admin";
import { configured } from "@/lib/env";
import { effectivePlan } from "@/lib/plans";
import { loadPipeline } from "@/lib/pipeline";
import { aiModel, askGemini, buildContext } from "@/lib/ai";

const Body = z.object({ question: z.string().trim().min(3).max(500), dealId: z.uuid().optional() });
const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(request: Request) {
  if (!configured) return fail("The database is not configured.", 503);
  const db = await createClient();
  const { data: { user } } = await db.auth.getUser();
  if (!user) return fail("Sign in first.", 401);
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) return fail("Ask a question of 3 to 500 characters.", 400);
  const admin = createAdmin();
  if (!admin || !process.env.GEMINI_API_KEY) return fail("AI answers are not configured on this server yet.", 503);

  const { data: me } = await db.from("memberships").select("org_id").eq("user_id", user.id).single();
  const { data: org } = await db.from("organizations").select("*").eq("id", me?.org_id ?? "").single();
  if (!org) return fail("Workspace not found.", 403);
  const plan = effectivePlan(org);

  const pipeline = await loadPipeline(db, org.id);
  const { question, dealId } = body.data;
  if (dealId && !pipeline.scores.has(dealId)) return fail("Deal not found.", 404);
  if (!pipeline.deals.length) return fail("Add or import a deal first.", 400);
  const context = buildContext(pipeline, dealId);
  const cacheKey = createHash("sha256").update(JSON.stringify([aiModel(), question.toLowerCase(), context.data])).digest("hex");

  const { data: hit } = await db.from("answers").select("result").eq("org_id", org.id).eq("cache_key", cacheKey).limit(1).maybeSingle();
  if (hit) return NextResponse.json({ ...hit.result, cached: true });

  const { data: usageId, error: usageError } = await admin.rpc("consume_ai_credit", { p_org: org.id, p_limit: plan.answers });
  if (usageError) return fail("Could not check your usage allowance.", 500);
  if (!usageId) return fail(`You have used all ${plan.answers} AI answers for this month on the ${plan.name} plan.`, 402);

  try {
    const answer = await askGemini(question, context.data);
    const known = new Set(context.sources.map((s) => s.ref));
    answer.findings = answer.findings.map((f) => ({ ...f, sources: f.sources.filter((s) => known.has(s)) }));
    const used = new Set(answer.findings.flatMap((f) => f.sources));
    const result = { ...answer, sources: context.sources.filter((s) => used.has(s.ref)) };
    await admin.from("answers").insert({ org_id: org.id, user_id: user.id, deal_id: dealId ?? null, question, cache_key: cacheKey, result });
    return NextResponse.json(result);
  } catch (e) {
    await admin.from("ai_usage").delete().eq("id", usageId);
    console.error("ask failed:", e instanceof Error ? e.message : e);
    return fail("The AI service did not return an answer. Your allowance was not used; please try again.", 502);
  }
}
