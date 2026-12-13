import { PageHero } from "@/components/Marketing";
import { Cta, Faq, SectionHead } from "@/components/blocks";
import { LeadForm } from "@/components/LeadForm";
export const metadata = { title: "About" };

const groups: { title: string; items: [string, string][] }[] = [
 {
  "title": "What we believe",
  "items": [
   [
    "Evidence first",
    "A statement about a deal should point to something that happened."
   ],
   [
    "Plain rules",
    "People act on scores they can read."
   ],
   [
    "Honest limits",
    "Software should say what it does not know and what it cannot do."
   ]
  ]
 },
 {
  "title": "How we work",
  "items": [
   [
    "Small surface",
    "Fewer features, each one working end to end."
   ],
   [
    "Your data, your exit",
    "Export and delete without asking us."
   ],
   [
    "Say it straight",
    "No invented logos, quotes or certifications."
   ]
  ]
 }
];

export default function Page() {
  return (
    <>
      <PageHero eyebrow="About" h1="Every pipeline review has one moment where nobody actually knows." lead="Someone asks why a deal moved, and the room offers theories. RepTrace exists to replace that moment with a record.">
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
