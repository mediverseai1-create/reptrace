import Link from "next/link";
import { notFound } from "next/navigation";
import { Cta } from "@/components/blocks";
import { ARTICLES } from "@/content/articles";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => ARTICLES.map((a) => ({ slug: a.slug }));
export async function generateMetadata({ params }: Props) {
  const slug = (await params).slug;
  const a = ARTICLES.find((x) => x.slug === slug);
  return { title: a?.title, description: a?.summary };
}
export default async function Page({ params }: Props) {
  const slug = (await params).slug;
  const a = ARTICLES.find((x) => x.slug === slug);
  if (!a) notFound();
  return (
    <>
      <article className="mx-auto max-w-[760px] px-5 py-20">
        <span className="eyebrow">{a.type}</span>
        <h1 className="h-display mt-5 !text-[40px] md:!text-[52px]">{a.title}</h1>
        <p className="lead mt-5">{a.summary}</p>
        {a.body.map(([h, t]) => <section key={h} className="mt-10"><h2 className="text-[23px]">{h}</h2><p className="mt-3 text-[16.5px] leading-relaxed text-muted">{t}</p></section>)}
        <p className="mt-12"><Link href="/resources" className="text-accent underline">All playbooks</Link></p>
      </article>
      <Cta />
    </>
  );
}
