import { PageHero } from "@/components/Marketing";
import { Cta, Faq, SectionHead } from "@/components/blocks";
import { LeadForm } from "@/components/LeadForm";
export const metadata = { title: "Newsletter" };

const groups: { title: string; items: [string, string][] }[] = [];

export default function Page() {
  return (
    <>
      <PageHero eyebrow="Newsletter" h1="One useful note about pipeline, now and then." lead="Practical ideas on deal risk and forecasting. Unsubscribe whenever you like.">
        <div className="mx-auto mt-9 max-w-[460px] text-left"><LeadForm kind="newsletter" cta="Subscribe" extended={false} /></div>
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
