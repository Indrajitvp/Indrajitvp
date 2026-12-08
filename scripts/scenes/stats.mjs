import { doc, text, tw, GREEN, P, W, R } from '../svg.mjs';
import { LEETCODE_USER } from '../fetch-stats.mjs';

// One full-width row per source: a headline number and a full-year heatmap.
const H = 282;
const X = 30;
const GRID_X = 64; // leaves room for the weekday labels
const GRID_Y = 140;
const PITCH = 13.4;
const CELL = 10.6;
const fmt = (n) => Number(n).toLocaleString('en-US');
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Square-root scale, so a few big days do not wash every other day out to the lightest green.
const levelOf = (d, max) => d.level ?? (d.count === 0 ? 0 : Math.min(4, Math.max(1, Math.ceil(4 * Math.sqrt(d.count / max)))));

function heatmap(days) {
  const max = Math.max(1, ...days.map((d) => d.count));
  const first = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();
  let cols = 0;
  const weekly = [];
  const months = [];
  const cells = days
    .map((d, i) => {
      const slot = i + first;
      const col = Math.floor(slot / 7);
      const row = slot % 7;
      cols = col + 1;
      weekly[col] = (weekly[col] || 0) + d.count;
      const date = new Date(`${d.date}T00:00:00Z`);
      // Label a month above the first column that starts in it.
      if (date.getUTCDate() <= 7 && row === 0 && col > 0) months.push([col, MONTHS[date.getUTCMonth()]]);
      const x = (GRID_X + col * PITCH).toFixed(1);
      const y = (GRID_Y + row * PITCH).toFixed(1);
      return `<rect class="cell" style="animation-delay:${(0.3 + col * 0.022).toFixed(3)}s" x="${x}" y="${y}" width="${CELL}" height="${CELL}" rx="2.4" fill="${GREEN[levelOf(d, max)]}"/>`;
    })
    .join('');

  const monthLabels = months
    .map(([col, m]) => text(+(GRID_X + col * PITCH).toFixed(1), GRID_Y - 11, m, { size: 10, fill: P.muted }))
    .join('');
  const dayLabels = [
    [1, 'Mon'],
    [3, 'Wed'],
    [5, 'Fri'],
  ]
    .map(([row, l]) => text(X, GRID_Y + row * PITCH + 9, l, { size: 10, fill: P.muted }))
    .join('');

  // Today: the last cell, with a pulsing outline.
  const last = days.length - 1 + first;
  const tx = GRID_X + Math.floor(last / 7) * PITCH;
  const ty = GRID_Y + (last % 7) * PITCH;
  const today = `<rect class="today" x="${(tx - 2).toFixed(1)}" y="${(ty - 2).toFixed(1)}" width="${CELL + 4}" height="${CELL + 4}" rx="3.5" fill="none" stroke="${GREEN[4]}" stroke-width="1.4"/>`;

  // A soft band of light that sweeps across the grid now and then.
  const gridW = cols * PITCH;
  const sweep = `<clipPath id="gridClip"><rect x="${GRID_X - 2}" y="${GRID_Y - 2}" width="${gridW + 4}" height="${7 * PITCH + 4}"/></clipPath>
<g clip-path="url(#gridClip)"><rect class="sweep" x="${GRID_X - 90}" y="${GRID_Y - 2}" width="90" height="${7 * PITCH + 4}" fill="url(#sweepG)"/></g>`;

  // A soft green light behind the busiest week; it moves as the activity does.
  const best = weekly.reduce((b, v, i) => (v > (weekly[b] || 0) ? i : b), 0);
  const bx = GRID_X + best * PITCH + CELL / 2;
  const by = GRID_Y + 3 * PITCH + CELL / 2;
  const glow = `<ellipse class="bestGlow" cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" rx="74" ry="96" fill="url(#bestG)"/>`;

  return { svg: monthLabels + dayLabels + glow + cells + today + sweep, gridW };
}

function legend(xr, y) {
  const cells = GREEN.map((c, i) => `<rect x="${xr - 34 - (5 - i) * 14}" y="${y - 10}" width="${CELL}" height="${CELL}" rx="2.4" fill="${c}"/>`).join('');
  return `${text(xr - 34 - 5 * 14 - 6, y, 'Less', { size: 10, fill: P.muted, anchor: 'end' })}${cells}${text(xr, y, 'More', { size: 10, fill: P.muted, anchor: 'end' })}`;
}

const livePill = () => `
<g transform="translate(${W - X - 58} 26)">
  <rect x=".5" y=".5" width="57" height="22" rx="11" fill="${P.panel}" stroke="${P.edge}"/>
  <circle class="ring" cx="14" cy="11.5" r="3.5" fill="${P.live}"/><circle cx="14" cy="11.5" r="3.5" fill="${P.live}"/>
  ${text(24, 15.5, 'LIVE', { size: 9.5, font: 'm', fill: P.live, ls: 1.6 })}
</g>`;

