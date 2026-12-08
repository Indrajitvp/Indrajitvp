import { doc, card, text, wrap, eyebrow, liveDot, goldGradient, tw, P } from '../svg.mjs';

const PARA_1 =
  'A third-year CSE (AI & DS) student at SASTRA University who spends most of his time turning real-world problems into products people actually use.';
const PARA_2 =
  'Interested in systems that hold up under real traffic: clean APIs, sane data models, and the unglamorous infrastructure work that keeps things running.';
const FOOT = 'CSE (AI & DS) · SASTRA UNIVERSITY';

const ABOUT_W = 534;
const STATUS_W = 266;

function aboutLayout() {
  const x = 34;
  const maxW = ABOUT_W - 2 * x;
  const l1 = wrap(PARA_1, maxW, 17, { weight: 600 });
  const l2 = wrap(PARA_2, maxW, 15);
  const y1 = 96;
  const y2 = y1 + (l1.length - 1) * 25 + 38;
  const yFoot = y2 + (l2.length - 1) * 23 + 46;
  return { x, l1, l2, y1, y2, yFoot, height: yFoot + 30 };
}

function statusLayout() {
  const x = 30;
  const maxW = STATUS_W - 2 * x;
  const role = wrap('SOFTWARE DEVELOPMENT ENGINEER', maxW, 27, { font: 'd', ls: 0.6 });
  const yRole = 92;
  const yCompany = yRole + (role.length - 1) * 28 + 30;
  const yDiv = yCompany + 26;
  const yBig = yDiv + 82;
  return { x, role, yRole, yCompany, yDiv, yBig, height: yBig + 58 };
}

const H = Math.max(aboutLayout().height, statusLayout().height);

export function about() {
  const L = aboutLayout();
  const body = `
${card(ABOUT_W, H, { glows: [[ABOUT_W - 40, H - 20, 200, 2]] })}
${eyebrow(L.x, 48, 'ABOUT')}
<g class="rise" style="animation-delay:.2s">${text(L.x, L.y1, L.l1, { size: 17, weight: 600, lh: 1.47 })}</g>
<g class="rise" style="animation-delay:.4s">${text(L.x, L.y2, L.l2, { size: 15, fill: P.text2, lh: 1.53 })}</g>
<rect class="growx" style="animation-delay:.6s" x="${L.x}" y="${H - 52}" width="${ABOUT_W - 2 * L.x}" height="1" fill="rgba(255,255,255,.08)"/>
<g class="fade" style="animation-delay:.8s">${text(L.x, H - 30, FOOT, { size: 10.5, font: 'm', fill: P.muted, ls: 1.6 })}</g>
`;
  return doc({
    w: ABOUT_W,
    h: H,
    title: 'About Indrajit',
    desc: `${PARA_1} ${PARA_2}`,
    body,
  });
}

export function status() {
  const L = statusLayout();
  const big = '16,000+';
  const bigW = tw(big, 50, { font: 'd' });
  const body = `
${card(STATUS_W, H, { glows: [[STATUS_W - 30, 30, 170, 1]] })}
${liveDot(L.x + 4, 44)}
${text(L.x + 18, 48, 'CURRENTLY', { size: 11, font: 'm', fill: P.live, ls: 2.4 })}
<g class="rise" style="animation-delay:.2s">${text(L.x, L.yRole, L.role, { size: 27, font: 'd', ls: 0.6, lh: 1.04 })}</g>
<g class="rise" style="animation-delay:.35s">${text(L.x, L.yCompany, '@ Prabha Technologies', { size: 15, weight: 600, fill: P.gold })}</g>
<rect class="growx" style="animation-delay:.5s" x="${L.x}" y="${L.yDiv}" width="${STATUS_W - 2 * L.x}" height="1" fill="rgba(255,255,255,.08)"/>
<g class="rise" style="animation-delay:.6s">
  ${text(L.x, L.yDiv + 26, 'CORE TEAM · CAMPUS PLATFORM', { size: 10, font: 'm', fill: P.muted, ls: 1.4 })}
  ${text(L.x - 1, L.yBig, big, { size: 50, font: 'd', fill: 'url(#big)' })}
  ${text(L.x, L.yBig + 24, 'students use it', { size: 14, fill: P.text2 })}
</g>
`;
  return doc({
    w: STATUS_W,
    h: H,
    title: 'Currently: Software Development Engineer at Prabha Technologies',
    desc: 'Software Development Engineer at Prabha Technologies. On the core team of a campus platform used by 16,000+ students.',
    defs: goldGradient('big', L.x, L.x + bigW),
    body,
  });
}
