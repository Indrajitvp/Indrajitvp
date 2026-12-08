import { doc, sky, text, packet, P, W } from '../svg.mjs';

const H = 300;

// What the laptop types, one line at a time, then again.
const CODE = [
  [['const ', P.violet], ['app', P.text], [' = ', P.text2], ['express', P.sky], ['();', P.text2]],
  [['app', P.text], ['.get(', P.text2], ["'/api/feed'", P.gold], [', auth,', P.text2]],
  [['  async ', P.violet], ['(req, res) => {', P.text2]],
  [['  const ', P.violet], ['rows', P.text], [' = ', P.text2], ['await ', P.violet], ['db', P.teal], ['.find', P.sky], ['();', P.text2]],
  [['  res', P.text], ['.json', P.sky], ['(rows);', P.text2]],
  [['});', P.text2]],
];

const CYCLE = 9;

function laptop() {
  const x = 46;
  const y = 58;
  const w = 222;
  const h = 146;
  const lines = CODE.map((parts, i) => {
    const ly = y + 34 + i * 17;
    const spans = parts.map(([s, c]) => `<tspan fill="${c}">${s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/'/g, '&#39;').replace(/ /g, ' ')}</tspan>`).join('');
    return `<text class="m" x="${x + 30}" y="${ly}" font-size="10" font-weight="500">${spans}</text>
<text class="m" x="${x + 12}" y="${ly}" font-size="10" font-weight="500" fill="${P.muted}">${i + 1}</text>
<rect class="type" style="animation-delay:${(i * 0.7).toFixed(1)}s" x="${x + 28}" y="${ly - 11}" width="${w - 36}" height="15" fill="${P.panel}"/>`;
  }).join('');
  return `
<circle cx="${x + w / 2}" cy="${y + h / 2}" r="170" fill="url(#glowT)"/>
<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${P.panel}" stroke="${P.edge}" stroke-width="1.5"/>
<rect x="${x + 22}" y="${y + 18}" width="1" height="${h - 30}" fill="${P.edge}"/>
<circle cx="${x + 12}" cy="${y + 10}" r="2.5" fill="#FB7185"/><circle cx="${x + 21}" cy="${y + 10}" r="2.5" fill="#FBBF24"/><circle cx="${x + 30}" cy="${y + 10}" r="2.5" fill="#34D399"/>
${lines}
<path d="M${x - 22} ${y + h + 16}L${x - 4} ${y + h + 2}H${x + w + 4}L${x + w + 22} ${y + h + 16}Z" fill="#26315C"/>
<rect x="${x - 22}" y="${y + h + 15}" width="${w + 44}" height="5" rx="2.5" fill="#323E6E"/>`;
}

function phone() {
  const x = 288;
  const y = 104;
  const widgets = [
    [10, 24, 36, 22, P.teal, 0],
    [10, 52, 16, 16, P.gold, 0.6],
    [30, 52, 16, 16, P.violet, 1.2],
    [10, 74, 36, 12, P.sky, 1.8],
  ]
    .map(([dx, dy, w, h, c, d]) => `<rect class="pulse" style="animation-delay:-${d}s" x="${x + dx}" y="${y + dy}" width="${w}" height="${h}" rx="4" fill="${c}"/>`)
    .join('');
  return `<g class="float" style="animation-delay:-1s">
<rect x="${x}" y="${y}" width="56" height="104" rx="11" fill="${P.panel}" stroke="${P.edge}" stroke-width="1.5"/>
<rect x="${x + 20}" y="${y + 7}" width="16" height="4" rx="2" fill="#323E6E"/>
${widgets}
</g>`;
}

function api(cx, cy) {
  return `
<circle cx="${cx}" cy="${cy}" r="120" fill="url(#glowV)"/>
<g class="spinr"><circle cx="${cx}" cy="${cy}" r="54" fill="none" stroke="${P.violet}" stroke-opacity=".5" stroke-dasharray="3 7"/></g>
<circle cx="${cx}" cy="${cy}" r="40" fill="${P.panel2}" stroke="${P.violet}" stroke-width="1.5"/>
${text(cx, cy + 8, 'API', { size: 24, font: 'd', anchor: 'middle', ls: 1.5 })}
<g class="ok">
  <rect x="${cx - 30}" y="${cy - 86}" width="60" height="20" rx="10" fill="${P.panel2}" stroke="${P.live}" stroke-opacity=".5"/>
  ${text(cx, cy - 72, '200 OK', { size: 10, font: 'm', fill: P.live, anchor: 'middle' })}
</g>`;
}

