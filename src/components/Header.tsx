"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { NAV } from "@/content/nav";
import { Chevron, Close, MenuIcon } from "./icons";
import { Logo } from "./Logo";

export function Header() {
  const [open, setOpen] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const path = usePathname();
  useEffect(() => { setOpen(null); setMobile(false); }, [path]);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, []);
  const group = NAV.find((g) => g.label === open);

  return (
    <header className="sticky top-0 z-50 border-b border-pale2 bg-white" onMouseLeave={() => setOpen(null)}>
      <div className="wrap flex h-[58px] items-center justify-between lg:!px-[73px]">
        <div className="flex items-center gap-3 xl:gap-8">
          <Link href="/" aria-label="RepTrace home"><Logo size={28} /></Link>
          <nav className="hidden items-center gap-1 lg:flex">
            {NAV.map((g) => (
              <button key={g.label} aria-expanded={open === g.label} onMouseEnter={() => setOpen(g.label)} onClick={() => setOpen(g.label)}
                className={`flex cursor-pointer items-center gap-1.5 whitespace-nowrap px-2 py-2 text-[13.5px] font-medium xl:px-3 ${open === g.label ? "text-accent" : ""}`}>
                {g.label}<Chevron className={`transition-transform ${open === g.label ? "rotate-180" : ""}`} />
              </button>
            ))}
          </nav>
        </div>
        <div className="hidden items-center gap-1 whitespace-nowrap lg:flex xl:gap-3" onMouseEnter={() => setOpen(null)}>
          <Link href="/pricing" className="px-3 text-[14px] font-medium text-accent">Pricing</Link>
          <Link href="/login" className="px-3 text-[14px] font-medium">Sign in</Link>
          <Link href="/signup" className="btn-primary !py-1.5">Sign up</Link>
        </div>
        <button className="p-2 lg:hidden" aria-label="Menu" aria-expanded={mobile} onClick={() => setMobile(!mobile)}>{mobile ? <Close /> : <MenuIcon />}</button>
      </div>

      {group && (
        <div className="absolute inset-x-0 top-full hidden border-b border-pale2 bg-white shadow-lg lg:block">
          <div className="wrap flex justify-between gap-8 py-8 lg:!px-[53px]">
            <div className="flex min-w-0 gap-10">
              {group.columns.map((c, i) => (
                <div key={i} className="w-[320px] min-w-0">
                  <p className="mb-4 h-4 font-mono text-[13px] uppercase text-faint">{c.title}</p>
                  {c.links.map((l) => (
                    <Link key={l.href} href={l.href} className="group mb-2 block rounded px-2 py-1 hover:bg-wash">
                      <span className="text-[14px] font-medium group-hover:text-accent">{l.label}</span>
                      {l.desc && <span className="block text-[12.5px] leading-snug text-muted">{l.desc}</span>}
                    </Link>
                  ))}
                </div>
              ))}
            </div>
            <Link href={group.feature.href} className="hidden w-[385px] shrink-0 self-start rounded-lg bg-[#e9f2f7] p-3 xl:block">
              <span className="waves flex h-[170px] flex-col justify-between rounded-lg p-4 text-white">
                <span className="font-mono text-[11px] uppercase">{group.feature.kicker}</span>
                <span className="font-serif text-[25px] font-light leading-tight">{group.feature.title}</span>
              </span>
              <span className="mt-3 block text-[13.5px] font-medium text-muted">{group.feature.body}</span>
            </Link>
          </div>
        </div>
      )}

      {mobile && (
        <nav className="absolute inset-x-0 top-full max-h-[calc(100dvh-58px)] overflow-y-auto border-b border-pale2 bg-white px-5 py-4 lg:hidden">
          {NAV.map((g) => (
            <details key={g.label} className="border-b border-line">
              <summary className="cursor-pointer py-3 font-medium">{g.label}</summary>
              {g.columns.flatMap((c) => c.links).map((l) => <Link key={l.href} href={l.href} className="block py-2 pl-3 text-[15px] text-muted">{l.label}</Link>)}
            </details>
          ))}
          <Link href="/pricing" className="block border-b border-line py-3 font-medium">Pricing</Link>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Link href="/login" className="btn-outline">Sign in</Link>
            <Link href="/signup" className="btn-primary">Sign up</Link>
          </div>
        </nav>
      )}
    </header>
  );
}
