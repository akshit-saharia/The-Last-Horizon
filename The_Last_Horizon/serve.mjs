// Local preview for the standalone source export. Only serve files in dist.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';

const port = Number(process.argv[2] ?? 8080);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('Choose a port between 1 and 65535.');
}
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg'
};
const server = createServer(async (req, res) => {
  const path = req.url.split('?')[0];
  const file = path === '/' ? 'index.html' : path.slice(1);
  const type = types[extname(file)];
  if (!['GET','HEAD'].includes(req.method) || !path.startsWith('/') ||
      !/^[a-zA-Z0-9_-]+[.][a-zA-Z0-9]+$/.test(file) || !type) {
    res.writeHead(404).end();
    return;
  }
  try {
    const data = await readFile(new URL('./dist/' + file, import.meta.url));
    res.writeHead(200, {'Content-Type':type, 'Content-Length':data.length, 'Cache-Control':'no-cache'});
    res.end(req.method === 'HEAD' ? undefined : data);
  } catch {
    res.writeHead(404).end();
  }
});
server.listen(port,'127.0.0.1', () => {
  console.log('The Last Horizon is ready at http://127.0.0.1:' + port + '/');
});
