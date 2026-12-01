import { doc, card, chips, blobs, label, SOFT_FILTER, P } from '../svg.mjs';

const X = 28;

const GROUPS = [
  {
    key: 'languages',
    name: 'LANGUAGES',
    w: 240,
    bg: P.peachBg,
    edge: P.peachEdge,
    accent: P.peach,
    blob: '#FFC59B',
    items: [
      { label: 'TypeScript', dot: '#3178C6' },
      { label: 'JavaScript', dot: '#F7DF1E' },
      { label: 'Python', dot: '#3776AB' },
      { label: 'C++', dot: '#00599C' },
    ],
  },
  {
    key: 'frameworks',
    name: 'FRAMEWORKS',
    w: 240,
    bg: P.roseBg,
    edge: P.roseEdge,
    accent: P.rose,
    blob: '#FFB3D1',
    items: [
      { label: 'Next.js', dot: '#111111' },
      { label: 'React', dot: '#61DAFB' },
      { label: 'Django', dot: '#0C4B33' },
      { label: 'Express', dot: '#555555' },
    ],
  },
  {
    key: 'tools',
    name: 'DATA & TOOLS',
    w: 320,
    bg: P.blueBg,
    edge: P.blueEdge,
    accent: P.blue,
    blob: '#9CCBFF',
    items: [
      { label: 'PostgreSQL', dot: '#336791' },
      { label: 'MongoDB', dot: '#47A248' },
      { label: 'Supabase', dot: '#3ECF8E' },
      { label: 'Git', dot: '#F05032' },
      { label: 'GitHub', dot: '#181717' },
      { label: 'Vercel', dot: '#111111' },
      { label: 'VS Code', dot: '#007ACC' },
    ],
  },
];

const layout = (g) => chips(g.items, X, 78, g.w - 10 - 2 * 22, { delay: 0.3, stroke: g.edge });

export function stack() {
  const H = Math.max(...GROUPS.map((g) => layout(g).height + 78 + 34));
  const out = {};
  for (const g of GROUPS) {
    const c = layout(g);
    const body = `
${card(g.w, H, g.bg, g.edge)}
${blobs([[g.w - 30, 30, 62, g.blob, 0], [30, H - 10, 56, '#FFE7AA', 5]])}
${label(X - 2, 40, g.name, g.accent)}
${c.svg}
<g class="bob"><circle cx="${g.w - 38}" cy="${H - 34}" r="8" fill="${g.accent}" opacity=".3"/></g>
`;
    out[g.key] = doc({
      w: g.w,
      h: H,
      title: `${g.name.toLowerCase()}: ${g.items.map((i) => i.label).join(', ')}`,
      desc: `${g.name}: ${g.items.map((i) => i.label).join(', ')}`,
      defs: SOFT_FILTER,
      body,
    });
  }
  return out;
}
