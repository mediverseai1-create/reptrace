import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MarketingPage } from "@/components/Marketing";
import { PLATFORM } from "@/content/platform";
import { SOLUTIONS } from "@/content/solutions";
import { COMPARE, ROLES } from "@/content/compare";

const PAGES = { ...PLATFORM, ...SOLUTIONS, ...COMPARE, ...ROLES };
type Props = { params: Promise<{ slug: string[] }> };
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(PAGES).map((k) => ({ slug: k.split("/") }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = PAGES[(await params).slug.join("/")];
  return page ? { title: page.title, description: page.lead } : {};
}

export default async function Page({ params }: Props) {
  const page = PAGES[(await params).slug.join("/")];
  if (!page) notFound();
  return <MarketingPage page={page} />;
}
