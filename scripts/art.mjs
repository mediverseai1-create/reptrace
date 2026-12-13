// Generates the original landscape, contour and logo artwork. Run from the repo root: node scripts/art.mjs
import fs from "node:fs";

let r = 7;
const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
fs.mkdirSync("public/art", { recursive: true });

let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 700" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f5f5"/><stop offset=".45" stop-color="#f4f5f5" stop-opacity="0"/></linearGradient><filter id="b"><feGaussianBlur stdDeviation="3"/></filter></defs><rect width="1600" height="700" fill="#e9ebe9"/>`;
for (const [y, c, a] of [[400, "#c3c7c2", 40], [470, "#9aa08c", 55], [530, "#77794f", 45]]) {
  let p = `M0 700V${y}`;
  for (let x = 0; x <= 1600; x += 100) p += `Q${x + 50} ${y - a + rnd() * a * 1.6} ${x + 100} ${y + rnd() * 30 - 15}`;
  s += `<path d="${p}V700Z" fill="${c}" filter="url(#b)"/>`;
}
for (let i = 0; i < 170; i++) {
  const x = rnd() * 1600, y = 430 + rnd() * 110, h = 18 + rnd() * 55;
  s += `<ellipse cx="${x | 0}" cy="${y | 0}" rx="${(h / 4) | 0}" ry="${(h / 1.6) | 0}" fill="${["#5c6650", "#6f7a62", "#4d5844", "#858d78"][i % 4]}" opacity=".55" filter="url(#b)"/>`;
}
for (let i = 0; i < 1400; i++) {
  const x = rnd() * 1600, y = 560 + rnd() * 140;
  s += `<circle cx="${x | 0}" cy="${y | 0}" r="${(1 + rnd() * 3).toFixed(1)}" fill="${["#8c6a7e", "#b08a9a", "#c9b35c", "#56632f", "#3d4a26", "#e6e0c8"][i % 6]}" opacity=".8"/>`;
}
fs.writeFileSync("public/art/landscape.svg", s + `<rect width="1600" height="700" fill="url(#f)"/></svg>`);

let w = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 500" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="g" cx=".8" cy=".2" r=".8"><stop offset="0" stop-color="#8d7b55" stop-opacity=".55"/><stop offset="1" stop-color="#8d7b55" stop-opacity="0"/></radialGradient><filter id="b"><feGaussianBlur stdDeviation="6"/></filter></defs><rect width="1200" height="500" fill="#141e33"/><rect width="1200" height="500" fill="url(#g)"/>`;
for (let i = 0; i < 22; i++) {
  const y = i * 28 - 60;
  w += `<path d="M-50 ${y}C200 ${y + 90} 350 ${y - 70} 600 ${y + 30}S1000 ${y + 110} 1260 ${y - 10}" fill="none" stroke="${i % 2 ? "#2f4f73" : "#0a101e"}" stroke-width="13" opacity=".55" filter="url(#b)"/>`;
}
fs.writeFileSync("public/art/waves.svg", w + "</svg>");
fs.writeFileSync("public/art/logo.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#2a303c"/><path d="M6 22l6-8 5 5 9-11" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
