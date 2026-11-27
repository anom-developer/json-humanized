'use strict';

// ─────────────────────────────────────────────────────────────────────────────
//  json-humanized · Local Web UI Server
//  Zero dependencies — uses Node.js built-in http, fs, path, child_process
// ─────────────────────────────────────────────────────────────────────────────

const http = require('http');
const fs   = require('fs');
const path = require('path');
const { execFile } = require('child_process');

const { humanizeString } = require('./index');
const { diff } = require('./diff');
const pkg = require('../package.json');

const MAX_BODY_BYTES = 5 * 1024 * 1024; // 5 MB

function openBrowser(url) {
  if (process.platform === 'darwin') {
    execFile('open', [url], () => {});
  } else if (process.platform === 'win32') {
    execFile('cmd', ['/c', 'start', '', url], () => {});
  } else {
    execFile('xdg-open', [url], () => {});
  }
}

function getAllowedOrigin(req) {
  const origin = req && req.headers && req.headers.origin;
  if (!origin) return 'http://127.0.0.1';
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)) {
    return origin;
  }
  return 'null';
}

function sendJSON(res, statusCode, data, req) {
  const payload = JSON.stringify(data);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': getAllowedOrigin(req),
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  });
  res.end(payload);
}

function sendText(res, statusCode, text, contentType = 'text/plain; charset=utf-8') {
  res.writeHead(statusCode, {
    'Content-Type': contentType,
  });
  res.end(text);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    let size = 0;
    req.on('data', chunk => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        req.destroy();
        reject(new Error('Request body too large (max 5 MB)'));
        return;
      }
      body += chunk;
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(body || '{}'));
      } catch {
        reject(new Error('Invalid JSON request body'));
      }
    });
    req.on('error', reject);
  });
}

function createRequestHandler(docsDir = path.resolve(__dirname, '../docs')) {
  const resolvedDocsDir = path.resolve(docsDir);

  return async (req, res) => {
    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': getAllowedOrigin(req),
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      });
      res.end();
      return;
    }

    const reqUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = reqUrl.pathname;

    // API: Health
    if (pathname === '/api/health' && req.method === 'GET') {
      return sendJSON(res, 200, { status: 'ok', version: pkg.version }, req);
    }

    // API: Humanize
    if (pathname === '/api/humanize' && req.method === 'POST') {
      try {
        const payload = await readJsonBody(req);
        const raw = payload.text || payload.content || '';
        const opts = {
          format: payload.format || 'plain',
          mode: payload.mode || 'structured',
          lang: payload.lang || 'English',
          engine: payload.engine || 'local',
          aiProvider: payload.aiProvider || 'anthropic',
          ...(payload.apiKey !== undefined ? { apiKey: payload.apiKey } : {}),
          ...(payload.context !== undefined ? { context: payload.context } : {}),
        };

        const result = await humanizeString(raw, opts);
        return sendJSON(res, 200, { success: true, result }, req);
      } catch (err) {
        return sendJSON(res, 400, { success: false, error: err.message }, req);
      }
    }

    // API: Diff
    if (pathname === '/api/diff' && req.method === 'POST') {
      try {
        const payload = await readJsonBody(req);
        const { parseAny } = require('./parsers');
        const a = typeof payload.a === 'string' ? parseAny(payload.a) : payload.a;
        const b = typeof payload.b === 'string' ? parseAny(payload.b) : payload.b;
        const opts = {
          format: payload.format || 'plain',
          lang: payload.lang || 'English',
          engine: payload.engine || 'local',
        };

        const result = await diff(a, b, opts);
        return sendJSON(res, 200, { success: true, result }, req);
      } catch (err) {
        return sendJSON(res, 400, { success: false, error: err.message }, req);
      }
    }

    // Static files: serve docs/index.html as default UI with path traversal guard
    const relPath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
    let filePath = path.resolve(resolvedDocsDir, relPath);
    if (!filePath.startsWith(resolvedDocsDir + path.sep) && filePath !== resolvedDocsDir) {
      return sendText(res, 403, 'Forbidden');
    }

    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      filePath = path.join(resolvedDocsDir, 'index.html');
    }

    const ext = path.extname(filePath).toLowerCase();
    const mimeTypes = {
      '.html': 'text/html; charset=utf-8',
      '.js':   'application/javascript; charset=utf-8',
      '.css':  'text/css; charset=utf-8',
      '.json': 'application/json; charset=utf-8',
      '.png':  'image/png',
      '.svg':  'image/svg+xml',
      '.ico':  'image/x-icon',
    };
    const contentType = mimeTypes[ext] || 'application/octet-stream';

    try {
      const content = fs.readFileSync(filePath);
      sendText(res, 200, content, contentType);
    } catch (err) {
      sendText(res, 500, `Internal Server Error: ${err.message}`);
    }
  };
}

function startServer(options = {}) {
  const port = Number(options.port) || 3456;
  const host = options.host || '127.0.0.1';
  const shouldOpen = options.open !== false;
  const docsDir = path.resolve(__dirname, '../docs');
  const handler = createRequestHandler(docsDir);

  const server = http.createServer(handler);

  return new Promise((resolve, reject) => {
    server.on('error', reject);
    server.listen(port, host, () => {
      const url = `http://localhost:${port}`;
      console.log(`\n  🚀  json-humanized UI is running at: ${url}`);
      console.log('  Press Ctrl+C to stop the server.\n');
      if (shouldOpen) {
        openBrowser(url);
      }
      resolve({ server, port, url });
    });
  });
}

module.exports = { startServer, createRequestHandler };
