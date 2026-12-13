import Link from "next/link";
import { Logo } from "@/components/Logo";
import { getWorkspace } from "@/lib/workspace";
import { signOut } from "./actions";
import { Nav } from "./ui";

export const metadata = { title: "Workspace", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { org, me, plan, db } = await getWorkspace();
  const { data: invites } = await db.rpc("my_invitations");
  return (
    <div className="min-h-screen bg-wash lg:grid lg:grid-cols-[230px_1fr]">
      <aside className="border-b border-pale2 bg-white p-4 lg:min-h-screen lg:border-b-0 lg:border-r">
        <Link href="/" className="mb-5 block"><Logo /></Link>
        <Nav />
      </aside>
      <div className="min-w-0">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-pale2 bg-white px-5 py-3 text-[14px]">
          <p className="font-semibold">{org.name} <Link href="/app/billing" className="chip ml-2">{plan.name} plan</Link></p>
          <div className="flex items-center gap-4">
            {invites?.length > 0 && <Link href="/app/settings" className="eyebrow-risk">Invitation waiting</Link>}
            <span className="text-muted">{me.full_name || me.email}</span>
            <form action={signOut}><button className="btn-outline !py-1">Sign out</button></form>
          </div>
        </header>
        <main className="mx-auto max-w-[1200px] p-5 md:p-8">{children}</main>
      </div>
    </div>
  );
}
