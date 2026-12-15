import Link from "next/link";
import { notFound } from "next/navigation";
import { getWorkspace } from "@/lib/workspace";
import { loadPipeline } from "@/lib/pipeline";
import { addActivity, addContact, saveDeal } from "../../actions";
import { ActionForm, Ask } from "../../ui";
import { DeleteButton, Health, ROLE_LABEL, STAGES, Title, usd } from "../../parts";

export default async function DealPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { db, org } = await getWorkspace();
  const p = await loadPipeline(db, org.id);
  const d = p.deals.find((x) => x.id === id);
  if (!d) notFound();
  const s = p.scores.get(d.id)!;
  const contacts = p.contacts.filter((c) => c.account_id === d.account_id);
  const activities = p.activities.filter((a) => a.deal_id === d.id || (!a.deal_id && a.account_id === d.account_id));
  const who = new Map(contacts.map((c) => [c.id, c.name]));
  const today = new Date().toISOString().slice(0, 10);
  return (
    <>
      <Link href="/app/deals" className="text-[13px] text-accent">Back to deals</Link>
      <Title sub={`${p.accountName.get(d.account_id)} · ${usd(d.amount)} · ${d.stage}`} action={<Health s={s} />}>{d.name}</Title>
      <div className="grid items-start gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-5">
          <section className="card"><h2 className="mb-3 font-semibold">Risks</h2>
            {s.risks.length ? s.risks.map((r) => <div key={r.code} className="border-t border-line py-2 text-[14px]"><b>{r.label}</b> <span className="chip">−{r.points}</span><p className="text-muted">{r.detail}</p></div>) : <p className="text-[14px] text-muted">No rule has fired.</p>}
          </section>
          <section className="card"><h2 className="mb-3 font-semibold">Ask about this deal</h2><Ask dealId={d.id} suggestions={["Why is this deal at risk?", "What should happen next?", "Summarise the last month."]} /></section>
          <section className="card"><h2 className="mb-3 font-semibold">Timeline ({activities.length})</h2>
            {activities.slice(0, 100).map((a) => (
              <article key={a.id} className="border-t border-line py-3 text-[14px]">
                <div className="flex justify-between gap-3"><p><span className="chip mr-2">{a.type}</span><b>{a.subject || "(no subject)"}</b></p><DeleteButton table="activities" id={a.id} /></div>
                <p className="text-[12.5px] text-faint">{a.occurred_at.slice(0, 10)} · {a.direction}{a.contact_id && ` · ${who.get(a.contact_id)}`}</p>
                {a.body && <details><summary className="cursor-pointer text-[13px] text-accent">Show text</summary><p className="mt-1 whitespace-pre-wrap text-muted">{a.body.slice(0, 4000)}</p></details>}
              </article>
            ))}
            {!activities.length && <p className="text-[14px] text-muted">No activity has been captured for this deal.</p>}
          </section>
        </div>
        <div className="space-y-5">
          <section className="card"><h2 className="mb-3 font-semibold">Log activity</h2>
            <ActionForm action={addActivity} submit="Add activity">
              <input type="hidden" name="deal_id" value={d.id} />
              <div className="grid grid-cols-2 gap-2">
                <select name="type" className="field" aria-label="Type">{["email", "call", "meeting", "note"].map((t) => <option key={t}>{t}</option>)}</select>
                <select name="direction" className="field" aria-label="Direction"><option>outbound</option><option>inbound</option></select>
                <input type="date" name="occurred_at" className="field" defaultValue={today} max={today} required aria-label="Date" />
                <select name="contact_id" className="field" aria-label="Contact"><option value="">No contact</option>{contacts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
              </div>
              <input name="subject" className="field" placeholder="Subject" maxLength={300} />
              <textarea name="body" className="field" rows={4} placeholder="Paste the email or notes" maxLength={60000} />
              <label className="block text-[13px]">Or upload a transcript or email (.txt, .vtt, .eml, .md)<input type="file" name="file" accept=".txt,.md,.vtt,.srt,.eml,.csv" className="mt-1 block text-[13px]" /></label>
            </ActionForm>
          </section>
          <section className="card"><h2 className="mb-3 font-semibold">Buying group</h2>
            {contacts.map((c) => <div key={c.id} className="flex justify-between gap-2 border-t border-line py-2 text-[14px]"><p><b>{c.name}</b> <span className="chip">{ROLE_LABEL[c.buying_role]}</span><span className="block text-[12.5px] text-muted">{c.title}</span></p><DeleteButton table="contacts" id={c.id} /></div>)}
            <details className="mt-3"><summary className="cursor-pointer text-[14px] text-accent">Add contact</summary>
              <ActionForm action={addContact} submit="Add contact" className="mt-3 space-y-2">
                <input type="hidden" name="account_id" value={d.account_id} />
                <input name="name" className="field" placeholder="Name" required />
                <input name="email" type="email" className="field" placeholder="Email" />
                <input name="title" className="field" placeholder="Job title" />
                <select name="buying_role" className="field" aria-label="Buying role">{Object.entries(ROLE_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
              </ActionForm>
            </details>
          </section>
          <section className="card"><h2 className="mb-3 font-semibold">Deal details</h2>
            <ActionForm action={saveDeal} submit="Save">
              <input type="hidden" name="id" value={d.id} />
              <label className="block"><span className="label">Name</span><input name="name" className="field" defaultValue={d.name} required /></label>
              <label className="block"><span className="label">Amount</span><input name="amount" type="number" min="0" step="0.01" className="field" defaultValue={Number(d.amount)} /></label>
              <label className="block"><span className="label">Stage</span><select name="stage" className="field" defaultValue={d.stage}>{STAGES.map((x) => <option key={x}>{x}</option>)}</select></label>
              <label className="block"><span className="label">Close date</span><input name="close_date" type="date" className="field" defaultValue={d.close_date ?? ""} /></label>
              <label className="block"><span className="label">Owner</span><input name="owner" className="field" defaultValue={d.owner} /></label>
              <label className="block"><span className="label">Next step</span><input name="next_step" className="field" defaultValue={d.next_step} /></label>
            </ActionForm>
            <div className="mt-4 border-t border-line pt-3"><DeleteButton table="deals" id={d.id} label="Delete this deal" /></div>
          </section>
        </div>
      </div>
    </>
  );
}
