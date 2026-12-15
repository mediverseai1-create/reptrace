export type NavLink = { label: string; href: string; desc?: string };
export type NavGroup = { label: string; columns: { title: string; links: NavLink[] }[]; feature: { kicker: string; title: string; body: string; href: string } };

export const platform: NavLink[] = [
  { label: "Platform Overview", href: "/platform/overview", desc: "The AI engine that reads, scores and prioritizes every deal." },
  { label: "How It Works", href: "/platform/how-it-works", desc: "From raw activity to a ranked list of decisions." },
  { label: "Why RepTrace", href: "/platform/why-reptrace", desc: "What the CRM and generic AI cannot see." },
  { label: "MCP", href: "/platform/mcp", desc: "Serve deal intelligence to any AI assistant." },
  { label: "Build vs. Buy", href: "/build-vs-buy", desc: "The cost of owning a revenue AI stack." },
];
const platform2: NavLink[] = [
  { label: "Data & Integrations", href: "/platform/partners-integrations", desc: "Every route for activity in and answers out." },
  { label: "Trust & Security", href: "/platform/trust-security", desc: "Tenant isolation, auditability and AI data handling." },
];
export const solutions: NavLink[] = [
  { label: "Strategy you can steer", href: "/solutions/strategy-you-can-steer", desc: "Verify the field is executing the plan you set." },
  { label: "Answers you can defend", href: "/solutions/answers-you-can-defend", desc: "Every claim tied to a dated record." },
  { label: "AI you can count on", href: "/solutions/ai-you-can-count-on", desc: "Ground every model in matched customer history." },
];
export const compare: NavLink[] = [
  { label: "vs. Conversation Intelligence", href: "/compare/conversational-intelligence", desc: "Calls are one channel of many." },
  { label: "vs. Built-in CRM AI", href: "/compare/built-in-crm-ai", desc: "Fields against evidence." },
  { label: "vs. Building It Yourself", href: "/compare/building-it-yourself", desc: "The prototype is the cheap part." },
  { label: "vs. Forecasting Platforms", href: "/compare/forecasting-platforms", desc: "A number and the reasons behind it." },
];
export const roles: NavLink[] = [
  { label: "Executives", href: "/role/executives", desc: "See exposure while there is time to act." },
  { label: "Revenue Operations", href: "/role/revenue-operations", desc: "One scoring method, zero report queues." },
  { label: "Sales Leaders", href: "/role/sales-leader", desc: "Coach on what buyers did, not what was typed." },
  { label: "Information Technology", href: "/role/information-technology", desc: "A small surface area built for review." },
  { label: "Marketing", href: "/role/marketing", desc: "See the real buying group behind each deal." },
];
export const resources: NavLink[] = [
  { label: "Playbooks", href: "/resources", desc: "Operating frameworks for pipeline reviews." },
  { label: "Blog", href: "/blog", desc: "Analysis on deal risk and forecasting." },
  { label: "Pipeline health guide", href: "/sales-pipeline-health", desc: "How to inspect a pipeline properly." },
  { label: "Ask RepTrace", href: "/ask-now", desc: "Query a labelled sample pipeline with the AI." },
  { label: "Product news", href: "/newsroom", desc: "What has shipped." },
];

export const NAV: NavGroup[] = [
  { label: "Platform", columns: [{ title: "Platform", links: platform }, { title: "", links: platform2 }], feature: { kicker: "MCP", title: "Your pipeline, inside every AI assistant", body: "Serve scored, sourced deal intelligence to any MCP client.", href: "/platform/mcp" } },
  { label: "Solutions", columns: [{ title: "Solutions", links: solutions }, { title: "Compare", links: compare }], feature: { kicker: "Calculator", title: "What is silent pipeline costing you?", body: "Model the revenue exposed in deals that have gone quiet.", href: "/roi-calculator" } },
  { label: "By Role", columns: [{ title: "By role", links: roles }], feature: { kicker: "Playbook", title: "The twenty-minute pipeline review", body: "An agenda that opens with evidence and ends with owners.", href: "/resources/twenty-minute-pipeline-review" } },
  { label: "Resources", columns: [{ title: "Resources", links: resources }], feature: { kicker: "Guide", title: "Inspecting pipeline health", body: "The checks that separate inspection from a roll call.", href: "/sales-pipeline-health" } },
];
