// Writes public/work/<slug>/thumb/cover.webp, the light copy of each still
// cover that the cards use. Animated covers have a hand-made cover.avif and
// are skipped. Run after changing a cover: node scripts/make-thumbs.mjs
import { existsSync, mkdirSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const ROOT = join(process.cwd(), 'public', 'work');
const order = (a, b) => (parseInt(a, 10) || 1e9) - (parseInt(b, 10) || 1e9) || a.localeCompare(b);

for (const entry of readdirSync(ROOT, { withFileTypes: true })) {
  if (!entry.isDirectory() || entry.name === 'code') continue;
  const dir = join(ROOT, entry.name);
  const cover = readdirSync(dir).filter((file) => /\.(jpe?g|png|webp|avif)$/i.test(file)).sort(order)[0];
  if (!cover || existsSync(join(dir, 'thumb', 'cover.avif'))) continue;
  mkdirSync(join(dir, 'thumb'), { recursive: true });
  const info = await sharp(join(dir, cover))
    .resize({ width: 720, height: 960, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 78 })
    .toFile(join(dir, 'thumb', 'cover.webp'));
  console.log(`${entry.name}: ${cover} -> thumb/cover.webp (${Math.round(info.size / 1024)} KB)`);
}
