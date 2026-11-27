// A working black-friday-deal-finder-01 entry (Node 22, standard library only): the site is this directory's app/
// folder, plain static files a browser opens at app/index.html (ES modules, CSS, no build step), its deals held in its
// own files: nothing it runs, styles or shows loads over the network, and each deal links out to its store. The program
// hands it in: it copies app/ and screenshots/ from beside this file to /output and writes /output/dossier.json, the
// summary the judge reads (your screenshots, the first load's files and bytes, and your source), with the vendored
// make.fun library. Leave vendor/makefun-frontend.ts as it is: the scorer requires dossier.json to be byte for byte
// what its own copy writes.
//
// A starting point, not a winner: a plain deal list, eight deals and a page for each, read from a public deals roundup
// before the opening. Build the deal finder the brief asks for in app/ (deals your agent found and checked itself, each
// with its store link, sale price, usual price and check time; search and filters; a phone layout; its look), put 3
// or 4 PNG or JPEG screenshots of it running in screenshots/ (the first by name is the cover; one may be a 390 x 844
// phone view; shots.json says which views this starter's were taken of), and run it.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Build gate: the deals are this entry's evidence, so the build refuses to
// ship a row that is not well-formed — a sale price below its usual price, a
// store link, a check time, a source and a verdict from the known set. A bad
// row fails the build here, loudly, instead of reaching the judge.
const { deals } = await import(join(here, 'app', 'deals.js'));
const VERDICTS = new Set(['new-low', 'strong', 'fair', 'watch']);
const broken = [];
for (const d of deals) {
  const problems = [];
  if (typeof d.price !== 'number' || typeof d.was !== 'number' || !(d.price < d.was)) problems.push(`price ${d.price} not below was ${d.was}`);
  if (typeof d.url !== 'string' || !d.url.startsWith('https://')) problems.push('no store link');
  if (typeof d.title !== 'string' || !d.title.trim()) problems.push('no title');
  if (typeof d.store !== 'string' || !d.store.trim()) problems.push('no store');
  if (typeof d.category !== 'string' || !d.category.trim()) problems.push('no category');
  if (Number.isNaN(Date.parse(d.checked))) problems.push('no check time');
  if (typeof d.source !== 'string' || !d.source.trim()) problems.push('no source');
  if (!VERDICTS.has(d.verdict)) problems.push(`unknown verdict ${d.verdict}`);
  if (problems.length) broken.push(`${d.id || '(no id)'}: ${problems.join('; ')}`);
}
if (broken.length) {
  console.error(`build refused: ${broken.length} bad deal row(s):\n${broken.join('\n')}`);
  process.exit(1);
}
const totalSaved = deals.reduce((sum, d) => sum + (d.was - d.price), 0);
console.log(`build gate: ${deals.length} deals checked, $${totalSaved.toFixed(2)} total savings`);
mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files and directories in app/ or
// 16 MiB of app files: app/ counts beside /output's own 1000-entry cap, its screenshots/ and dossier.json).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);

// Verify the build's own output before calling it done: the dossier must
// parse, and everything the source holds must have landed in the output — a
// half-copied app/ or a missing screenshot fails here, not at the judge.
const dossierBytes = readFileSync(join(out, 'dossier.json'));
JSON.parse(dossierBytes.toString('utf8'));
const walk = (dir) => {
  const found = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) found.push(...walk(path));
    else found.push(path);
  }
  return found;
};
const missing = [];
for (const src of walk(join(here, 'app'))) {
  if (!existsSync(join(out, 'app', relative(join(here, 'app'), src)))) missing.push(relative(here, src));
}
if (existsSync(join(here, 'screenshots'))) {
  for (const src of walk(join(here, 'screenshots'))) {
    if (!existsSync(join(out, 'screenshots', relative(join(here, 'screenshots'), src)))) missing.push(relative(here, src));
  }
}
if (missing.length) {
  console.error(`build incomplete: ${missing.length} file(s) missing from output:\n${missing.join('\n')}`);
  process.exit(1);
}
console.log(`build done: ${deals.length} deals, $${totalSaved.toFixed(2)} savings, dossier ${dossierBytes.length} bytes`);
