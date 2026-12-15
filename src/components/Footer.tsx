import Link from "next/link";
import { roles, solutions, type NavLink } from "@/content/nav";
import { Logo } from "./Logo";

const platform: NavLink[] = [
  { label: "Platform Overview", href: "/platform/overview" }, { label: "How It Works", href: "/platform/how-it-works" },
  { label: "MCP", href: "/platform/mcp" }, { label: "Trust & Security", href: "/platform/trust-security" },
];
const company: NavLink[] = [
  { label: "About", href: "/about-us" }, { label: "Pricing", href: "/pricing" }, { label: "Playbooks", href: "/resources" },
  { label: "Sign in", href: "/login" }, { label: "Sign up", href: "/signup" },
];

const Col = ({ title, links }: { title: string; links: NavLink[] }) => (
  <div>
    <p className="mb-4 text-[13px] font-semibold uppercase tracking-wide">{title}</p>
    <ul className="space-y-2.5">{links.map((l) => <li key={l.href}><Link href={l.href} className="text-[14px] text-muted hover:text-accent">{l.label}</Link></li>)}</ul>
  </div>
);

export function Footer() {
  return (
    <footer className="mt-10 border-t border-pale2 bg-gradient-to-b from-white to-wash pt-14">
      <div className="wrap grid grid-cols-2 gap-8 md:grid-cols-5">
        <div className="col-span-2 md:col-span-1">
          <Link href="/" aria-label="RepTrace home"><Logo size={28} /></Link>
          <p className="mt-4 max-w-[220px] text-[13.5px] text-muted">The AI revenue intelligence platform for B2B teams.</p>
        </div>
        <Col title="Platform" links={platform} />
        <Col title="Solutions" links={solutions} />
        <Col title="By role" links={roles.map((r) => ({ label: r.label, href: r.href }))} />
        <Col title="Company" links={company} />
      </div>
      <div className="wrap mt-12 flex flex-wrap gap-x-6 gap-y-2 border-t border-line py-6 text-[12.5px] text-faint">
        <span>© {new Date().getFullYear()} RepTrace</span>
        <Link href="/privacy" className="hover:text-accent">Privacy Policy</Link>
        <Link href="/terms" className="hover:text-accent">Terms of Service</Link>
      </div>
    </footer>
  );
}
