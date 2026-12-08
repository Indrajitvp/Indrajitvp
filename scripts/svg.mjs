// Shared helpers for the profile tiles. No dependencies.
// Every tile is a standalone animated SVG on a near-black card with gold accents,
// the same palette and type as indrajitvp.me. Fonts are subset and embedded, so the
// tiles render identically wherever GitHub shows them.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export const W = 800; // total layout width; tiles in one row add up to this
export const R = 18; // card corner radius

export const P = {
  base: '#0A0A0A',
  s1: '#111111',
  s2: '#181818',
  s3: '#202020',
  gold: '#C9A84C',
  goldBright: '#F0C97A',
  goldDim: '#8A6E2F',
  text: '#F5F5F5',
  text2: '#A0A0A0',
  muted: '#6E6E6E',
  line: 'rgba(255,255,255,.08)',
  live: '#22C55E',
};

// Heatmap scale: green only, tuned for a dark card.
export const GREEN = ['rgba(255,255,255,.06)', '#0E4429', '#006D32', '#26A641', '#39D353'];

// ---------- fonts ----------

const FONT_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fonts');
const METRICS = JSON.parse(readFileSync(path.join(FONT_DIR, 'metrics.json'), 'utf8'));
const b64 = (f) => readFileSync(path.join(FONT_DIR, f)).toString('base64');
const FACES = {
  display: `@font-face{font-family:'Barlow Condensed';font-weight:700;src:url(data:font/woff;base64,${b64('bc-700.woff')}) format('woff')}`,
  mono: `@font-face{font-family:'JetBrains Mono';font-weight:500;src:url(data:font/woff;base64,${b64('jbm-500.woff')}) format('woff')}`,
  body:
    `@font-face{font-family:'DM Sans';font-weight:400;src:url(data:font/woff;base64,${b64('dm-400.woff')}) format('woff')}` +
    `@font-face{font-family:'DM Sans';font-weight:600;src:url(data:font/woff;base64,${b64('dm-600.woff')}) format('woff')}`,
};

const FAMILY = {
  body: "'DM Sans','Segoe UI','Helvetica Neue',Arial,sans-serif",
  display: "'Barlow Condensed','Arial Narrow','Segoe UI',sans-serif",
  mono: "'JetBrains Mono',Consolas,'SFMono-Regular',monospace",
};

const metricKey = (font, weight) => (font === 'd' ? 'bc-700' : font === 'm' ? 'jbm-500' : weight >= 600 ? 'dm-600' : 'dm-400');

// Text width from the embedded fonts' real advance widths.
export const tw = (str, size, { font = 'b', weight = 400, ls = 0 } = {}) => {
  const table = METRICS[metricKey(font, weight)];
  const chars = [...String(str)];
  return chars.reduce((s, c) => s + (table[c] ?? 0.6), 0) * size + ls * Math.max(0, chars.length - 1);
};

