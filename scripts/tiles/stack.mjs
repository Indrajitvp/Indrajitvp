import { doc, card, chips, eyebrow, P } from '../svg.mjs';

const X = 28;
const Y_CHIPS = 76;

const GROUPS = [
  { key: 'languages', name: 'LANGUAGES', w: 240, items: ['TypeScript', 'JavaScript', 'Python', 'C++'] },
  { key: 'frameworks', name: 'FRAMEWORKS', w: 240, items: ['Next.js', 'React', 'Django', 'Express'] },
  { key: 'tools', name: 'DATA & TOOLS', w: 320, items: ['PostgreSQL', 'MongoDB', 'Supabase', 'Git', 'GitHub', 'Vercel', 'VS Code'] },
];

const layout = (g) => chips(g.items, X, Y_CHIPS, g.w - 2 * X, { delay: 0.25 });

export function stack() {
  const H = Math.max(...GROUPS.map((g) => layout(g).height + Y_CHIPS + 30));
  const out = {};
  GROUPS.forEach((g, i) => {
    const c = layout(g);
    const body = `
${card(g.w, H, { glows: [[g.w - 20, 20, 140, i * 2]] })}
${eyebrow(X, 46, g.name)}
${c.svg}
`;
    out[g.key] = doc({
      w: g.w,
      h: H,
      title: `${g.name.toLowerCase()}: ${g.items.join(', ')}`,
      desc: `${g.name}: ${g.items.join(', ')}`,
      body,
    });
  });
  return out;
}
