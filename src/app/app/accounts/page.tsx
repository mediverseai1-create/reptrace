import { getWorkspace } from "@/lib/workspace";
import { loadPipeline } from "@/lib/pipeline";
import { isOpen } from "@/lib/scoring";
import Link from "next/link";
import { DeleteButton, Empty, Title, usd } from "../parts";

export default async function Accounts({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const { db, org } = await getWorkspace();
  const p = await loadPipeline(db, org.id);
  const list = p.accounts.filter((a) => a.name.toLowerCase().includes(q.toLowerCase())).sort((a, b) => a.name.localeCompare(b.name));
  return (
    <>
      <Title sub={`${list.length} accounts`}>Accounts</Title>
      <form className="mb-4 flex gap-2"><input name="q" defaultValue={q} className="field !w-64" placeholder="Search accounts" aria-label="Search" /><button className="btn-outline">Search</button></form>
      {!list.length ? <Empty>No accounts.</Empty> : (
        <div className="overflow-x-auto rounded-xl border border-pale2 bg-white"><table className="w-full min-w-[600px] text-left text-[14px]">
          <thead className="bg-wash text-[12px] uppercase text-faint"><tr>{["Account", "Open deals", "Open value", "Contacts", "Last activity", ""].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
          <tbody>{list.map((a) => {
            const deals = p.deals.filter((d) => d.account_id === a.id && isOpen(d));
            const last = p.activities.find((x) => x.account_id === a.id)?.occurred_at.slice(0, 10);
            return <tr key={a.id} className="border-t border-line"><td className="px-4 py-3 font-medium"><Link className="text-accent" href={`/app/deals?q=${encodeURIComponent(a.name)}`}>{a.name}</Link></td><td className="px-4 py-3">{deals.length}</td><td className="px-4 py-3">{usd(deals.reduce((n, d) => n + Number(d.amount), 0))}</td><td className="px-4 py-3">{p.contacts.filter((c) => c.account_id === a.id).length}</td><td className="px-4 py-3">{last ?? "None"}</td><td className="px-4 py-3"><details><summary className="cursor-pointer text-[12.5px] text-risk">Delete…</summary><p className="text-[12px] text-muted">Removes its deals, contacts and activity.</p><DeleteButton table="accounts" id={a.id} label="Confirm delete" /></details></td></tr>;
          })}</tbody>
        </table></div>
      )}
    </>
  );
}
