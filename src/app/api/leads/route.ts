import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdmin } from "@/lib/supabase/admin";

const Body = z.object({
  kind: z.enum(["demo", "contact", "newsletter", "careers", "events", "privacy", "pricing"]),
  email: z.email().max(200), name: z.string().max(120).default(""), message: z.string().max(4000).default(""),
});
const hits = new Map<string, { n: number; until: number }>();

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const entry = hits.get(ip);
  if (entry && entry.until > now && entry.n >= 8) return NextResponse.json({ error: "Too many requests. Try again later." }, { status: 429 });
  hits.set(ip, entry && entry.until > now ? { n: entry.n + 1, until: entry.until } : { n: 1, until: now + 600_000 });

  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  const admin = createAdmin();
  if (!admin) return NextResponse.json({ error: "This form is not connected yet. Please try again later." }, { status: 503 });
  const { error } = await admin.from("leads").insert(body.data);
  if (error) return NextResponse.json({ error: "Could not save your request." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
