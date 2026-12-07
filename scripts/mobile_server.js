// scripts/mobile_server.js — 0.0.0.0:8765 로컬 와이파이 스마트폰 접속 서버 + 실시간 QR코드 API & Gzip 전송
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const zlib = require('zlib');

let QRCode = null;
try {
  QRCode = require('qrcode');
} catch {
  QRCode = null;
}

const PORT = Number(process.env.PORT || 8765);
const HOST = '0.0.0.0';
const ROOT = path.resolve(__dirname, '..');

const MIME_MAP = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.glb': 'model/gltf-binary',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2'
};

function getPrimaryLanIP() {
  const nets = os.networkInterfaces();
  const candidates = [];
  for (const [name, list] of Object.entries(nets)) {
    for (const net of list || []) {
      if (net.family === 'IPv4' && !net.internal) {
        candidates.push({ name, address: net.address });
      }
    }
  }
  const preferred = candidates.find((c) => /^192\.168\.|^10\.|^172\.(1[6-9]|2\d|3[0-1])\./.test(c.address));
  return (preferred || candidates[0] || { address: '127.0.0.1' }).address;
}

const server = http.createServer(async (req, res) => {
  const rawUrl = decodeURIComponent((req.url || '/').split('?')[0]);

  if (rawUrl === '/api/mobile-info') {
    const ip = getPrimaryLanIP();
    const lanUrl = `http://${ip}:${PORT}`;
    const ghPagesUrl = 'https://ljhcode-bit.github.io/landlord-sim/';
    let qrSvg = '';
    let ghQrSvg = '';
    if (QRCode) {
      try {
        qrSvg = await QRCode.toString(lanUrl, { type: 'svg', margin: 1, width: 196, color: { dark: '#4A3B32', light: '#FFFDF8' } });
        ghQrSvg = await QRCode.toString(ghPagesUrl, { type: 'svg', margin: 1, width: 196, color: { dark: '#145369', light: '#FFFDF8' } });
      } catch {}
    }
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    });
    res.end(JSON.stringify({ ip, port: PORT, lanUrl, ghPagesUrl, qrSvg, ghQrSvg }));
    return;
  }

  const rel = rawUrl === '/' ? 'index.html' : rawUrl.replace(/^\/+/, '');
  const fp = path.resolve(ROOT, rel);
  if (!fp.startsWith(ROOT)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.stat(fp, (err, st) => {
    if (err || !st.isFile()) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }

    const ext = path.extname(fp).toLowerCase();
    const contentType = MIME_MAP[ext] || 'application/octet-stream';
    const isImmutableModel = ext === '.glb' || fp.includes(path.join('assets', 'icons'));
    const headers = {
      'Content-Type': contentType,
      'Cache-Control': isImmutableModel ? 'public, max-age=3600' : 'no-cache',
      'Access-Control-Allow-Origin': '*'
    };

    const acceptEncoding = String(req.headers['accept-encoding'] || '');
    const compressible = /\.(html|js|mjs|css|json|svg|glb)$/i.test(ext);

    if (compressible && acceptEncoding.includes('gzip')) {
      headers['Content-Encoding'] = 'gzip';
      res.writeHead(200, headers);
      fs.createReadStream(fp).pipe(zlib.createGzip({ level: 4 })).pipe(res);
    } else {
      headers['Content-Length'] = st.size;
      res.writeHead(200, headers);
      fs.createReadStream(fp).pipe(res);
    }
  });
});

server.listen(PORT, HOST, async () => {
  const ip = getPrimaryLanIP();
  const lanUrl = `http://${ip}:${PORT}`;
  console.log('==========================================================');
  console.log('🌊 아쿠아리아 모바일 풀스크린 라이브 서버 가동 완료!');
  console.log(`💻 PC 접속 주소       : http://localhost:${PORT}`);
  console.log(`📱 휴대폰 와이파이 접속: ${lanUrl}`);
  console.log('==========================================================');
  if (QRCode) {
    try {
      const asciiQr = await QRCode.toString(lanUrl, { type: 'terminal', small: true });
      console.log(asciiQr);
    } catch {}
  }
});
