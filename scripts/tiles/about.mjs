import { doc, card, text, wrap, blobs, label, liveDot, SOFT_FILTER, P } from '../svg.mjs';

const H = 262;

const PARA_1 =
  'A third-year CSE (AI & DS) student at SASTRA University who spends most of his time turning real-world problems into products people actually use.';
const PARA_2 =
  'Interested in systems that hold up under real traffic: clean APIs, sane data models, and the unglamorous infrastructure work that keeps things running.';

export function about() {
  const w = 534;
  const x = 32;
  const maxW = w - 10 - 2 * 27;
  const l1 = wrap(PARA_1, maxW, 16, 600);
  const l2 = wrap(PARA_2, maxW, 15.5);
  const y1 = 96;
  const y2 = y1 + l1.length * 23 + 18;

  const body = `
${card(w, H, P.mintBg, P.mintEdge)}
${blobs([[470, 40, 80, '#9BE7C8', 0], [60, 250, 70, '#FFF1A8', 6], [330, 270, 60, '#BFE2FF', 10]])}
${label(x - 2, 42, 'ABOUT', P.mint)}
<rect class="growx" style="animation-delay:.3s" x="${x}" y="62" width="64" height="4" rx="2" fill="${P.mint}"/>
<g class="rise" style="animation-delay:.2s">${text(x, y1, l1, { size: 16, weight: 600, fill: P.ink, lh: 1.44 })}</g>
<g class="rise" style="animation-delay:.45s">${text(x, y2, l2, { size: 15.5, fill: P.muted, lh: 1.45 })}</g>
<g class="bob"><circle cx="${w - 44}" cy="${H - 44}" r="9" fill="${P.mint}" opacity=".35"/></g>
<g class="bob" style="animation-delay:-1.4s"><rect x="${w - 80}" y="${H - 34}" width="12" height="12" rx="3" fill="${P.amber}" opacity=".45"/></g>
`;
  return doc({
    w,
    h: H,
    title: 'About Indrajit',
    desc: `${PARA_1} ${PARA_2}`,
    defs: SOFT_FILTER,
    body,
  });
}

export function status() {
  const w = 266;
  const x = 28;
  const role = wrap('Software Development Engineer', w - 10 - 2 * 24, 17, 800);
  const platform = wrap('Campus platform used by 16,000+ students', w - 10 - 2 * 24, 14);
  const yRole = 94;
  const yCompany = yRole + role.length * 25 + 4;
  const yDiv = yCompany + 24;

  const body = `
${card(w, H, P.peachBg, P.peachEdge)}
${blobs([[220, 40, 70, '#FFC59B', 0], [40, 260, 70, '#FFE0A8', 7]])}
${liveDot(x + 6, 42, P.peach)}
<text x="${x + 22}" y="46.4" font-size="12.5" font-weight="800" letter-spacing="2" fill="${P.peach}">CURRENTLY</text>
<g class="rise" style="animation-delay:.2s">${text(x, yRole, role, { size: 17, weight: 800, lh: 1.3 })}</g>
<g class="rise" style="animation-delay:.35s"><text x="${x}" y="${yCompany}" font-size="15.5" font-weight="800" fill="${P.peach}">@ Prabha Technologies</text></g>
<rect class="growx" style="animation-delay:.5s" x="${x}" y="${yDiv}" width="${w - 10 - 2 * 23}" height="2" rx="1" fill="${P.peach}" opacity=".35"/>
<g class="rise" style="animation-delay:.6s">
  <text x="${x}" y="${yDiv + 28}" font-size="11.5" font-weight="800" letter-spacing="1.6" fill="${P.muted}">CORE TEAM</text>
  ${text(x, yDiv + 50, platform, { size: 14, weight: 600, lh: 1.35 })}
</g>
<g class="bob"><circle cx="${w - 40}" cy="${H - 40}" r="10" fill="${P.peach}" opacity=".35"/></g>
`;
  return doc({
    w,
    h: H,
    title: 'Currently: Software Development Engineer at Prabha Technologies',
    desc: 'Software Development Engineer at Prabha Technologies. On the core team of a campus platform used by 16,000+ students.',
    defs: SOFT_FILTER,
    body,
  });
}
