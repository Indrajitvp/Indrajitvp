// Renders every profile illustration into ../assets as an animated SVG.
// Run: node scripts/build-assets.mjs   (--offline reuses the cached numbers in data/stats.json)
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

import { intro } from './scenes/intro.mjs';
import { sastranet } from './scenes/sastranet.mjs';
import { algomates } from './scenes/algomates.mjs';
import { pipeline } from './scenes/pipeline.mjs';
import { stats } from './scenes/stats.mjs';
import { loadStats } from './fetch-stats.mjs';

const out = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'assets');
await mkdir(out, { recursive: true });

const data = await loadStats({ offline: process.argv.includes('--offline') });
const live = stats(data);

const files = {
  'intro.svg': intro(),
  'project-sastranet.svg': sastranet(),
  'project-algomates.svg': algomates(),
  'stack.svg': pipeline(),
  'stats-leetcode.svg': live.leetcode,
  'stats-github.svg': live.github,
};

for (const [name, svg] of Object.entries(files)) {
  await writeFile(path.join(out, name), svg, 'utf8');
  console.log(`wrote assets/${name} (${(svg.length / 1024).toFixed(1)} KB)`);
}
