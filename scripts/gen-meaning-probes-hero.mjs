#!/usr/bin/env node
// Hero graphic for the meaning-probes skill and its LinkedIn post.
// Reads top to bottom without the words: a question in a chat bubble goes through a regex and comes out
// as a booked calendar entry. Clay = the word the regex hit ("dentist" is in the October event-keyword
// pattern). Teal = the time and the date, with an arrow on to the question mark, which was not read.
// Source: Honeydew QA harness run reason-conflict-surfaced-novel.json (October 2026). The request was
// "Can I book Dentist at 3 pm Friday, October 16?", the shortcut answered in 441 ms and saved an event
// titled "Can I book Dentist" (random test ID removed) on Friday, October 16 at 3:00 PM.
// The October FastPathRouter parsed the time and date and passed what was left to extractTitle().
// Style rule (Pete, 2026-12-29): no closing tagline or slogan lines. Every word on the graphic is a short
// label attached to the thing it describes, with a hand-drawn mark or arrow. If the picture needs a
// sentence under it to make its point, fix the picture.
// Writes public/images/posts/meaning-probes-hero.svg and .png (1200x1160).
import { writeFileSync } from 'node:fs';
import sharp from 'sharp';

const C = { paper: '#F7F5EF', ink: '#1B1E26', teal: '#2E7D78', tealHi: '#CDE6E1', clay: '#C2603C',
  clayBg: '#F6E7E0', muted: '#5F636B', faint: '#B4B1A8', grid: '#E0DBCF', white: '#FFFFFF' };
const SANS = `'Helvetica Neue',Helvetica,Arial,sans-serif`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const W = 1200, H = 1160, X = 64, CW = W - 128;
const MONO = `'SF Mono',Menlo,Consolas,monospace`;

