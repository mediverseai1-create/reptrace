import type { PageData, Section, Item } from "./types";
import { solutions } from "./nav.ts";

const steps: Section = { kind: "steps", eyebrow: "Timeline", title: "First answers in days, not quarters.", items: [["Import", "Deals and contacts from CSV."], ["Add evidence", "Activity, threads and transcripts."], ["Review", "Work the risk queue with your team."], ["Repeat", "Re-import weekly; duplicates are skipped."]] };
const faq: [string, string][] = [
  ["Do reps have to change how they sell?", "No. Someone needs to upload or paste activity, but no new fields are required of sellers."],
  ["What if our CRM data is messy?", "That is expected. Missing dates, next steps and roles are reported as risks you can fix."],
  ["Can we change the stages?", "Stages are fixed to a standard seven so forecasts stay comparable."],
  ["Is the AI required?", "No. Scoring, forecasting and reports work without it. The AI adds explanation."],
  ["How is usage limited?", "By open deals and monthly AI answers, shown on the billing page."],
];
const related = (skip: string) => solutions.filter((s) => !s.href.endsWith(skip));
const q = (items: Item[]): Section => ({ kind: "questions", eyebrow: "Ask it plainly", title: "Questions your leaders can ask in everyday words.", body: "Each reply names the deals, the people and the records behind it.", items });
const many: Section = { kind: "cards", eyebrow: "The whole picture", title: "Single-purpose tools help. Defensible answers need all of it.", items: [["Recorders", "Know calls, not threads."], ["CRMs", "Know fields, not silence."], ["Assistants", "Know language, not your accounts."]] };

export const SOLUTIONS: Record<string, PageData> = {
  "solutions/strategy-you-can-steer": { title: "Strategy you can steer", eyebrow: "Solutions", h1: "Is the field executing your plan? The AI tells you while it still matters.", lead: "You set the segments, the multi-threading standard and the follow-up rhythm. RepTrace analyzes where they are and are not happening.", related: related("strategy-you-can-steer"), faq, sections: [
    { kind: "problem", eyebrow: "The delay", title: "By the time the deck is built, the quarter has moved on.", body: "Status is collected by hand, filtered at each level and stale on arrival." },
    { kind: "cards", eyebrow: "What gets lost", title: "Three gaps between plan and field.", items: [["Coverage", "Plans name accounts; activity shows who is really being worked."], ["Threading", "Policy says three contacts; many deals have one."], ["Follow-through", "Next steps agreed aloud never reach the record."]] },
    { kind: "cards", eyebrow: "What you see", title: "Check whether the plan is landing.", items: [["Engaged contacts", "Per deal, last 30 days."], ["Signer coverage", "Late-stage deals without one."], ["Silence", "Weighted by deal size."], ["Forecast gap", "Weighted total against health-adjusted."]] },
    many,
    q([["Which segments are we neglecting?", "Compare last activity across accounts and see where contact has thinned."], ["Where are we single-threaded?", "Every open deal with one active person, ordered by value."], ["Which late deals lack a signer?", "Proposal and later with no economic buyer mapped."], ["What slipped past its close date?", "Open deals whose date has gone by."], ["Who needs help this week?", "Owners with the most value in at-risk deals."], ["Are replies coming back?", "Deals where recent touches are all outbound."]]),
    steps,
  ] },
  "solutions/answers-you-can-defend": { title: "Answers you can defend", eyebrow: "Solutions", h1: "The stage says Negotiation. The buyer has been silent for three weeks.", lead: "When the record and the reality disagree, RepTrace shows the disagreement and where each side comes from.", related: related("answers-you-can-defend"), faq, sections: [
    { kind: "problem", eyebrow: "The risk", title: "An answer no one can explain is an answer no one uses.", body: "Leaders will not act on a score from a black box, and they should not." },
    { kind: "cards", eyebrow: "Why it matters", title: "Three tests an answer has to pass.", items: [["Where from?", "A dated record you can open."], ["How calculated?", "A rule you can read."], ["Still true?", "Recalculated whenever the data changes."]] },
    { kind: "split", eyebrow: "In practice", title: "A plain question, a direct reply, the proof beside it.", body: "Ask in your own words. The reply lists its findings and the records they rest on.", points: ["Source references on every finding", "Gaps declared, not filled", "Answers saved with their date"], visual: "answer", ask: "Why did we push the Arvale date?", answer: "The last meeting note records a budget review moved to next month; no reply since." },
    { kind: "cards", eyebrow: "Everywhere", title: "The same facts from deal review to board meeting.", items: [["Deal review", "Timeline and risks."], ["Forecast call", "Adjusted totals with reasons."], ["One-to-one", "Coaching list by rep."], ["Board pack", "CSV export."]] },
    many,
    { kind: "cards", eyebrow: "For AI and IT", title: "How the answer is produced.", items: [["Scoped retrieval", "Only your workspace."], ["Checked citations", "References that were not supplied are dropped."], ["Cached", "Unchanged data returns the same answer."]] },
    q([["What changed on Halden this month?", "New activity, risks and date changes in order."], ["Which commits would you challenge?", "Commit deals below 70 health."], ["When did the signer last engage?", "The record and its date."], ["What has no next step?", "The list, by value."]]),
    steps,
  ] },
  "solutions/ai-you-can-count-on": { title: "AI you can count on", eyebrow: "Solutions", h1: "Your AI is deciding from a fraction of the customer story.", lead: "Feed it matched, scored, deduplicated history and its usefulness changes.", related: related("ai-you-can-count-on"), faq, sections: [
    { kind: "problem", eyebrow: "The stall", title: "AI that speeds up the typing does not speed up the deal.", body: "Drafting emails faster helps little if nobody knows which deal needs one." },
    { kind: "cards", eyebrow: "Inputs", title: "What a model needs to read to get it right.", items: [["Who", "People and their buying roles."], ["When", "Dated activity."], ["What", "Thread and transcript text."], ["How much", "Value, stage and close date."]] },
    { kind: "split", eyebrow: "Context layer", title: "Prepared once, used by every question.", body: "RepTrace does the matching and arithmetic so the model only has to explain.", points: ["Deterministic figures", "Compact context", "Stored answers for repeats"], visual: "flow" },
    { kind: "split", flip: true, eyebrow: "Your own agents", title: "Build the agent. We supply what it needs to know.", body: "Use MCP to give internal agents read access to scored deals without building the plumbing.", points: ["Hashed, revocable keys", "Read-only tools"], visual: "answer", ask: "Agent: list at-risk deals over $50K.", answer: "Returns structured records with risks and last-touch dates." },
    { kind: "cards", eyebrow: "Spend", title: "AI cost you can point to a result for.", items: [["Allowance", "A fixed number of answers per plan."], ["Reuse", "Repeat questions are free."], ["Visibility", "Usage shown to the whole team."], ["No surprises", "No overage billing."]] },
    { kind: "cards", eyebrow: "For AI and IT", title: "Technical details.", items: [["Provider", "Google Gemini, set server-side."], ["Failure handling", "Errors are shown and the credit is not reused silently."], ["Isolation", "Row-level security."]] },
    steps,
  ] },
};
