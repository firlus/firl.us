// Draws the "MF" pixel icon on the dithered gradient and writes all sizes to public/.
// Run with `npm run icons` after changing it.
import { writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const ink = '#fff3e4';
const ramp = ['#1c0b10', '#36121a', '#551b1c', '#7a2a1f', '#9c3d22', '#ae4a26', '#d87a43'];
const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const letters = [
  'XX...XX.XXXXX',
  'XXX.XXX.XXXXX',
  'XXXXXXX.XX...',
  'XX.X.XX.XXXX.',
  'XX.X.XX.XXXX.',
  'XX...XX.XX...',
  'XX...XX.XX...',
  'XX...XX.XX...',
];

/** `size` cells per side; `cut`: transparent corner cells, for icons shown without a mask */
function svg(size, cut) {
  const left = Math.floor((size - 13) / 2), top = Math.floor((size - 8) / 2);
  const colour = (x, y) => {
    if (cut && (x === 0 || x === size - 1) && (y === 0 || y === size - 1)) return null;
    if (letters[y - top]?.[x - left] === 'X') return ink;
    const at = (y / (size - 1)) * (ramp.length - 1) + Math.sin(x / 3) * 0.35;
    const t = Math.min(ramp.length - 1.001, Math.max(0, at)), i = Math.floor(t);
    return ramp[t - i > bayer[(y % 4) * 4 + (x % 4)] ? i + 1 : i];
  };
  // One path per colour, neighbouring cells of a row joined
  const paths = new Map();
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; ) {
      const c = colour(x, y);
      let end = x + 1;
      while (end < size && colour(end, y) === c) end++;
      if (c) paths.set(c, `${paths.get(c) ?? ''}M${x} ${y}h${end - x}v1h${x - end}z`);
      x = end;
    }
  }
  const body = [...paths].map(([c, d]) => `<path fill="${c}" d="${d}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges">${body}</svg>`;
}

const png = (cells, pixels, cut) =>
  sharp(Buffer.from(svg(cells, cut)), { density: (72 * pixels) / cells })
    .resize(pixels, pixels, { kernel: 'nearest' })
    .png({ palette: true })
    .toBuffer();

/** An .ico file is a small directory followed by PNG files. */
function ico(images) {
  const head = Buffer.alloc(6 + 16 * images.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(images.length, 4);
  let offset = head.length;
  images.forEach(({ size, data }, i) => {
    const at = 6 + 16 * i;
    head.writeUInt8(size, at);
    head.writeUInt8(size, at + 1);
    head.writeUInt16LE(1, at + 4);
    head.writeUInt16LE(32, at + 6);
    head.writeUInt32LE(data.length, at + 8);
    head.writeUInt32LE(offset, at + 12);
    offset += data.length;
  });
  return Buffer.concat([head, ...images.map((i) => i.data)]);
}

await writeFile('public/favicon.svg', svg(16, true));
await writeFile('public/favicon.ico', ico(await Promise.all([16, 32, 48].map(async (size) => ({ size, data: await png(16, size, true) })))));
await writeFile('public/apple-touch-icon.png', await png(18, 180, false));
await writeFile('public/icon-192.png', await png(16, 192, true));
await writeFile('public/icon-512.png', await png(16, 512, true));
await writeFile('public/icon-maskable-512.png', await png(20, 512, false));
