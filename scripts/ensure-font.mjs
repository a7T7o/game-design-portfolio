import fs from 'node:fs';
import path from 'node:path';

const font = path.resolve('src/assets/fonts/site-serif-sc.woff2');
if (!fs.existsSync(font)) {
  console.error('Missing src/assets/fonts/site-serif-sc.woff2 — run: npm run font:build');
  process.exit(1);
}
console.log(`font subset ready: ${(fs.statSync(font).size / 1024).toFixed(1)} KB`);