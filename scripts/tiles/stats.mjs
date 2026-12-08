import { doc, card, text, chips, eyebrow, goldGradient, tw, GREEN, P } from '../svg.mjs';
import { LEETCODE_USER } from '../fetch-stats.mjs';

const W = 400;
const X = 30;
const CELL = 10;
const PITCH = 13;
const Y_CHIPS = 186;
const fmt = (n) => Number(n).toLocaleString('en-US');

// 26 weekly columns, Sunday on top. Cells fade in from left to right.
function heatmap(days, x, y) {
  const max = Math.max(1, ...days.map((d) => d.count));
  const first = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();
  return days
    .map((d, i) => {
      const slot = i + first;
      const col = Math.floor(slot / 7);
      const row = slot % 7;
      const lvl = d.level ?? (d.count === 0 ? 0 : Math.min(4, Math.max(1, Math.ceil((4 * d.count) / max))));
      return `<rect class="fade" style="animation-delay:${(0.5 + col * 0.04).toFixed(2)}s" x="${x + col * PITCH}" y="${y + row * PITCH}" width="${CELL}" height="${CELL}" rx="2" fill="${GREEN[lvl]}"/>`;
    })
    .join('');
}

// Less ▪▪▪▪▪ More, right-aligned at xr.
function legend(xr, y) {
  const cells = GREEN.map((c, i) => `<rect x="${xr - 30 - (5 - i) * 13}" y="${y - 9}" width="10" height="10" rx="2" fill="${c}"/>`).join('');
  return `${text(xr - 30 - 5 * 13 - 6, y, 'LESS', { size: 9.5, font: 'm', fill: P.muted, anchor: 'end', ls: 1 })}${cells}${text(xr, y, 'MORE', { size: 9.5, font: 'm', fill: P.muted, anchor: 'end', ls: 1 })}`;
}

