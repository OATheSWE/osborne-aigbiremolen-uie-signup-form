import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';

const PORT = Number(process.env.MOCK_API_PORT ?? 43124);

function send(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(payload),
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
  });
  res.end(payload);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', `http://127.0.0.1:${PORT}`);

  if (req.method === 'OPTIONS') {
    send(res, 204, {});
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/health') {
    send(res, 200, { ok: true });
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/signup') {
    let email = '';
    try {
      const raw = await readBody(req);
      const parsed = raw ? JSON.parse(raw) : {};
      email = typeof parsed.email === 'string' ? parsed.email : '';
    } catch {
      send(res, 400, { error: 'invalid_json' });
      return;
    }

    // Demo hook: any address at this reserved domain fails so reviewers can show the error path.
    if (email.toLowerCase().endsWith('@fail.example')) {
      send(res, 500, { error: 'upstream_unavailable' });
      return;
    }

    send(res, 200, { id: randomUUID(), status: 'registered' });
    return;
  }

  send(res, 404, { error: 'not_found' });
});

server.listen(PORT, '127.0.0.1', () => {
  process.stdout.write(`mock api listening on 127.0.0.1:${PORT}\n`);
});
