import { doc, card, text, openArrow, P } from '../svg.mjs';

const H = 104;

const ICONS = {
  // globe
  portfolio: `<circle r="9.5" fill="none" stroke="${P.gold}" stroke-width="1.6"/><ellipse rx="4" ry="9.5" fill="none" stroke="${P.gold}" stroke-width="1.4"/><path d="M-9.5 0H9.5" stroke="${P.gold}" stroke-width="1.4"/>`,
  linkedin: text(0, 7, 'in', { size: 21, font: 'd', fill: P.gold, anchor: 'middle' }),
  // code brackets
  leetcode: `<path d="M-4 -7L-10 0L-4 7M4 -7L10 0L4 7" fill="none" stroke="${P.gold}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`,
};

function linkTile({ w, label, sub, kind, delay }) {
  const cy = H / 2;
  const body = `
${card(w, H, { glows: [[52, cy, 90, delay * 4]], sheen: true })}
<g class="pop" style="animation-delay:${delay}s">
  <circle cx="52" cy="${cy}" r="24" fill="${P.s2}" stroke="${P.gold}" stroke-opacity=".4"/>
  <g transform="translate(52 ${cy})">${ICONS[kind]}</g>
</g>
<g class="rise" style="animation-delay:${delay + 0.1}s">
  ${text(90, cy + 1, label.toUpperCase(), { size: 23, font: 'd', ls: 1.2 })}
  ${text(90, cy + 21, sub, { size: 11.5, font: 'm', fill: P.text2 })}
</g>
${openArrow(w - 38, cy)}
`;
  return doc({
    w,
    h: H,
    title: `${label}: ${sub}`,
    desc: `Link to ${label} (${sub})`,
    body,
  });
}

export function links() {
  return {
    portfolio: linkTile({ w: 266, label: 'Portfolio', sub: 'indrajitvp.me', kind: 'portfolio', delay: 0.1 }),
    linkedin: linkTile({ w: 267, label: 'LinkedIn', sub: 'Indrajit V P', kind: 'linkedin', delay: 0.25 }),
    leetcode: linkTile({ w: 267, label: 'LeetCode', sub: 'Indrajit_vp', kind: 'leetcode', delay: 0.4 }),
  };
}
