/**
 * OFFSIDE brand assets, generated from public/custom/logo.png (the owner's logo).
 *   node scripts/custom/brand-assets.mjs
 * Writes to public/custom/:
 *   logo-mark.png  192×192  the ring + ball emblem
 *   logo-mark-96.png  96×96 header/footer emblem (≤ 48 px on screen)
 *   logo-mark-640.webp      emblem, large
 *   logo-ball-640.webp / logo-ball-480.webp
 *                           the emblem WITHOUT its ring (ball + hanger), same canvas:
 *                           the hero puts the slowly turning <Ring> around it
 *   favicon.png     96×96   the emblem, transparent
 *   og.png        1200×630  share image: the full logo on a chalk card over a dark pitch
 *
 * The logo's navy text/ball is unreadable on the dark site, so the full logo
 * is only shown on a light card (og.png); the site shows the emblem + an HTML wordmark.
 */
import sharp from "sharp";
import path from "node:path";

const dir = path.resolve("public/custom");
const src = path.join(dir, "logo.png");

// Ring bounding box measured on the 1081×1080 logo (alpha > 50%): x 255–790, y 205–739.
const MARK = { left: 249, top: 199, width: 548, height: 548 };
// Ring + wordmark: x 249–830, y 205–874.
const FULL = { left: 229, top: 185, width: 622, height: 709 };

const PITCH = "#07080B";
const CHALK = "#F4F1EA";

async function main() {
  const mark = sharp(src).extract(MARK);
  await mark.clone().resize(192, 192).png({ compressionLevel: 9, palette: true }).toFile(path.join(dir, "logo-mark.png"));
  await mark.clone().resize(96, 96).png({ compressionLevel: 9, palette: true }).toFile(path.join(dir, "favicon.png"));
  // Header/footer emblem is shown at ≤ 48 px → 96 px is enough for 2× screens.
  await mark.clone().resize(96, 96).png({ compressionLevel: 9, palette: true }).toFile(path.join(dir, "logo-mark-96.png"));
  // Hero fallback (≈ 340 px wide on phones, 460 px on desktop) → a 640 px WebP.
  await mark.clone().resize(640, 640).webp({ quality: 86, alphaQuality: 90 }).toFile(path.join(dir, "logo-mark-640.webp"));
  // Ring-less centre: the ring spans r ≈ 236–270 of the 274 px half-crop; content stays inside r ≈ 218.
  const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${MARK.width}" height="${MARK.height}"><circle cx="274" cy="274" r="228" fill="#fff"/></svg>`);
  // sharp runs resize before composite, so mask at full size first, then resize each copy.
  const ball = await mark.clone().composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
  await sharp(ball).resize(640, 640).webp({ quality: 86, alphaQuality: 90 }).toFile(path.join(dir, "logo-ball-640.webp"));
  // Phones show the hero stage at ≤ 280 px → a 480 px copy is enough for 1.75–2× screens.
  await sharp(ball).resize(480, 480).webp({ quality: 86, alphaQuality: 90 }).toFile(path.join(dir, "logo-ball-480.webp"));

  // og.png — centred card (WhatsApp/Instagram crop previews to the centre square).
  const W = 1200, H = 630, CARD = 540;
  const cx = (W - CARD) / 2, cy = (H - CARD) / 2;
  const logoH = 470;
  const logoW = Math.round((FULL.width / FULL.height) * logoH);
  const logo = await sharp(src).extract(FULL).resize(logoW, logoH).png().toBuffer();

  const bg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#FFE300"/><stop offset="1" stop-color="#F16A21"/></linearGradient>
    <pattern id="s" width="28" height="28" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
      <rect width="12" height="28" fill="${CHALK}" fill-opacity=".05"/>
    </pattern>
  </defs>
  <rect width="${W}" height="${H}" fill="${PITCH}"/>
  <rect width="${W}" height="${H}" fill="url(#s)"/>
  <g fill="none" stroke="${CHALK}" stroke-opacity=".16" stroke-width="3">
    <rect x="30" y="30" width="${W - 60}" height="${H - 60}"/>
    <line x1="${W / 2}" y1="30" x2="${W / 2}" y2="${H - 30}"/>
    <circle cx="${W / 2}" cy="${H / 2}" r="300"/>
    <rect x="30" y="160" width="150" height="310"/>
    <rect x="${W - 180}" y="160" width="150" height="310"/>
    <rect x="30" y="240" width="55" height="150"/>
    <rect x="${W - 85}" y="240" width="55" height="150"/>
  </g>
  <rect x="0" y="${H - 14}" width="${W}" height="14" fill="url(#g)"/>
  <rect x="${cx}" y="${cy}" width="${CARD}" height="${CARD}" rx="36" fill="${CHALK}"/>
</svg>`;

  await sharp(Buffer.from(bg))
    .composite([{ input: logo, left: Math.round(W / 2 - logoW / 2), top: Math.round(H / 2 - logoH / 2) }])
    .png({ compressionLevel: 9, palette: true })
    .toFile(path.join(dir, "og.png"));

  console.log("✓ logo-mark.png, favicon.png, og.png");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
