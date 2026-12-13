import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main>{children}</main>
      <Footer />
      <Link href="/ask-now" className="fixed bottom-5 right-5 z-40 rounded-full bg-navy px-6 py-4 text-[14px] font-semibold text-white shadow-xl">Ask Trace</Link>
    </>
  );
}
