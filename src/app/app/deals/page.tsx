import { getWorkspace } from "@/lib/workspace";
import { loadPipeline } from "@/lib/pipeline";
import { saveDeal } from "../actions";
import { ActionForm } from "../ui";
import { DealTable, Empty, STAGES, Title } from "../parts";

export default async function Deals({ searchParams }: { searchParams: Promise<{ q?: string; stage?: string; band?: string }> }) {
  const { q = "", stage = "", band = "" } = await searchParams;
  const { db, org } = await getWorkspace();
  const p = await loadPipeline(db, org.id);
  const term = q.toLowerCase();
  const deals = p.deals.filter((d) =>
    (!term || `${d.name} ${p.accountName.get(d.account_id)} ${d.owner}`.toLowerCase().includes(term)) &&
    (!stage || d.stage === stage) && (!band || p.scores.get(d.id)!.band === band));
  return (
    <>
      <Title sub={`${deals.length} of ${p.deals.length} shown`}>Deals</Title>
      <form className="mb-4 flex flex-wrap gap-2">
        <input name="q" defaultValue={q} placeholder="Search deal, account or owner" aria-label="Search" className="field !w-64" />
        <select name="stage" defaultValue={stage} aria-label="Stage" className="field !w-44"><option value="">All stages</option>{STAGES.map((s) => <option key={s}>{s}</option>)}</select>
        <select name="band" defaultValue={band} aria-label="Health" className="field !w-40"><option value="">All health</option><option value="healthy">Healthy</option><option value="watch">Watch</option><option value="at_risk">At risk</option></select>
        <button className="btn-outline">Filter</button>
      </form>
      {deals.length ? <DealTable deals={deals} scores={p.scores} accountName={p.accountName} /> : <Empty>No deals match.</Empty>}
      <details className="card mt-6">
        <summary className="cursor-pointer font-semibold">Add a deal</summary>
        <ActionForm action={saveDeal} submit="Add deal" className="mt-4 grid gap-3 sm:grid-cols-2">
          <label><span className="label">Account</span><input name="account" className="field" required list="accounts" maxLength={160} /><datalist id="accounts">{p.accounts.map((a) => <option key={a.id} value={a.name} />)}</datalist></label>
          <label><span className="label">Deal name</span><input name="name" className="field" required maxLength={160} /></label>
          <label><span className="label">Amount (USD)</span><input name="amount" type="number" min="0" className="field" required /></label>
          <label><span className="label">Stage</span><select name="stage" className="field">{STAGES.map((s) => <option key={s}>{s}</option>)}</select></label>
          <label><span className="label">Close date</span><input name="close_date" type="date" className="field" /></label>
          <label><span className="label">Owner</span><input name="owner" className="field" /></label>
          <label className="sm:col-span-2"><span className="label">Next step</span><input name="next_step" className="field" /></label>
        </ActionForm>
      </details>
    </>
  );
}
