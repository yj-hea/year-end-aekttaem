/**
 * GitHub Pages 정적 배포용 빌드 스크립트
 * public/* -> dist/*
 * src/engine/* -> dist/engine/*
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

async function copyDir(src, dest) {
  await fs.mkdir(dest, { recursive: true });
  const entries = await fs.readdir(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      await copyDir(srcPath, destPath);
    } else {
      await fs.copyFile(srcPath, destPath);
    }
  }
}

await fs.rm(DIST, { recursive: true, force: true });
await copyDir(path.join(ROOT, 'public'), DIST);
await copyDir(path.join(ROOT, 'src', 'engine'), path.join(DIST, 'engine'));
await fs.writeFile(path.join(DIST, '.nojekyll'), '', 'utf-8');

console.log('✅ GitHub Pages 정적 빌드 완료: dist/');
