import { PageHero } from "@/components/Marketing";
import { Cta, Faq, SectionHead } from "@/components/blocks";
import { LeadForm } from "@/components/LeadForm";
export const metadata = { title: "Book a demo" };

const groups: { title: string; items: [string, string][] }[] = [
 {
  "title": "In the walkthrough",
  "items": [
   [
    "Your question",
    "We start from the deal you are worried about."
   ],
   [
    "The evidence",
    "See the records and rules behind the answer."
   ],
   [
    "The fit",
    "An honest view on whether RepTrace suits your team."
   ]
  ]
 }
];

export default function Page() {
  return (
    <>
      <PageHero eyebrow="Book a demo" h1="This is the part of your pipeline you have not been seeing." lead="Leave your work email and the question that bothers you most. You can also start free right away.">
        <div className="mx-auto mt-9 max-w-[460px] text-left"><LeadForm kind="demo" cta="Request demo" extended={true} /></div>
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
