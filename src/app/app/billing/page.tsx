import { getWorkspace } from "@/lib/workspace";
import { PAID, PLANS } from "@/lib/plans";
import { Stat, Title } from "../parts";
import { Check } from "@/components/icons";

export default async function Billing({ searchParams }: { searchParams: Promise<{ plan?: string }> }) {
  const { plan: wanted } = await searchParams;
  const { db, org, me, plan } = await getWorkspace();
  const month = new Date(); month.setUTCDate(1); month.setUTCHours(0, 0, 0, 0);
  const count = async (table: string) => (await db.from(table).select("*", { count: "exact", head: true }).eq("org_id", org.id)).count ?? 0;
  const [{ count: used }, { count: open }, seats] = await Promise.all([
    db.from("ai_usage").select("*", { count: "exact", head: true }).eq("org_id", org.id).gte("created_at", month.toISOString()),
    db.from("deals").select("*", { count: "exact", head: true }).eq("org_id", org.id).not("stage", "like", "Closed%"),
    count("memberships"),
  ]);
  return (
    <>
      <Title sub={org.plan_status === "active" ? `You are on the ${plan.name} plan.` : `Subscription ${org.plan_status.replace("_", " ")}: free limits apply.`}>Billing</Title>
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="AI answers this month" value={`${used ?? 0} / ${plan.answers}`} />
        <Stat label="Open deals" value={`${open ?? 0} / ${plan.deals}`} />
        <Stat label="Users" value={`${seats} / ${plan.seats}`} />
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {PAID.map((id) => {
          const p = PLANS[id];
          const current = plan.id === id;
          const href = `${p.link}?client_reference_id=${org.id}&prefilled_email=${encodeURIComponent(me.email)}`;
          return (
            <section key={id} className={`card flex flex-col ${wanted === id ? "!border-accent shadow-lg" : ""}`}>
              <h2 className="text-[21px] font-semibold">{p.name}</h2>
              <p className="text-[30px] font-semibold">${p.price}<span className="text-[14px] font-normal text-muted"> / month</span></p>
              <ul className="my-4 flex-1 text-[14px]">{p.features.map((f) => <li key={f} className="flex gap-2 py-0.5"><Check className="mt-1 shrink-0 text-accent" />{f}</li>)}</ul>
              {current ? <span className="btn border-line text-muted">Current plan</span>
                : me.role !== "owner" ? <span className="text-[13px] text-muted">Ask the workspace owner to upgrade.</span>
                : <a href={href} target="_blank" rel="noopener noreferrer" className="btn-primary">Upgrade to {p.name}</a>}
            </section>
          );
        })}
      </div>
      <p className="mt-5 text-[13.5px] text-muted">Your plan changes only after Stripe sends us a signed payment confirmation, usually within a minute. Refresh this page afterwards. If you already pay for a plan, cancel the old subscription from your Stripe receipt before buying another, so you are not billed twice.</p>
    </>
  );
}
