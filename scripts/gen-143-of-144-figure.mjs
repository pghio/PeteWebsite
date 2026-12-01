#!/usr/bin/env node
// Figure for the "143 of 144" LinkedIn post (Field Notes on Agents That Act).
// Numbers: Honeydew QA harness, 2026-10-14, build 1610bde60 (flag AGENT_FRONT_DOOR_V2 off vs on),
// production 349618af8 for the authored/novel baseline. Source rows: honeydew_June.nosync
// reports/closeout-2026-10/LEDGER.md 02:44Z and 12:26Z.
// Writes public/images/posts/143-of-144.svg and .png (1200x1500, LinkedIn 4:5).
import { writeFileSync } from 'node:fs';
import sharp from 'sharp';

const C = { paper: '#F7F5EF', ink: '#1B1E26', teal: '#2E7D78', tealBg: '#E3EFEC', clay: '#C2603C',
  muted: '#5F636B', faint: '#8A8E96', grid: '#E0DBCF', eyebrow: '#9A7B57', white: '#FFFFFF' };
const SANS = `'Helvetica Neue',Helvetica,Arial,sans-serif`;
const MONO = `'SF Mono',Menlo,monospace`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

const W = 1200, H = 1500;
const COL = [{ x: 420, title: 'OLD DESIGN', sub: 'Shortcuts first' }, { x: 786, title: 'NEW DESIGN', sub: 'Model first, code checks' }];
const CW = 350, CH = 290;
const ROWS = [
  { y: 470, label: ['Wording the', 'tests were', 'built on'], cells: [[143, 144], [102, 144]] },
  { y: 780, label: ['Reworded by', 'an AI that', 'never saw', 'the code'], cells: [[34, 69], [45, 69]] },
];

let body = '';
for (const c of COL) {
  body += `<text x="${c.x + CW / 2}" y="420" font-size="22" font-weight="700" letter-spacing="3" fill="${C.ink}" text-anchor="middle">${c.title}</text>
  <text x="${c.x + CW / 2}" y="450" font-size="18" fill="${C.muted}" text-anchor="middle">${esc(c.sub)}</text>`;
}
for (const r of ROWS) {
  const pcts = r.cells.map(([p, n]) => Math.round((p / n) * 100));
  const win = pcts[0] >= pcts[1] ? 0 : 1;
  const ly = r.y + CH / 2 - ((r.label.length - 1) * 34) / 2 + 10;
  body += r.label.map((t, i) => `<text x="64" y="${ly + i * 34}" font-size="28" font-weight="700" fill="${C.ink}">${esc(t)}</text>`).join('');
  r.cells.forEach(([p, n], i) => {
    const x = COL[i].x, y = r.y, w = i === win;
    const color = w ? C.teal : C.clay;
    const barW = CW - 60;
    body += `<rect x="${x}" y="${y}" width="${CW}" height="${CH}" rx="14" fill="${w ? C.tealBg : C.white}" stroke="${w ? C.teal : C.grid}" stroke-width="${w ? 3 : 2}"/>
    <text x="${x + CW / 2}" y="${y + 160}" font-size="128" font-weight="800" fill="${color}" text-anchor="middle" letter-spacing="-4">${pcts[i]}%</text>
    <rect x="${x + 30}" y="${y + 200}" width="${barW}" height="16" rx="8" fill="${C.grid}"/>
    <rect x="${x + 30}" y="${y + 200}" width="${Math.round((barW * p) / n)}" height="16" rx="8" fill="${color}"/>
    <text x="${x + CW / 2}" y="${y + 254}" font-size="20" fill="${C.muted}" text-anchor="middle" font-family="${MONO}">${p} of ${n} passed</text>`;
  });
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="${SANS}">
  <rect width="${W}" height="${H}" fill="${C.paper}"/>
  <rect x="0" y="0" width="${W}" height="8" fill="${C.teal}"/>
  <text x="64" y="84" font-size="17" letter-spacing="3" fill="${C.eyebrow}" font-weight="700">FIELD NOTES ON AGENTS THAT ACT</text>
  <text x="64" y="172" font-size="62" font-weight="800" fill="${C.ink}" letter-spacing="-1.5">My agent passed 99% of its tests.</text>
  <text x="64" y="246" font-size="62" font-weight="800" fill="${C.clay}" letter-spacing="-1.5">Reworded, it passed 49%.</text>
  <text x="64" y="310" font-size="24" fill="${C.muted}">Same agent, same model, same day. Two designs, two sets of wording.</text>
  <text x="64" y="346" font-size="24" fill="${C.muted}">Neither design wins both.</text>
  ${body}
  <rect x="64" y="1108" width="${W - 128}" height="170" rx="16" fill="${C.ink}"/>
  <text x="104" y="1182" font-size="34" font-weight="700" fill="${C.white}">Test your agent with wording you didn't build it around.</text>
  <text x="104" y="1232" font-size="34" font-weight="700" fill="#9FD3CC">That's what real people will type.</text>
  <text x="64" y="1340" font-size="18" fill="${C.faint}">Core release tests, one build, one model, Oct 14, 2026. Old design: pattern matchers and fixed rules</text>
  <text x="64" y="1366" font-size="18" fill="${C.faint}">answer before the model. New design: the model plans, regular code checks the plan before saving.</text>
  <text x="64" y="1392" font-size="18" fill="${C.faint}">Test environment, made-up households, no real user data.</text>
  <text x="64" y="1452" font-size="20" font-weight="700" fill="${C.ink}">Pete Ghiorse</text>
  <text x="${W - 64}" y="1452" font-size="20" fill="${C.teal}" text-anchor="end">peterghiorse.com</text>
</svg>\n`;

const out = 'public/images/posts/143-of-144';
writeFileSync(`${out}.svg`, svg);
await sharp(Buffer.from(svg), { density: 144 }).resize(W, H).png().toFile(`${out}.png`);
console.log(`wrote ${out}.svg and ${out}.png`);
