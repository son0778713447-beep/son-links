import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const host = '127.0.0.1';
const port = Number(process.env.PORT) || 4173;

const contentTypes = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.mjs', 'text/javascript; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.svg', 'image/svg+xml'],
  ['.png', 'image/png'],
  ['.wav', 'audio/wav'],
  ['.woff2', 'font/woff2'],
]);

function contentTypeFor(filePath) {
  return contentTypes.get(extname(filePath).toLowerCase()) ?? 'application/octet-stream';
}

function resolveFilePath(requestUrl) {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(requestUrl, `http://${host}:${port}`).pathname);
  } catch {
    return null;
  }

  if (pathname.endsWith('/')) pathname += 'index.html';

  const filePath = resolve(join(root, pathname.replace(/^[/\\]+/, '')));
  if (filePath !== root && !filePath.startsWith(root + sep)) return null;
  return filePath;
}

function sendText(response, statusCode, message, method = 'GET') {
  const body = Buffer.from(message, 'utf8');
  response.writeHead(statusCode, {
    'Content-Type': 'text/plain; charset=utf-8',
    'Content-Length': body.byteLength,
  });
  response.end(method === 'HEAD' ? undefined : body);
}

const server = createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.setHeader('Allow', 'GET, HEAD');
    sendText(response, 405, 'Method Not Allowed', request.method);
    return;
  }

  const filePath = resolveFilePath(request.url ?? '/');
  if (!filePath) {
    sendText(response, 404, 'Không tìm thấy tệp', request.method);
    return;
  }

  try {
    const info = await stat(filePath);
    if (!info.isFile()) {
      sendText(response, 404, 'Không tìm thấy tệp', request.method);
      return;
    }

    const body = await readFile(filePath);
    response.writeHead(200, {
      'Content-Type': contentTypeFor(filePath),
      'Content-Length': body.byteLength,
      'Cache-Control': 'no-store',
    });
    response.end(request.method === 'HEAD' ? undefined : body);
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'EISDIR' || error.code === 'ENOTDIR') {
      sendText(response, 404, 'Không tìm thấy tệp', request.method);
      return;
    }

    console.error(error);
    sendText(response, 500, 'Lỗi máy chủ', request.method);
  }
});

server.listen(port, host, () => {
  console.log(`Sơn Links đang chạy tại http://${host}:${port}/`);
});
