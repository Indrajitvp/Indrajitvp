import { doc, card, text, wrap, chips, blobs, label, SOFT_FILTER, P } from '../svg.mjs';

const W = 400;
const X = 30;
const MAX_W = W - 10 - 2 * 25;

const PROJECTS = {
  sastranet: {
    name: 'SASTRANET',
    desc: 'A campus super-app for 16,000+ students at SASTRA University — native on Android and iOS, with real-time academic data and a custom home-screen widget ecosystem.',
    stack: [
      { label: 'React', dot: '#61DAFB' },
      { label: 'React Native', dot: '#61DAFB' },
      { label: 'Express.js', dot: '#444444' },
      { label: 'MongoDB', dot: '#47A248' },
    ],
    accent: P.blue,
    bg: P.blueBg,
    edge: P.blueEdge,
    link: null,
  },
  algomates: {
    name: 'ALGOMATES',
    desc: 'A competitive programming community platform with streak tracking, leaderboards and LeetCode-synced progress — 100+ active users, built solo end to end.',
    stack: [
      { label: 'Next.js', dot: '#111111' },
      { label: 'Django', dot: '#0C4B33' },
      { label: 'Supabase', dot: '#3ECF8E' },
      { label: 'Vercel', dot: '#111111' },
    ],
    accent: P.rose,
    bg: P.roseBg,
    edge: P.roseEdge,
    link: 'algomates.dev',
  },
};

// Phone with widgets floating around it.
const phoneArt = (accent) => `
<g transform="translate(300 16)">
  <g class="float">
    <rect width="62" height="100" rx="13" fill="#fff" stroke="${accent}" stroke-width="2.4"/>
    <rect x="22" y="6" width="18" height="4" rx="2" fill="${accent}" opacity=".35"/>
    <rect class="pop" style="animation-delay:.5s" x="8" y="20" width="46" height="22" rx="6" fill="${accent}" opacity=".85"/>
    <rect class="pop" style="animation-delay:.7s" x="8" y="48" width="21" height="22" rx="6" fill="${P.amber}"/>
    <rect class="pop" style="animation-delay:.9s" x="33" y="48" width="21" height="22" rx="6" fill="${P.mint}"/>
    <rect class="pop" style="animation-delay:1.1s" x="8" y="76" width="46" height="16" rx="6" fill="${P.violet}" opacity=".75"/>
  </g>
  <g class="bob"><rect x="-26" y="26" width="22" height="22" rx="7" fill="${P.amber}" stroke="#fff" stroke-width="2.5"/></g>
  <g class="bob" style="animation-delay:-1.6s"><rect x="72" y="62" width="20" height="20" rx="6" fill="${P.mint}" stroke="#fff" stroke-width="2.5"/></g>
</g>`;

// Leaderboard bars that keep rising and falling, with a streak flame above.
const barsArt = (accent) => {
  const bars = [
    [0, 30, P.violet, 0],
    [22, 48, accent, 0.4],
    [44, 38, P.amber, 0.8],
    [66, 68, P.mint, 1.2],
  ]
    .map(([dx, h, fill, d]) => `<rect class="growy-loop" style="animation-delay:-${d}s" x="${dx}" y="${100 - h}" width="16" height="${h}" rx="5" fill="${fill}"/>`)
    .join('');
  return `
<g transform="translate(296 18)">
  ${bars}
  <g transform="translate(66 -2)"><g class="flame">
    <path d="M8 0C8 0 0 9 0 15a8 8 0 0 0 16 0C16 9 8 0 8 0Z" fill="#FF7A3D"/><path d="M8 8C8 8 4 13 4 16a4 4 0 0 0 8 0C12 13 8 8 8 8Z" fill="#FFD24B"/>
  </g></g>
</g>`;
};

function layout(p) {
  const lines = wrap(p.desc, MAX_W, 14.5);
  const yDesc = 140;
  const yEnd = yDesc + lines.length * 21;
  const yLink = p.link ? yEnd + 12 : yEnd - 8;
  const yChips = (p.link ? yLink + 18 : yEnd + 6) + 4;
  const c = chips(p.stack, X, yChips, MAX_W, { delay: 0.7 });
  return { lines, yDesc, yLink, yChips, c, height: yChips + c.height + 30 };
}

function render(key, H) {
  const p = PROJECTS[key];
  const L = layout(p);
  const art = key === 'sastranet' ? phoneArt(p.accent) : barsArt(p.accent);
  const body = `
${card(W, H, p.bg, p.edge)}
${blobs([[330, 50, 80, key === 'sastranet' ? '#9CCBFF' : '#FFB3D1', 0], [40, H - 20, 70, '#FFE7AA', 6]])}
${label(X - 2, 42, 'FEATURED PROJECT', p.accent)}
<g class="rise" style="animation-delay:.15s"><text x="${X}" y="98" font-size="33" font-weight="900" letter-spacing="-.5" fill="${P.ink}">${p.name}</text></g>
<rect class="growx" style="animation-delay:.4s" x="${X}" y="108" width="72" height="5" rx="2.5" fill="${p.accent}"/>
${art}
<g class="rise" style="animation-delay:.4s">${text(X, L.yDesc, L.lines, { size: 14.5, fill: '#38345A', lh: 1.45 })}</g>
${p.link ? `<g class="rise" style="animation-delay:.6s"><text x="${X}" y="${L.yLink + 8}" font-size="14.5" font-weight="800" fill="${p.accent}">${p.link}</text><g transform="translate(${X + 8 + p.link.length * 8.4} ${L.yLink + 3.5})"><g class="nudge"><path d="M0 -5L6 0L0 5M-8 0H6" fill="none" stroke="${p.accent}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g></g></g>` : ''}
${L.c.svg}
`;
  return doc({
    w: W,
    h: H,
    title: `${p.name}: ${p.stack.map((s) => s.label).join(', ')}`,
    desc: `${p.name}. ${p.desc} Built with ${p.stack.map((s) => s.label).join(', ')}.`,
    defs: SOFT_FILTER,
    body,
  });
}

export function projects() {
  const H = Math.max(...Object.keys(PROJECTS).map((k) => layout(PROJECTS[k]).height));
  return { sastranet: render('sastranet', H), algomates: render('algomates', H) };
}
