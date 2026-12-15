import type { PageData, Item } from "./types";
import { compare, roles } from "./nav.ts";

const rel = (list: typeof compare, key: string) => list.filter((s) => !s.href.endsWith(key)).slice(0, 3);

function vs(key: string, name: string, h1: string, lead: string, problem: [string, string], rows: string[][], why: Item[], example: [string, string, string], both: string, faq: [string, string][]): PageData {
  return { title: `RepTrace vs. ${name}`, eyebrow: "Compare", h1, lead, faq, related: rel(compare, key), sections: [
    { kind: "problem", eyebrow: "The catch", title: problem[0], body: problem[1] },
    { kind: "table", eyebrow: "Capabilities", title: "What can each one see inside a deal?", head: ["Capability", name, "RepTrace"], rows },
    { kind: "cards", eyebrow: "Matching", title: "Why does filing to the right deal matter so much?", items: why },
    { kind: "split", eyebrow: "Same question", title: "Which answer would you carry into the forecast call?", body: example[0], points: ["Named people", "Dated records", "The rule that fired"], visual: "answer", ask: example[1], answer: example[2] },
    { kind: "cards", eyebrow: "Together", title: "Where they overlap and where they part.", body: both, items: [["Keep", "What already works in your current setup."], ["Add", "A cross-channel view with risk scoring."], ["Check", "Run both on one account and compare."]] },
  ], cta: "Pick an account with two open deals and compare." };
}

export const COMPARE: Record<string, PageData> = {
  "compare/conversational-intelligence": vs("conversational-intelligence", "Conversation intelligence", "A call recorder hears the meeting. RepTrace reads the relationship.", "Recorders are good at what was said on a call. Deals are also won and lost in the weeks between.",
    ["A wrong answer looks exactly like a right one.", "A summary built from calls alone will not mention the email that cancelled the next one."],
    [["Call transcripts", "Records and analyses", "Reads uploaded transcripts"], ["Email threads", "Limited", "Yes"], ["Silence between meetings", "Not measured", "Core signal"], ["Talk-time analytics", "Strong", "Not offered"], ["Live recording bot", "Yes", "Not offered"]],
    [["Two deals, one account", "A comment about renewal should not colour the new expansion."], ["Same name, new company", "People move; roles must follow the right account."], ["Unrecorded contact", "The signer who never joins a call still counts."]],
    ["One tool reports the last call went well. The other notes nothing has come back since.", "How is Halden going?", "The February 3 meeting was positive; the champion has not replied in 19 days."],
    "Keep your recorder for coaching calls, and upload its transcripts here.",
    [["Do you record calls?", "No. You upload transcripts or notes."], ["Can we use both?", "Yes, and many teams should."], ["Which is cheaper?", "RepTrace starts at $47 a month; check your recorder's pricing."]]),
  "compare/built-in-crm-ai": vs("built-in-crm-ai", "Built-in CRM AI", "Your CRM stores the fields. RepTrace asks what happened around them.", "CRM assistants are convenient and improving. They can only reason over what reached the CRM.",
    ["Every agent is limited by what it can read.", "If the threads and notes never synced, the assistant does not know they exist."],
    [["Reads CRM records", "Yes, natively", "Via CSV import"], ["Writes back to CRM", "Yes", "Not offered"], ["Scores from activity recency", "Varies by edition", "Yes"], ["Shows the rule behind a score", "Varies", "Always"], ["Works across several CRMs", "Rarely", "Yes, by import"]],
    [["True but misfiled", "A real email on the wrong opportunity misleads both."], ["Stage is a claim", "Activity is the check on it."], ["Contacts are not engagement", "A list of names is not a buying group."]],
    ["One answer reports that the close date moved. The other explains what preceded it.", "Why did the number move?", "Arvale's review slipped a month, per the meeting note, and no new step was set."],
    "Let the CRM remain the system of record and use RepTrace as the second opinion.",
    [["Does it replace our CRM?", "No."], ["Is import manual?", "Yes, today it is CSV."], ["Will duplicates build up?", "Re-imports skip rows already present."]]),
  "compare/building-it-yourself": vs("building-it-yourself", "Building it yourself", "The prototype took a weekend. The upkeep takes years.", "Your engineers can certainly build a first version. Price the second year before you start.",
    ["Cheap to demo, costly to trust.", "The demo works on one clean account. Production meets duplicates, permissions and model retirements."],
    [["Time to first answer", "Weeks to months", "Same day"], ["Tenant and role security", "You design and audit it", "Included"], ["Billing and limits", "You build it", "Included"], ["Custom workflows", "Anything you like", "Fixed feature set"], ["Ongoing maintenance", "Your team", "Ours"]],
    [["Matching rules", "Every data source adds exceptions."], ["Testing answers", "Who notices a wrong figure?"], ["Opportunity cost", "Those engineers could ship your product."]],
    ["An internal script and a maintained product answer differently on a bad day.", "Can we trust this total?", "Totals come from tested code; the model only explains them."],
    "Buy the plumbing and build what is particular to you on top through MCP.",
    [["Can we extend it?", "Through the MCP endpoint and CSV exports."], ["Can we leave?", "Yes. Export your data at any time."], ["What does it cost?", "$47, $57 or $97 a month."]]),
  "compare/forecasting-platforms": vs("forecasting-platforms", "Forecasting platforms", "Your forecast shows a figure. Your buyers show a pattern.", "Forecasting suites roll up numbers well. The question is what sits underneath each one.",
    ["Every forecast screen has a number. Three questions usually follow.", "Who on the buyer side is engaged, when did they last respond and what has changed since the commit?"],
    [["Roll-ups by team", "Deep", "Basic, by owner"], ["Submission workflow", "Yes", "Not offered"], ["Health-adjusted total", "Varies", "Yes"], ["Evidence per deal", "Varies", "Yes"], ["Entry price", "Often per seat", "From $47 a month"]],
    [["Fields record position", "Activity records momentum."], ["Same commit, different odds", "One has four active people, one has none."], ["Late surprises", "Usually visible weeks earlier in the timeline."]],
    ["Two deals roll into the same commit. Only one is holding up.", "Are both commits solid?", "Arvale is healthy. Halden has three open risks."],
    "Run the call in your forecasting tool and check the number here.",
    [["Do you do quotas?", "Not currently."], ["How is weighting done?", "Fixed stage weights multiplied by deal health."], ["Can we export?", "Yes, CSV."]]),
};

