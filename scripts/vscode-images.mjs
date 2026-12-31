// The pictures of /vscode/, from the screenshots of the meem-vscode repository (read only): cropped to the part that
// matters, once for wide screens and once, tighter, for phones, and written as WebP to public/images/vscode/.
//   node scripts/vscode-images.mjs [path to meem-vscode/images]
import sharp from 'sharp';
import { mkdirSync, statSync } from 'node:fs';
import path from 'node:path';

const from = path.resolve(process.argv[2] ?? '../meem-vscode/images');
const out = path.resolve('public/images/vscode');
mkdirSync(out, { recursive: true });

// [left, top, width, height] in the screenshot. A list of crops is stacked, with a transparent gap between them.
const pictures = {
  install: { file: 'screenshot-install-vsix.png', wide: [0, 0, 785, 300], phone: [340, 0, 445, 300] },
  open: { file: 'screenshot-run.png', wide: [62, 0, 860, 430], phone: [62, 0, 520, 280] },
  run: { file: 'screenshot-run.png', wide: [62, 0, 1376, 640], phone: [[1000, 0, 438, 32], [62, 470, 438, 164]] },
  errors: { file: 'screenshot-errors.png', wide: [62, 0, 1240, 650], phone: [715, 225, 575, 118] },
  completion: { file: 'screenshot-completion.png', wide: [62, 0, 1090, 580], phone: [140, 175, 460, 300] },
  migrate: { file: 'screenshot-migrate.png', wide: [62, 0, 1376, 270], phone: [[1000, 0, 438, 66], [62, 60, 438, 190]] },
  signature: { file: 'screenshot-signature.png', wide: [62, 0, 1090, 490], phone: [558, 207, 566, 134] },
};
const GAP = 14;

for (const [name, p] of Object.entries(pictures)) {
  const src = path.join(from, p.file);
  for (const kind of ['wide', 'phone']) {
    const crops = Array.isArray(p[kind][0]) ? p[kind] : [p[kind]];
    const parts = await Promise.all(crops.map(([left, top, width, height]) => sharp(src).extract({ left, top, width, height }).png().toBuffer()));
    const width = Math.max(...crops.map((c) => c[2]));
    const height = crops.reduce((h, c) => h + c[3], GAP * (crops.length - 1));
    let top = 0;
    const layers = parts.map((input, i) => {
      const layer = { input, left: 0, top };
      top += crops[i][3] + GAP;
      return layer;
    });
    const file = path.join(out, `${name}-${kind}.webp`);
    await sharp({ create: { width, height, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
      .composite(layers)
      .webp({ quality: 82, smartSubsample: true, effort: 6 })
      .toFile(file);
    console.log(`${name}-${kind}.webp ${width}x${height} ${statSync(file).size} bytes`);
  }
}
await sharp(path.join(from, 'icon.png')).resize(128, 128).webp({ quality: 90 }).toFile(path.join(out, 'icon.webp'));
