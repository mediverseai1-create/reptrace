"use client";
import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { configured, safeNext } from "@/lib/env";
import { Logo } from "@/components/Logo";

export type Mode = "login" | "signup" | "forgot" | "reset";
const COPY: Record<Mode, { title: string; cta: string }> = {
  login: { title: "Sign in", cta: "Sign in" },
  signup: { title: "Create your workspace", cta: "Start free" },
  forgot: { title: "Reset your password", cta: "Send reset link" },
  reset: { title: "Choose a new password", cta: "Save password" },
};

export function AuthForm({ mode }: { mode: Mode }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setBusy(true); setError(""); setNotice("");
    const db = createClient();
    const next = safeNext(new URLSearchParams(location.search).get("next"));
    const callback = (to: string) => `${location.origin}/auth/callback?next=${encodeURIComponent(to)}`;
    const { data, error } =
      mode === "login" ? await db.auth.signInWithPassword({ email: f.email, password: f.password })
      : mode === "signup" ? await db.auth.signUp({ email: f.email, password: f.password, options: { data: { full_name: f.full_name, company: f.company }, emailRedirectTo: callback(next) } })
      : mode === "forgot" ? await db.auth.resetPasswordForEmail(f.email, { redirectTo: callback("/reset-password") })
      : await db.auth.updateUser({ password: f.password });
    if (error) { setError(error.message); setBusy(false); return; }
    if (mode === "forgot") setNotice("If an account exists for that address, a reset link is on its way.");
    else if (mode === "signup" && data && "session" in data && !data.session) setNotice("Check your email and click the confirmation link to finish.");
    else return location.assign(mode === "reset" ? "/app" : next);
    setBusy(false);
  }

  return (
    <main className="dots flex min-h-screen flex-col items-center justify-center bg-wash px-5 py-10">
      <Link href="/" className="mb-8"><Logo /></Link>
      <div className="card w-full max-w-[420px] !p-8 shadow-lg">
        <h1 className="h2 !text-[30px]">{COPY[mode].title}</h1>
        {!configured && <p role="alert" className="mt-4 rounded border border-[#b9808a] bg-[#f8eef0] p-3 text-[13.5px] text-risk">Accounts are unavailable: the Supabase environment variables are not set on this server.</p>}
        <form onSubmit={submit} className="mt-6 space-y-4">
          {mode === "signup" && <>
            <label className="block"><span className="label">Full name</span><input name="full_name" className="field" required maxLength={120} autoComplete="name" /></label>
            <label className="block"><span className="label">Company</span><input name="company" className="field" required maxLength={120} autoComplete="organization" /></label>
          </>}
          {mode !== "reset" && <label className="block"><span className="label">Work email</span><input name="email" type="email" className="field" required autoComplete="email" /></label>}
          {mode !== "forgot" && <label className="block"><span className="label">{mode === "reset" ? "New password" : "Password"}</span><input name="password" type="password" className="field" required minLength={mode === "login" ? 1 : 8} autoComplete={mode === "login" ? "current-password" : "new-password"} /></label>}
          {error && <p role="alert" className="text-[13.5px] text-risk">{error}</p>}
          {notice && <p role="status" className="text-[13.5px] text-ok">{notice}</p>}
          <button className="btn-primary w-full !py-2.5" disabled={busy || !configured}>{busy ? "Working…" : COPY[mode].cta}</button>
        </form>
        <div className="mt-5 flex justify-between text-[13.5px] text-accent">
          {mode === "login" ? <><Link href="/forgot-password">Forgot password?</Link><Link href="/signup">Create account</Link></> : <Link href="/login">Back to sign in</Link>}
        </div>
        {mode === "signup" && <p className="mt-4 text-[12.5px] text-faint">By continuing you accept the <Link href="/terms" className="underline">terms</Link> and <Link href="/privacy" className="underline">privacy policy</Link>.</p>}
      </div>
    </main>
  );
}
