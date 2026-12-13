import { PageHero } from "@/components/Marketing";
import { Cta, Faq, SectionHead } from "@/components/blocks";
import { LeadForm } from "@/components/LeadForm";
export const metadata = { title: "Your data choices" };

const groups: { title: string; items: [string, string][] }[] = [];

export default function Page() {
  return (
    <>
      <PageHero eyebrow="Your data choices" h1="Ask for your data, or ask us to delete it." lead="Send the request from the address it concerns and say which you want.">
        <div className="mx-auto mt-9 max-w-[460px] text-left"><LeadForm kind="privacy" cta="Send request" extended={true} /></div>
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
