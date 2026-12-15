// Lists emoji-capable symbols, long dashes and banned phrases in site source. Usage: node scripts/scan.mjs
import fs from "node:fs";
import path from "node:path";

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const files = [...walk("src"), "README.md"].filter((f) => /\.(tsx?|css|md|mjs)$/.test(f));
const symbol = /[–—←-⇿⌀-⏿■-➿⬀-⯿＋\u{1F000}-\u{1FFFF}️]/u;
const banned = /revolutioni[sz]e|game-changing|cutting-edge|seamless|unlock|empower|leverage|synergy|lorem|coming soon|todo|not configured|learn more|request demo|contact sales|book a demo|get a demo|simple tool|easy way|helps you|for you\b|your life|personal\b|\byet\b|sample|placeholder/i;
let hits = 0;
for (const f of files) {
  fs.readFileSync(f, "utf8").split("\n").forEach((line, i) => {
    const s = line.match(symbol)?.[0], b = line.match(banned)?.[0];
    if ((s || b) && !f.endsWith("scan.mjs")) { hits++; console.log(`${f}:${i + 1}  [${s ? "U+" + s.codePointAt(0).toString(16) : b}]  ${line.trim().slice(0, 110)}`); }
  });
}
console.log(`${hits} hit(s)`);