// Greedy word wrap by measured width.
export function wrap(str, maxPx, size, opts = {}) {
  const lines = [];
  let line = '';
  for (const word of str.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && tw(next, size, opts) > maxPx) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Positioned text. font: 'b' body (DM Sans), 'd' display (Barlow Condensed), 'm' mono (JetBrains Mono).
export function text(x, y, lines, { size = 16, font = 'b', weight = 400, fill = P.text, anchor = 'start', lh = 1.4, ls = 0, cls = '', style = '' } = {}) {
  const arr = Array.isArray(lines) ? lines : [lines];
  const w = font === 'd' ? 700 : font === 'm' ? 500 : weight >= 600 ? 600 : 400;
  const klass = [font === 'b' ? '' : font, cls].filter(Boolean).join(' ');
  const spans = arr
    .map((l, i) => `<tspan x="${x}" dy="${i === 0 ? 0 : (size * lh).toFixed(1)}">${esc(l)}</tspan>`)
    .join('');
  return `<text${klass ? ` class="${klass}"` : ''}${style ? ` style="${style}"` : ''} x="${x}" y="${y}" font-size="${size}" font-weight="${w}"${ls ? ` letter-spacing="${ls}"` : ''} fill="${fill}" text-anchor="${anchor}">${spans}</text>`;
}

// ---------- motion ----------

export const BASE_CSS = `
text{font-family:${FAMILY.body}}
.d{font-family:${FAMILY.display}}
.m{font-family:${FAMILY.mono}}
.rise{animation:rise .9s cubic-bezier(.2,.8,.2,1) both}
.fade{animation:fade .9s ease-out both}
.pop{animation:pop .6s cubic-bezier(.2,1.3,.4,1) both;transform-box:fill-box;transform-origin:center}
.growx{animation:growx 1.2s cubic-bezier(.2,.8,.2,1) both;transform-box:fill-box;transform-origin:left center}
.growc{animation:growx 1.2s cubic-bezier(.2,.8,.2,1) both;transform-box:fill-box;transform-origin:center}
.breathe{animation:breathe 7s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
.drift{animation:drift 16s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
.ring{animation:ring 2.2s ease-out infinite;transform-box:fill-box;transform-origin:center}
.nudge{animation:nudge 2s ease-in-out infinite}
.sheen{animation:sheen 7s ease-in-out infinite}
.cw{animation:spin 60s linear infinite}
.ccw{animation:spin 40s linear infinite reverse}
.orbit{animation:spin 14s linear infinite}
.orbit2{animation:spin 24s linear infinite reverse}
@keyframes rise{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
@keyframes fade{from{opacity:0}to{opacity:1}}
@keyframes pop{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:scale(1)}}
@keyframes growx{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes breathe{0%,100%{opacity:.75;transform:scale(1)}50%{opacity:1;transform:scale(1.12)}}
@keyframes drift{0%,100%{transform:translate(0,0)}33%{transform:translate(26px,-14px)}66%{transform:translate(-20px,12px)}}
@keyframes ring{0%{opacity:.7;transform:scale(1)}100%{opacity:0;transform:scale(2.2)}}
@keyframes nudge{0%,100%{transform:translate(0,0)}50%{transform:translate(3px,-3px)}}
@keyframes sheen{0%{transform:translateX(-200px)}40%,100%{transform:translateX(1000px)}}
@keyframes spin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
`;

// A complete SVG document. `c` clips to the card; `glow`, `edge` and `cardbg` style it.
export function doc({ w, h, title, desc = '', defs = '', css = '', body }) {
  const faces = [FACES.body];
  if (/class="[^"]*\bd\b/.test(body)) faces.push(FACES.display);
  if (/class="[^"]*\bm\b/.test(body)) faces.push(FACES.mono);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="t d">
<title id="t">${esc(title)}</title>
<desc id="d">${esc(desc || title)}</desc>
<defs>
<clipPath id="c"><rect x="5" y="5" width="${w - 10}" height="${h - 10}" rx="${R}"/></clipPath>
<linearGradient id="cardbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#141414"/><stop offset="1" stop-color="#0C0C0C"/></linearGradient>
<linearGradient id="edge" gradientUnits="userSpaceOnUse" x1="5" y1="0" x2="${w - 5}" y2="0"><stop offset="0" stop-color="${P.gold}" stop-opacity="0"/><stop offset=".35" stop-color="${P.goldBright}" stop-opacity=".55"/><stop offset="1" stop-color="${P.gold}" stop-opacity="0"/></linearGradient>
<radialGradient id="glow"><stop offset="0" stop-color="${P.gold}" stop-opacity=".2"/><stop offset=".45" stop-color="${P.gold}" stop-opacity=".07"/><stop offset="1" stop-color="${P.gold}" stop-opacity="0"/></radialGradient>
<linearGradient id="shine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
${defs}
</defs>
<style>${faces.join('')}${BASE_CSS}${css}</style>
${body}
</svg>
`;
}

// Gold text gradient with a slow shimmer. Call with a unique id and the span it covers.
export const goldGradient = (id, x1, x2, dur = 6) =>
  `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="0" x2="${x2}" y2="0" spreadMethod="reflect">
