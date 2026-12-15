"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Arrow, Plus } from "./icons";

const QUESTIONS = [
  { q: "Which commit deals are weaker than the forecast assumes?", a: "Two commit deals have had no buyer reply in over two weeks, and one has no signer identified. Together they carry the largest share of the health-adjusted gap." },
  { q: "What is driving the gap to plan?", a: "Most of the gap sits in late-stage deals with a single active buyer contact. Adding a second engaged contact is the fastest lever." },
  { q: "Where is new pipeline coming from?", a: "Expansion at existing accounts, led by those where a second department joined recent meetings." },
  { q: "Which key accounts have gone quiet?", a: "Three accounts had weekly contact last quarter and have sent nothing inbound in 30 days." },
];

export function AskPanel() {
  const [i, setI] = useState(0);
  return (
    <div className="rounded-2xl border border-pale2 bg-white/90 shadow-xl">
      <p className="border-b border-line px-6 py-5 text-[18px] text-muted">Ask RepTrace about your pipeline.</p>
      <div className="space-y-1 p-3">
        {QUESTIONS.map((x, n) => (
          <div key={x.q}>
            <button type="button" onClick={() => setI(n)} aria-expanded={i === n}
              className={`flex w-full cursor-pointer items-center justify-between gap-4 rounded-lg px-3 py-2 text-left text-[15px] hover:bg-[#eaf4f8] ${i === n ? "bg-[#eaf4f8] text-accent" : ""}`}>
              <span>{x.q}</span><Arrow className="shrink-0" />
            </button>
            {i === n && <p className="px-3 py-2 text-[13.5px] text-muted"><span className="chip mr-2">Illustration</span>{x.a}</p>}
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-3 text-[13px] text-muted">
        <span>Your own deals, answered with sources.</span>
        <Link href="/signup" className="btn-primary !py-1.5">Sign up</Link>
      </div>
    </div>
  );
}

export function TypedQuestion({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(text.length);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let t: ReturnType<typeof setInterval>;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect(); setN(0);
      t = setInterval(() => setN((v) => { if (v >= text.length) clearInterval(t); return Math.min(v + 1, text.length); }), 40);
    });
    if (ref.current) io.observe(ref.current);
    return () => { io.disconnect(); clearInterval(t); };
  }, [text]);
  return (
    <span ref={ref} className="inline-flex max-w-full items-center gap-3 rounded-full border border-line py-2 pl-2 pr-5 text-[16px] text-muted shadow-sm">
      <span className="chip !rounded-full !px-4 !py-1 uppercase">Asked</span>
      <span aria-label={text} className={n < text.length ? "caret" : ""}>{text.slice(0, n)}</span>
    </span>
  );
}

export type Tab = { label: string; theme: string; title: string; body: string; ask: string; answer: string; points: string[]; href: string };
export function OutcomeTabs({ tabs }: { tabs: Tab[] }) {
  const [i, setI] = useState(0);
  const t = tabs[i];
  return (
    <>
      <div role="tablist" className="mx-auto flex w-fit max-w-full flex-col gap-1 rounded border border-white/20 bg-white/5 p-3 sm:flex-row">
        {tabs.map((x, n) => (
          <button role="tab" aria-selected={i === n} key={x.label} onClick={() => setI(n)} style={i === n ? { background: x.theme } : undefined}
            className="cursor-pointer rounded px-4 py-2.5 text-[17px] font-medium">{x.label}</button>
        ))}
      </div>
      <div role="tabpanel" className="mt-16 grid items-start gap-10 lg:grid-cols-2">
        <div>
          <h3 className="text-[28px] leading-tight md:text-[37px]">{t.title}</h3>
          <p className="mt-5 text-[17px] text-white/75">{t.body}</p>
          <Link href={t.href} className="mt-7 inline-flex items-center gap-2 border-b border-white/60 pb-0.5 text-[15px] font-medium">{t.label}<Arrow /></Link>
        </div>
        <div className="space-y-4">
          <p className="ml-auto w-fit max-w-[420px] rounded-full bg-white/10 px-6 py-3 text-right text-[16px]">{t.ask}</p>
          <div className="rounded-2xl border border-white/15 bg-white/5 p-6">
            <p className="font-mono text-[11px] uppercase text-white/50">Illustrative answer</p>
            <p className="mt-2 text-[16px]">{t.answer}</p>
            <ul className="mt-4 space-y-2">{t.points.map((p) => <li key={p} className="rounded border border-white/10 px-3 py-2 text-[14px] text-white/80">{p}</li>)}</ul>
          </div>
        </div>
      </div>
    </>
  );
}

export function RoleStack({ roles }: { roles: { name: string; line: string; points: string[]; href: string; demo: string }[] }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="space-y-4">
      {roles.map((r, i) => (
        <div key={r.name} className="waves overflow-hidden rounded-3xl text-white">
          <button onClick={() => setOpen(i)} aria-expanded={open === i} className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-5 text-left">
            <span className="font-mono text-[12px] uppercase tracking-wider">{r.name}</span>
            {open !== i && <><span className="hidden text-[18px] md:block">{r.line}</span><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/40"><Plus /></span></>}
          </button>
          {open === i && (
            <div className="grid gap-8 px-5 pb-10 lg:grid-cols-[300px_1fr] lg:gap-14">
              <div>
                <h3 className="text-[23px] italic leading-tight">{r.line}</h3>
                {r.points.map((p) => <p key={p} className="mt-4 border-t border-white/20 pt-3 text-[14px] text-white/85">{p}</p>)}
                <Link href={r.href} className="mt-5 inline-flex items-center gap-2 border-b border-white/60 pb-0.5 text-[14px] font-medium">{r.name}<Arrow /></Link>
              </div>
              <div className="self-start rounded-2xl border-8 border-[#2c0f1d] bg-[#b9a9ae] text-ink">
                <p className="border-b border-black/10 px-5 py-2 text-[12px] font-semibold">MCP assistant, connected to RepTrace</p>
                <div className="min-h-[190px] space-y-3 p-6 text-[13px]">
                  <p className="ml-auto w-fit max-w-[300px] rounded-xl bg-[#c99aa9] px-4 py-3">{r.demo}</p>
                  <p className="w-fit max-w-[360px] rounded-xl bg-white/70 px-4 py-3">Ranked by open value, with the last touch and the triggering rule beside each deal. <span className="chip">Illustration</span></p>
                </div>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
