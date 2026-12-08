import { doc, card, text, goldGradient, tw, P, W } from '../svg.mjs';

const H = 170;
const LINE_1 = 'Clean APIs. Sane data models.';
const LINE_2 = 'Infrastructure that keeps running.';

export function footer() {
  const size = 34;
  const w2 = tw(LINE_2, size, { font: 'd', ls: 0.6 });
  const body = `
${card(W, H, { glows: [[W / 2, H + 30, 300, 0]] })}
<g class="rise">${text(W / 2, 74, LINE_1, { size, font: 'd', anchor: 'middle', ls: 0.6 })}</g>
<g class="rise" style="animation-delay:.2s">${text(W / 2, 112, LINE_2, { size, font: 'd', anchor: 'middle', ls: 0.6, fill: 'url(#line2)' })}</g>
<rect class="growc" style="animation-delay:.5s" x="${W / 2 - 28}" y="134" width="56" height="2" fill="${P.gold}"/>
`;
  return doc({
    w: W,
    h: H,
    title: `${LINE_1} ${LINE_2}`,
    desc: `Closing banner: ${LINE_1} ${LINE_2}`,
    defs: goldGradient('line2', W / 2 - w2 / 2, W / 2 + w2 / 2),
    body,
  });
}
