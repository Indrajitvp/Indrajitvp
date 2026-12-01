// Shared helpers for the profile tiles. No dependencies.
// Every tile is a standalone animated SVG that carries its own light background,
// so it reads the same on GitHub's light and dark themes.

export const W = 800; // total layout width; tiles in one row add up to this

export const FONT = "'Segoe UI','Helvetica Neue',Helvetica,Arial,sans-serif";

export const P = {
  ink: '#1E1B3A',
  muted: '#5F5C80',
  white: '#FFFFFF',
  violet: '#6C4DFF',
  violetBg: '#EEEAFF',
  violetEdge: '#DCD3FF',
  blue: '#2F8CFF',
  blueBg: '#DFF0FF',
  blueEdge: '#C4E0FA',
  linkedin: '#0A66C2',
  amber: '#F59E0B',
  amberBg: '#FFF4CC',
  amberEdge: '#FBE49A',
  mint: '#12B886',
  mintBg: '#DDF7EC',
  mintEdge: '#BDEBD8',
  peach: '#FF7A3D',
  peachBg: '#FFEBDD',
  peachEdge: '#FFD6BC',
  rose: '#FF4F93',
  roseBg: '#FFE3EE',
  roseEdge: '#FFC6DC',
};

export const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Rough text width. Deliberately generous so a different system font cannot overflow a tile.
export const tw = (text, size, weight = 400) =>
  [...String(text)].length * size * (weight >= 700 ? 0.6 : 0.54);

// Greedy word wrap by estimated pixel width.
export function wrap(text, maxPx, size, weight = 400) {
  const lines = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && tw(next, size, weight) > maxPx) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

// Positioned text. `lines` may be a string or an array of strings.
export function text(x, y, lines, { size = 16, weight = 400, fill = P.ink, anchor = 'start', lh = 1.4, attrs = '' } = {}) {
  const arr = Array.isArray(lines) ? lines : [lines];
  const spans = arr
    .map((l, i) => `<tspan x="${x}" dy="${i === 0 ? 0 : (size * lh).toFixed(1)}">${esc(l)}</tspan>`)
    .join('');
  return `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" ${attrs}>${spans}</text>`;
}

// Animations shared by all tiles. Reduced-motion visitors get the finished, still frame.
export const BASE_CSS = `
text{font-family:${FONT}}
.float{animation:float 6s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
.float2{animation:float 8s ease-in-out infinite reverse;transform-box:fill-box;transform-origin:center}
.bob{animation:bob 3.2s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
.drift{animation:drift 14s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
.pop{animation:pop .7s cubic-bezier(.2,1.4,.4,1) both;transform-box:fill-box;transform-origin:center}
.rise{animation:rise .8s ease-out both}
.fade{animation:fade .9s ease-out both}
.growx{animation:growx 1.1s cubic-bezier(.2,.8,.2,1) both;transform-box:fill-box;transform-origin:left center}
.growy{animation:growy 1.1s cubic-bezier(.2,.8,.2,1) both;transform-box:fill-box;transform-origin:center bottom}
.growy-loop{animation:growyl 4s ease-in-out infinite;transform-box:fill-box;transform-origin:center bottom}
.nudge{animation:nudge 1.8s ease-in-out infinite}
.sweep{animation:sweep 5s ease-in-out infinite}
.spin{animation:spin 18s linear infinite}
.unspin{animation:unspin 18s linear infinite;transform-box:fill-box;transform-origin:center}
.ring{animation:ring 2s ease-out infinite;transform-box:fill-box;transform-origin:center}
.flame{animation:flame 1.1s ease-in-out infinite;transform-box:fill-box;transform-origin:center bottom}
.wave{animation:wave 12s linear infinite}
.wave2{animation:wave 18s linear infinite reverse}
.hue{animation:hue 9s linear infinite}
.ch{fill-opacity:0;animation:chin .01s forwards}
.cur{fill-opacity:0;animation:curs 1s steps(1) infinite}
@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-9px)}}
@keyframes bob{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-6px) rotate(2deg)}}
@keyframes drift{0%,100%{transform:translate(0,0) scale(1)}33%{transform:translate(22px,-16px) scale(1.08)}66%{transform:translate(-18px,14px) scale(.94)}}
@keyframes pop{from{opacity:0;transform:scale(.4)}to{opacity:1;transform:scale(1)}}
@keyframes rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
@keyframes fade{from{opacity:0}to{opacity:1}}
@keyframes growx{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes growy{from{transform:scaleY(0)}to{transform:scaleY(1)}}
@keyframes growyl{0%,100%{transform:scaleY(.55)}50%{transform:scaleY(1)}}
@keyframes nudge{0%,100%{transform:translateX(0)}50%{transform:translateX(7px)}}
@keyframes sweep{0%{transform:translateX(-160px)}45%,100%{transform:translateX(960px)}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes unspin{to{transform:rotate(-360deg)}}
@keyframes ring{0%{opacity:.7;transform:scale(1)}100%{opacity:0;transform:scale(2.6)}}
@keyframes flame{0%,100%{transform:scale(1,1) rotate(-2deg)}50%{transform:scale(.93,1.1) rotate(2deg)}}
@keyframes wave{to{transform:translateX(-400px)}}
@keyframes hue{to{filter:hue-rotate(360deg)}}
@keyframes chin{to{fill-opacity:1}}
@keyframes curs{0%,49%{fill-opacity:1}50%,100%{fill-opacity:0}}
@media (prefers-reduced-motion:reduce){
*{animation:none!important}
.ch{fill-opacity:1}
}
`;

