import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { PUBLIC_PATHS, normalizePath } from '../src/seo/site.js';

const directory = path.resolve('dist');
const args = process.argv.slice(2);
const option = (name, fallback) => args.includes(name) ? args[args.indexOf(name) + 1] : fallback;
const port = Number(option('--port', process.env.PORT || 4173));
const host = option('--host', process.env.HOST || '127.0.0.1');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.ico': 'image/x-icon' };
const appRoutes = new Set(['/login', '/customer', '/driver', '/admin']);
const server = http.createServer(async (request, response) => {
  try {
    if (!['GET', 'HEAD'].includes(request.method)) { response.writeHead(405, { Allow: 'GET, HEAD' }).end(); return; }
    const url = new URL(request.url, 'http://localhost');
    const pathname = decodeURIComponent(url.pathname);
    let canonicalPath = normalizePath(pathname);
    if (canonicalPath.endsWith('/index.html')) canonicalPath = normalizePath(canonicalPath.slice(0, -11));
    if (PUBLIC_PATHS.includes(canonicalPath) && pathname !== canonicalPath) {
      response.writeHead(301, { Location: canonicalPath + url.search }).end(); return;
    }
    let target;
    let status = 200;
    if (PUBLIC_PATHS.includes(canonicalPath)) target = path.join(directory, canonicalPath.slice(1), 'index.html');
    else if (appRoutes.has(canonicalPath)) target = path.join(directory, 'app.html');
    else target = path.resolve(directory, `.${pathname}`);
    if (!target.startsWith(directory + path.sep) && target !== directory) { response.writeHead(404).end(); return; }
    let data;
    try {
      const file = await fs.stat(target);
      if (!file.isFile()) throw new Error('Not a file');
      data = await fs.readFile(target);
    } catch {
      target = path.join(directory, '404.html'); status = 404; data = await fs.readFile(target);
    }
    response.writeHead(status, { 'Content-Type': types[path.extname(target)] || 'application/octet-stream', 'X-Content-Type-Options': 'nosniff', ...(status === 404 || appRoutes.has(canonicalPath) ? { 'X-Robots-Tag': 'noindex, follow' } : {}) });
    response.end(request.method === 'HEAD' ? undefined : data);
  } catch {
    response.writeHead(400).end('Bad request');
  }
});
server.listen(port, host, () => console.log(`CircleInd production preview: http://${host}:${server.address().port}`));