<stop offset="0" stop-color="${P.gold}"/><stop offset=".5" stop-color="${P.goldBright}"/><stop offset="1" stop-color="${P.gold}"/>
<animateTransform attributeName="gradientTransform" type="translate" from="0 0" to="${2 * (x2 - x1)} 0" dur="${dur}s" repeatCount="indefinite"/>
</linearGradient>`;

// The card: dark surface, hairline border, a gold light along the top edge, and soft gold glows.
// 5px of transparent margin on every side makes a 10px gutter between tiles.
// glows: [[cx, cy, r, delay?], ...]
export function card(w, h, { glows = [], sheen = false } = {}) {
  const g = glows
    .map(([cx, cy, r, d = 0]) => `<circle class="breathe" style="animation-delay:-${d}s" cx="${cx}" cy="${cy}" r="${r}" fill="url(#glow)"/>`)
    .join('');
  return `<rect x="5" y="5" width="${w - 10}" height="${h - 10}" rx="${R}" fill="url(#cardbg)"/>
<g clip-path="url(#c)">${g}${sheen ? `<g class="sheen"><rect x="-60" y="0" width="120" height="${h}" fill="url(#shine)" transform="skewX(-18)"/></g>` : ''}</g>
<rect x="5.5" y="5.5" width="${w - 11}" height="${h - 11}" rx="${R - 0.5}" fill="none" stroke="${P.line}"/>
<path d="M${5 + R} 5.5H${w - 5 - R}" stroke="url(#edge)" stroke-width="1"/>`;
}

// Section eyebrow: a short gold rule then a spaced mono label.
export const eyebrow = (x, y, name, { color = P.gold, delay = 0 } = {}) =>
  `<g class="rise" style="animation-delay:${delay}s"><rect x="${x}" y="${y - 4.5}" width="18" height="1.5" fill="${color}"/>${text(x + 28, y, name, { size: 11, font: 'm', fill: color, ls: 2.4 })}</g>`;

// A pulsing "live" dot.
export const liveDot = (x, y, color = P.live) =>
  `<circle class="ring" cx="${x}" cy="${y}" r="4" fill="${color}"/><circle cx="${x}" cy="${y}" r="4" fill="${color}"/>`;

// Pills laid out left to right, wrapping at maxW. Returns { svg, height }.
export function chips(items, x, y, maxW, { delay = 0, step = 0.06, size = 12.5 } = {}) {
  const H = 28;
  const GAP = 8;
  let cx = 0;
  let cy = 0;
  let out = '';
  items.forEach((it, n) => {
    const name = typeof it === 'string' ? it : it.label;
    const dot = (typeof it === 'object' && it.dot) || P.gold;
    const w = Math.ceil(tw(name, size, { weight: 600 }) + 36);
    if (cx > 0 && cx + w > maxW) {
      cx = 0;
      cy += H + GAP;
    }
    // outer group positions, inner group animates (a CSS animation would otherwise replace the transform attribute)
    out += `<g transform="translate(${x + cx} ${y + cy})"><g class="pop" style="animation-delay:${(delay + n * step).toFixed(2)}s">
<rect x=".5" y=".5" width="${w - 1}" height="${H - 1}" rx="${(H - 1) / 2}" fill="${P.s2}" stroke="rgba(255,255,255,.09)"/>
<circle cx="15" cy="${H / 2}" r="3.5" fill="${dot}"/>
${text(25, H / 2 + 4.4, name, { size, weight: 600, fill: '#D9D9D9' })}
</g></g>`;
    cx += w + GAP;
  });
  return { svg: out, height: cy + H };
}

// A diagonal "open" arrow in a hairline circle.
export const openArrow = (cx, cy, { r = 15, color = P.gold } = {}) =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${P.s2}" stroke="rgba(255,255,255,.1)"/>
<g transform="translate(${cx} ${cy})"><g class="nudge"><path d="M-4 4L4 -4M-2.5 -4H4V2.5" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></g></g>`;
