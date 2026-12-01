#!/usr/bin/env node
// Figure for the "143 of 144" LinkedIn post (Field Notes on Agents That Act).
// Numbers: Honeydew QA harness, 2026-10-14, build 1610bde60 (flag AGENT_FRONT_DOOR_V2 off vs on),
// production 349618af8 for the authored/novel baseline. Source rows: honeydew_June.nosync
// reports/closeout-2026-10/LEDGER.md 02:44Z and 12:26Z.
// Writes public/images/posts/143-of-144.svg and .png (1200x1350).
import { writeFileSync } from 'node:fs';
import sharp from 'sharp';

const C = { paper: '#F7F5EF', ink: '#1B1E26', teal: '#2E7D78', tealBg: '#E3EFEC', clay: '#C2603C',
  muted: '#5F636B', faint: '#8A8E96', grid: '#E0DBCF', eyebrow: '#9A7B57', white: '#FFFFFF' };
const SANS = `'Helvetica Neue',Helvetica,Arial,sans-serif`;
const MONO = `'SF Mono',Menlo,monospace`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

const W = 1200, H = 1350;
const COL = [{ x: 420, title: 'SHORTCUTS FIRST' }, { x: 786, title: 'MODEL FIRST' }];
const CW = 350, CH = 290;
const ROWS = [
  { y: 350, label: ['Original', 'wording'], cells: [[143, 144], [102, 144]] },
  { y: 660, label: ['Reworded'], cells: [[34, 69], [45, 69]] },
];

let body = '';
for (const c of COL) {
  body += `<text x="${c.x + CW / 2}" y="320" font-size="24" font-weight="700" letter-spacing="3" fill="${C.ink}" text-anchor="middle">${c.title}</text>`;
}
for (const r of ROWS) {
  const pcts = r.cells.map(([p, n]) => Math.round((p / n) * 100));
  const win = pcts[0] >= pcts[1] ? 0 : 1;
  const ly = r.y + CH / 2 - ((r.label.length - 1) * 40) / 2 + 10;
  body += r.label.map((t, i) => `<text x="64" y="${ly + i * 40}" font-size="34" font-weight="700" fill="${C.ink}">${esc(t)}</text>`).join('');
  r.cells.forEach(([p, n], i) => {
    const x = COL[i].x, y = r.y, w = i === win;
    const color = w ? C.teal : C.clay;
    const barW = CW - 60;
    body += `<rect x="${x}" y="${y}" width="${CW}" height="${CH}" rx="14" fill="${w ? C.tealBg : C.white}" stroke="${w ? C.teal : C.grid}" stroke-width="${w ? 3 : 2}"/>
    <text x="${x + CW / 2}" y="${y + 160}" font-size="128" font-weight="800" fill="${color}" text-anchor="middle" letter-spacing="-4">${pcts[i]}%</text>
    <rect x="${x + 30}" y="${y + 215}" width="${barW}" height="18" rx="9" fill="${C.grid}"/>
    <rect x="${x + 30}" y="${y + 215}" width="${Math.round((barW * p) / n)}" height="18" rx="9" fill="${color}"/>`;
  });
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="${SANS}">
  <rect width="${W}" height="${H}" fill="${C.paper}"/>
  <rect x="0" y="0" width="${W}" height="8" fill="${C.teal}"/>
  <text x="64" y="140" font-size="62" font-weight="800" fill="${C.ink}" letter-spacing="-1.5">My agent passed 99% of its tests.</text>
  <text x="64" y="214" font-size="62" font-weight="800" fill="${C.clay}" letter-spacing="-1.5">Reworded, it passed 49%.</text>
  ${body}
  <rect x="64" y="992" width="${W - 128}" height="200" rx="16" fill="${C.ink}"/>
  <text x="104" y="1076" font-size="40" font-weight="700" fill="${C.white}">Now the failing 35% of tests can be trusted</text>
  <text x="104" y="1132" font-size="40" font-weight="700" fill="#9FD3CC">to hill-climb your agent.</text>
  <text x="${W - 64}" y="1290" font-size="22" fill="${C.teal}" text-anchor="end">peterghiorse.com</text>
</svg>\n`;

const out = 'public/images/posts/143-of-144';
writeFileSync(`${out}.svg`, svg);
await sharp(Buffer.from(svg), { density: 144 }).resize(W, H).png().toFile(`${out}.png`);
console.log(`wrote ${out}.svg and ${out}.png`);
