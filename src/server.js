/**
 * 연말 종합 액땜 프로그램 — 무의존성 로컬 HTTP 서버
 * - 정적 웹앱(public/) 및 브라우저 ESM 모듈(/engine/* -> src/engine/*) 서빙
 * - POST /api/diagnose JSON API 제공
 */

import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runFullDiagnosis } from './engine/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const ENGINE_DIR = path.join(ROOT_DIR, 'src', 'engine');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

async function serveFile(res, filePath) {
  try {
    const data = await fs.readFile(filePath);
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'no-store, no-cache, must-revalidate'
    });
    res.end(data);
  } catch (err) {
    if (err.code === 'ENOENT') {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found');
    } else {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('500 Internal Server Error');
    }
  }
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 100_000) {
        reject(new Error('Request body too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (e) {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

export function createServer() {
  return http.createServer(async (req, res) => {
    const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = decodeURIComponent(urlObj.pathname);

    if (req.method === 'POST' && pathname === '/api/diagnose') {
      try {
        const body = await readJsonBody(req);
        const result = runFullDiagnosis(body.birth || body, body.options || {});
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(result));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: err.message }));
      }
      return;
    }

    if (pathname === '/api/health') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ status: 'ok', service: 'year-end-aekttaem' }));
      return;
    }

    // 브라우저 ESM에서 /engine/*.js 로 엔진 모듈 직접 로드
    if (pathname.startsWith('/engine/')) {
      const rel = pathname.slice('/engine/'.length);
      const target = path.resolve(ENGINE_DIR, rel);
      if (!target.startsWith(ENGINE_DIR)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }
      await serveFile(res, target);
      return;
    }

    // 정적 파일 서빙
    const relPath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
    const target = path.resolve(PUBLIC_DIR, relPath);
    if (!target.startsWith(PUBLIC_DIR)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }
    await serveFile(res, target);
  });
}

if (process.argv[1] === __filename) {
  const port = Number(process.env.PORT || 3026);
  const host = process.env.HOST || '127.0.0.1';
  const server = createServer();
  server.listen(port, host, () => {
    console.log(`\n🏮 [연말 종합 액땜 한약방] 서버가 실행되었습니다.`);
    console.log(`   ▶ 접속 주소: http://${host}:${port}\n`);
  });
}
