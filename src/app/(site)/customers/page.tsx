import { PageHero } from "@/components/Marketing";
import { Cta, Faq, SectionHead } from "@/components/blocks";
import { LeadForm } from "@/components/LeadForm";
export const metadata = { title: "Use cases" };

const groups: { title: string; items: [string, string][] }[] = [
 {
  "title": "Illustrative scenarios",
  "items": [
   [
    "The founder-led pipeline",
    "Twelve open deals, all in one head. Importing them exposes four with no next step."
   ],
   [
    "The growing sales team",
    "A manager replaces the status round with the risk queue and coaches on the three largest gaps."
   ],
   [
    "The operations clean-up",
    "Two CRM exports are combined and missing buying roles are listed by owner."
   ]
  ]
 },
 {
  "title": "Where it pays off",
  "items": [
   [
    "Before the forecast call",
    "Compare weighted and adjusted totals."
   ],
   [
    "Account handover",
    "A dated timeline instead of a long call."
   ],
   [
    "Renewal season",
    "Spot accounts with nothing inbound."
   ]
  ]
 }
];

export default function Page() {
  return (
    <>
      <PageHero eyebrow="Use cases" h1="What teams do with RepTrace." lead="RepTrace is new and has no published customer stories yet. These are worked scenarios, not testimonials.">
        <span />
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
