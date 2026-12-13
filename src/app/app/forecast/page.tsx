import { getWorkspace } from "@/lib/workspace";
import { loadPipeline } from "@/lib/pipeline";
import { forecast, type Deal } from "@/lib/scoring";
import { Empty, Stat, Title, usd } from "../parts";

export default async function Forecast() {
  const { db, org } = await getWorkspace();
  const p = await loadPipeline(db, org.id);
  const total = forecast(p.deals, p.scores);
  const group = (key: (d: Deal) => string) => {
    const m = new Map<string, Deal[]>();
    for (const d of p.deals) m.set(key(d), [...(m.get(key(d)) ?? []), d]);
    return [...m].map(([k, ds]) => ({ k, ...forecast(ds, p.scores) })).sort((a, b) => a.k.localeCompare(b.k));
  };
  const Table = ({ title, rows }: { title: string; rows: ReturnType<typeof group> }) => (
    <section className="card mt-5 overflow-x-auto">
      <h2 className="mb-3 font-semibold">{title}</h2>
      <table className="w-full min-w-[560px] text-[14px]">
        <thead className="text-left text-[12px] uppercase text-faint"><tr><th>{title.split(" ").pop()}</th><th>Open</th><th>Weighted</th><th>Health adjusted</th><th>At risk</th><th>Won</th></tr></thead>
        <tbody>{rows.map((r) => <tr key={r.k} className="border-t border-line"><td className="py-2 font-medium">{r.k}</td><td>{usd(r.pipeline)}</td><td>{usd(r.weighted)}</td><td>{usd(r.adjusted)}</td><td>{usd(r.atRisk)}</td><td>{usd(r.won)}</td></tr>)}</tbody>
      </table>
    </section>
  );
  return (
    <>
      <Title sub="Stage weights: Discovery 10%, Qualification 25%, Proposal 45%, Negotiation 65%, Commit 85%. Adjusted = weighted × health.">Forecast</Title>
      {!p.deals.length ? <Empty>Add deals to build a forecast.</Empty> : <>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="Open" value={usd(total.pipeline)} /><Stat label="Weighted" value={usd(total.weighted)} /><Stat label="Health adjusted" value={usd(total.adjusted)} /><Stat label="Closed won" value={usd(total.won)} />
        </div>
        <Table title="By close month" rows={group((d) => d.close_date?.slice(0, 7) ?? "No date")} />
        <Table title="By owner" rows={group((d) => d.owner || "Unassigned")} />
      </>}
    </>
  );
}
