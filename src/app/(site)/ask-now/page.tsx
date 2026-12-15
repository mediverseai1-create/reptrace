import { PageHero } from "@/components/Marketing";
import { Cta } from "@/components/blocks";
import { Demo } from "./demo";
export const metadata = { title: "Ask RepTrace" };
export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").slice(0, 300);
  return (
    <>
      <PageHero eyebrow="Guide me" h1="Meet Trace." lead="See the kind of answer RepTrace gives, then try it on your own pipeline."><span /></PageHero>
      <section className="wrap py-12"><Demo key={q} initial={q} /></section>
      <Cta />
    </>
  );
}
