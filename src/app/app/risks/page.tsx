import Link from "next/link";
import { getWorkspace } from "@/lib/workspace";
import { loadPipeline } from "@/lib/pipeline";
import { isOpen } from "@/lib/scoring";
import { Empty, Health, Title, usd } from "../parts";

export default async function Risks({ searchParams }: { searchParams: Promise<{ code?: string }> }) {
  const { code = "" } = await searchParams;
  const { db, org } = await getWorkspace();
  const p = await loadPipeline(db, org.id);
  const open = p.deals.filter((d) => isOpen(d) && p.scores.get(d.id)!.risks.length);
  const codes = new Map(open.flatMap((d) => p.scores.get(d.id)!.risks.map((r) => [r.code, r.label] as const)));
  const list = open.filter((d) => !code || p.scores.get(d.id)!.risks.some((r) => r.code === code))
    .sort((a, b) => Number(b.amount) * (100 - p.scores.get(b.id)!.health) - Number(a.amount) * (100 - p.scores.get(a.id)!.health));
  return (
    <>
      <Title sub="Ordered by value at stake: amount weighted by lost health.">Risk queue</Title>
      <div className="mb-4 flex flex-wrap gap-2">
        <Link href="/app/risks" className={`chip ${!code ? "!border-accent !text-accent" : ""}`}>All</Link>
        {[...codes].map(([c, l]) => <Link key={c} href={`/app/risks?code=${c}`} className={`chip ${code === c ? "!border-accent !text-accent" : ""}`}>{l}</Link>)}
      </div>
      {!list.length && <Empty>No open risks to show.</Empty>}
      <div className="space-y-3">
        {list.map((d) => { const s = p.scores.get(d.id)!; return (
          <Link key={d.id} href={`/app/deals/${d.id}`} className="card block !p-4 hover:border-accent">
            <div className="flex flex-wrap items-center justify-between gap-2"><p><b>{p.accountName.get(d.account_id)}</b> · {d.name} · {usd(d.amount)}</p><Health s={s} /></div>
            <ul className="mt-2 text-[13.5px] text-muted">{s.risks.map((r) => <li key={r.code}>⚠ {r.detail}</li>)}</ul>
          </Link>); })}
      </div>
    </>
  );
}
