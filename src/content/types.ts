export type Item = [title: string, body: string];
export type Section =
  | { kind: "problem"; eyebrow: string; title: string; body: string }
  | { kind: "cards"; eyebrow?: string; title: string; body?: string; items: Item[] }
  | { kind: "steps"; eyebrow?: string; title: string; body?: string; items: Item[] }
  | { kind: "split"; eyebrow?: string; title: string; body: string; points: string[]; visual?: "flow" | "answer"; ask?: string; answer?: string; flip?: boolean }
  | { kind: "questions"; eyebrow?: string; title: string; body?: string; items: Item[] }
  | { kind: "table"; eyebrow?: string; title: string; body?: string; head: string[]; rows: string[][] }
  | { kind: "dark"; eyebrow?: string; title: string; body: string; items: Item[] };
export type PageData = { title: string; eyebrow: string; h1: string; lead: string; sections: Section[]; faq?: [string, string][]; related?: { label: string; href: string; desc?: string }[]; cta?: string };