// Arc segments of a ring that draw themselves in. parts: [[value, color], ...]
function donut(cx, cy, r, parts) {
  const C = 2 * Math.PI * r;
  const total = parts.reduce((s, [v]) => s + v, 0) || 1;
  let offset = 0;
  const arcs = parts
    .map(([v, color], i) => {
      const len = Math.max(0, (v / total) * C - 3);
      const svg = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-width="7" stroke-linecap="round" stroke-dasharray="0 ${C.toFixed(1)}" stroke-dashoffset="${(-offset).toFixed(1)}" transform="rotate(-90 ${cx} ${cy})">
<animate attributeName="stroke-dasharray" from="0 ${C.toFixed(1)}" to="${len.toFixed(1)} ${(C - len).toFixed(1)}" dur="1.3s" begin="${(0.3 + i * 0.25).toFixed(2)}s" fill="freeze" calcMode="spline" keySplines=".2 .8 .2 1" keyTimes="0;1"/></circle>`;
      offset += (v / total) * C;
      return svg;
    })
    .join('');
  return `<circle cx="${cx}" cy="${cy}" r="${r + 16}" fill="url(#glow)"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="rgba(255,255,255,.07)" stroke-width="7"/>${arcs}`;
}

const livePill = () => `
<g transform="translate(${W - X - 60} 32)">
  <rect x=".5" y=".5" width="59" height="23" rx="11.5" fill="${P.s2}" stroke="rgba(255,255,255,.09)"/>
  <circle class="ring" cx="15" cy="12" r="3.5" fill="${P.live}"/><circle cx="15" cy="12" r="3.5" fill="${P.live}"/>
  ${text(25, 16, 'LIVE', { size: 10, font: 'm', fill: P.live, ls: 1.6 })}
</g>`;

function ringCenter(cx, cy, value, caption) {
  return `<g class="fade" style="animation-delay:.9s">${text(cx, cy + 5, value, { size: 24, font: 'd', anchor: 'middle' })}${text(cx, cy + 20, caption, { size: 8.5, font: 'm', fill: P.muted, anchor: 'middle', ls: 1.2 })}</g>`;
}

function shell({ H, title, desc, name, big, sub, ring, chipItems, days, foot }) {
  const c = chips(chipItems, X, Y_CHIPS, W - 2 * X, { delay: 0.6 });
  const yMap = Y_CHIPS + c.height + 40;
  const bigW = tw(big, 76, { font: 'd' });
  const body = `
${card(W, H, { glows: [[W - 70, 110, 180, 0], [40, H, 160, 4]] })}
${eyebrow(X, 48, name)}
${livePill()}
<g class="rise" style="animation-delay:.15s">${text(X - 2, 138, big, { size: 76, font: 'd', fill: 'url(#big)' })}</g>
<g class="rise" style="animation-delay:.3s">${text(X, 162, sub, { size: 14, fill: P.text2 })}</g>
${ring}
${c.svg}
${text(X, yMap - 12, 'LAST 26 WEEKS', { size: 9.5, font: 'm', fill: P.muted, ls: 1.4 })}
${legend(W - X, yMap - 12)}
${heatmap(days, X + 1, yMap)}
<rect x="${X}" y="${yMap + 7 * PITCH + 14}" width="${W - 2 * X}" height="1" fill="rgba(255,255,255,.07)"/>
${text(X, yMap + 7 * PITCH + 36, foot, { size: 10, font: 'm', fill: P.muted })}
`;
  return doc({ w: W, h: H, title, desc, defs: goldGradient('big', X, X + bigW), body });
}

const heightFor = (items) => {
  const c = chips(items, X, Y_CHIPS, W - 2 * X);
  return Y_CHIPS + c.height + 40 + 7 * PITCH + 36 + 28;
};

export function stats(data) {
  const lc = data.leetcode;
  const gh = data.github;
  // Oldest successful fetch across the two sources, so the date never claims more than the numbers deserve.
  const stamps = [lc.fetchedAt, gh.fetchedAt].filter(Boolean).sort();
  const when = new Date(stamps[0] || Date.now()).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  const foot = `UPDATED ${when.toUpperCase()} · REFRESHED DAILY`;

  const EASY = P.goldBright;
  const MED = P.gold;
  const HARD = P.goldDim;
  const lcChips = [
    { label: `Easy ${fmt(lc.easy)}`, dot: EASY },
    { label: `Medium ${fmt(lc.medium)}`, dot: MED },
    { label: `Hard ${fmt(lc.hard)}`, dot: HARD },
    ...(lc.contests ? [{ label: `${lc.contests} contests`, dot: P.text2 }] : []),
  ];
  const ghChips = [
    { label: `${gh.current}-day streak`, dot: P.goldBright },
    { label: `${gh.longest}-day best this year`, dot: P.gold },
    { label: `${gh.activeDays} active days`, dot: P.goldDim },
    ...(gh.repos != null ? [{ label: `${fmt(gh.repos)} repos`, dot: P.text2 }] : []),
  ];
  const H = Math.max(heightFor(lcChips), heightFor(ghChips));

  const rx = W - X - 46;
  const ry = 116;
  const lcRing =
    donut(rx, ry, 38, [[lc.easy, EASY], [lc.medium, MED], [lc.hard, HARD]]) +
    (lc.rating ? ringCenter(rx, ry, fmt(lc.rating), 'RATING') : ringCenter(rx, ry, fmt(lc.hard), 'HARD'));

  const pct = Math.min(1, gh.activeDays / 365);
  const ghRing =
    donut(rx, ry, 38, [[pct, P.gold], [1 - pct, 'rgba(0,0,0,0)']]) + ringCenter(rx, ry, `${Math.round(pct * 100)}%`, 'ACTIVE');

  return {
    leetcode: shell({
      H,
      name: 'LEETCODE',
      big: fmt(lc.solved),
      sub: 'problems solved',
      ring: lcRing,
      chipItems: lcChips,
      days: lc.days,
      foot,
      title: `LeetCode: ${lc.solved} problems solved`,
      desc: `LeetCode (${LEETCODE_USER}): ${lc.solved} problems solved. ${lc.easy} easy, ${lc.medium} medium, ${lc.hard} hard.${lc.rating ? ` Contest rating ${lc.rating} across ${lc.contests} contests.` : ''}`,
    }),
    github: shell({
      H,
      name: 'GITHUB',
      big: fmt(gh.total),
      sub: 'contributions in the last year',
      ring: ghRing,
      chipItems: ghChips,
      days: gh.days,
      foot,
      title: `GitHub: ${gh.total} contributions in the last year`,
      desc: `GitHub: ${gh.total} contributions in the last year. Current streak ${gh.current} days, longest ${gh.longest} days, ${gh.activeDays} active days${gh.repos != null ? `, ${gh.repos} public repositories` : ''}.`,
    }),
  };
}
