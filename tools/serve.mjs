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
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.ico', 'image/x-icon'],
  ['.webp', 'image/webp'],
  ['.gif', 'image/gif'],
  ['.mp4', 'video/mp4'],
  ['.mov', 'video/quicktime'],
  ['.wav', 'audio/wav'],
  ['.mp3', 'audio/mpeg'],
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

function sendText(response, statusCode, message, method = 'GET', extraHeaders = {}) {
  const body = Buffer.from(message, 'utf8');
  response.writeHead(statusCode, {
    'Content-Type': 'text/plain; charset=utf-8',
    'Content-Length': body.byteLength,
    ...extraHeaders,
  });
  response.end(method === 'HEAD' ? undefined : body);
}

function parseRange(rangeHeader, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim());
  if (!match || (match[1] === '' && match[2] === '')) return null;

  let start;
  let end;
  if (match[1] === '') {
    const suffixLength = Number(match[2]);
    if (suffixLength === 0) return { unsatisfiable: true };
    start = Math.max(0, size - suffixLength);
    end = size - 1;
  } else {
    start = Number(match[1]);
    end = match[2] === '' ? size - 1 : Math.min(Number(match[2]), size - 1);
  }

  if (start >= size || end < start) return { unsatisfiable: true };
  return { start, end };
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
    const headers = {
      'Content-Type': contentTypeFor(filePath),
      'Cache-Control': 'no-store',
      'Accept-Ranges': 'bytes',
    };

    if (request.headers.range) {
      const range = parseRange(request.headers.range, body.byteLength);
      if (!range) {
        sendText(response, 416, 'Yêu cầu phạm vi không hợp lệ', request.method, {
          'Content-Range': `bytes */${body.byteLength}`,
          'Accept-Ranges': 'bytes',
        });
        return;
      }
      if (range.unsatisfiable) {
        response.writeHead(416, {
          ...headers,
          'Content-Range': `bytes */${body.byteLength}`,
          'Content-Length': 0,
        });
        response.end();
        return;
      }

      const chunk = body.subarray(range.start, range.end + 1);
      response.writeHead(206, {
        ...headers,
        'Content-Range': `bytes ${range.start}-${range.end}/${body.byteLength}`,
        'Content-Length': chunk.byteLength,
      });
      response.end(request.method === 'HEAD' ? undefined : chunk);
      return;
    }

    response.writeHead(200, {
      ...headers,
      'Content-Length': body.byteLength,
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
