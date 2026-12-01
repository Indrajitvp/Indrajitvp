import { doc, card, esc, P } from '../svg.mjs';

const H = 104;

const ICONS = {
  // globe
  portfolio: `<circle r="11" fill="none" stroke="#fff" stroke-width="2.2"/><ellipse rx="4.6" ry="11" fill="none" stroke="#fff" stroke-width="2"/><path d="M-11 0H11M-9 -6H9M-9 6H9" stroke="#fff" stroke-width="1.8" fill="none"/>`,
  linkedin: `<text y="8" font-size="22" font-weight="900" fill="#fff" text-anchor="middle">in</text>`,
  leetcode: `<text y="7" font-size="19" font-weight="900" fill="#fff" text-anchor="middle">{ }</text>`,
};

function linkTile({ w, label, sub, kind, accent, fill, edge, delay }) {
  const body = `
${card(w, H, fill, edge)}
<g clip-path="url(#c)">
  <g class="sweep" style="animation-delay:${delay + 1}s"><rect x="0" y="-10" width="46" height="${H + 20}" fill="#fff" fill-opacity=".55" transform="skewX(-20)"/></g>
  <circle class="ring" cx="54" cy="${H / 2}" r="27" fill="none" stroke="${accent}" stroke-width="2"/>
</g>
<g class="pop" style="animation-delay:${delay}s">
  <circle cx="54" cy="${H / 2}" r="27" fill="${accent}"/>
  <g transform="translate(54 ${H / 2})">${ICONS[kind]}</g>
</g>
<text class="rise" style="animation-delay:${delay + 0.1}s" x="96" y="${H / 2 - 3}" font-size="21" font-weight="800" fill="${P.ink}">${esc(label)}</text>
<text class="rise" style="animation-delay:${delay + 0.2}s" x="96" y="${H / 2 + 19}" font-size="13" fill="${P.muted}">${esc(sub)}</text>
<g transform="translate(${w - 46} ${H / 2})"><g class="nudge"><path d="M0 -7L8 0L0 7M-10 0H8" fill="none" stroke="${accent}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></g></g>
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
    portfolio: linkTile({ w: 266, label: 'Portfolio', sub: 'indrajitvp.me', kind: 'portfolio', accent: P.violet, fill: P.violetBg, edge: P.violetEdge, delay: 0.1 }),
    linkedin: linkTile({ w: 267, label: 'LinkedIn', sub: 'Indrajit V P', kind: 'linkedin', accent: P.linkedin, fill: P.blueBg, edge: P.blueEdge, delay: 0.25 }),
    leetcode: linkTile({ w: 267, label: 'LeetCode', sub: 'Indrajit_vp', kind: 'leetcode', accent: P.amber, fill: P.amberBg, edge: P.amberEdge, delay: 0.4 }),
  };
}
