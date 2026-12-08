import { doc, sky, text, packet, P, W } from '../svg.mjs';

const H = 240;
const CY = 100;
const XS = [118, 306, 494, 682];

const ICONS = {
  // browser window
  ui: (c) => `<rect x="-17" y="-13" width="34" height="26" rx="4" fill="none" stroke="${c}" stroke-width="2"/><path d="M-17 -5H17" stroke="${c}" stroke-width="2"/><circle cx="-12" cy="-9" r="1.4" fill="${c}"/><circle cx="-7.5" cy="-9" r="1.4" fill="${c}"/><rect x="-11" y="0" width="14" height="3" rx="1.5" fill="${c}" opacity=".7"/><rect x="-11" y="6" width="20" height="3" rx="1.5" fill="${c}" opacity=".45"/>`,
  // braces
  api: (c) => `<path d="M-6 -15c-5 0-6 2-6 6v4c0 3-2 5-5 5c3 0 5 2 5 5v4c0 4 1 6 6 6M6 -15c5 0 6 2 6 6v4c0 3 2 5 5 5c-3 0-5 2-5 5v4c0 4-1 6-6 6" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/>`,
  // database
  data: (c) => `<ellipse cx="0" cy="-11" rx="14" ry="5" fill="none" stroke="${c}" stroke-width="2"/><path d="M-14 -11V11a14 5 0 0 0 28 0V-11M-14 0a14 5 0 0 0 28 0" fill="none" stroke="${c}" stroke-width="2"/>`,
  // rocket
  ship: (c) => `<g class="lift"><path d="M0 -17C7 -11 9 -3 7 6H-7C-9 -3 -7 -11 0 -17Z" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"/><circle cx="0" cy="-5" r="3" fill="${c}"/><path d="M-7 1L-12 8L-7 7M7 1L12 8L7 7" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"/><path class="burn" d="M-3.5 9L0 17L3.5 9Z" fill="#FB923C"/></g>`,
};

const STAGES = [
  { icon: 'ui', color: P.sky, glow: 'glowT', name: 'Interface', tools: 'React · Next.js · React Native' },
  { icon: 'api', color: P.violet, glow: 'glowV', name: 'API', tools: 'Express · Django' },
  { icon: 'data', color: P.teal, glow: 'glowT', name: 'Data', tools: 'PostgreSQL · MongoDB · Supabase' },
  { icon: 'ship', color: P.gold, glow: 'glowG', name: 'Ship', tools: 'Vercel · Git · GitHub' },
];

export function pipeline() {
  const nodes = STAGES.map((s, i) => {
    const x = XS[i];
    return `<g class="pop" style="animation-delay:${(0.15 + i * 0.18).toFixed(2)}s">
<circle cx="${x}" cy="${CY}" r="80" fill="url(#${s.glow})"/>
<circle cx="${x}" cy="${CY}" r="44" fill="${P.panel}" stroke="${P.edge}" stroke-width="1.5"/>
<circle class="ring" style="animation-delay:${(i * 0.55).toFixed(2)}s;animation-duration:2.6s" cx="${x}" cy="${CY}" r="44" fill="none" stroke="${s.color}" stroke-opacity=".5"/>
<g transform="translate(${x} ${CY})">${ICONS[s.icon](s.color)}</g>
</g>
<g class="rise" style="animation-delay:${(0.4 + i * 0.18).toFixed(2)}s">
${text(x, CY + 78, s.name, { size: 16, weight: 600, anchor: 'middle' })}
${text(x, CY + 100, s.tools, { size: 11.5, fill: P.text2, anchor: 'middle' })}
</g>`;
  }).join('');

  const links = XS.slice(0, -1)
    .map((x, i) => {
      const d = `M${x + 52} ${CY}H${XS[i + 1] - 52}`;
      return `<path d="${d}" stroke="rgba(160,170,255,.35)" stroke-width="2" stroke-dasharray="1 7" stroke-linecap="round"/>${packet(d, [P.sky, P.violet, P.teal][i], { dur: 1.8, begin: i * 0.6, r: 3.5 })}`;
    })
    .join('');

  const css = `
.lift{animation:lift 2.4s ease-in-out infinite}
@keyframes lift{0%,100%{transform:translateY(1px)}50%{transform:translateY(-3px)}}
.burn{animation:burn .35s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:center top}
@keyframes burn{from{transform:scaleY(.7)}to{transform:scaleY(1.15)}}`;

  return doc({
    w: W,
    h: H,
    title: 'How I build: interface, API, data, ship',
    desc: STAGES.map((s) => `${s.name}: ${s.tools}`).join('. '),
    css,
    body: `${sky(W, H, { seed: 3, stars: 34 })}${links}${nodes}`,
  });
}
