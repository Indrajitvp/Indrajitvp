import { doc, card, text, wrap, chips, eyebrow, tw, P } from '../svg.mjs';

const W = 400;
const X = 30;
const MAX_W = W - 2 * X;

const PROJECTS = {
  sastranet: {
    n: '01',
    name: 'SASTRANET',
    highlight: '16,000+ STUDENTS · ANDROID & iOS',
    desc: 'A campus super-app for 16,000+ students at SASTRA University, native on Android and iOS, with real-time academic data and a custom home-screen widget ecosystem.',
    stack: ['React', 'React Native', 'Express.js', 'MongoDB'],
    link: null,
  },
  algomates: {
    n: '02',
    name: 'ALGOMATES',
    highlight: '100+ ACTIVE USERS · BUILT SOLO',
    desc: 'A competitive programming community platform with streak tracking, leaderboards and LeetCode-synced progress. 100+ active users, built solo end to end.',
    stack: ['Next.js', 'Django', 'Supabase', 'Vercel'],
    link: 'algomates.dev',
  },
};

function layout(p) {
  const lines = wrap(p.desc, MAX_W, 14.5);
  const yDesc = 160;
  const yEnd = yDesc + (lines.length - 1) * 22;
  const yLink = p.link ? yEnd + 32 : yEnd;
  const yChips = yLink + 22;
  const c = chips(p.stack, X, yChips, MAX_W, { delay: 0.7 });
  return { lines, yDesc, yLink, yChips, c, height: yChips + c.height + 32 };
}

function render(key, H) {
  const p = PROJECTS[key];
  const L = layout(p);
  const linkW = p.link ? tw(p.link, 14, { weight: 600 }) : 0;
  const body = `
${card(W, H, { glows: [[W - 50, 40, 200, key === 'sastranet' ? 0 : 3]] })}
<g class="fade" style="animation-delay:.2s">${text(W - 26, 132, p.n, { size: 132, font: 'd', anchor: 'end', fill: 'none' }).replace('<text', `<text stroke="${P.gold}" stroke-opacity=".22" stroke-width="1.2"`)}</g>
${eyebrow(X, 48, 'FEATURED PROJECT')}
<g class="rise" style="animation-delay:.15s">${text(X - 1, 106, p.name, { size: 46, font: 'd', ls: 1 })}</g>
<g class="rise" style="animation-delay:.3s">${text(X, 128, p.highlight, { size: 10.5, font: 'm', fill: P.gold, ls: 1.4 })}</g>
<g class="rise" style="animation-delay:.4s">${text(X, L.yDesc, L.lines, { size: 14.5, fill: P.text2, lh: 1.52 })}</g>
${
  p.link
    ? `<g class="rise" style="animation-delay:.55s">${text(X, L.yLink, p.link, { size: 14, weight: 600, fill: P.goldBright })}
<rect x="${X}" y="${L.yLink + 6}" width="${linkW.toFixed(1)}" height="1" fill="${P.gold}" opacity=".5"/>
<g transform="translate(${(X + linkW + 12).toFixed(1)} ${L.yLink - 5})"><g class="nudge"><path d="M-4 4L4 -4M-2.5 -4H4V2.5" fill="none" stroke="${P.goldBright}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></g></g></g>`
    : ''
}
${L.c.svg}
`;
  return doc({
    w: W,
    h: H,
    title: `${p.name}: ${p.stack.join(', ')}`,
    desc: `${p.name}. ${p.desc} Built with ${p.stack.join(', ')}.`,
    body,
  });
}

export function projects() {
  const H = Math.max(...Object.keys(PROJECTS).map((k) => layout(PROJECTS[k]).height));
  return { sastranet: render('sastranet', H), algomates: render('algomates', H) };
}
