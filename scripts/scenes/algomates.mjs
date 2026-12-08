import { doc, sky, text, windowFrame, rng, GREEN, P, W } from '../svg.mjs';

const H = 290;

// Illustrative leaderboard rows: avatar colour, name-bar width, solved-bar width, streak.
const ROWS = [
  [P.gold, 70, 190, 48],
  [P.sky, 58, 168, 41],
  [P.violet, 80, 150, 33],
  [P.rose, 52, 124, 26],
  [P.teal, 64, 96, 19],
];

const flame = (x, y, s = 1, d = 0) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><g class="flame" style="animation-delay:-${d}s"><path d="M0 -12C0 -12 -7 -4 -7 1a7 7 0 0 0 14 0C7 -4 0 -12 0 -12Z" fill="#FB923C"/><path d="M0 -4C0 -4 -3.5 0 -3.5 2.5a3.5 3.5 0 0 0 7 0C3.5 0 0 -4 0 -4Z" fill="#FDE047"/></g></g>`;

function leaderboard(x0, y0) {
  const head = ['#', 'CODER', 'SOLVED', 'STREAK'];
  const cols = [x0, x0 + 30, x0 + 150, x0 + 370];
  const header = head.map((h, i) => text(cols[i], y0, h, { size: 9.5, font: 'm', fill: P.muted, ls: 1.6 })).join('');
  const rows = ROWS.map(([c, nameW, solvedW, streak], i) => {
    const y = y0 + 22 + i * 34;
    const me = i === 2;
    return `<g class="rise" style="animation-delay:${(0.2 + i * 0.12).toFixed(2)}s">
${me ? `<rect class="me" x="${x0 - 10}" y="${y - 4}" width="${cols[3] - x0 + 72}" height="30" rx="9" fill="rgba(167,139,250,.1)" stroke="${P.violet}" stroke-opacity=".55"/>` : ''}
${text(cols[0], y + 15.5, String(i + 1), { size: 15, font: 'd', fill: i === 0 ? P.gold : P.text2 })}
<circle cx="${cols[1] + 10}" cy="${y + 11}" r="10" fill="${c}" opacity=".9"/>
<circle cx="${cols[1] + 10}" cy="${y + 8}" r="3.5" fill="${P.panel}" opacity=".6"/><path d="M${cols[1] + 3} ${y + 17}a7 5 0 0 1 14 0z" fill="${P.panel}" opacity=".6"/>
<rect x="${cols[1] + 28}" y="${y + 8}" width="${nameW}" height="6" rx="3" fill="rgba(255,255,255,.2)"/>
<rect x="${cols[2]}" y="${y + 6}" width="200" height="10" rx="5" fill="rgba(255,255,255,.06)"/>
<rect class="growx" style="animation-delay:${(0.5 + i * 0.12).toFixed(2)}s" x="${cols[2]}" y="${y + 6}" width="${solvedW}" height="10" rx="5" fill="url(#solved)"/>
${flame(cols[3] + 8, y + 15, 0.9, i * 0.3)}
${text(cols[3] + 22, y + 15.5, String(streak), { size: 15, font: 'd' })}
</g>`;
  }).join('');
  return header + rows;
}

function streakGrid(x0, y0) {
  // 14 weeks of placeholder activity that lights up column by column, then repeats.
  const r = rng(5);
  const cells = [];
  for (let col = 0; col < 14; col++) {
    for (let row = 0; row < 7; row++) {
      const v = r();
      const lvl = v < 0.18 ? 0 : v < 0.4 ? 1 : v < 0.65 ? 2 : v < 0.85 ? 3 : 4;
      cells.push(`<rect x="${x0 + col * 15}" y="${y0 + row * 15}" width="12" height="12" rx="2.5" fill="${GREEN[0]}"/>${lvl ? `<rect class="lit" style="animation-delay:${(col * 0.22).toFixed(2)}s" x="${x0 + col * 15}" y="${y0 + row * 15}" width="12" height="12" rx="2.5" fill="${GREEN[lvl]}"/>` : ''}`);
    }
  }
  return cells.join('');
}

function sync(x, y) {
  return `<rect x="${x}" y="${y}" width="210" height="34" rx="10" fill="${P.panel2}" stroke="${P.edge}"/>
<g transform="translate(${x + 20} ${y + 17})"><g class="spin"><path d="M-6 -2a6 6 0 0 1 11 -2M6 2a6 6 0 0 1 -11 2" fill="none" stroke="#FFA116" stroke-width="1.6" stroke-linecap="round"/><path d="M5 -7v3h-3M-5 7v-3h3" fill="none" stroke="#FFA116" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></g></g>
${text(x + 36, y + 21.5, 'LeetCode sync', { size: 12, weight: 600 })}
<g class="synced">${text(x + 196, y + 21.5, 'synced', { size: 10, font: 'm', fill: P.live, anchor: 'end' })}</g>`;
}

export function algomates() {
  const fx = 20;
  const fy = 18;
  const fw = W - 40;
  const fh = H - 36;
  const split = 500;
  const body = `
${sky(W, H, { seed: 41 })}
<circle cx="200" cy="150" r="200" fill="url(#glowV)"/>
<circle cx="650" cy="150" r="170" fill="url(#glowT)"/>
${windowFrame(fx, fy, fw, fh, 'algomates.dev  ·  leaderboard')}
${leaderboard(fx + 24, fy + 58)}
<rect x="${split}" y="${fy + 44}" width="1" height="${fh - 62}" fill="${P.edge}"/>
${flame(split + 30, fy + 70, 1.3)}
${text(split + 46, fy + 70, 'STREAKS', { size: 10.5, font: 'm', fill: P.gold, ls: 2.2 })}
${streakGrid(split + 24, fy + 86)}
${sync(split + 24, fy + 196)}
`;
  const css = `
.flame{animation:flame 1.1s ease-in-out infinite;transform-box:fill-box;transform-origin:center bottom}
@keyframes flame{0%,100%{transform:scale(1,1) rotate(-3deg)}50%{transform:scale(.92,1.1) rotate(3deg)}}
.lit{animation:lit 6s ease-in-out infinite both}
@keyframes lit{0%{opacity:0}8%,80%{opacity:1}92%,100%{opacity:0}}
.me{animation:me 2.4s ease-in-out infinite}
@keyframes me{0%,100%{stroke-opacity:.25}50%{stroke-opacity:.8}}
.synced{animation:synced 3s ease-in-out infinite}
@keyframes synced{0%,35%{opacity:0}50%,90%{opacity:1}100%{opacity:0}}`;
  const defs = `<linearGradient id="solved" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${P.teal}"/><stop offset="1" stop-color="${P.sky}"/></linearGradient>`;
  return doc({
    w: W,
    h: H,
    title: 'ALGOMATES: leaderboards, streaks and LeetCode-synced progress',
    desc: 'An app window showing a leaderboard with solved-problem bars and streak flames, an activity grid lighting up in green, and a LeetCode sync indicator.',
    defs,
    css,
    body,
  });
}
