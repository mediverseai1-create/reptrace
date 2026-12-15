import Link from "next/link";
import { PageHero } from "@/components/Marketing";
import { Cta, Faq, SectionHead } from "@/components/blocks";
export const metadata = { title: "Pipeline health guide" };
const sections: { title: string; items: [string, string][] }[] = [
  { title: "The checks that matter", items: [["Recency", "When did the buyer last do anything?"], ["Breadth", "How many people are engaged this month?"], ["Authority", "Is the signer identified and active?"]] },
  { title: "Review versus inspection", items: [["A review", "Walks the list and hears updates."], ["An inspection", "Tests each claim against activity."], ["The difference", "Inspection ends with a changed plan."]] },
  { title: "Know what to do next", items: [["Gone quiet", "Ask a specific question with a date."], ["Single-threaded", "Request an introduction."], ["Date passed", "Re-agree the timeline or close it out."]] },
];
export default function Page() {
  return (
    <>
      <PageHero eyebrow="Guide" h1="The pipeline health guide." lead="How to tell a healthy opportunity from one that only looks healthy, and what to do about the difference." />
      {sections.map((g) => (
        <section key={g.title} className="wrap py-14">
          <SectionHead title={g.title} />
          <div className="grid gap-5 md:grid-cols-3">{g.items.map(([t, b]) => <div key={t} className="card"><h3 className="text-[20px]">{t}</h3><p className="mt-3 text-muted">{b}</p></div>)}</div>
        </section>
      ))}
      <p className="text-center"><Link href="/resources/twenty-minute-pipeline-review" className="font-medium text-accent underline">Continue with the twenty-minute pipeline review</Link></p>
      <Faq items={[["What is a good health score?", "In RepTrace, 70 and above is healthy, 45 to 69 is watch and below 45 is at risk."], ["How often should we inspect?", "Weekly for late-stage deals."], ["Can a healthy deal still slip?", "Yes. A score reflects recorded signals, not the future."]]} />
      <Cta />
    </>
  );
}
