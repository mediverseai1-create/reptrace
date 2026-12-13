import Link from "next/link";
import { AskPanel, TypedQuestion, OutcomeTabs, RoleStack } from "@/components/home";
import { Cta, Faq, FlowDiagram, ProblemCards, SectionHead } from "@/components/blocks";
import { LeadForm } from "@/components/LeadForm";
import { HOME_TABS, HOME_STEPS, HOME_ROLES, HOME_FAQ, PRINCIPLES } from "@/content/home";

export default function Home() {
  return (
    <>
      <section className="wrap !px-2 lg:!px-2">
        <div className="landscape overflow-hidden rounded-b-[36px] px-3 pb-3 pt-10 md:px-10 md:pt-14">
          <div className="grid items-center gap-10 lg:grid-cols-[1.25fr_1fr]">
            <div className="max-w-[520px]">
              <h1 className="h1">Nothing about the deal stays hidden.</h1>
              <p className="lead mt-6">The real story of an account lives in inboxes and calls, not in dropdown fields.</p>
              <p className="lead mt-6">RepTrace files every email, call and meeting under the right person, account and deal, then shows the proof behind each thing it tells you.</p>
              <div className="mt-8"><LeadForm kind="demo" /></div>
              <p className="mt-3 text-[13px] text-muted">Or <Link href="/signup" className="font-semibold text-accent underline">start free</Link>, no card needed.</p>
            </div>
            <AskPanel />
          </div>
          <div className="mt-20 rounded-2xl bg-ink/90 px-5 py-4 text-white md:mt-28">
            <p className="flex flex-wrap justify-between gap-2 font-mono text-[12px] uppercase"><span>Bring your data from the tools you already run</span><Link href="/platform/partners-integrations" className="underline">How data gets in</Link></p>
            <ul className="mt-4 flex flex-wrap justify-between gap-x-6 gap-y-3 text-[17px] font-semibold text-white/80">
              {["CRM exports", "Email threads", "Call transcripts", "Meeting notes", "Calendar logs", "Spreadsheets", "MCP clients"].map((x) => <li key={x}>{x}</li>)}
            </ul>
          </div>
        </div>
      </section>

      <section className="wrap py-24">
        <SectionHead risk eyebrow="The problem" title="Ask why a deal is drifting and get three replies nobody can use."
          body="Most tools only see the CRM, and the CRM keeps a stage, a value and a date. What comes back sounds sure of itself, leaves out the important part, and no one can say where it came from." />
        <div className="mb-12 text-center"><TypedQuestion text="Why has the Halden deal stalled?" /></div>
        <ProblemCards />
        <p className="mt-12 text-center"><Link href="/platform/why-reptrace" className="font-medium text-accent">See what RepTrace does differently →</Link></p>
      </section>

      <section className="dark-panel mx-2 px-5 py-24 md:mx-3">
        <div className="mx-auto max-w-[1240px]">
          <div className="mb-12 text-center"><span className="eyebrow !bg-white !text-ink">Problems we solve</span><h2 className="h2 mx-auto mt-5 max-w-[960px]">What opens up when your AI has read the entire relationship.</h2></div>
          <OutcomeTabs tabs={HOME_TABS} />
        </div>
      </section>

      <section className="wrap py-24">
        <SectionHead eyebrow="How it works" title="Three moves take you from scattered conversations to an answer you can stand behind."
          body="You end up with a single honest record of each customer, readable by your team and by your AI. RepTrace takes in every interaction, interprets it and replies with the source attached." />
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            {HOME_STEPS.map((s) => (
              <div key={s.tag} className="reveal flex flex-col justify-center py-10 lg:min-h-[520px]">
                <p className="font-mono text-[13px] uppercase text-faint">{s.tag}</p>
                <h3 className="mt-4 text-[28px] leading-tight md:text-[32px]">{s.title}</h3>
                <p className="lead mt-4">{s.body}</p>
              </div>
            ))}
            <Link href="/platform/how-it-works" className="btn-primary">See how it works</Link>
          </div>
          <div className="lg:sticky lg:top-24 lg:self-start"><FlowDiagram /></div>
        </div>
      </section>

      <section className="wrap py-16">
        <SectionHead eyebrow="Roles & workflows" title="Made for each seat at the revenue table." body="Everyone reads the same facts, in the place they prefer to work." />
        <RoleStack roles={HOME_ROLES} />
      </section>

      <section className="wrap py-24">
        <SectionHead eyebrow="What we hold to" title="Rules the product will not break." body="RepTrace is new, so instead of borrowed praise here is what you can check for yourself on day one." />
        <div className="grid gap-5 md:grid-cols-3">
          {PRINCIPLES.map(([t, b]) => <blockquote key={t} className="card reveal"><p className="font-serif text-[24px] font-light leading-snug">{t}</p><p className="mt-4 text-[15px] text-muted">{b}</p></blockquote>)}
        </div>
        <p className="mt-8 text-center"><Link href="/customers" className="btn-outline">Explore use cases</Link></p>
      </section>

      <div className="bg-gradient-to-b from-white to-wash"><Faq items={HOME_FAQ} /></div>
      <Cta />
    </>
  );
}