// A complete SVG document. The `c` clip path is the tile's rounded card shape.
export function doc({ w, h, title, desc = '', defs = '', css = '', body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="t d">
<title id="t">${esc(title)}</title>
<desc id="d">${esc(desc || title)}</desc>
<defs>
<clipPath id="c"><rect x="5" y="5" width="${w - 10}" height="${h - 10}" rx="26"/></clipPath>
${defs}
</defs>
<style>${BASE_CSS}${css}</style>
${body}
</svg>
`;
}

// The card itself: 5px of transparent margin on every side makes a 10px gutter between tiles.
export const card = (w, h, fill, stroke) =>
  `<rect x="5" y="5" width="${w - 10}" height="${h - 10}" rx="26" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`;

// A pulsing "live" dot.
export const liveDot = (x, y, color) =>
  `<circle class="ring" cx="${x}" cy="${y}" r="5" fill="${color}"/><circle cx="${x}" cy="${y}" r="5" fill="${color}"/>`;

// Pills laid out left to right, wrapping at maxW. Returns { svg, height }.
export function chips(items, x, y, maxW, { fill = P.white, stroke = P.violetEdge, delay = 0, step = 0.07, size = 12.5 } = {}) {
  const H = 28;
  const GAP = 8;
  let cx = 0;
  let cy = 0;
  let n = 0;
  let out = '';
  for (const it of items) {
    const label = typeof it === 'string' ? it : it.label;
    const dot = typeof it === 'string' ? P.violet : it.dot;
    const w = Math.ceil(label.length * size * 0.56 + 36);
    if (cx > 0 && cx + w > maxW) {
      cx = 0;
      cy += H + GAP;
    }
    // outer group positions, inner group animates (a CSS animation would otherwise replace the transform attribute)
    out += `<g transform="translate(${x + cx} ${y + cy})"><g class="pop" style="animation-delay:${(delay + n * step).toFixed(2)}s">
<rect width="${w}" height="${H}" rx="${H / 2}" fill="${fill}" stroke="${stroke}" stroke-width="1.2"/>
<circle cx="15" cy="${H / 2}" r="4.5" fill="${dot}"/>
<text x="26" y="${H / 2 + 4.4}" font-size="${size}" font-weight="700" fill="${P.ink}">${esc(label)}</text>
</g></g>`;
    cx += w + GAP;
    n += 1;
  }
  return { svg: out, height: cy + H };
}

// Soft drifting colour blobs behind a tile's content. Add SOFT_FILTER to the tile's defs.
export const SOFT_FILTER = `<filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="22"/></filter>`;
export const blobs = (list) =>
  `<g clip-path="url(#c)" opacity=".6"><g filter="url(#soft)">${list
    .map(([x, y, r, color, d = 0]) => `<circle class="drift" style="animation-delay:-${d}s" cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`)
    .join('')}</g></g>`;

// Small section label with a coloured icon disc, used at the top of content tiles.
export const label = (x, y, name, color) =>
  `<g class="rise"><circle cx="${x + 13}" cy="${y}" r="13" fill="${color}"/><circle class="ring" cx="${x + 13}" cy="${y}" r="13" fill="none" stroke="${color}" stroke-width="2"/><path d="M${x + 13} ${y - 6}l1.9 4.1 4.1 1.9-4.1 1.9-1.9 4.1-1.9-4.1-4.1-1.9 4.1-1.9z" fill="#fff"/></g><text x="${x + 36}" y="${y + 4.6}" font-size="12.5" font-weight="800" letter-spacing="2" fill="${color}">${esc(name)}</text>`;
