import Link from "next/link";
import { Check } from "./icons";

export function Faq({ items, title = "Common questions." }: { items: [string, string][]; title?: string }) {
  return (
    <section className="wrap py-24">
      <div className="mx-auto max-w-[800px]">
        <div className="mb-10 text-center"><span className="eyebrow">FAQ</span><h2 className="h2 mt-4">{title}</h2></div>
        {items.map(([q, a]) => (
          <details key={q} className="group border-b border-line">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-[18px]">{q}<span className="text-[22px] leading-none text-accent transition-transform group-open:rotate-45">+</span></summary>
            <p className="pb-6 text-[15.5px] leading-relaxed text-muted">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function Cta({ title = "Put AI on your pipeline today.", body = "Create a workspace, import your deals and see exactly where revenue is exposed. Every answer arrives with the records behind it." }: { title?: string; body?: string }) {
  return (
    <section className="wrap pb-6">
      <div className="dark-panel grid gap-10 rounded-3xl p-8 md:p-12 lg:grid-cols-[1.2fr_1fr] lg:items-center">
        <div><span className="eyebrow !border-accent !bg-accent/40 !text-white">Next step</span><h2 className="h-display mt-5">{title}</h2></div>
        <div>
          <p className="mb-6 text-[18px] text-white/75">{body}</p>
          <Link href="/signup" className="btn-primary !px-8 !py-3">Sign up</Link>
          <p className="mt-4 text-[13px] text-white/55">Free workspace. No card required.</p>
        </div>
      </div>
    </section>
  );
}

export function SectionHead({ eyebrow, title, body, risk }: { eyebrow?: string; title: string; body?: string; risk?: boolean }) {
  return (
    <div className="mx-auto mb-12 max-w-[1000px] text-center">
      {eyebrow && <span className={risk ? "eyebrow-risk" : "eyebrow"}>{eyebrow}</span>}
      <h2 className="h2 mt-5">{title}</h2>
      {body && <p className="lead mt-5">{body}</p>}
    </div>
  );
}

export function Tick({ children }: { children: React.ReactNode }) {
  return <li className="flex gap-3 border-t border-line py-3 text-[15.5px]"><Check className="mt-1 shrink-0 text-accent" />{children}</li>;
}

export function ProblemCards() {
  const cards = [
    { name: "Generic AI", tag: "Ungrounded", body: <p className="text-[17px] italic">&ldquo;Stalls usually mean a stakeholder has disengaged. Consider booking a check-in.&rdquo;</p>, foot: "Confident advice with no knowledge of your buyers, your history or what they did." },
    { name: "CRM fields", tag: "No cause", body: <dl className="space-y-2 text-[14px]">{[["Deal", "Halden expansion"], ["Stage", "Negotiation"], ["Close date", "Mar 31"], ["Next step", "Blank"]].map(([k, v]) => <div key={k} className="flex justify-between border-b border-line pb-1"><dt className="text-muted">{k}</dt><dd>{v}</dd></div>)}</dl>, foot: "Records what someone typed. Silent champions and missing signers never appear." },
    { name: "Spreadsheets", tag: "Stale", body: <div className="font-mono text-[12px]"><p className="overflow-hidden border-b border-line pb-2">fx =XLOOKUP(A4,Deals!A:A,Deals!F:F)</p>{[["Arvale", "Commit"], ["Brightmoor", "Commit"], ["Halden", "#REF!"]].map(([a, b]) => <p key={a} className="flex justify-between border-b border-line py-1.5"><span>{a}</span><span>{b}</span></p>)}<p className="pt-2 text-faint">Updated 9 days ago</p></div>, foot: "Accurate on the day it was built. The deal has moved since." },
  ];
  return (
    <div className="grid gap-8 md:grid-cols-3">
      {cards.map((c) => (
        <div key={c.name} className="reveal flex min-w-0 flex-col">
          <div className="mb-4 flex items-center justify-between"><h3 className="text-[23px]">{c.name}</h3><span className="eyebrow-risk">{c.tag}</span></div>
          <div className="min-h-[190px] rounded-xl border border-line p-5 shadow-sm">{c.body}</div>
          <p className="mt-4 text-[15px] text-muted">{c.foot}</p>
        </div>
      ))}
    </div>
  );
}

const Node = ({ t }: { t: string }) => <span className="overflow-hidden rounded-lg border border-pale2 bg-white px-1 py-2 text-center text-[11.5px] font-medium">{t}</span>;
const Lines = ({ n, up }: { n: number; up?: boolean }) => (
  <svg viewBox="0 0 300 40" className="h-10 w-full" preserveAspectRatio="none" aria-hidden>
    {Array.from({ length: n }, (_, i) => { const x = (300 / n) * (i + 0.5); return <path key={i} d={up ? `M150 0C150 25 ${x} 15 ${x} 40` : `M${x} 0C${x} 25 150 15 150 40`} fill="none" stroke="#b9c2cc" />; })}
  </svg>
);

export function FlowDiagram() {
  return (
    <div className="dots rounded-2xl border border-pale2 bg-white p-4 md:p-5">
      <div className="grid grid-cols-5 gap-2">{["CRM", "Email", "Calendar", "Meetings", "Calls"].map((t) => <Node key={t} t={t} />)}</div>
      <Lines n={5} />
      <div className="rounded-xl border border-line bg-white shadow-md">
        <div className="flex items-center justify-between border-b border-line px-4 py-2 text-[13px] font-bold">RepTrace AI<span className="chip">Illustration</span></div>
        <div className="p-4">
          <p className="ml-auto w-fit rounded-xl bg-[#eaf4f8] px-4 py-2 text-[13px] font-semibold">What happened to the Halden deal?</p>
          <div className="mt-3 rounded-xl border border-line p-4 text-[13.5px]">
            <p className="mb-2 flex justify-between"><span className="eyebrow-risk !px-2">Deal risk</span><span className="chip">Halden, Q1</span></p>
            <p><b>Priya Nair</b>, the champion, has not replied for <b>19 days</b>. Finance moved the review, which leaves <b>$180K of the expansion</b> without a date.</p>
            <p className="mt-3 flex flex-wrap gap-2 border-t border-line pt-3"><span className="chip">Meeting, Feb 3</span><span className="chip">Call, Feb 9</span><span className="chip">4 emails</span></p>
          </div>
        </div>
      </div>
      <Lines n={3} up />
      <div className="grid grid-cols-3 gap-2">
        {[["AI assistants", "MCP clients"], ["RepTrace app", "Deals and Ask"], ["Exports", "CSV reports"]].map(([a, b]) => (
          <div key={a} className="rounded-lg border border-pale2 bg-white p-3 text-center"><p className="text-[12px] font-semibold text-muted">{a}</p><p className="chip mt-2 inline-block">{b}</p></div>
        ))}
      </div>
    </div>
  );
}
