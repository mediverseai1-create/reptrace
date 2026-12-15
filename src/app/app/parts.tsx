import Link from "next/link";
import type { Deal, Score } from "@/lib/scoring";
import { deleteRecord } from "./actions";

export const usd = (n: number) => "$" + Math.round(Number(n)).toLocaleString("en-US");
export const STAGES = ["Discovery", "Qualification", "Proposal", "Negotiation", "Commit", "Closed Won", "Closed Lost"];
export const ROLE_LABEL: Record<string, string> = { economic_buyer: "Economic buyer", champion: "Champion", decision_maker: "Decision maker", influencer: "Influencer", blocker: "Blocker", other: "Other" };

export const Title = ({ children, sub, action }: { children: React.ReactNode; sub?: string; action?: React.ReactNode }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><h1 className="h2 !text-[30px]">{children}</h1>{sub && <p className="mt-1 text-[14px] text-muted">{sub}</p>}</div>{action}</div>
);
export const Stat = ({ label, value, note }: { label: string; value: string; note?: string }) => (
  <div className="card !p-5"><p className="font-mono text-[11px] uppercase text-faint">{label}</p><p className="mt-2 text-[28px] font-semibold">{value}</p>{note && <p className="text-[12.5px] text-muted">{note}</p>}</div>
);
export function Health({ s }: { s: Score }) {
  const tone = s.band === "healthy" ? "text-ok border-ok/40 bg-ok/5" : s.band === "watch" ? "text-[#8a6116] border-[#8a6116]/40 bg-[#8a6116]/5" : "text-risk border-risk/40 bg-risk/5";
  return <span className={`inline-block rounded border px-2 py-0.5 font-mono text-[12px] ${tone}`}>{s.health} · {s.band.replace("_", " ")}</span>;
}
export const Empty = ({ children }: { children: React.ReactNode }) => <div className="card dots text-center text-muted !py-14">{children}</div>;

export function DeleteButton({ table, id, label = "Delete" }: { table: string; id: string; label?: string }) {
  return <form action={deleteRecord}><input type="hidden" name="table" value={table} /><input type="hidden" name="id" value={id} /><button className="cursor-pointer text-[12.5px] text-risk hover:underline">{label}</button></form>;
}

export function DealTable({ deals, scores, accountName }: { deals: Deal[]; scores: Map<string, Score>; accountName: Map<string, string> }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-pale2 bg-white">
      <table className="w-full min-w-[720px] text-left text-[14px]">
        <thead className="bg-wash text-[12px] uppercase text-faint"><tr>{["Deal", "Amount", "Stage", "Close date", "Health", "Top risk"].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
        <tbody>{deals.map((d) => { const s = scores.get(d.id)!; return (
          <tr key={d.id} className="border-t border-line hover:bg-wash">
            <td className="px-4 py-3"><Link href={`/app/deals/${d.id}`} className="font-medium text-accent">{d.name}</Link><span className="block text-[12.5px] text-muted">{accountName.get(d.account_id)}</span></td>
            <td className="px-4 py-3">{usd(d.amount)}</td><td className="px-4 py-3">{d.stage}</td><td className="px-4 py-3">{d.close_date ?? "Not set"}</td>
            <td className="px-4 py-3"><Health s={s} /></td><td className="px-4 py-3 text-muted">{s.risks[0]?.label ?? "None"}</td>
          </tr>); })}</tbody>
      </table>
    </div>
  );
}
