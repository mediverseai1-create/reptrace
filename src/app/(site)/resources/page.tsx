import Link from "next/link";
import { PageHero } from "@/components/Marketing";
import { Cta } from "@/components/blocks";
import { ARTICLES } from "@/content/articles";
export const metadata = { title: "Playbooks & frameworks" };

export default function Page() {
  return (
    <>
      <PageHero eyebrow="Playbooks & frameworks" h1="Working documents for better pipeline reviews." lead="Templates and guides you can use this week, with or without RepTrace."><span /></PageHero>
      <section className="wrap grid gap-5 py-16 md:grid-cols-3">
        {ARTICLES.filter((a) => a.type === "Playbook").map((a) => (
          <Link key={a.slug} href={`/resources/${a.slug}`} className="card !p-0 overflow-hidden hover:border-accent">
            <div className="waves h-40" />
            <div className="p-6"><span className="chip">{a.type}</span><h2 className="mt-3 text-[20px] leading-snug">{a.title}</h2><p className="mt-2 text-[14.5px] text-muted">{a.summary}</p></div>
          </Link>
        ))}
      </section>
      <Cta />
    </>
  );
}
