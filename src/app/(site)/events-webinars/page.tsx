import { PageHero } from "@/components/Marketing";
import { Cta, Faq, SectionHead } from "@/components/blocks";
import { LeadForm } from "@/components/LeadForm";
export const metadata = { title: "Webinars & events" };

const groups: { title: string; items: [string, string][] }[] = [
 {
  "title": "Self-run sessions",
  "items": [
   [
    "Pipeline review reset",
    "Twenty minutes. See the playbook of the same name."
   ],
   [
    "Buying group clinic",
    "Map the signer and champion on your five largest deals."
   ],
   [
    "Forecast teardown",
    "Explain the gap between weighted and adjusted totals."
   ]
  ]
 }
];

export default function Page() {
  return (
    <>
      <PageHero eyebrow="Webinars & events" h1="Working sessions for revenue teams." lead="No live dates are scheduled. Leave your email to hear when one is, or run a session yourself from the guides below.">
        <div className="mx-auto mt-9 max-w-[460px] text-left"><LeadForm kind="events" cta="Keep me posted" extended={false} /></div>
      </PageHero>
      {groups.map((g) => (
        <section key={g.title} className="wrap py-16">
          <SectionHead title={g.title} />
          <div className="grid gap-5 md:grid-cols-3">{g.items.map(([t, b]) => <div key={t} className="card reveal"><h3 className="text-[20px]">{t}</h3><p className="mt-3 text-[15px] leading-relaxed text-muted">{b}</p></div>)}</div>
        </section>
      ))}
      
      <Cta />
    </>
  );
}
