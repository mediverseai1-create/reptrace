export type NavLink = { label: string; href: string; desc?: string };
export type NavGroup = { label: string; columns: { title: string; links: NavLink[] }[]; feature: { kicker: string; title: string; body: string; href: string; cta: string } };

const platform: NavLink[] = [
  { label: "Platform Overview", href: "/platform/overview", desc: "One evidence-backed view of every deal you are working." },
  { label: "How It Works", href: "/platform/how-it-works", desc: "From a raw email or transcript to an answer with its receipts." },
  { label: "Why RepTrace", href: "/platform/why-reptrace", desc: "What changes when the record includes what buyers did." },
  { label: "MCP", href: "/platform/mcp", desc: "Query your pipeline from the AI tools you already open." },
  { label: "Build vs. Buy", href: "/build-vs-buy", desc: "The parts of a homegrown tool that keep costing money." },
];
const platform2: NavLink[] = [
  { label: "Data & Integrations", href: "/platform/partners-integrations", desc: "Every way to get activity in and answers out." },
  { label: "Trust & Security", href: "/platform/trust-security", desc: "How your workspace is isolated and what the AI sees." },
];
export const solutions: NavLink[] = [
  { label: "Strategy you can steer", href: "/solutions/strategy-you-can-steer", desc: "Check whether the field is running the play you chose." },
  { label: "Answers you can defend", href: "/solutions/answers-you-can-defend", desc: "Every claim tied to a dated email, call or meeting." },
  { label: "AI you can count on", href: "/solutions/ai-you-can-count-on", desc: "Give your models the history they are missing." },
];
export const compare: NavLink[] = [
  { label: "vs. Conversation Intelligence", href: "/compare/conversational-intelligence", desc: "Calls are one channel of many." },
  { label: "vs. Built-in CRM AI", href: "/compare/built-in-crm-ai", desc: "Fields against evidence." },
  { label: "vs. Building It Yourself", href: "/compare/building-it-yourself", desc: "The prototype is the cheap part." },
  { label: "vs. Forecasting Platforms", href: "/compare/forecasting-platforms", desc: "A number and the reasons behind it." },
];
export const roles: NavLink[] = [
  { label: "Executives", href: "/role/executives", desc: "Hear about risk while it can still be fixed." },
  { label: "Revenue Operations", href: "/role/revenue-operations", desc: "Fewer report requests, one set of numbers." },
  { label: "Sales Leaders", href: "/role/sales-leader", desc: "Coach on what happened, not what was typed." },
  { label: "Information Technology", href: "/role/information-technology", desc: "A small surface area you can actually review." },
  { label: "Marketing", href: "/role/marketing", desc: "See who is really in the buying group." },
];
export const resources: NavLink[] = [
  { label: "Playbooks & frameworks", href: "/resources", desc: "Working templates for pipeline reviews." },
  { label: "Blog", href: "/blog", desc: "Field notes on deal risk and forecasting." },
  { label: "Pipeline health guide", href: "/sales-pipeline-health", desc: "How to inspect a pipeline properly." },
  { label: "Webinars & events", href: "/events-webinars", desc: "Self-run working sessions." },
  { label: "Product news", href: "/newsroom", desc: "What has shipped." },
  { label: "Use cases", href: "/customers", desc: "How different teams put it to work." },
];
export const company: NavLink[] = [
  { label: "About", href: "/about-us" },
  { label: "Careers", href: "/about-us/careers" },
  { label: "Contact Us", href: "/about-us/contact-us" },
  { label: "Newsletter", href: "/newsletter" },
  { label: "Pricing", href: "/pricing" },
];

export const NAV: NavGroup[] = [
  { label: "Platform", columns: [{ title: "Platform", links: platform }, { title: "", links: platform2 }], feature: { kicker: "Connect", title: "Your pipeline, inside your AI assistant", body: "Connect an MCP-capable tool to RepTrace and ask about deals where you already work.", href: "/platform/mcp", cta: "See how MCP works" } },
  { label: "Solutions", columns: [{ title: "Solutions", links: solutions }, { title: "Compare", links: compare }], feature: { kicker: "Tool", title: "What is silent pipeline costing you?", body: "Put your own numbers into the calculator and see the exposure.", href: "/roi-calculator", cta: "Open the calculator" } },
  { label: "By Role", columns: [{ title: "By role", links: roles }], feature: { kicker: "Guide", title: "The twenty-minute pipeline review", body: "An agenda that starts with evidence instead of status updates.", href: "/resources/twenty-minute-pipeline-review", cta: "Read the playbook" } },
  { label: "Resources", columns: [{ title: "Resources", links: resources }, { title: "Company", links: company }], feature: { kicker: "Guide", title: "Inspecting pipeline health", body: "The checks that separate a real review from a roll call.", href: "/sales-pipeline-health", cta: "Read the guide" } },
];
