import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { configured } from "@/lib/env";
import { effectivePlan } from "@/lib/plans";

export const getWorkspace = cache(async () => {
  if (!configured) redirect("/login");
  const db = await createClient();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect("/login");
  const { data: me } = await db.from("memberships").select("role, full_name, email, org_id").eq("user_id", user.id).single();
  const { data: org } = await db.from("organizations").select("*").eq("id", me?.org_id ?? "").single();
  if (!me || !org) throw new Error("Workspace not found. Run the database migration before creating accounts.");
  return { db, user, me, org, plan: effectivePlan(org) };
});
