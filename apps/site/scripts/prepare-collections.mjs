import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import sharp from 'sharp';
import { compareFilenames } from '../src/lib/filename-order.mjs';

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const destination = path.join(appRoot, 'public/local-media');
await mkdir(destination, { recursive: true });
async function discover(directory, prefix = '') {
  const entries = await readdir(directory, { withFileTypes: true });
  const result = [];
  for (const entry of entries) {
    const relative = path.join(prefix, entry.name);
    if (entry.isDirectory()) result.push(...await discover(path.join(directory, entry.name), relative));
    else if (entry.isFile() && /\.(jpe?g|png|webp)$/i.test(entry.name)) result.push(relative);
  }
  return result;
}
const manifest = {};
for (const category of ['portraits', 'events']) {
  const sourceRoot = path.resolve(appRoot, '../../Photos', category);
  const sources = (await discover(sourceRoot)).sort(compareFilenames);
  const images = new Array(sources.length);
  let next = 0;
  async function convert() {
    while (next < sources.length) {
      const index = next++;
      const relative = sources[index];
      const input = await readFile(path.join(sourceRoot, relative));
      const hash = createHash('sha256').update(input).digest('hex').slice(0, 20);
      const output = `collection-${category}-${hash}.webp`;
      const info = await sharp(input).rotate().resize({ width: 1600, withoutEnlargement: true }).toColourspace('srgb').webp({ quality: 82 }).toFile(path.join(destination, output));
      images[index] = { src: `/local-media/${output}`, alt: `${category === 'portraits' ? 'Portrait' : 'Event'} photograph ${index + 1}`, focal: '50% 12%', width: info.width, height: info.height, sortName: path.basename(relative) };
    }
  }
  await Promise.all(Array.from({ length: 4 }, convert));
  manifest[category] = images;
}
await writeFile(path.join(appRoot, 'src/data/collection-manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log(`Prepared flat galleries: ${manifest.portraits.length} portraits, ${manifest.events.length} event images (natural filename order).`);