function role(key: string, name: string, h1: string, lead: string, problem: [string, string], pains: Item[], asks: Item[], report: string[], faq: [string, string][]): PageData {
  return { title: `RepTrace for ${name}`, eyebrow: name, h1, lead, faq, related: rel(roles, key), sections: [
    { kind: "problem", eyebrow: "Today", title: problem[0], body: problem[1] },
    { kind: "cards", title: "What gets in the way.", items: pains },
    { kind: "questions", eyebrow: "With the full story", title: "What you can ask.", items: asks },
    { kind: "split", eyebrow: "One view", title: "One account of each deal, with the evidence attached.", body: "The same scores and records everyone else on the team sees, arranged around your questions.", points: report, visual: "flow" },
    { kind: "split", flip: true, eyebrow: "Where you work", title: "Answers arrive in the places you already open.", body: "Read them in the app, export them or connect an assistant.", points: ["Web app on desktop and phone", "MCP on Growth and Scale", "CSV reports"], visual: "answer", ask: asks[0][0], answer: asks[0][1] },
  ], cta: "See your own pipeline through this lens." };
}

export const ROLES: Record<string, PageData> = {
  "role/executives": role("executives", "Executives", "Every board figure begins as someone's judgement.", "Test the judgement against what buyers did before you present it.", ["Boards forgive a miss they were warned about.", "The warning was usually in an inbox weeks earlier."],
    [["Filtered updates", "Each layer rounds up."], ["Late discovery", "Slips surface in the final fortnight."], ["Unclear causes", "You get the what without the why."]],
    [["What could cost us the quarter?", "At-risk deals by value, with named reasons."], ["How real is commit?", "Commit total beside health-adjusted total."], ["Where should I step in?", "Large deals where the signer is quiet."]], ["Open, weighted and adjusted totals", "At-risk value", "Reasons per deal"],
    [["How current is it?", "As current as your last import or entry."], ["Can I see it on my phone?", "Yes."], ["Is there a board export?", "CSV."]]),
  "role/revenue-operations": role("revenue-operations", "Revenue Operations", "Close the report request queue and get back to the work.", "Let people answer their own pipeline questions from one consistent source.", ["You own the data and every complaint about it.", "Gaps are yours to chase and definitions are argued every quarter."],
    [["Hand-built reports", "Hours spent reassembling the same view."], ["Inconsistent rules", "Each manager judges health differently."], ["Hygiene nagging", "Missing fields found by hand."]],
    [["What is missing across open deals?", "Deals without dates, next steps or signers."], ["Which owners need a clean-up?", "Gap counts by owner."], ["What changed since last week?", "New activity and new risks."]], ["One scoring method", "Import with row-level errors", "Exports ready for BI"],
    [["Can rules be edited?", "Not in this version."], ["Which CRMs?", "Any that export CSV."], ["Are formulas in exports safe?", "Yes, they are neutralised."]]),
  "role/sales-leader": role("sales-leader", "Sales Leaders", "Know where each rep, deal and dollar really stands.", "Spend your coaching hours on the deals that can still change.", ["The number is yours, and you see it late.", "Updates are optimistic and one-to-ones turn into status reporting."],
    [["Status theatre", "Meetings spent reciting fields."], ["Hidden single threads", "Found when the contact leaves."], ["Uneven follow-up", "Noticed after the deal cools."]],
    [["Is this deal real?", "Health, engaged people and last reply."], ["Who is relying on one contact?", "Single-threaded deals by owner."], ["What should this one-to-one cover?", "The rep's riskiest open value."]], ["Risk queue by owner", "Deal timelines", "Buying-group map"],
    [["Do reps see the same score?", "Yes, everyone in the workspace does."], ["Does it rank reps?", "It shows value at risk, not a performance grade."], ["How many users?", "3, 10 or 50 by plan."]]),
  "role/information-technology": role("information-technology", "Information Technology", "A revenue tool you can review in an afternoon.", "No agents on laptops, no mailbox-wide permissions and no custom infrastructure.", ["Every new AI tool is another review.", "Broad OAuth scopes and unclear data flows make the answer slow."],
    [["Scope creep", "Tools that ask for everything."], ["Opaque AI", "No account of what is sent."], ["Shadow builds", "Scripts holding customer data."]],
    [["What data leaves?", "Relevant records, to the model provider, on request."], ["Who can read a workspace?", "Its members, enforced by the database."], ["How do we cut access?", "Remove keys or accounts."]], ["Row-level security", "Server-only secrets", "Hashed API keys"],
    [["SSO?", "Not available."], ["Certifications?", "None held today; see Trust & Security."], ["Model training on our data?", "RepTrace does not train models."]]),
  "role/marketing": role("marketing", "Marketing", "See the buying group your campaigns actually reached.", "Connect the people you target with the people who show up in deals.", ["Lead counts stop where the deal starts.", "Who joined, who went quiet and who signs often stay inside sales."],
    [["Single-lead thinking", "Committees buy, not individuals."], ["Unknown titles", "Influencers missing from lists."], ["No feedback", "Little sight of what happens after handoff."]],
    [["Which titles appear in won deals?", "Contacts on closed-won accounts."], ["Where is the group thin?", "Open deals with one engaged person."], ["Which accounts went quiet?", "No inbound in 30 days."]], ["Contacts by buying role", "Engagement by account", "CSV export for audiences you are permitted to use"],
    [["Do you enrich contacts?", "No."], ["Do you send email?", "No."], ["Can we export?", "Yes, respecting your privacy obligations."]]),
};
