import Link from "next/link";
import { Cta, Faq, SectionHead } from "@/components/blocks";
import { Check } from "@/components/icons";
import { PAID, PLANS } from "@/lib/plans";

export const metadata = { title: "Pricing", description: "RepTrace plans at $47, $57 and $97 a month." };

const ROWS: [string, ...string[]][] = [
  ["Open deals", "5", "50", "250", "2,000"], ["AI answers a month", "10", "150", "600", "2,500"], ["Users", "1", "3", "10", "50"],
  ["Risk scoring and forecast", "Yes", "Yes", "Yes", "Yes"], ["CSV import", "Yes", "Yes", "Yes", "Yes"], ["CSV export", "No", "Yes", "Yes", "Yes"], ["MCP access", "No", "No", "Yes", "Yes"],
];

export default function Pricing() {
  return (
    <>
      <section className="dots bg-gradient-to-b from-white to-wash">
        <div className="wrap grid items-start gap-12 py-16 lg:grid-cols-2">
          <div>
            <span className="eyebrow">Pricing</span>
            <h1 className="h-display mt-8 !text-[40px] md:!text-[52px]">Flat monthly plans, <span className="text-accent">not a meter running.</span></h1>
            <p className="lead mt-8 max-w-[480px]">Choose by deal volume and AI capacity. Every plan runs the same scoring engine, so the numbers match at every size.</p>
            <Link href="/signup" className="btn-primary mt-10 !px-8 !py-3">Sign up</Link>
          </div>
          <div className="card !p-8 shadow-lg">
            <span className="eyebrow">Built for B2B teams</span>
            <h2 className="mt-3 text-[22px]">Scale to 50 users and 2,000 open deals</h2>
            <p className="mb-5 mt-2 text-[14.5px] text-muted">Every plan includes risk scoring, forecasting and cited AI answers. Start free and move up when pipeline volume demands it.</p>
            <Link href="/signup" className="btn-primary w-full !py-3">Sign up</Link>
          </div>
        </div>
      </section>

      <section id="plans" className="wrap scroll-mt-16 py-20">
        <SectionHead eyebrow="Plans" title="Three plans, priced by deal volume." body="Billed monthly through Stripe. Your workspace upgrades the moment Stripe confirms payment." />
        <div className="grid gap-5 md:grid-cols-3">
          {PAID.map((id) => {
            const p = PLANS[id];
            return (
              <div key={id} className={`card flex flex-col !p-8 ${id === "growth" ? "!border-accent shadow-lg" : ""}`}>
                <div className="flex items-center justify-between"><h3 className="text-[23px]">{p.name}</h3>{id === "growth" && <span className="eyebrow">Suggested</span>}</div>
                <p className="mt-2 text-[14.5px] text-muted">{p.blurb}</p>
                <p className="mt-6 font-serif text-[52px] font-light leading-none">${p.price}<span className="font-sans text-[15px] text-muted"> / month</span></p>
                <ul className="mb-8 mt-6 flex-1">{p.features.map((f) => <li key={f} className="border-t border-line py-2.5 text-[14.5px]"><Check className="mr-2 inline align-[-2px] text-accent" />{f}</li>)}</ul>
                <Link href={`/signup?next=${encodeURIComponent(`/app/billing?plan=${id}`)}`} className={id === "growth" ? "btn-primary !py-3" : "btn-outline !py-3"}>Sign up</Link>
              </div>
            );
          })}
        </div>
        <div className="mt-12 overflow-x-auto rounded-xl border border-pale2">
          <table className="w-full min-w-[560px] text-[14.5px]">
            <thead className="bg-wash"><tr><th className="px-5 py-3 text-left">Compare</th>{["Free", "Starter", "Growth", "Scale"].map((n) => <th key={n} className="px-5 py-3">{n}</th>)}</tr></thead>
            <tbody>{ROWS.map((r) => <tr key={r[0]} className="border-t border-line">{r.map((c, i) => <td key={i} className={`px-5 py-3 ${i ? "text-center" : "font-medium"}`}>{c}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </section>

      <section className="wrap py-16">
        <SectionHead eyebrow="How it works" title="Load the signal. Let the AI decide where to look." body="Three steps from first import to renewal." />
        <div className="grid gap-5 md:grid-cols-3">
          {[["Capture", "Import deals, contacts and activity. Scoring is included and unmetered."], ["Ask", "Each new AI answer uses one from your monthly allowance. Repeats on unchanged data are free."], ["Resize", "Outgrow a plan and move up. Nothing is back-billed."]].map(([t, b]) => (
            <div key={t} className="card dots !pt-24"><h3 className="text-[23px]">{t}</h3><p className="mt-3 text-muted">{b}</p></div>
          ))}
        </div>
      </section>

      <section className="wrap py-16">
        <div className="dark-panel rounded-3xl px-6 py-16 text-center">
          <h2 className="h2">What you are not charged for.</h2>
          <div className="mt-10 grid gap-4 md:grid-cols-3">{["Reading dashboards and scores", "Asking the same thing twice on unchanged data", "Going over a limit: we stop, we do not bill"].map((t) => <p key={t} className="rounded-xl border border-white/15 p-6 text-[17px]">{t}</p>)}</div>
        </div>
      </section>

      <Faq title="Questions, answered." items={[
        ["How do I upgrade?", "Sign in, open Billing and choose a plan. You pay on Stripe using the same email."],
        ["When does the plan switch on?", "When Stripe sends us a signed confirmation, usually within a minute. Returning to the site alone does not activate it."],
        ["What counts as an AI answer?", "One new question answered for your workspace."],
        ["What happens at the limit?", "New AI answers or new deals pause until the next month or an upgrade. Your data stays readable."],
        ["Can I cancel?", "Yes. The workspace returns to free limits when the subscription ends."],
        ["Do seats cost extra?", "No. Each plan includes a set number of users."],
      ]} />
      <Cta />
    </>
  );
}
