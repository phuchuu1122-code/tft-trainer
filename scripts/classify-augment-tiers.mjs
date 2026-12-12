/**
 * Classifies all 345 Set 19 augments into exact Silver / Gold / Prismatic tiers
 * by analyzing the official Riot DataDragon 16.24.1 augment icon PNG color palette.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const AUG_FILE = path.resolve(__dirname, '../src/data/set19/augments.generated.json');

function decodePngPixels(buf) {
  // Verify PNG signature
  if (buf.length < 33 || buf[0] !== 0x89 || buf[1] !== 0x50) return null;
  let pos = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  const idatChunks = [];

  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.toString('ascii', pos + 4, pos + 8);
    const dataStart = pos + 8;
    if (type === 'IHDR') {
      width = buf.readUInt32BE(dataStart);
      height = buf.readUInt32BE(dataStart + 4);
      bitDepth = buf[dataStart + 8];
      colorType = buf[dataStart + 9];
    } else if (type === 'IDAT') {
      idatChunks.push(buf.subarray(dataStart, dataStart + len));
    } else if (type === 'IEND') {
      break;
    }
    pos += 12 + len;
  }

  if (bitDepth !== 8 || (colorType !== 6 && colorType !== 2)) return null;
  const bpp = colorType === 6 ? 4 : 3;
  const raw = zlib.inflateSync(Buffer.concat(idatChunks));
  const stride = width * bpp;
  const out = Buffer.alloc(height * stride);

  const paeth = (a, b, c) => {
    const p = a + b - c;
    const pa = Math.abs(p - a);
    const pb = Math.abs(p - b);
    const pc = Math.abs(p - c);
    if (pa <= pb && pa <= pc) return a;
    if (pb <= pc) return b;
    return c;
  };

  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    const srcRow = y * (stride + 1) + 1;
    const dstRow = y * stride;
    for (let x = 0; x < stride; x++) {
      const val = raw[srcRow + x];
      const a = x >= bpp ? out[dstRow + x - bpp] : 0;
      const b = y > 0 ? out[dstRow - stride + x] : 0;
      const c = x >= bpp && y > 0 ? out[dstRow - stride + x - bpp] : 0;
      let recon = val;
      if (filter === 1) recon = (val + a) & 0xff;
      else if (filter === 2) recon = (val + b) & 0xff;
      else if (filter === 3) recon = (val + ((a + b) >> 1)) & 0xff;
      else if (filter === 4) recon = (val + paeth(a, b, c)) & 0xff;
      out[dstRow + x] = recon;
    }
  }
  return { width, height, bpp, pixels: out };
}

function rgbToHsv(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === rn) h = 60 * (((gn - bn) / d) % 6);
    else if (max === gn) h = 60 * ((bn - rn) / d + 2);
    else h = 60 * ((rn - gn) / d + 4);
  }
  if (h < 0) h += 360;
  const s = max === 0 ? 0 : d / max;
  return { h, s, v: max };
}

function classifyIconBuffer(buf) {
  const img = decodePngPixels(buf);
  if (!img) return null;
  const { pixels, bpp } = img;

  let brightPixels = 0;
  let goldPixels = 0;
  let magentaPixels = 0;
  let vividCyanPixels = 0;
  let satSum = 0;

  for (let i = 0; i < pixels.length; i += bpp) {
    const r = pixels[i];
    const g = pixels[i + 1];
    const b = pixels[i + 2];
    const a = bpp === 4 ? pixels[i + 3] : 255;
    if (a < 128) continue;

    const { h, s, v } = rgbToHsv(r, g, b);
    if (v < 0.22) continue;
    brightPixels++;
    satSum += s;

    // Prismatic iridescent pink/magenta/purple pixels (Silver NEVER has these!)
    if (s >= 0.22 && (h >= 255 || h <= 12) && v >= 0.30) {
      magentaPixels++;
    }
    // Very vivid cyan/aqua (much higher saturation than muted silver-slate)
    if (s >= 0.55 && h >= 165 && h <= 225 && v >= 0.45) {
      vividCyanPixels++;
    }
    // Gold warm yellow/amber pixels
    if (s >= 0.30 && h >= 22 && h <= 68 && r > b + 28) {
      goldPixels++;
    }
  }

  if (brightPixels < 20) return 'silver';

  const magentaRatio = magentaPixels / brightPixels;
  const cyanRatio = vividCyanPixels / brightPixels;
  const goldRatio = goldPixels / brightPixels;
  const avgSat = satSum / brightPixels;

  // Prismatic icons have magenta/pink/purple iridescence (or vivid multi-hue cyan + magenta)
  if (magentaRatio >= 0.06 || (magentaRatio >= 0.025 && cyanRatio >= 0.05)) return 'prismatic';
  // Gold icons have strong warm gold dominance
  if (goldRatio >= 0.20 && avgSat >= 0.22) return 'gold';
  // Otherwise Silver (cool gray / slate / white)
  return 'silver';
}

async function main() {
  const augments = JSON.parse(await fs.readFile(AUG_FILE, 'utf8'));
  const CONCURRENCY = 25;
  let idx = 0;

  async function worker() {
    while (idx < augments.length) {
      const i = idx++;
      const aug = augments[i];
      try {
        const res = await fetch(aug.icon);
        if (!res.ok) continue;
        const buf = Buffer.from(await res.arrayBuffer());
        const detected = classifyIconBuffer(buf);
        if (detected) aug.tier = detected;
      } catch {
        // keep existing tier on transient fetch error
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

  const counts = { silver: 0, gold: 0, prismatic: 0 };
  for (const a of augments) counts[a.tier]++;

  augments.sort((a, b) => {
    const order = { silver: 0, gold: 1, prismatic: 2 };
    if (order[a.tier] !== order[b.tier]) return order[a.tier] - order[b.tier];
    return a.name.vi.localeCompare(b.name.vi);
  });

  await fs.writeFile(AUG_FILE, JSON.stringify(augments, null, 2), 'utf8');
  console.log('Tier counts:', counts);

  // Print spot-check of known augments
  const check = ['Tibbers', 'Khảm Bảo Thạch', 'Đặc Quyền Phú Gia', 'Phân Nhánh', 'Lấy Công Bù Thủ', 'Vé Kim Cương', 'Tân Binh', 'Khuyến Mãi'];
  for (const kw of check) {
    const hits = augments.filter((a) => a.name.vi.includes(kw) || a.name.en.includes(kw));
    for (const h of hits.slice(0, 3)) {
      console.log(`  [${h.tier.toUpperCase()}] ${h.name.vi} (${h.name.en})`);
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
