import { getWorkspace } from "@/lib/workspace";
import { AnswerView, Ask } from "../ui";
import { DeleteButton, Title } from "../parts";

export default async function AskPage() {
  const { db, org, plan } = await getWorkspace();
  const month = new Date(); month.setUTCDate(1); month.setUTCHours(0, 0, 0, 0);
  const [{ count }, { data: history }] = await Promise.all([
    db.from("ai_usage").select("*", { count: "exact", head: true }).eq("org_id", org.id).gte("created_at", month.toISOString()),
    db.from("answers").select("id, question, result, created_at").eq("org_id", org.id).order("created_at", { ascending: false }).limit(20),
  ]);
  return (
    <>
      <Title sub={`${count ?? 0} of ${plan.answers} AI answers used this month`}>Ask RepTrace</Title>
      <div className="card"><Ask suggestions={["Which deals are most at risk and why?", "Where are we relying on one contact?", "What went quiet in the last two weeks?", "Brief me for the forecast call."]} /></div>
      <h2 className="mb-3 mt-8 font-semibold">History</h2>
      {!history?.length && <p className="text-[14px] text-muted">Your answers are saved here.</p>}
      <div className="space-y-3">
        {history?.map((h) => (
          <details key={h.id} className="card !p-4">
            <summary className="cursor-pointer text-[14.5px] font-medium">{h.question} <span className="text-[12px] text-faint">{h.created_at.slice(0, 10)}</span></summary>
            <div className="mt-3"><AnswerView r={h.result} /><div className="mt-2"><DeleteButton table="answers" id={h.id} /></div></div>
          </details>
        ))}
      </div>
    </>
  );
}
