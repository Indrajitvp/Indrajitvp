import { doc, card, chips, blobs, label, SOFT_FILTER, esc, P } from '../svg.mjs';
import { LEETCODE_USER } from '../fetch-stats.mjs';

const W = 400;
const X = 30;
const CELL = 10;
const PITCH = 13;
const fmt = (n) => Number(n).toLocaleString('en-US');

const LEVELS = {
  amber: ['rgba(30,27,58,.07)', '#FBE49A', '#F8C94A', '#F5A623', '#E07B00'],
  violet: ['rgba(30,27,58,.07)', '#DAD1FF', '#B7A4FF', '#8F73FF', '#6C4DFF'],
};

// 26 weekly columns, Sunday on top. Cells fade in from left to right.
function heatmap(days, levels, x, y) {
  const max = Math.max(1, ...days.map((d) => d.count));
  const first = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();
  return days
    .map((d, i) => {
      const slot = i + first;
      const col = Math.floor(slot / 7);
      const row = slot % 7;
      const lvl = d.level ?? (d.count === 0 ? 0 : Math.min(4, Math.max(1, Math.ceil((4 * d.count) / max))));
      return `<rect class="fade" style="animation-delay:${(0.5 + col * 0.045).toFixed(2)}s" x="${x + col * PITCH}" y="${y + row * PITCH}" width="${CELL}" height="${CELL}" rx="2.5" fill="${levels[lvl]}"/>`;
    })
    .join('');
}

