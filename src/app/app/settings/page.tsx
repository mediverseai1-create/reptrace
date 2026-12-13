import Link from "next/link";
import { getWorkspace } from "@/lib/workspace";
import { siteUrl } from "@/lib/env";
import { acceptInvitation, createApiKey, invite, updateWorkspace } from "../actions";
import { ActionForm } from "../ui";
import { DeleteButton, Title } from "../parts";

export default async function Settings() {
  const { db, org, me, plan } = await getWorkspace();
  const [{ data: members }, { data: invites }, { data: keys }, { data: mine }] = await Promise.all([
    db.from("memberships").select("email, full_name, role").eq("org_id", org.id),
    db.from("invitations").select("id, email").eq("org_id", org.id),
    db.from("api_keys").select("id, name, prefix, created_at, last_used_at").eq("org_id", org.id),
    db.rpc("my_invitations"),
  ]);
  return (
    <>
      <Title>Settings</Title>
      {mine?.map((i: { id: string; org_name: string }) => (
        <form key={i.id} action={acceptInvitation} className="card mb-5 !border-accent">
          <input type="hidden" name="id" value={i.id} />
          <p className="mb-3 text-[14px]">You were invited to <b>{i.org_name}</b>. Joining moves your account there; you will no longer see the records in this workspace.</p>
          <button className="btn-primary">Join {i.org_name}</button>
        </form>
      ))}
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <section className="card"><h2 className="mb-3 font-semibold">Workspace</h2>
          <ActionForm action={updateWorkspace} submit="Save">
            <label className="block"><span className="label">Name</span><input name="name" className="field" defaultValue={org.name} required /></label>
            <label className="block"><span className="label">Qualification method</span><input name="methodology" className="field" defaultValue={org.methodology} /></label>
          </ActionForm>
          <p className="mt-4 text-[13px]"><Link href="/reset-password" className="text-accent underline">Change your password</Link></p>
        </section>
        <section className="card"><h2 className="mb-3 font-semibold">Team ({members?.length ?? 0} / {plan.seats})</h2>
          {members?.map((m) => <p key={m.email} className="border-t border-line py-2 text-[14px]">{m.full_name || m.email} <span className="chip">{m.role}</span></p>)}
          {invites?.map((i) => <div key={i.id} className="flex justify-between border-t border-line py-2 text-[14px]"><span>{i.email} <span className="chip">invited</span></span><DeleteButton table="invitations" id={i.id} label="Revoke" /></div>)}
          {me.role === "owner" && <ActionForm action={invite} submit="Invite" className="mt-3 space-y-2"><input name="email" type="email" className="field" placeholder="colleague@company.com" required aria-label="Email" /></ActionForm>}
        </section>
        <section className="card lg:col-span-2"><h2 className="mb-1 font-semibold">MCP access</h2>
          <p className="mb-3 text-[13.5px] text-muted">Server URL: <code className="chip">{siteUrl()}/api/mcp</code> · send the key as <code className="chip">Authorization: Bearer …</code></p>
          {keys?.map((k) => <div key={k.id} className="flex justify-between gap-3 border-t border-line py-2 text-[14px]"><span>{k.name} <code className="chip">{k.prefix}…</code> <span className="text-[12px] text-faint">{k.last_used_at ? `last used ${k.last_used_at.slice(0, 10)}` : "never used"}</span></span><DeleteButton table="api_keys" id={k.id} label="Revoke" /></div>)}
          {plan.mcp ? <ActionForm action={createApiKey} submit="Create key" className="mt-3 space-y-2"><input name="name" className="field !w-64" placeholder="Key name" aria-label="Key name" /></ActionForm>
            : <p className="text-[14px]">Available on Growth and Scale. <Link href="/app/billing" className="text-accent underline">Upgrade</Link></p>}
        </section>
      </div>
    </>
  );
}
