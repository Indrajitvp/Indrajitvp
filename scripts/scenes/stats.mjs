import { doc, sky, text, tw, GREEN, P } from '../svg.mjs';
import { LEETCODE_USER } from '../fetch-stats.mjs';

const W = 400;
const X = 26;
const CELL = 10;
const PITCH = 13;
const Y_CHIPS = 178;
const fmt = (n) => Number(n).toLocaleString('en-US');

// Pills laid out left to right, wrapping at maxW. Returns { svg, height }.
function chips(items, x, y, maxW, delay = 0.6) {
  const CH = 26;
  const GAP = 7;
  let cx = 0;
  let cy = 0;
  let out = '';
  items.forEach(({ label, dot }, n) => {
    const w = Math.ceil(tw(label, 12, { weight: 600 }) + 32);
    if (cx > 0 && cx + w > maxW) {
      cx = 0;
      cy += CH + GAP;
    }
    out += `<g transform="translate(${x + cx} ${y + cy})"><g class="pop" style="animation-delay:${(delay + n * 0.06).toFixed(2)}s">
<rect x=".5" y=".5" width="${w - 1}" height="${CH - 1}" rx="${(CH - 1) / 2}" fill="${P.panel}" stroke="${P.edge}"/>
<circle cx="13" cy="${CH / 2}" r="3.5" fill="${dot}"/>${text(22, CH / 2 + 4.2, label, { size: 12, weight: 600 })}</g></g>`;
    cx += w + GAP;
  });
  return { svg: out, height: cy + CH };
}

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

function legend(xr, y) {
  const cells = GREEN.map((c, i) => `<rect x="${xr - 30 - (5 - i) * 13}" y="${y - 9}" width="10" height="10" rx="2" fill="${c}"/>`).join('');
  return `${text(xr - 30 - 5 * 13 - 6, y, 'LESS', { size: 9, font: 'm', fill: P.muted, anchor: 'end', ls: 1 })}${cells}${text(xr, y, 'MORE', { size: 9, font: 'm', fill: P.muted, anchor: 'end', ls: 1 })}`;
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
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="7"/>${arcs}`;
}

const ringCenter = (cx, cy, value, caption) =>
  `<g class="fade" style="animation-delay:.9s">${text(cx, cy + 5, value, { size: 22, font: 'd', anchor: 'middle' })}${text(cx, cy + 19, caption, { size: 8, font: 'm', fill: P.muted, anchor: 'middle', ls: 1.2 })}</g>`;

const livePill = () => `
<g transform="translate(${W - X - 58} 26)">
  <rect x=".5" y=".5" width="57" height="22" rx="11" fill="${P.panel}" stroke="${P.edge}"/>
  <circle class="ring" cx="14" cy="11.5" r="3.5" fill="${P.live}"/><circle cx="14" cy="11.5" r="3.5" fill="${P.live}"/>
  ${text(24, 15.5, 'LIVE', { size: 9.5, font: 'm', fill: P.live, ls: 1.6 })}
</g>`;

function shell({ H, seed, accent, glow, title, desc, name, logo, big, sub, ring, chipItems, days, foot }) {
  const c = chips(chipItems, X, Y_CHIPS, W - 2 * X);
  const yMap = Y_CHIPS + c.height + 36;
  const body = `
${sky(W, H, { seed, stars: 26 })}
<circle cx="${W - 70}" cy="104" r="130" fill="url(#${glow})"/>
<g class="rise">${logo(X + 9, 37)}${text(X + 26, 41.5, name, { size: 11, font: 'm', fill: accent, ls: 2.2 })}</g>
${livePill()}
<g class="rise" style="animation-delay:.15s">${text(X - 2, 128, big, { size: 72, font: 'd' })}</g>
<g class="rise" style="animation-delay:.3s">${text(X, 152, sub, { size: 13.5, fill: P.text2 })}</g>
${ring}
${c.svg}
${text(X, yMap - 12, 'LAST 26 WEEKS', { size: 9, font: 'm', fill: P.muted, ls: 1.4 })}
${legend(W - X, yMap - 12)}
${heatmap(days, X + 1, yMap)}
${text(X, yMap + 7 * PITCH + 26, foot, { size: 9.5, font: 'm', fill: P.muted })}
`;
  return doc({ w: W, h: H, title, desc, body });
}

const heightFor = (items) => Y_CHIPS + chips(items, X, Y_CHIPS, W - 2 * X).height + 36 + 7 * PITCH + 26 + 22;

const lcLogo = (cx, cy) => `<path d="M${cx - 3} ${cy - 6}L${cx - 7} ${cy}L${cx - 3} ${cy + 6}M${cx + 3} ${cy - 6}L${cx + 7} ${cy}L${cx + 3} ${cy + 6}" fill="none" stroke="#FFA116" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`;
const ghLogo = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="7" fill="none" stroke="${P.text}" stroke-width="1.6"/><circle cx="${cx}" cy="${cy}" r="2.2" fill="${P.text}"/>`;

export function stats(data) {
  const lc = data.leetcode;
  const gh = data.github;
  // Oldest successful fetch across the two sources, so the date never claims more than the numbers deserve.
  const stamps = [lc.fetchedAt, gh.fetchedAt].filter(Boolean).sort();
  const when = new Date(stamps[0] || Date.now()).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  const foot = `UPDATED ${when.toUpperCase()} · REFRESHED DAILY`;

  const EASY = P.teal;
  const MED = P.gold;
  const HARD = P.rose;
  const lcChips = [
    { label: `Easy ${fmt(lc.easy)}`, dot: EASY },
    { label: `Medium ${fmt(lc.medium)}`, dot: MED },
    { label: `Hard ${fmt(lc.hard)}`, dot: HARD },
    ...(lc.contests ? [{ label: `${lc.contests} contests`, dot: P.violet }] : []),
  ];
  const ghChips = [
    { label: `${gh.current}-day streak`, dot: '#FB923C' },
    { label: `${gh.longest}-day best this year`, dot: P.gold },
    { label: `${gh.activeDays} active days`, dot: P.live },
    ...(gh.repos != null ? [{ label: `${fmt(gh.repos)} repos`, dot: P.sky }] : []),
  ];
  const H = Math.max(heightFor(lcChips), heightFor(ghChips));

  const rx = W - X - 46;
  const ry = 106;
  const lcRing =
    donut(rx, ry, 36, [[lc.easy, EASY], [lc.medium, MED], [lc.hard, HARD]]) +
    (lc.rating ? ringCenter(rx, ry, fmt(lc.rating), 'RATING') : ringCenter(rx, ry, fmt(lc.hard), 'HARD'));
  const pct = Math.min(1, gh.activeDays / 365);
  const ghRing = donut(rx, ry, 36, [[pct, P.live], [1 - pct, 'rgba(0,0,0,0)']]) + ringCenter(rx, ry, `${Math.round(pct * 100)}%`, 'ACTIVE');

  return {
    leetcode: shell({
      H,
      seed: 17,
      accent: '#FFA116',
      glow: 'glowG',
      logo: lcLogo,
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
      seed: 29,
      accent: P.text,
      glow: 'glowT',
      logo: ghLogo,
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
