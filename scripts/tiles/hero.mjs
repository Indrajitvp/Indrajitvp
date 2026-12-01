import { doc, card, esc, P, tw } from '../svg.mjs';

const W = 800;
const H = 300;

const NAME = 'Indrajit V P';
const KICKER = "FULL-STACK DEVELOPER  ·  SASTRA CSE '28";
const TAGLINE = ['Passionate about solving complex problems', 'through efficient, scalable engineering.'];

// Types a line out one character at a time. Spaces are non-breaking so they survive as their own spans.
function typed(line, x, y, size, start, step, { cursor = false } = {}) {
  const chars = [...line]
    .map((c, i) => `<tspan class="ch" style="animation-delay:${(start + i * step).toFixed(2)}s">${esc(c === ' ' ? ' ' : c)}</tspan>`)
    .join('');
  const cur = cursor
    ? `<tspan class="cur" fill="${P.violet}" style="animation-delay:${(start + line.length * step).toFixed(2)}s">|</tspan>`
    : '';
  return `<text x="${x}" y="${y}" font-size="${size}" font-style="italic" fill="${P.muted}">${chars}${cur}</text>`;
}

// A small language badge that orbits the editor card and stays upright while it travels.
function badge(angle, r, cx, cy, label, bg, fg) {
  const x = (cx + r * Math.cos((angle * Math.PI) / 180)).toFixed(1);
  const y = (cy + r * Math.sin((angle * Math.PI) / 180)).toFixed(1);
  return `<g transform="translate(${x} ${y})"><g class="unspin">
<circle r="19" fill="${bg}" stroke="#fff" stroke-width="3"/>
<text y="4.6" font-size="${label.length > 2 ? 11 : 13}" font-weight="800" fill="${fg}" text-anchor="middle">${esc(label)}</text>
</g></g>`;
}

export function hero() {
  const bars = [
    [0, 118, P.violet, 0],
    [16, 84, P.rose, 0.15],
    [16, 140, P.blue, 0.3],
    [0, 96, P.amber, 0.45],
    [16, 70, P.mint, 0.6],
    [32, 110, P.violet, 0.75],
  ]
    .map(
      ([ind, w, fill, d], i) =>
        `<rect class="growx" style="animation-delay:${(0.9 + d).toFixed(2)}s" x="${22 + ind}" y="${52 + i * 19}" width="${w}" height="9" rx="4.5" fill="${fill}" opacity=".85"/>`,
    )
    .join('');

  const kickerW = Math.round(tw(KICKER, 12.5, 700)) + 40;
  const cx = 672;
  const cy = 150;

  const body = `
${card(W, H, 'url(#bg)', P.violetEdge)}
<g clip-path="url(#c)">
  <g filter="url(#blur)" opacity=".85">
    <circle class="drift" cx="120" cy="70" r="92" fill="#CDBFFF"/>
    <circle class="drift" style="animation-delay:-4s" cx="700" cy="60" r="84" fill="#FFC6DD"/>
    <circle class="drift" style="animation-delay:-8s" cx="560" cy="290" r="100" fill="#BFE2FF"/>
    <circle class="drift" style="animation-delay:-11s" cx="230" cy="300" r="74" fill="#FFE7AA"/>
  </g>
  <rect x="5" y="5" width="${W - 10}" height="${H - 10}" fill="url(#dots)"/>
</g>

<!-- kicker pill -->
<g class="rise" style="animation-delay:.1s">
  <rect x="44" y="40" width="${kickerW}" height="32" rx="16" fill="#fff" fill-opacity=".85" stroke="${P.violetEdge}" stroke-width="1.2"/>
  <circle class="ring" cx="64" cy="56" r="4.5" fill="${P.mint}"/><circle cx="64" cy="56" r="4.5" fill="${P.mint}"/>
  <text x="78" y="60.4" font-size="12.5" font-weight="700" letter-spacing="1.4" fill="${P.violet}">${esc(KICKER.replace(/ {2}/g, '  '))}</text>
</g>

<!-- name -->
<g class="rise" style="animation-delay:.25s">
  <text x="42" y="146" font-size="68" font-weight="900" letter-spacing="-1.5" fill="url(#name)">${esc(NAME)}</text>
</g>

<!-- tagline, typed out -->
${typed(TAGLINE[0], 46, 196, 19, 0.9, 0.028)}
${typed(TAGLINE[1], 46, 224, 19, 0.9 + TAGLINE[0].length * 0.028 + 0.2, 0.028, { cursor: true })}

<!-- underline that draws itself -->
<rect class="growx" style="animation-delay:.6s" x="46" y="256" width="150" height="6" rx="3" fill="url(#name)"/>
<rect class="growx" style="animation-delay:.9s" x="204" y="256" width="46" height="6" rx="3" fill="${P.rose}" opacity=".7"/>
<rect class="growx" style="animation-delay:1.2s" x="258" y="256" width="20" height="6" rx="3" fill="${P.amber}" opacity=".8"/>

<!-- editor card with orbiting language badges -->
<g transform="translate(${cx - 100} ${cy - 88}) rotate(4 100 88)">
  <g class="float">
    <rect width="200" height="176" rx="20" fill="#fff" stroke="${P.violetEdge}" stroke-width="1.5"/>
    <rect width="200" height="34" rx="20" fill="${P.violetBg}"/>
    <rect y="20" width="200" height="14" fill="${P.violetBg}"/>
    <circle cx="20" cy="17" r="5" fill="#FF6B6B"/><circle cx="36" cy="17" r="5" fill="#FFC24B"/><circle cx="52" cy="17" r="5" fill="#3FD07A"/>
    ${bars}
  </g>
</g>
<g class="spin" style="transform-origin:${cx}px ${cy}px">
  ${badge(-90, 104, cx, cy, 'TS', '#3178C6', '#fff')}
  ${badge(0, 104, cx, cy, 'Py', '#3776AB', '#FFD43B')}
  ${badge(90, 104, cx, cy, 'C++', '#00599C', '#fff')}
  ${badge(180, 104, cx, cy, 'JS', '#F7DF1E', '#1E1B3A')}
</g>
`;

  const defs = `
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
  <stop offset="0" stop-color="#F4F0FF"/><stop offset=".55" stop-color="#FFF1F7"/><stop offset="1" stop-color="#E8F4FF"/>
</linearGradient>
<linearGradient id="name" gradientUnits="userSpaceOnUse" x1="42" y1="0" x2="342" y2="0" spreadMethod="reflect">
  <stop offset="0" stop-color="${P.violet}"/><stop offset=".5" stop-color="${P.rose}"/><stop offset="1" stop-color="${P.blue}"/>
  <animateTransform attributeName="gradientTransform" type="translate" from="0 0" to="600 0" dur="7s" repeatCount="indefinite"/>
</linearGradient>
<pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.2" fill="${P.violet}" fill-opacity=".14"/></pattern>
<filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="26"/></filter>`;

  return doc({
    w: W,
    h: H,
    title: 'Indrajit V P, full-stack developer',
    desc: "Full-stack developer, SASTRA CSE '28. Passionate about solving complex problems through efficient, scalable engineering.",
    defs,
    body,
  });
}
