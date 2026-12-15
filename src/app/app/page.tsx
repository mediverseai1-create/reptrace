import Link from "next/link";
import { getWorkspace } from "@/lib/workspace";
import { loadPipeline } from "@/lib/pipeline";
import { forecast, isOpen } from "@/lib/scoring";
import { loadSample } from "./actions";
import { DealTable, Empty, Stat, Title, usd } from "./parts";

export default async function Dashboard() {
  const { db, org, plan } = await getWorkspace();
  const p = await loadPipeline(db, org.id);
  if (!p.deals.length) return (
    <>
      <Title sub="Your pipeline appears here once deals are loaded.">Dashboard</Title>
      <Empty>
        <p className="text-[18px] text-ink">Add your first deals to see health scores and risks.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/app/import" className="btn-primary">Import a CSV</Link>
          <Link href="/app/deals" className="btn-outline">Add a deal by hand</Link>
          <form action={loadSample}><button className="btn-outline">Load labelled sample data</button></form>
        </div>
      </Empty>
    </>
  );
  const f = forecast(p.deals, p.scores);
  const open = p.deals.filter(isOpen);
  const worst = [...open].sort((a, b) => p.scores.get(a.id)!.health - p.scores.get(b.id)!.health || b.amount - a.amount).slice(0, 6);
  const bands = (["healthy", "watch", "at_risk"] as const).map((b) => ({ b, n: open.filter((d) => p.scores.get(d.id)!.band === b).length }));
  const stages = ["Discovery", "Qualification", "Proposal", "Negotiation", "Commit"].map((s) => ({ s, v: open.filter((d) => d.stage === s).reduce((n, d) => n + Number(d.amount), 0) }));
  const max = Math.max(1, ...stages.map((x) => x.v));
  return (
    <>
      <Title sub="Calculated from your records just now.">Dashboard</Title>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Open pipeline" value={usd(f.pipeline)} note={`${open.length} of ${plan.deals} open deals`} />
        <Stat label="Stage weighted" value={usd(f.weighted)} />
        <Stat label="Health adjusted" value={usd(f.adjusted)} note={`${usd(f.weighted - f.adjusted)} below weighted`} />
        <Stat label="At risk" value={usd(f.atRisk)} />
      </div>
      <div className="my-6 grid gap-4 lg:grid-cols-2">
        <div className="card"><h2 className="mb-4 font-semibold">Open value by stage</h2>
          {stages.map((x) => <div key={x.s} className="mb-2 grid grid-cols-[110px_1fr_90px] items-center gap-2 text-[13px]"><span>{x.s}</span><span className="h-3 rounded bg-pale"><span className="block h-3 rounded bg-accent" style={{ width: `${(x.v / max) * 100}%` }} /></span><span className="text-right">{usd(x.v)}</span></div>)}
        </div>
        <div className="card"><h2 className="mb-4 font-semibold">Deal health</h2>
          {bands.map((x) => <div key={x.b} className="mb-2 grid grid-cols-[110px_1fr_40px] items-center gap-2 text-[13px]"><span className="capitalize">{x.b.replace("_", " ")}</span><span className="h-3 rounded bg-pale"><span className={`block h-3 rounded ${x.b === "healthy" ? "bg-ok" : x.b === "watch" ? "bg-[#b8892d]" : "bg-risk"}`} style={{ width: `${(x.n / Math.max(1, open.length)) * 100}%` }} /></span><span className="text-right">{x.n}</span></div>)}
        </div>
      </div>
      <h2 className="mb-3 font-semibold">Needs attention</h2>
      <DealTable deals={worst} scores={p.scores} accountName={p.accountName} />
    </>
  );
}
