import Link from "next/link";
import { getWorkspace } from "@/lib/workspace";
import { loadPipeline } from "@/lib/pipeline";
import { isOpen } from "@/lib/scoring";
import { Title, usd } from "../parts";

export default async function Reports() {
  const { db, org, plan } = await getWorkspace();
  const p = await loadPipeline(db, org.id);
  const open = p.deals.filter(isOpen);
  const gaps = [
    ["No next step", open.filter((d) => !d.next_step.trim())],
    ["No close date", open.filter((d) => !d.close_date)],
    ["No economic buyer", open.filter((d) => !p.contacts.some((c) => c.account_id === d.account_id && c.buying_role === "economic_buyer"))],
    ["No activity at all", open.filter((d) => p.scores.get(d.id)!.last === null)],
  ] as const;
  return (
    <>
      <Title sub="Data quality and exports.">Reports</Title>
      <div className="grid gap-4 sm:grid-cols-2">
        {gaps.map(([label, list]) => (
          <section key={label} className="card">
            <h2 className="font-semibold">{label} <span className="chip">{list.length}</span></h2>
            <p className="text-[13px] text-muted">{usd(list.reduce((n, d) => n + Number(d.amount), 0))} of open value</p>
            <ul className="mt-2 text-[13.5px]">{list.slice(0, 8).map((d) => <li key={d.id}><Link className="text-accent" href={`/app/deals/${d.id}`}>{p.accountName.get(d.account_id)} · {d.name}</Link></li>)}</ul>
          </section>
        ))}
      </div>
      <section className="card mt-5">
        <h2 className="font-semibold">Export</h2>
        {plan.id === "free" ? <p className="mt-2 text-[14px] text-muted">CSV export is part of paid plans. <Link className="text-accent underline" href="/app/billing">Upgrade</Link></p>
          : <div className="mt-3 flex flex-wrap gap-3"><a className="btn-primary" href="/api/export?type=deals">Deals with scores</a><a className="btn-outline" href="/api/export?type=activities">Activity log</a></div>}
      </section>
    </>
  );
}
