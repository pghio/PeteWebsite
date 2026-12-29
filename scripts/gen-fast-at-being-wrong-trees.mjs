#!/usr/bin/env node
// Second figure for the "Fast at being wrong" LinkedIn post (P7): one decision ladder per example,
// with the step where it broke circled. Requests, saved names, dates and check counts are verbatim from
// Honeydew QA harness runs on origin/claude/closeout-coordination, reports/closeout-2026-10/:
//   1 should-have/g15-explain-explain-date-choice.json (r3-qa-854527434-20261014T0319Z), turn 3, first trial: 17 of 20 checks passed
//   2 calendar-all-day-to-timed.json (qa-assembly7-20261013T0244Z): 5 of 7 checks passed
//   3 capabilities-r3/lists-public-copy.json (r3-qa-854527434-20261013T2147Z): 11 of 12 checks passed
//   4 reason-dst.json (qa-assembly7-20261013T0244Z): 5 of 6 checks passed
//   5 calendar-duplicate-detection.json (qa-assembly7-20261013T0244Z): 5 of 6 checks passed
// Names are shown with the harness's random per-run ID removed. The five questions and the "Should" lines are Pete's framework, not harness output.
// Writes public/images/posts/fast-at-being-wrong-trees.svg and .png (1200x1350).
import { writeFileSync } from 'node:fs';
import sharp from 'sharp';

const C = { paper: '#F7F5EF', ink: '#1B1E26', teal: '#2E7D78', clay: '#C2603C', clayBg: '#F6E7E0',
  muted: '#5F636B', faint: '#B4B1A8', grid: '#E0DBCF', white: '#FFFFFF' };
const SANS = `'Helvetica Neue',Helvetica,Arial,sans-serif`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const wrap = (s, n) => {
  const out = []; let line = '';
  for (const w of s.split(' ')) {
    if ((line + ' ' + w).trim().length > n) { out.push(line); line = w; } else line = (line + ' ' + w).trim();
  }
  if (line) out.push(line);
  return out;
};

const STEPS = ['Ask or order?', 'New or existing?', 'Which action?', 'Which details?', 'Check before saving?'];
const CASES = [
  { brk: 0, asked: 'And why is Dentist at 10?',
    did: 'booked a new event named “And why is Dentist”',
    should: 'explain the Dentist event already on the calendar', tag: '17 of 20 checks passed' },
  { brk: 1, asked: 'Make Car Service a timed event at 8:30am on Sunday, October 18.',
    did: 'added a second event, “Make Car Service a timed event”',
    should: 'change the Car Service event already on that day', tag: '5 of 7 checks passed' },
  { brk: 2, asked: 'theres a public list called chili night out there can u grab me a copy of it for my own lists',
    did: 'made an empty list and named it that whole sentence',
    should: 'copy the public “Chili Night” list and its 3 items', tag: '11 of 12 checks passed' },
  { brk: 3, asked: 'Schedule Early Swim at 7am on the Monday after the clocks fall back.',
    did: '“Early Swim On The After The Clocks” on October 19',
    should: '“Early Swim” on November 2, the day after the change', tag: '5 of 6 checks passed' },
  { brk: 4, w: 62, asked: 'Add Vet Appointment on Monday, October 19 at 11am.',
    did: 'booked a second one, then warned it overlaps the first',
    should: 'see it is already on the calendar, and say so first', tag: '5 of 6 checks passed' },
];

