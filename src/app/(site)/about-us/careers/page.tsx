import { PageHero } from "@/components/Marketing";
import { Cta, Faq, SectionHead } from "@/components/blocks";
import { LeadForm } from "@/components/LeadForm";
export const metadata = { title: "Careers" };

const groups: { title: string; items: [string, string][] }[] = [
 {
  "title": "What we are building",
  "items": [
   [
    "Matching",
    "Getting each message to the right deal."
   ],
   [
    "Scoring",
    "Rules that are fair and legible."
   ],
   [
    "Answers",
    "Language models kept inside the facts."
   ]
  ]
 }
];

export default function Page() {
  return (
    <>
      <PageHero eyebrow="Careers" h1="Help build the record sales teams trust." lead="There are no open roles today. If the problem interests you, introduce yourself.">
        <div className="mx-auto mt-9 max-w-[460px] text-left"><LeadForm kind="careers" cta="Introduce me" extended={true} /></div>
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
