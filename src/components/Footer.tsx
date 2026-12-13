import Link from "next/link";
import { compare, company, resources, roles, solutions, NAV, type NavLink } from "@/content/nav";
import { Logo } from "./Logo";

const Col = ({ title, links }: { title: string; links: NavLink[] }) => (
  <div>
    <p className="mb-5 text-[14px] font-semibold uppercase">{title}</p>
    <ul className="space-y-3">{links.map((l) => <li key={l.href}><Link href={l.href} className="text-[14px] text-muted hover:text-accent">{l.label}</Link></li>)}</ul>
  </div>
);

export function Footer() {
  const platform = NAV[0].columns.flatMap((c) => c.links);
  return (
    <footer className="bg-gradient-to-b from-white to-wash pt-16">
      <div className="wrap grid grid-cols-2 gap-8 md:grid-cols-3 lg:grid-cols-5">
        <Col title="Platform" links={platform} />
        <div className="space-y-8"><Col title="Solutions" links={solutions} /><Col title="Compare" links={compare} /></div>
        <div className="space-y-8"><Col title="By role" links={roles} /><Col title="Tools" links={[{ label: "ROI Calculator", href: "/roi-calculator" }, { label: "Ask RepTrace", href: "/ask-now" }]} /></div>
        <Col title="Resources" links={resources} />
        <Col title="Company" links={[...company, { label: "Sign In", href: "/login" }]} />
      </div>
      <div className="wrap mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-line py-8">
        <Logo />
        <Link href="/get-demo" className="btn-dark">Start your trace</Link>
      </div>
      <div className="wrap flex flex-wrap gap-5 pb-8 text-[12.5px] text-faint">
        <span>© {new Date().getFullYear()} RepTrace</span>
        <Link href="/privacy">Privacy Policy</Link><Link href="/terms">Terms and Conditions</Link><Link href="/privacy-management">Your data choices</Link>
      </div>
    </footer>
  );
}
