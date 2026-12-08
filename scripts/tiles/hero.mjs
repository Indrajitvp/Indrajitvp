import { doc, card, text, eyebrow, goldGradient, tw, P, W } from '../svg.mjs';

const H = 320;

const FIRST = 'INDRAJIT';
const LAST = 'V P';
const KICKER = "FULL-STACK DEVELOPER · SASTRA CSE '28";
const TAGLINE = ['Passionate about solving complex problems', 'through efficient, scalable engineering.'];

const X = 48;
const NAME_MAX = 500; // keeps the name clear of the emblem
const LS = 1.5;

// A slowly turning dial with two orbiting points and the monogram in the middle.
function emblem(cx, cy) {
  const ticks = Array.from({ length: 72 }, (_, i) => {
    const a = (i * 5 * Math.PI) / 180;
    const major = i % 6 === 0;
    const r1 = 104;
    const r2 = major ? 113 : 109;
    const f = (r, fn) => (cx + r * fn(a)).toFixed(1);
    return `<line x1="${f(r1, Math.cos)}" y1="${(cy + r1 * Math.sin(a)).toFixed(1)}" x2="${f(r2, Math.cos)}" y2="${(cy + r2 * Math.sin(a)).toFixed(1)}" stroke="${major ? P.gold : 'rgba(255,255,255,.16)'}" stroke-width="${major ? 1.4 : 1}"/>`;
  }).join('');
  const spin = (cls) => `class="${cls}" style="transform-origin:${cx}px ${cy}px"`;
  return `
<g class="fade" style="animation-delay:.3s">
  <circle cx="${cx}" cy="${cy}" r="150" fill="url(#glow)" class="breathe"/>
  <g ${spin('cw')}>${ticks}</g>
  <circle cx="${cx}" cy="${cy}" r="104" fill="none" stroke="rgba(255,255,255,.07)"/>
  <g ${spin('ccw')}><circle cx="${cx}" cy="${cy}" r="80" fill="none" stroke="${P.gold}" stroke-opacity=".45" stroke-dasharray="2 7"/></g>
  <circle cx="${cx}" cy="${cy}" r="56" fill="#0D0D0D" stroke="rgba(255,255,255,.1)"/>
  <circle cx="${cx}" cy="${cy}" r="56" fill="url(#glow)"/>
  <g ${spin('orbit')}><circle cx="${cx + 80}" cy="${cy}" r="9" fill="url(#glow)"/><circle cx="${cx + 80}" cy="${cy}" r="3.5" fill="${P.goldBright}"/></g>
  <g ${spin('orbit2')}><circle cx="${cx}" cy="${cy - 104}" r="2.5" fill="${P.text}"/></g>
  ${text(cx, cy + 12, 'IVP', { size: 36, font: 'd', anchor: 'middle', ls: 2, fill: 'url(#mono)' })}
</g>`;
}

export function hero() {
  // Size the name to fill its column.
  const full = `${FIRST} ${LAST}`;
  const size = Math.min(112, Math.floor((NAME_MAX - LS * (full.length - 1)) / tw(full, 1, { font: 'd' })));
  const firstW = tw(`${FIRST} `, size, { font: 'd', ls: LS }) + LS;
  const lastW = tw(LAST, size, { font: 'd', ls: LS });
  const yName = 92 + size * 0.78;
  const yTag = yName + 48;

  const cx = 668;
  const cy = 162;

  const body = `
${card(W, H, { glows: [[90, 40, 260, 0], [W - 120, H, 220, 3]] })}
<g clip-path="url(#c)">
  <rect x="5" y="5" width="${W - 10}" height="${H - 10}" fill="url(#grid)" mask="url(#fadeGrid)"/>
</g>

${eyebrow(X, 64, KICKER, { delay: 0.1 })}

<g class="rise" style="animation-delay:.25s">
  ${text(X - 3, yName, FIRST, { size, font: 'd', ls: LS })}
  ${text(X - 3 + firstW, yName, LAST, { size, font: 'd', ls: LS, fill: 'url(#name)' })}
</g>

<g class="rise" style="animation-delay:.5s">${text(X, yTag, TAGLINE, { size: 18, fill: P.text2, lh: 1.5 })}</g>

<rect class="growx" style="animation-delay:.8s" x="${X}" y="${yTag + 50}" width="56" height="2" fill="${P.gold}"/>
<rect class="growx" style="animation-delay:1s" x="${X + 64}" y="${yTag + 50}" width="10" height="2" fill="${P.gold}" opacity=".5"/>
<rect class="growx" style="animation-delay:1.15s" x="${X + 80}" y="${yTag + 50}" width="4" height="2" fill="${P.gold}" opacity=".3"/>

${emblem(cx, cy)}
`;

  const nameX = X - 3 + firstW;
  const defs = `
${goldGradient('name', nameX, nameX + lastW)}
${goldGradient('mono', cx - 34, cx + 34, 5)}
<pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="#fff" stroke-opacity=".045"/></pattern>
<radialGradient id="fadeG" cx=".3" cy=".25" r=".8"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<mask id="fadeGrid"><rect width="${W}" height="${H}" fill="url(#fadeG)"/></mask>`;

  return doc({
    w: W,
    h: H,
    title: 'Indrajit V P, full-stack developer',
    desc: "Full-stack developer, SASTRA CSE '28. Passionate about solving complex problems through efficient, scalable engineering.",
    defs,
    body,
  });
}
