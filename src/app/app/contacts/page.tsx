import { getWorkspace } from "@/lib/workspace";
import { loadPipeline } from "@/lib/pipeline";
import { addContact } from "../actions";
import { ActionForm } from "../ui";
import { DeleteButton, Empty, ROLE_LABEL, Title } from "../parts";

export default async function Contacts({ searchParams }: { searchParams: Promise<{ q?: string; role?: string }> }) {
  const { q = "", role = "" } = await searchParams;
  const { db, org } = await getWorkspace();
  const p = await loadPipeline(db, org.id);
  const list = p.contacts.filter((c) => (!role || c.buying_role === role) && `${c.name} ${c.title} ${p.accountName.get(c.account_id)}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <Title sub={`${list.length} contacts`}>Contacts</Title>
      <form className="mb-4 flex flex-wrap gap-2">
        <input name="q" defaultValue={q} className="field !w-64" placeholder="Search name, title, account" aria-label="Search" />
        <select name="role" defaultValue={role} className="field !w-48" aria-label="Role"><option value="">All roles</option>{Object.entries(ROLE_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        <button className="btn-outline">Filter</button>
      </form>
      {!list.length ? <Empty>No contacts.</Empty> : (
        <div className="overflow-x-auto rounded-xl border border-pale2 bg-white"><table className="w-full min-w-[600px] text-left text-[14px]">
          <thead className="bg-wash text-[12px] uppercase text-faint"><tr>{["Name", "Title", "Account", "Role", "Last engaged", ""].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
          <tbody>{list.map((c) => <tr key={c.id} className="border-t border-line"><td className="px-4 py-3 font-medium">{c.name}</td><td className="px-4 py-3">{c.title}</td><td className="px-4 py-3">{p.accountName.get(c.account_id)}</td><td className="px-4 py-3">{ROLE_LABEL[c.buying_role]}</td><td className="px-4 py-3">{p.activities.find((a) => a.contact_id === c.id)?.occurred_at.slice(0, 10) ?? "None"}</td><td className="px-4 py-3"><DeleteButton table="contacts" id={c.id} /></td></tr>)}</tbody>
        </table></div>
      )}
      {p.accounts.length > 0 && <details className="card mt-6"><summary className="cursor-pointer font-semibold">Add a contact</summary>
        <ActionForm action={addContact} submit="Add contact" className="mt-4 grid gap-3 sm:grid-cols-2">
          <select name="account_id" className="field" aria-label="Account">{p.accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select>
          <input name="name" className="field" placeholder="Name" required />
          <input name="email" type="email" className="field" placeholder="Email" />
          <input name="title" className="field" placeholder="Job title" />
          <select name="buying_role" className="field" aria-label="Buying role">{Object.entries(ROLE_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        </ActionForm>
      </details>}
    </>
  );
}
