// Renders every profile tile into ../assets as an animated SVG.
// Run: node scripts/build-assets.mjs
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

import { hero } from './tiles/hero.mjs';
import { links } from './tiles/links.mjs';
import { about, status } from './tiles/about.mjs';
import { projects } from './tiles/projects.mjs';
import { stack } from './tiles/stack.mjs';

const out = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'assets');
await mkdir(out, { recursive: true });

const files = {
  'hero.svg': hero(),
  ...Object.fromEntries(Object.entries(links()).map(([k, v]) => [`link-${k}.svg`, v])),
  'about.svg': about(),
  'status.svg': status(),
  ...Object.fromEntries(Object.entries(projects()).map(([k, v]) => [`project-${k}.svg`, v])),
  ...Object.fromEntries(Object.entries(stack()).map(([k, v]) => [`stack-${k}.svg`, v])),
};

for (const [name, svg] of Object.entries(files)) {
  await writeFile(path.join(out, name), svg, 'utf8');
  console.log(`wrote assets/${name} (${(svg.length / 1024).toFixed(1)} KB)`);
}
