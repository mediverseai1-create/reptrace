import Link from "next/link";
import type { PageData, Section } from "@/content/types";
import { Cta, Faq, FlowDiagram, ProblemCards, SectionHead } from "./blocks";

export function PageHero({ eyebrow, h1, lead, children }: { eyebrow: string; h1: string; lead: string; children?: React.ReactNode }) {
  return (
    <section className="dots bg-gradient-to-b from-white to-wash">
      <div className="wrap py-20 text-center md:py-28">
        <span className="eyebrow">{eyebrow}</span>
        <h1 className="h-display mx-auto mt-6 max-w-[980px] !text-[40px] md:!text-[58px]">{h1}</h1>
        <p className="lead mx-auto mt-6 max-w-[720px]">{lead}</p>
        {children ?? (
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Link href="/get-demo" className="btn-primary !px-6 !py-3">Book a demo</Link>
            <Link href="/signup" className="btn-outline !px-6 !py-3">Start free</Link>
          </div>
        )}
      </div>
    </section>
  );
}

function AnswerMock({ ask, answer }: { ask: string; answer: string }) {
  return (
    <div className="dots rounded-2xl border border-pale2 p-6 md:p-10">
      <div className="rounded-xl border border-line bg-white p-5 shadow-md">
        <p className="ml-auto w-fit rounded-xl bg-[#eaf4f8] px-4 py-2 text-[14px] font-semibold">{ask}</p>
        <div className="mt-4 rounded-xl border border-line p-4 text-[14.5px]">
          <span className="chip">Sample answer</span>
          <p className="mt-3">{answer}</p>
        </div>
      </div>
    </div>
  );
}

function Block({ s }: { s: Section }) {
  if (s.kind === "problem") return <section className="wrap py-20"><SectionHead risk eyebrow={s.eyebrow} title={s.title} body={s.body} /><ProblemCards /></section>;
  if (s.kind === "split") return (
    <section className="wrap py-20">
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <div className={`reveal ${s.flip ? "lg:order-2" : ""}`}>
          {s.eyebrow && <span className="eyebrow">{s.eyebrow}</span>}
          <h2 className="h2 mt-5">{s.title}</h2>
          <p className="lead mt-5">{s.body}</p>
          <ul className="mt-6">{s.points.map((p) => <li key={p} className="border-t border-line py-3 text-[15.5px]"><span className="mr-3 text-accent">✓</span>{p}</li>)}</ul>
        </div>
        {s.visual === "flow" ? <FlowDiagram /> : s.visual === "answer" ? <AnswerMock ask={s.ask!} answer={s.answer!} /> : <div className="waves h-[380px] rounded-3xl" role="presentation" />}
      </div>
    </section>
  );
  if (s.kind === "table") return (
    <section className="wrap py-20">
      <SectionHead eyebrow={s.eyebrow} title={s.title} body={s.body} />
      <div className="overflow-x-auto rounded-xl border border-pale2">
        <table className="w-full min-w-[560px] text-left text-[15px]">
          <thead className="bg-wash"><tr>{s.head.map((h) => <th key={h} className="px-5 py-4 font-semibold">{h}</th>)}</tr></thead>
          <tbody>{s.rows.map((r) => <tr key={r[0]} className="border-t border-line">{r.map((c, i) => <td key={i} className={`px-5 py-4 ${i === 0 ? "font-medium" : "text-muted"} ${i === r.length - 1 ? "bg-[#eaf4f8]/60 !text-ink" : ""}`}>{c}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </section>
  );
  if (s.kind === "dark") return (
    <section className="wrap py-10">
      <div className="dark-panel rounded-3xl px-6 py-16 md:px-12">
        <div className="text-center">{s.eyebrow && <span className="eyebrow !bg-white !text-ink">{s.eyebrow}</span>}<h2 className="h2 mt-5">{s.title}</h2><p className="mt-4 text-white/70">{s.body}</p></div>
        <div className="mt-10 grid gap-4 md:grid-cols-3">{s.items.map(([t, b]) => <div key={t} className="rounded-xl border border-white/15 bg-white/5 p-6"><h3 className="text-[19px]">{t}</h3><p className="mt-2 text-[14.5px] text-white/70">{b}</p></div>)}</div>
      </div>
    </section>
  );
  const cols = s.kind === "questions" ? "md:grid-cols-2" : s.items.length % 4 === 0 ? "md:grid-cols-2 lg:grid-cols-4" : s.items.length === 5 ? "md:grid-cols-2 lg:grid-cols-5" : "md:grid-cols-3";
  return (
    <section className="wrap py-20">
      <SectionHead eyebrow={s.eyebrow} title={s.title} body={s.body} />
      <div className={`grid gap-5 ${cols}`}>
        {s.items.map(([t, b], i) => (
          <div key={t} className={`card reveal ${s.kind === "steps" ? "dots" : ""}`}>
            {s.kind === "steps" && <p className="mb-10 font-mono text-[12px] text-accent">{String(i + 1).padStart(2, "0")}</p>}
            <h3 className="text-[20px] leading-snug">{t}</h3>
            <p className="mt-3 text-[15px] leading-relaxed text-muted">{b}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Related({ items, title = "See what else RepTrace can do." }: { items: NonNullable<PageData["related"]>; title?: string }) {
  return (
    <section className="wrap py-16">
      <SectionHead title={title} />
      <div className="grid gap-5 md:grid-cols-3">
        {items.map((r) => <Link key={r.href} href={r.href} className="card hover:border-accent"><h3 className="text-[19px]">{r.label} →</h3><p className="mt-2 text-[14.5px] text-muted">{r.desc}</p></Link>)}
      </div>
    </section>
  );
}

export function MarketingPage({ page }: { page: PageData }) {
  return (
    <>
      <PageHero eyebrow={page.eyebrow} h1={page.h1} lead={page.lead} />
      {page.sections.map((s, i) => <Block key={i} s={s} />)}
      {page.faq && <Faq items={page.faq} title="Questions, answered." />}
      {page.related && <Related items={page.related} />}
      <Cta title={page.cta} />
    </>
  );
}
