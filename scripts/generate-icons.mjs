#!/usr/bin/env node
// Generates the app icon set from the supplied K artwork.
// Run: node scripts/generate-icons.mjs

import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import sharp from "sharp";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const source = resolve(root, "assets/images/kade-icon-source.jpg");
const outDir = resolve(root, "public/icons");
const faviconPath = resolve(root, "public/favicon.ico");

mkdirSync(outDir, { recursive: true });

// Keep the full mark within the maskable icon's safe area.
const crop = { left: 164, top: 164, width: 440, height: 440 };

async function createIcon(size) {
  return sharp(source).extract(crop).resize(size, size).png().toBuffer();
}

for (const [name, size] of [
  ["icon-192.png", 192],
  ["icon-512.png", 512],
  ["maskable-512.png", 512],
  ["apple-touch-icon.png", 180],
  ["favicon-16.png", 16],
  ["favicon-32.png", 32]
]) {
  await sharp(await createIcon(size)).toFile(resolve(outDir, name));
  console.log(`wrote public/icons/${name} (${size}x${size})`);
}

for (const [name, shape] of [
  ["icon-round-512.png", "circle"],
  ["icon-squircle-512.png", "squircle"]
]) {
  const mask = shape === "circle"
    ? '<circle cx="256" cy="256" r="256" fill="white"/>'
    : '<rect width="512" height="512" rx="112" fill="white"/>';
  const maskSvg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512">${mask}</svg>`);
  const icon = await createIcon(512);
  await sharp(icon)
    .composite([{ input: maskSvg, blend: "dest-in" }])
    .png()
    .toFile(resolve(outDir, name));
  console.log(`wrote public/icons/${name}`);
}

const faviconPng = await createIcon(32);
const icoHeader = Buffer.alloc(22);
icoHeader.writeUInt16LE(0, 0);
icoHeader.writeUInt16LE(1, 2);
icoHeader.writeUInt16LE(1, 4);
icoHeader.writeUInt8(32, 6);
icoHeader.writeUInt8(32, 7);
icoHeader.writeUInt8(0, 8);
icoHeader.writeUInt8(0, 9);
icoHeader.writeUInt16LE(1, 10);
icoHeader.writeUInt16LE(32, 12);
icoHeader.writeUInt32LE(faviconPng.length, 14);
icoHeader.writeUInt32LE(icoHeader.length, 18);
writeFileSync(faviconPath, Buffer.concat([icoHeader, faviconPng]));
console.log("wrote public/favicon.ico (32x32)");
