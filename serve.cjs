const http = require('http');
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'dist');
const base = '/Chromatique/';
const mimes = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

const server = http.createServer((req, res) => {
  const rawPath = (req.url || '/').split('?')[0];
  let url = rawPath;
  try {
    url = decodeURIComponent(rawPath);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain', 'X-Content-Type-Options': 'nosniff' });
    res.end('Bad Request');
    return;
  }
  if (url.startsWith(base)) url = url.slice(base.length - 1);
  const resolvedDir = path.resolve(dir);
  const relPath = (url === '/' ? 'index.html' : url).replace(/^[/\\]+/, '');
  let fp = path.resolve(resolvedDir, relPath);
  if (fp !== resolvedDir && !fp.startsWith(resolvedDir + path.sep)) {
    res.writeHead(403, { 'Content-Type': 'text/plain', 'X-Content-Type-Options': 'nosniff' });
    res.end('Forbidden');
    return;
  }
  if (!fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
    fp = path.join(resolvedDir, 'index.html');
  }
  const ext = path.extname(fp);
  res.writeHead(200, {
    'Content-Type': mimes[ext] || 'application/octet-stream',
    'X-Content-Type-Options': 'nosniff',
  });
  fs.createReadStream(fp).pipe(res);
});

server.listen(4173, '127.0.0.1', () => {
  console.log('Server running at http://localhost:4173/Chromatique/');
});
