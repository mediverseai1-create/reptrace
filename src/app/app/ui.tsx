"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useActionState, useState } from "react";
import type { State } from "./actions";

const LINKS = [["/app", "Dashboard"], ["/app/deals", "Deals"], ["/app/risks", "Risk queue"], ["/app/forecast", "Forecast"], ["/app/accounts", "Accounts"], ["/app/contacts", "Contacts"], ["/app/ask", "Ask RepTrace"], ["/app/import", "Import data"], ["/app/reports", "Reports"], ["/app/billing", "Billing"], ["/app/settings", "Settings"]];

export function Nav() {
  const path = usePathname();
  return (
    <nav aria-label="App" className="flex gap-1 overflow-x-auto lg:flex-col">
      {LINKS.map(([href, label]) => {
        const active = href === "/app" ? path === href : path.startsWith(href);
        return <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`whitespace-nowrap rounded px-3 py-2 text-[14px] font-medium ${active ? "bg-pale text-accent" : "text-muted hover:bg-wash"}`}>{label}</Link>;
      })}
    </nav>
  );
}

export function ActionForm({ action, children, submit, className = "space-y-3" }: { action: (s: State, f: FormData) => Promise<State>; children: React.ReactNode; submit: string; className?: string }) {
  const [state, run, busy] = useActionState(action, null);
  return (
    <form action={run} className={className}>
      {children}
      <button className="btn-primary" disabled={busy}>{busy ? "Please wait" : submit}</button>
      {state?.error && <p role="alert" className="text-[13.5px] text-risk">{state.error}</p>}
      {state?.ok && <p role="status" className="text-[13.5px] text-ok">{state.ok}</p>}
      {state?.key && <code className="block break-all rounded border border-line bg-wash p-3 text-[12.5px]">{state.key}</code>}
      {state?.result && (
        <div role="status" className="rounded border border-line bg-wash p-3 text-[13.5px]">
          <p>{state.result.added} added, {state.result.updated} updated, {state.result.skipped} already present.</p>
          {state.result.errors.map((e) => <p key={e} className="text-risk">{e}</p>)}
        </div>
      )}
    </form>
  );
}

type Result = { answer: string; findings: { text: string; sources: string[] }[]; next_actions: string[]; missing: string; sources: { ref: string; label: string; dealId: string }[]; cached?: boolean };

export function AnswerView({ r }: { r: Result }) {
  return (
    <div className="space-y-3 text-[14.5px]">
      <p>{r.answer}</p>
      {r.findings.length > 0 && <ul className="space-y-2">{r.findings.map((f, i) => <li key={i} className="rounded border border-line px-3 py-2">{f.text} {f.sources.map((s) => <span key={s} className="chip ml-1">{s}</span>)}</li>)}</ul>}
      {r.next_actions.length > 0 && <div><p className="font-semibold">Next actions</p><ul className="list-disc pl-5">{r.next_actions.map((a) => <li key={a}>{a}</li>)}</ul></div>}
      {r.missing && <p className="text-muted"><b>Not in your data:</b> {r.missing}</p>}
      {r.sources.length > 0 && <div className="border-t border-line pt-3">{r.sources.map((s) => <p key={s.ref} className="text-[13px]"><span className="chip mr-2">{s.ref}</span><Link className="text-accent" href={`/app/deals/${s.dealId}`}>{s.label}</Link></p>)}</div>}
    </div>
  );
}

export function Ask({ dealId, suggestions }: { dealId?: string; suggestions: string[] }) {
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  async function ask(question: string) {
    if (question.trim().length < 3 || busy) return;
    setQ(question); setBusy(true); setError(""); setResult(null);
    const res = await fetch("/api/ask", { method: "POST", body: JSON.stringify({ question, dealId }) }).catch(() => null);
    const json = await res?.json().catch(() => null);
    if (res?.ok) setResult(json); else setError(json?.error ?? "Could not reach the server.");
    setBusy(false);
  }
  return (
    <div className="space-y-3">
      <form onSubmit={(e) => { e.preventDefault(); ask(q); }} className="flex gap-2">
        <input className="field" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask about your pipeline" aria-label="Question" maxLength={500} />
        <button className="btn-primary" disabled={busy}>{busy ? "Analyzing" : "Ask"}</button>
      </form>
      <div className="flex flex-wrap gap-2">{suggestions.map((s) => <button key={s} onClick={() => ask(s)} className="chip cursor-pointer hover:border-accent">{s}</button>)}</div>
      {error && <p role="alert" className="text-[13.5px] text-risk">{error}</p>}
      {result && <div aria-live="polite">{result.cached && <p className="chip mb-2 inline-block">Saved answer, no credit used</p>}<AnswerView r={result} /></div>}
    </div>
  );
}