const W = 1200, H = 1350, X = 64, CW = W - 128;
const P = { y0: 200, h: 182, gap: 11 };
let panels = '';
CASES.forEach((c, i) => {
  const y = P.y0 + i * (P.h + P.gap);
  const nx = X + 44, ny = (k) => y + 33 + k * 30;
  const by = ny(c.brk), fx = X + 304, rx = X + 334, yDid = y + 104, yShould = y + 140;
  let s = `<rect x="${X}" y="${y}" width="${CW}" height="${P.h}" rx="14" fill="${C.white}" stroke="${C.grid}" stroke-width="2"/>`;
  // ladder
  s += `<line x1="${nx}" y1="${ny(0)}" x2="${nx}" y2="${ny(4)}" stroke="${C.grid}" stroke-width="3"/>`;
  STEPS.forEach((label, k) => {
    const cy = ny(k), isB = k === c.brk, after = k > c.brk;
    if (isB) {
      s += `<circle cx="${nx}" cy="${cy}" r="17" fill="${C.clayBg}" stroke="${C.clay}" stroke-width="4"/>
      <text x="${nx}" y="${cy + 6}" font-size="17" font-weight="800" fill="${C.clay}" text-anchor="middle">${k + 1}</text>
      <text x="${nx + 30}" y="${cy + 6}" font-size="18" font-weight="800" fill="${C.clay}">${esc(label)}</text>`;
    } else {
      s += `<circle cx="${nx}" cy="${cy}" r="8" fill="${after ? C.white : C.teal}" stroke="${after ? C.faint : C.teal}" stroke-width="2.5"/>
      <text x="${nx + 30}" y="${cy + 5}" font-size="15" fill="${after ? C.faint : C.muted}">${k + 1}  ${esc(label)}</text>`;
    }
  });
  // fork from the circled step
  const labelEnd = nx + 30 + STEPS[c.brk].length * 9.3 + 8;
  s += `<path d="M ${labelEnd} ${by} H ${fx} M ${fx} ${Math.min(by, yDid)} V ${Math.max(by, yShould)}" fill="none" stroke="${C.faint}" stroke-width="3"/>
  <path d="M ${fx} ${yDid} H ${rx - 8}" fill="none" stroke="${C.clay}" stroke-width="3"/>
  <path d="M ${fx} ${yShould} H ${rx - 8}" fill="none" stroke="${C.teal}" stroke-width="3" stroke-dasharray="7 6"/>`;
  // right side
  wrap(`Asked: “${c.asked}”`, c.w || 58).forEach((ln, k) => {
    s += `<text x="${rx}" y="${y + 38 + k * 23}" font-size="17" fill="${C.muted}">${esc(ln)}</text>`;
  });
  s += `<text x="${rx}" y="${yDid + 7}" font-size="21" fill="${C.ink}"><tspan font-weight="800" fill="${C.clay}">Did:</tspan><tspan dx="8">${esc(c.did)}</tspan></text>
  <text x="${rx}" y="${yShould + 7}" font-size="21" fill="${C.ink}"><tspan font-weight="800" fill="${C.teal}">Should:</tspan><tspan dx="8">${esc(c.should)}</tspan></text>`;
  const tw = c.tag.length * 8.6 + 28;
  s += `<rect x="${X + CW - 22 - tw}" y="${y + 16}" width="${tw}" height="30" rx="15" fill="${C.paper}" stroke="${C.grid}" stroke-width="1.5"/>
  <text x="${X + CW - 22 - tw / 2}" y="${y + 37}" font-size="15" font-weight="700" fill="${C.ink}" text-anchor="middle">${esc(c.tag)}</text>`;
  panels += s;
});

const BOX = { y: P.y0 + CASES.length * (P.h + P.gap) + 3, h: 68 };
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="${SANS}">
  <rect width="${W}" height="${H}" fill="${C.paper}"/>
  <rect x="0" y="0" width="${W}" height="8" fill="${C.teal}"/>
  <text x="${X}" y="104" font-size="54" font-weight="800" fill="${C.ink}" letter-spacing="-1.5">Five questions every request must pass.</text>
  <text x="${X}" y="168" font-size="54" font-weight="800" fill="${C.clay}" letter-spacing="-1.5">Where each shortcut broke.</text>
  ${panels}
  <rect x="${X}" y="${BOX.y}" width="${CW}" height="${BOX.h}" rx="14" fill="${C.ink}"/>
  <text x="${X + 32}"  y="${BOX.y + 43}" font-size="25" font-weight="700" fill="${C.white}">To find these: keep the keywords, change the meaning.<tspan dx="9" fill="#9FD3CC">Did the answer change?</tspan></text>
  <circle cx="${X + 9}" cy="${H - 58}" r="7" fill="${C.teal}"/><text x="${X + 24}" y="${H - 52}" font-size="17" fill="${C.muted}">not the problem</text>
  <circle cx="${X + 176}" cy="${H - 58}" r="9" fill="${C.clayBg}" stroke="${C.clay}" stroke-width="3"/><text x="${X + 193}" y="${H - 52}" font-size="17" fill="${C.muted}">where it broke</text>
  <circle cx="${X + 336}" cy="${H - 58}" r="7" fill="${C.white}" stroke="${C.faint}" stroke-width="2.5"/><text x="${X + 351}" y="${H - 52}" font-size="17" fill="${C.muted}">never reached</text>
  <text x="${X}" y="${H - 24}" font-size="17" fill="${C.muted}">Requests and results from October 2026 test runs, random test IDs removed. Made-up households.</text>
  <text x="${W - X}" y="${H - 24}" font-size="20" fill="${C.teal}" text-anchor="end">peterghiorse.com</text>
</svg>\n`;
console.log(`panels ${P.y0}-${BOX.y - 4}, box ${BOX.y}-${BOX.y + BOX.h}`);

const out = 'public/images/posts/fast-at-being-wrong-trees';
writeFileSync(`${out}.svg`, svg);
await sharp(Buffer.from(svg), { density: 144 }).resize(W, H).png().toFile(`${out}.png`);
console.log(`wrote ${out}.svg and ${out}.png`);