function row({ accent, logo, name, big, caption, days, foot, title, desc }) {
  const map = heatmap(days);
  const bigW = tw(big, 54, { font: 'd' });
  const body = `
<rect width="${W}" height="${H}" rx="${R}" fill="#0F1530"/>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="${R - 0.5}" fill="none" stroke="${P.edge}"/>
<path d="M${R} 1H${W - R}" stroke="${GREEN[4]}" stroke-opacity=".22" stroke-width="1.5"/>
<path d="M${R} 1H${W - R}" stroke="url(#edgeG)" stroke-width="2" stroke-linecap="round"/>
<g class="rise">${logo(X + 9, 37)}${text(X + 26, 41.5, name, { size: 11, font: 'm', fill: accent, ls: 2.4 })}</g>
${livePill()}
<g class="rise" style="animation-delay:.15s">
  ${text(X - 1, 104, big, { size: 54, font: 'd' })}
  ${text(X + bigW + 12, 103, caption, { size: 15, fill: P.text2 })}
</g>
${legend(W - X, 104)}
${map.svg}
<rect x="${X}" y="${H - 44}" width="${W - 2 * X}" height="1" fill="rgba(255,255,255,.07)"/>
${text(X, H - 22, foot, { size: 9.5, font: 'm', fill: P.muted, ls: 0.6 })}
${text(W - X, H - 22, 'LAST 12 MONTHS', { size: 9.5, font: 'm', fill: P.muted, anchor: 'end', ls: 0.6 })}
`;
  const css = `
.cell{animation:cell .5s ease-out both}
@keyframes cell{from{opacity:0;transform:translateY(-3px)}to{opacity:1;transform:translateY(0)}}
.today{animation:today 1.8s ease-in-out infinite}
.bestGlow{animation:bestGlow 4s ease-in-out infinite}
@keyframes bestGlow{0%,100%{opacity:.7}50%{opacity:1}}
@keyframes today{0%,100%{stroke-opacity:.2}50%{stroke-opacity:1}}
.sweep{animation:sweepx 7s ease-in-out 2s infinite}
@keyframes sweepx{0%{transform:translateX(0)}45%,100%{transform:translateX(${(map.gridW + 180).toFixed(0)}px)}}`;
  const defs = `<linearGradient id="edgeG" gradientUnits="userSpaceOnUse" x1="-260" y1="0" x2="0" y2="0"><stop offset="0" stop-color="${GREEN[4]}" stop-opacity="0"/><stop offset=".5" stop-color="${GREEN[4]}"/><stop offset="1" stop-color="${GREEN[4]}" stop-opacity="0"/><animateTransform attributeName="gradientTransform" type="translate" from="0 0" to="${W + 260} 0" dur="6s" repeatCount="indefinite"/></linearGradient>
<radialGradient id="bestG"><stop offset="0" stop-color="${GREEN[4]}" stop-opacity=".42"/><stop offset=".55" stop-color="${GREEN[3]}" stop-opacity=".14"/><stop offset="1" stop-color="${GREEN[3]}" stop-opacity="0"/></radialGradient>
<linearGradient id="sweepG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
  return doc({ w: W, h: H, title, desc, defs, css, body });
}

const lcLogo = (cx, cy) => `<path d="M${cx - 3} ${cy - 6}L${cx - 7} ${cy}L${cx - 3} ${cy + 6}M${cx + 3} ${cy - 6}L${cx + 7} ${cy}L${cx + 3} ${cy + 6}" fill="none" stroke="#FFA116" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`;
const ghLogo = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="7" fill="none" stroke="${P.text}" stroke-width="1.6"/><circle cx="${cx}" cy="${cy}" r="2.2" fill="${P.text}"/>`;

export function stats(data) {
  const lc = data.leetcode;
  const gh = data.github;
  // Oldest successful fetch across the two sources, so the date never claims more than the numbers deserve.
  const stamps = [lc.fetchedAt, gh.fetchedAt].filter(Boolean).sort();
  const when = new Date(stamps[0] || Date.now()).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  const foot = `UPDATED ${when.toUpperCase()} · REFRESHED DAILY`;

  return {
    leetcode: row({
      accent: '#FFA116',
      logo: lcLogo,
      name: 'LEETCODE',
      big: fmt(lc.solved),
      caption: 'problems solved',
      days: lc.days,
      foot,
      title: `LeetCode: ${lc.solved} problems solved`,
      desc: `LeetCode (${LEETCODE_USER}): ${lc.solved} problems solved, with a heatmap of submissions over the last 12 months.`,
    }),
    github: row({
      accent: P.text,
      logo: ghLogo,
      name: 'GITHUB',
      big: fmt(gh.total),
      caption: 'contributions in the last year',
      days: gh.days,
      foot,
      title: `GitHub: ${gh.total} contributions in the last year`,
      desc: `GitHub: ${gh.total} contributions in the last year, with a heatmap of daily contributions over the last 12 months.`,
    }),
  };
}