// Arc segments of a ring that draw themselves in. parts: [[value, color], ...]
function donut(cx, cy, r, parts, track) {
  const C = 2 * Math.PI * r;
  const total = parts.reduce((s, [v]) => s + v, 0) || 1;
  let offset = 0;
  const arcs = parts
    .map(([v, color], i) => {
      const len = Math.max(0, (v / total) * C - 3);
      const svg = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-width="11" stroke-linecap="round" stroke-dasharray="0 ${C.toFixed(1)}" stroke-dashoffset="${(-offset).toFixed(1)}" transform="rotate(-90 ${cx} ${cy})">
<animate attributeName="stroke-dasharray" from="0 ${C.toFixed(1)}" to="${len.toFixed(1)} ${(C - len).toFixed(1)}" dur="1.2s" begin="${(0.3 + i * 0.25).toFixed(2)}s" fill="freeze" calcMode="spline" keySplines=".2 .8 .2 1" keyTimes="0;1"/></circle>`;
      offset += (v / total) * C;
      return svg;
    })
    .join('');
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${track}" stroke-width="11"/>${arcs}`;
}

const livePill = (accent) => `
<g transform="translate(${W - 30 - 62} 28)">
  <rect width="62" height="26" rx="13" fill="#fff" fill-opacity=".85"/>
  <circle class="ring" cx="16" cy="13" r="4.5" fill="${accent}"/><circle cx="16" cy="13" r="4.5" fill="${accent}"/>
  <text x="27" y="17.4" font-size="11.5" font-weight="800" letter-spacing="1.4" fill="${accent}">LIVE</text>
</g>`;

function shell({ H, bg, edge, accent, blob, title, desc, name, big, sub, ring, chipItems, days, levels, foot }) {
  const c = chips(chipItems, X, 178, W - 10 - 2 * 25, { delay: 0.6, stroke: edge });
  const yMap = 178 + c.height + 26;
  const body = `
${card(W, H, bg, edge)}
${blobs([[350, 60, 80, blob, 0], [40, H - 10, 70, '#FFE7AA', 6]])}
${label(X - 2, 40, name, accent)}
${livePill(accent)}
<g class="rise" style="animation-delay:.15s"><text x="${X}" y="124" font-size="58" font-weight="900" letter-spacing="-1.5" fill="${P.ink}">${esc(big)}</text></g>
<text class="rise" style="animation-delay:.3s" x="${X + 1}" y="148" font-size="14.5" font-weight="600" fill="${P.muted}">${esc(sub)}</text>
${ring}
${c.svg}
<text x="${X}" y="${yMap - 9}" font-size="10.5" font-weight="800" letter-spacing="1.6" fill="${P.muted}">LAST 26 WEEKS</text>
${heatmap(days, levels, X + 1, yMap)}
<text x="${X}" y="${yMap + 7 * PITCH + 22}" font-size="11" fill="${P.muted}">${esc(foot)}</text>
`;
  return doc({ w: W, h: H, title, desc, defs: SOFT_FILTER, body });
}

const heightFor = (items) => {
  const c = chips(items, X, 178, W - 10 - 2 * 25);
  return 178 + c.height + 26 + 7 * PITCH + 22 + 26;
};

export function stats(data) {
  const lc = data.leetcode;
  const gh = data.github;
  // Oldest successful fetch across the two sources, so the date never claims more than the numbers deserve.
  const stamps = [lc.fetchedAt, gh.fetchedAt].filter(Boolean).sort();
  const when = new Date(stamps[0] || Date.now()).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  const foot = `Updated ${when} · refreshed daily by GitHub Actions`;

  const lcChips = [
    { label: `Easy ${fmt(lc.easy)}`, dot: '#12B886' },
    { label: `Medium ${fmt(lc.medium)}`, dot: P.amber },
    { label: `Hard ${fmt(lc.hard)}`, dot: '#FF4F5E' },
    ...(lc.rating ? [{ label: `Rating ${fmt(lc.rating)}`, dot: P.violet }] : []),
    ...(lc.contests ? [{ label: `${lc.contests} contests`, dot: P.blue }] : []),
  ];
  const ghChips = [
    { label: `${gh.current}-day streak`, dot: P.peach },
    { label: `${gh.longest}-day best this year`, dot: P.rose },
    { label: `${gh.activeDays} active days`, dot: P.violet },
    ...(gh.repos != null ? [{ label: `${fmt(gh.repos)} repos`, dot: P.blue }] : []),
  ];
  const H = Math.max(heightFor(lcChips), heightFor(ghChips));

  const ringX = W - 30 - 44;
  const lcRing = `${donut(ringX, 98, 36, [[lc.easy, '#12B886'], [lc.medium, P.amber], [lc.hard, '#FF4F5E']], 'rgba(30,27,58,.08)')}
<g class="bob"><text x="${ringX}" y="106" font-size="22" font-weight="900" text-anchor="middle" fill="${P.amber}">{ }</text></g>`;

  const pct = Math.min(1, gh.activeDays / 365);
  const ghRing = `${donut(ringX, 98, 36, [[pct, P.violet], [1 - pct, 'rgba(30,27,58,0)']], 'rgba(30,27,58,.08)')}
<g transform="translate(${ringX - 11} 80)"><g class="flame"><path d="M11 0C11 0 0 12 0 21a11 11 0 0 0 22 0C22 12 11 0 11 0Z" fill="#FF7A3D"/><path d="M11 11C11 11 5 18 5 22a6 6 0 0 0 12 0C17 18 11 11 11 11Z" fill="#FFD24B"/></g></g>`;

  return {
    leetcode: shell({
      H,
      bg: P.amberBg,
      edge: P.amberEdge,
      accent: P.amber,
      blob: '#FFD98A',
      name: 'LEETCODE',
      big: fmt(lc.solved),
      sub: 'problems solved',
      ring: lcRing,
      chipItems: lcChips,
      days: lc.days,
      levels: LEVELS.amber,
      foot,
      title: `LeetCode: ${lc.solved} problems solved`,
      desc: `LeetCode (${LEETCODE_USER}): ${lc.solved} problems solved. ${lc.easy} easy, ${lc.medium} medium, ${lc.hard} hard.${lc.rating ? ` Contest rating ${lc.rating} across ${lc.contests} contests.` : ''}`,
    }),
    github: shell({
      H,
      bg: P.violetBg,
      edge: P.violetEdge,
      accent: P.violet,
      blob: '#C7B8FF',
      name: 'GITHUB',
      big: fmt(gh.total),
      sub: 'contributions in the last year',
      ring: ghRing,
      chipItems: ghChips,
      days: gh.days,
      levels: LEVELS.violet,
      foot,
      title: `GitHub: ${gh.total} contributions in the last year`,
      desc: `GitHub: ${gh.total} contributions in the last year. Current streak ${gh.current} days, longest ${gh.longest} days, ${gh.activeDays} active days${gh.repos != null ? `, ${gh.repos} public repositories` : ''}.`,
    }),
  };
}