function database(cx, cy) {
  const rx = 46;
  const ry = 13;
  const top = cy - 42;
  const bot = cy + 42;
  const band = (yy, d) => `<path class="pulseS" style="animation-delay:-${d}s" d="M${cx - rx} ${yy}a${rx} ${ry} 0 0 0 ${2 * rx} 0" fill="none" stroke="${P.gold}" stroke-opacity=".8" stroke-width="1.5"/>`;
  return `
<circle cx="${cx}" cy="${cy}" r="120" fill="url(#glowG)"/>
<path d="M${cx - rx} ${top}V${bot}a${rx} ${ry} 0 0 0 ${2 * rx} 0V${top}" fill="${P.panel2}" stroke="${P.gold}" stroke-width="1.5"/>
<ellipse cx="${cx}" cy="${top}" rx="${rx}" ry="${ry}" fill="#222D5A" stroke="${P.gold}" stroke-width="1.5"/>
${band(cy - 14, 0)}${band(cy + 14, 0.8)}`;
}

export function intro() {
  const apiX = 512;
  const apiY = 140;
  const dbX = 690;
  const dbY = 140;

  const fromLaptop = `M272 122C350 96 420 112 ${apiX - 42} ${apiY - 8}`;
  const fromPhone = `M348 170C400 186 440 168 ${apiX - 40} ${apiY + 10}`;
  const toDb = `M${apiX + 42} ${apiY}H${dbX - 50}`;
  const rev = (from, to) => `M${to}L${from}`;

  const wire = (d) => `<path d="${d}" fill="none" stroke="rgba(160,170,255,.28)" stroke-width="1.5" stroke-dasharray="2 6"/>`;

  const body = `
${sky(W, H, { seed: 11 })}
${laptop()}
${phone()}
${wire(fromLaptop)}${wire(fromPhone)}${wire(toDb)}
${packet(fromLaptop, P.gold, { dur: 2.6 })}
${packet(fromPhone, P.gold, { dur: 2.6, begin: 1.3 })}
${packet(toDb, P.gold, { dur: 1.6, begin: 0.9, r: 3.5 })}
${packet(rev(`${apiX + 42} ${apiY}`, `${dbX - 50} ${dbY}`), P.teal, { dur: 1.6, begin: 1.8, r: 3.5 })}
${api(apiX, apiY)}
${database(dbX, dbY)}
${text(178, 262, 'CLIENTS', { size: 10.5, font: 'm', fill: P.muted, anchor: 'middle', ls: 2.4 })}
${text(apiX, 262, 'API', { size: 10.5, font: 'm', fill: P.muted, anchor: 'middle', ls: 2.4 })}
${text(dbX, 262, 'DATA', { size: 10.5, font: 'm', fill: P.muted, anchor: 'middle', ls: 2.4 })}
`;

  const css = `
.type{animation:type ${CYCLE}s linear infinite;transform-box:fill-box;transform-origin:right center}
@keyframes type{0%{transform:scaleX(1)}8%,88%{transform:scaleX(0)}96%,100%{transform:scaleX(1)}}
.pulse{animation:pulse 2.4s ease-in-out infinite}
@keyframes pulse{0%,100%{opacity:.45}50%{opacity:1}}
.pulseS{animation:pulse 1.6s ease-in-out infinite}
.ok{animation:ok 2.6s ease-in-out infinite}
@keyframes ok{0%,30%{opacity:0;transform:translateY(6px)}45%,85%{opacity:1;transform:translateY(0)}100%{opacity:0}}`;

  return doc({
    w: W,
    h: H,
    title: 'Full-stack: clients talk to an API, the API talks to the data',
    desc: 'A laptop types out an Express route and a phone shows widgets. Requests travel to an API, then to a database, and responses come back with 200 OK.',
    css,
    body,
  });
}