// Where a span of a line lands, measured by rendering only that span in black.
async function span(parts, idx, size, weight = 700) {
  const pad = 100;
  const t = parts.map((p, i) => `<tspan fill="${i === idx ? '#000' : '#fff'}">${esc(p)}</tspan>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="2600" height="${size * 2}" font-family="${SANS}">
<rect width="2600" height="${size * 2}" fill="#fff"/>
<text x="${pad}" y="${size * 1.4}" font-size="${size}" font-weight="${weight}" xml:space="preserve">${t}</text></svg>`;
  const { info } = await sharp(Buffer.from(svg), { density: 72 }).trim().toBuffer({ resolveWithObject: true });
  const x0 = -info.trimOffsetLeft - pad;
  return { x0, x1: x0 + info.width };
}

const L1 = ['Can I book ', 'Dentist', ' at ', '3 pm'];
const L2 = ['Friday, October 16', '?', ''];

// 1. A chat bubble: someone asked something.
const B = { x: X, y: 104, w: CW, pad: 46 };
const TX = B.x + B.pad, TW = B.w - B.pad * 2;
let SIZE = 96;
for (; SIZE > 40; SIZE -= 1) {
  const a = await span([L1.join('')], 0, SIZE);
  const b = await span([L2.join('')], 0, SIZE);
  if (Math.max(a.x1, b.x1) <= TW) break;
}
const y1 = B.y + 62 + SIZE * 0.78, y2 = y1 + Math.round(SIZE * 1.9);
B.h = y2 + 78 - B.y;
const m = {
  left: await span(L1, 1, SIZE), time: await span(L1, 3, SIZE),
  date: await span(L2, 0, SIZE), q: await span(L2, 1, SIZE),
};
const bubble = `<path d="M ${B.x + 36} ${B.y} H ${B.x + B.w - 36} a 36 36 0 0 1 36 36 V ${B.y + B.h - 36} a 36 36 0 0 1 -36 36 H ${B.x + 150} L ${B.x + 84} ${B.y + B.h + 50} L ${B.x + 96} ${B.y + B.h} H ${B.x + 36} a 36 36 0 0 1 -36 -36 V ${B.y + 36} a 36 36 0 0 1 36 -36 Z" fill="${C.white}" stroke="${C.grid}" stroke-width="2.5" stroke-linejoin="round"/>`;

const hi = (s, y) => `<rect x="${TX + s.x0 - 12}" y="${y - SIZE * 0.86}" width="${s.x1 - s.x0 + 16}" height="${SIZE * 1.12}" rx="8" fill="${C.tealHi}" transform="rotate(-0.7 ${TX + (s.x0 + s.x1) / 2} ${y - SIZE * 0.3})"/>`;
const tag = (s, y, text, color) => `<text x="${TX + (s.x0 + s.x1) / 2}" y="${y + 44}" text-anchor="middle" font-size="22" font-weight="700" letter-spacing="2" fill="${color}">${text}</text>`;
// The question mark is drawn in clay: it is the one character that carried the meaning.
const line = (parts, y, clayIdx = -1, mark = C.clay) => `<text x="${TX}" y="${y}" font-size="${SIZE}" font-weight="700" fill="${C.ink}" xml:space="preserve">${parts.map((p, i) => i === clayIdx ? `<tspan fill="${mark}">${esc(p)}</tspan>` : esc(p)).join('')}</text>`;

const ux0 = TX + m.left.x0, ux1 = TX + m.left.x1, uy = y1 + 16;
const underline = `<path d="M ${ux0} ${uy + 2} C ${ux0 + (ux1 - ux0) * 0.3} ${uy - 4}, ${ux0 + (ux1 - ux0) * 0.65} ${uy + 6}, ${ux1} ${uy}" fill="none" stroke="${C.clay}" stroke-width="6" stroke-linecap="round"/>`;

const qx = TX + (m.q.x0 + m.q.x1) / 2 + 10, qy = y2 - SIZE * 0.36, rx = SIZE * 0.37, ry = SIZE * 0.6;
const ring = `<path d="M ${qx - rx * 0.9} ${qy - ry * 0.35} C ${qx - rx * 0.7} ${qy - ry * 1.25}, ${qx + rx * 1.15} ${qy - ry * 1.2}, ${qx + rx} ${qy} C ${qx + rx * 0.9} ${qy + ry * 1.25}, ${qx - rx * 1.2} ${qy + ry * 1.2}, ${qx - rx * 1.05} ${qy - ry * 0.1} C ${qx - rx} ${qy - ry * 0.55}, ${qx - rx * 0.75} ${qy - ry * 0.85}, ${qx - rx * 0.4} ${qy - ry * 0.98}" fill="none" stroke="${C.teal}" stroke-width="6" stroke-linecap="round"/>`;
const ringTag = `<text x="${qx + rx + 24}" y="${qy + 9}" font-size="22" font-weight="700" letter-spacing="2" fill="${C.teal}">NOT READ</text>`;

// Teal arrows run from the time and the date on to NOT READ: the regex took those two and stopped.
const nrX = qx + rx + 24, nrW = 128, nrCx = nrX + nrW / 2;
const tCx = TX + (m.time.x0 + m.time.x1) / 2, dCx = TX + (m.date.x0 + m.date.x1) / 2;
const head = (x, y, deg, len = 15) => [deg - 150, deg + 150].map((d) => `M ${x} ${y} l ${(Math.cos(d * Math.PI / 180) * len).toFixed(1)} ${(Math.sin(d * Math.PI / 180) * len).toFixed(1)}`).join(' ');
const t0 = { x: tCx - 4, y: y1 + 56 }, t1 = { x: nrCx + 26, y: qy - 20 };
const d0 = { x: dCx + 44, y: y2 + 37 }, d1 = { x: nrCx - 6, y: qy + 24 };
const flow = `<path d="M ${t0.x} ${t0.y} C ${t0.x + 6} ${t0.y + 14}, ${t1.x + 16} ${t1.y - 22}, ${t1.x} ${t1.y} ${head(t1.x, t1.y, 118)}" fill="none" stroke="${C.teal}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M ${d0.x} ${d0.y} C ${d0.x + 150} ${d0.y + 26}, ${d1.x - 90} ${d0.y + 40}, ${d1.x} ${d1.y} ${head(d1.x, d1.y, -58)}" fill="none" stroke="${C.teal}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`;

// 2. It goes through a regex.
const AX = W / 2, a0 = B.y + B.h + 30, a1 = a0 + 226, pillY = (a0 + a1) / 2 - 8;
const arrow = `<path d="M ${AX} ${a0} V ${a1 - 6}" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/>
<path d="M ${AX - 22} ${a1 - 30} L ${AX} ${a1 - 4} L ${AX + 22} ${a1 - 30}" fill="none" stroke="${C.ink}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
<rect x="${AX - 104}" y="${pillY - 34}" width="208" height="68" rx="34" fill="${C.ink}"/>
<text x="${AX}" y="${pillY + 12}" text-anchor="middle" font-family="${MONO}" font-size="34" font-weight="700" fill="${C.white}">/regex/</text>`;

// 3. A calendar entry comes out, marked done.
const CARD = { y: a1 + 24, h: 262 };
const tile = { x: X + 34, y: CARD.y + (CARD.h - 142) / 2, w: 132, h: 142 };
const tx = tile.x + tile.w + 40;
const pill = { w: 252, h: 64 };
pill.x = X + CW - 34 - pill.w; pill.y = CARD.y + CARD.h / 2 - pill.h / 2;
const card = `<rect x="${X}" y="${CARD.y}" width="${CW}" height="${CARD.h}" rx="20" fill="${C.white}" stroke="${C.grid}" stroke-width="2.5"/>
<rect x="${tile.x}" y="${tile.y}" width="${tile.w}" height="${tile.h}" rx="14" fill="${C.white}" stroke="${C.grid}" stroke-width="2.5"/>
<path d="M ${tile.x} ${tile.y + 44} V ${tile.y + 14} a 14 14 0 0 1 14 -14 H ${tile.x + tile.w - 14} a 14 14 0 0 1 14 14 V ${tile.y + 44} Z" fill="${C.teal}"/>
<text x="${tile.x + tile.w / 2}" y="${tile.y + 31}" text-anchor="middle" font-size="20" font-weight="700" letter-spacing="3" fill="${C.white}">FRI OCT</text>
<text x="${tile.x + tile.w / 2}" y="${tile.y + 118}" text-anchor="middle" font-size="70" font-weight="700" fill="${C.ink}">16</text>
<text x="${tx}" y="${CARD.y + 86}" font-size="50" font-weight="700" fill="${C.ink}">Can I book Dentist</text>
<path d="M ${tx} ${CARD.y + 104} C ${tx + 140} ${CARD.y + 98}, ${tx + 300} ${CARD.y + 109}, ${tx + 442} ${CARD.y + 102}" fill="none" stroke="${C.clay}" stroke-width="5" stroke-linecap="round"/>
<path d="M ${tx + 14} ${CARD.y + 114} C ${tx + 12} ${CARD.y + 130}, ${tx + 20} ${CARD.y + 138}, ${tx + 40} ${CARD.y + 138}" fill="none" stroke="${C.clay}" stroke-width="4" stroke-linecap="round"/>
<path d="M ${tx + 30} ${CARD.y + 130} L ${tx + 41} ${CARD.y + 138} L ${tx + 30} ${CARD.y + 146}" fill="none" stroke="${C.clay}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
<text x="${tx + 52}" y="${CARD.y + 146}" font-size="22" font-weight="700" letter-spacing="2" fill="${C.clay}">SAVED AS THE NAME</text>
<rect x="${tx - 8}" y="${CARD.y + 174}" width="146" height="46" rx="8" fill="${C.tealHi}" transform="rotate(-0.7 ${tx + 65} ${CARD.y + 197})"/>
<text x="${tx}" y="${CARD.y + 208}" font-size="32" font-weight="700" fill="${C.ink}">3:00 PM</text>
<rect x="${pill.x}" y="${pill.y}" width="${pill.w}" height="${pill.h}" rx="${pill.h / 2}" fill="${C.teal}"/>
<path d="M ${pill.x + 34} ${pill.y + 33} l 13 13 l 24 -27" fill="none" stroke="${C.white}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
<text x="${pill.x + 86}" y="${pill.y + 42}" font-size="28" font-weight="700" letter-spacing="2" fill="${C.white}">BOOKED</text>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="${SANS}">
<rect width="${W}" height="${H}" fill="${C.paper}"/>
<rect width="${W}" height="8" fill="${C.teal}"/>
${bubble}
${hi(m.time, y1)}${hi(m.date, y2)}
${line(L1, y1)}${line(L2, y2, 1, C.teal)}
${underline}${ring}${ringTag}
${tag(m.time, y1, 'TIME', C.teal)}${tag(m.date, y2, 'DATE', C.teal)}
<text x="${(ux0 + ux1) / 2}" y="${uy + 40}" text-anchor="middle" font-size="22" font-weight="700" letter-spacing="2" fill="${C.clay}">REGEX HIT</text>
${flow}
${arrow}
${card}
<text x="${X}" y="${H - 50}" font-size="20" fill="${C.muted}">From an October 2026 test run of my own app. Made-up household, random test ID removed.</text>
<text x="${W - X}" y="${H - 50}" text-anchor="end" font-size="20" fill="${C.teal}">peterghiorse.com</text>
</svg>`;

const out = new URL('../public/images/posts/meaning-probes-hero', import.meta.url).pathname;
writeFileSync(`${out}.svg`, svg);
await sharp(Buffer.from(svg), { density: 144 }).resize(W, H).png().toFile(`${out}.png`);
console.log(`size ${SIZE}; bubble to ${B.y + B.h}; card ${CARD.y}-${CARD.y + CARD.h}; height ${H}; wrote ${out}.png`);
