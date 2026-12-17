import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const mobileRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const workspaceRoot = path.resolve(mobileRoot, '../..');
const assetsDir = path.join(mobileRoot, 'assets');

execFileSync(
  path.join(workspaceRoot, 'node_modules/.bin/tailwindcss'),
  [
    '-i',
    'src/index.css',
    '-o',
    'apps/mobile/assets/kade-web.css',
    '--config',
    'tailwind.config.js',
  ],
  { cwd: workspaceRoot, stdio: 'inherit' },
);

const fontNames = [
  'plus-jakarta-sans-latin.woff2',
  'fraunces-latin.woff2',
  'space-grotesk-latin.woff2',
  'allura-latin.woff2',
];

const cssPath = path.join(assetsDir, 'kade-web.css');
let css = readFileSync(cssPath, 'utf8');

for (const font of fontNames) {
  const fontPath = path.join(workspaceRoot, 'public/fonts', font);
  const data = readFileSync(fontPath).toString('base64');
  css = css.replaceAll(`url('/fonts/${font}')`, `url(data:font/woff2;base64,${data})`);
}

writeFileSync(cssPath, css);
