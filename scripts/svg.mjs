// Shared helpers for the profile illustrations. No dependencies.
// Every image is a standalone animated SVG on a starry night-sky panel. Fonts are subset
// and embedded, so the images render the same wherever GitHub shows them.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export const W = 800; // width of the full-width scenes
export const R = 18; // panel corner radius

export const P = {
  sky1: '#1C1546',
  sky2: '#0B2235',
  panel: '#131B38',
  panel2: '#19234A',
  edge: 'rgba(160,170,255,.14)',
  text: '#E8EDF7',
  text2: '#A9B4CC',
  muted: '#7383A3',
  teal: '#2DD4BF',
  gold: '#F5C451',
  rose: '#FB7185',
  violet: '#A78BFA',
  sky: '#60A5FA',
  live: '#34D399',
};

// Heatmap scale: green only.
export const GREEN = ['rgba(255,255,255,.07)', '#0E4429', '#006D32', '#26A641', '#39D353'];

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
.twinkle{animation:twinkle 3s ease-in-out infinite}
.float{animation:float 5s ease-in-out infinite}
.ring{animation:ring 2.2s ease-out infinite;transform-box:fill-box;transform-origin:center}
.spin{animation:spin 10s linear infinite;transform-box:fill-box;transform-origin:center}
.spinr{animation:spin 16s linear infinite reverse;transform-box:fill-box;transform-origin:center}
.blink{animation:blink 1s steps(1) infinite}
@keyframes rise{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
@keyframes fade{from{opacity:0}to{opacity:1}}
@keyframes pop{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:scale(1)}}
@keyframes growx{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes twinkle{0%,100%{opacity:.25}50%{opacity:1}}
@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
@keyframes ring{0%{opacity:.7;transform:scale(1)}100%{opacity:0;transform:scale(2.2)}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes blink{0%,49%{opacity:1}50%,100%{opacity:0}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
`;

// A complete SVG document. `c` clips to the panel.
export function doc({ w, h, title, desc = '', defs = '', css = '', body }) {
  const faces = [FACES.body];
  if (/class="[^"]*\bd\b/.test(body)) faces.push(FACES.display);
  if (/class="[^"]*\bm\b/.test(body)) faces.push(FACES.mono);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="t d">
<title id="t">${esc(title)}</title>
<desc id="d">${esc(desc || title)}</desc>
<defs>
<clipPath id="c"><rect x="0" y="0" width="${w}" height="${h}" rx="${R}"/></clipPath>
<linearGradient id="sky" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${P.sky1}"/><stop offset="1" stop-color="${P.sky2}"/></linearGradient>
<radialGradient id="glowT"><stop offset="0" stop-color="${P.teal}" stop-opacity=".28"/><stop offset="1" stop-color="${P.teal}" stop-opacity="0"/></radialGradient>
<radialGradient id="glowG"><stop offset="0" stop-color="${P.gold}" stop-opacity=".3"/><stop offset="1" stop-color="${P.gold}" stop-opacity="0"/></radialGradient>
<radialGradient id="glowV"><stop offset="0" stop-color="${P.violet}" stop-opacity=".22"/><stop offset="1" stop-color="${P.violet}" stop-opacity="0"/></radialGradient>
${defs}
</defs>
<style>${faces.join('')}${BASE_CSS}${css}</style>
${body}
</svg>
`;
}

// Deterministic pseudo-random numbers, so rebuilds do not churn the files.
export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

// The night-sky panel with twinkling stars.
// `avoid` is an [x, y, w, h] box kept clear of stars, such as a data grid.
export function sky(w, h, { seed = 7, stars = 46, avoid = null } = {}) {
  const r = rng(seed);
  const dots = Array.from({ length: stars }, () => {
    const x = (r() * w).toFixed(1);
    const y = (r() * h).toFixed(1);
    const s = (0.6 + r() * 1.1).toFixed(2);
    const d = (r() * 3).toFixed(2);
    const t = (2.2 + r() * 2.5).toFixed(2);
    if (avoid && x >= avoid[0] && x <= avoid[0] + avoid[2] && y >= avoid[1] && y <= avoid[1] + avoid[3]) return '';
    return `<circle class="twinkle" style="animation-delay:-${d}s;animation-duration:${t}s" cx="${x}" cy="${y}" r="${s}" fill="#fff"/>`;
  }).join('');
  return `<rect width="${w}" height="${h}" rx="${R}" fill="url(#sky)"/>
<g clip-path="url(#c)">${dots}</g>
<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="${R - 0.5}" fill="none" stroke="${P.edge}"/>`;
}

// A UI window (title bar with three dots).
export function windowFrame(x, y, w, h, title) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${P.panel}" stroke="${P.edge}"/>
<path d="M${x} ${y + 12}a12 12 0 0 1 12 -12H${x + w - 12}a12 12 0 0 1 12 12V${y + 30}H${x}Z" fill="${P.panel2}"/>
<circle cx="${x + 16}" cy="${y + 15}" r="4.5" fill="#FB7185"/><circle cx="${x + 31}" cy="${y + 15}" r="4.5" fill="#FBBF24"/><circle cx="${x + 46}" cy="${y + 15}" r="4.5" fill="#34D399"/>
${text(x + w / 2, y + 19.5, title, { size: 11, fill: P.text2, anchor: 'middle' })}`;
}

// A small dot that travels along a path forever.
export const packet = (d, color, { dur = 2.4, begin = 0, r = 4 } = {}) =>
  `<circle r="${r}" fill="${color}" opacity="0"><animateMotion dur="${dur}s" begin="${begin}s" repeatCount="indefinite" path="${d}"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.1;.85;1" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/></circle>`;
