// Re-encodes the client-site captures (taken 7 Dec 2026 from the live sites) into the sizes the site uses.
// Usage: node scripts/make-media.mjs <captures-folder>
import sharp from 'sharp'; import { mkdirSync, existsSync } from 'node:fs';
const src = process.argv[2]; const out = new URL('../public/media/work/', import.meta.url).pathname; mkdirSync(out, { recursive: true });
// pass names after the folder to redo only those (e.g. `node scripts/make-media.mjs <captures> bluepalm`)
const names = process.argv.length > 3 ? process.argv.slice(3) : ['goldtrop','loughside','asteria','voyager','dreamhome','jaggerz','rs1','vector','scarlatt','ecoheat','bluepalm'];
for (const n of names) {
  // desktop top (2880x1800) -> 1600 + 900
  for (const w of [1600, 900]) await sharp(`${src}/${n}-d-top2.png`).resize({ width: w }).webp({ quality: 78 }).toFile(`${out}${n}-desk-${w}.webp`);
  // phone top (1170x2532) -> 600
  await sharp(`${src}/${n}-m-top2.png`).resize({ width: 600 }).webp({ quality: 78 }).toFile(`${out}${n}-phone-600.webp`);
  // phone full strip: source is 780px wide (390 @2x); keep the top 3600 css px -> 7200px, at 560w
  const mf = sharp(`${src}/${n}-m-full.jpg`); const mm = await mf.metadata();
  const h = Math.min(mm.height, 7200);
  await sharp(`${src}/${n}-m-full.jpg`).extract({ left: 0, top: 0, width: mm.width, height: h }).resize({ width: 560 }).webp({ quality: 70 }).toFile(`${out}${n}-strip-560.webp`);
  await sharp(`${src}/${n}-m-full.jpg`).extract({ left: 0, top: 0, width: mm.width, height: Math.min(mm.height, 6400) }).resize({ width: 360 }).webp({ quality: 64 }).toFile(`${out}${n}-strip-360.webp`);
  // light first frames for the hero (the top of the phone strip)
  for (const w of [360, 600]) await sharp(`${src}/${n}-m-full.jpg`).extract({ left: 0, top: 0, width: mm.width, height: Math.min(mm.height, 2560) }).resize({ width: w }).webp({ quality: 72 }).toFile(`${out}${n}-top-${w}.webp`);
  // desktop full page: 1440 wide, keep top 6000 -> 960w
  const dm = await sharp(`${src}/${n}-d-full.jpg`).metadata();
  await sharp(`${src}/${n}-d-full.jpg`).extract({ left: 0, top: 0, width: dm.width, height: Math.min(dm.height, 6000) }).resize({ width: 960 }).webp({ quality: 70 }).toFile(`${out}${n}-page-960.webp`);
  console.log(n, 'ok');
}
