"use client";
import { useState } from "react";

export function LeadForm({ kind, cta = "Get a demo", extended = false, dark = false }: { kind: string; cta?: string; extended?: boolean; dark?: boolean }) {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setState("busy"); setError("");
    const res = await fetch("/api/leads", { method: "POST", body: JSON.stringify({ kind, ...data }) }).catch(() => null);
    if (res?.ok) return setState("done");
    setError((await res?.json().catch(() => null))?.error ?? "Could not send. Check your connection and try again.");
    setState("idle");
  }
  if (state === "done") return <p role="status" className={`rounded border border-pale2 p-4 text-[15px] ${dark ? "text-white" : "text-ok"}`}>Thanks. We have your details.</p>;
  const field = `field ${dark ? "!bg-white/10 !text-white !border-white/20" : ""}`;
  return (
    <form onSubmit={submit} className="w-full">
      {extended && (
        <div className="mb-3 grid gap-3">
          <input name="name" className={field} placeholder="Your name" aria-label="Your name" maxLength={120} />
          <textarea name="message" className={field} rows={4} placeholder="What would you like to know?" aria-label="Message" maxLength={4000} />
        </div>
      )}
      <div className="flex max-w-[460px] flex-col gap-2 sm:flex-row sm:gap-0">
        <input name="email" type="email" required className={`${field} sm:rounded-r-none`} placeholder="Work email" aria-label="Work email" />
        <button disabled={state === "busy"} className={`${dark ? "btn-primary" : "btn-dark"} shrink-0 !px-5 sm:rounded-l-none`}>{state === "busy" ? "Sending…" : cta}</button>
      </div>
      {error && <p role="alert" className="mt-2 text-[13px] text-[#c0505f]">{error}</p>}
    </form>
  );
}
