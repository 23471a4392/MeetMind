/// <reference path="./node-shims.d.ts" />
import http from 'node:http';
import { loadServerConfig, type ServerConfig } from './config.ts';
import { handleDecisionsRoute } from './routes/decisions.ts';
import { handleMeetingsRoute } from './routes/meetings.ts';
import { handleNotesRoute, handleTranscriptsRoute } from './routes/notes.ts';
import { handleTasksRoute } from './routes/tasks.ts';
import { InMemoryApiStore } from './store.ts';

function readJsonBody(req: http.IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;
    req.on('data', (chunk: Buffer) => {
      total += chunk.length;
      if (total > 1024 * 1024) {
        reject(new Error('Payload too large'));
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) {
        resolve(undefined);
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

export function createMeetMindHttpServer(
  store = new InMemoryApiStore(),
  config: ServerConfig = loadServerConfig()
): http.Server {
  return http.createServer(async (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Access-Control-Allow-Origin', config.corsOrigin);
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');

    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    const url = new URL(req.url || '/', `http://${req.headers.host || '127.0.0.1'}`);
    const parts = url.pathname.split('/').filter(Boolean);

    if (url.pathname === '/api/health') {
      res.writeHead(200);
      res.end(JSON.stringify({ status: 'ok', service: 'meetmind-api' }));
      return;
    }

    let body: unknown;
    if (req.method === 'POST' || req.method === 'PATCH') {
      try {
        body = await readJsonBody(req);
      } catch (err) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: (err as Error).message }));
        return;
      }
    }

    if (parts[0] !== 'api') {
      res.writeHead(404);
      res.end(JSON.stringify({ error: 'Not found' }));
      return;
    }

    const resource = parts[1];
    const id = parts[2];
    const method = req.method || 'GET';

    let result = { status: 404, body: { error: 'Unknown endpoint' } as unknown };
    if (resource === 'meetings') result = handleMeetingsRoute(method, id, body, store);
    else if (resource === 'tasks') result = handleTasksRoute(method, id, body, store);
    else if (resource === 'decisions') result = handleDecisionsRoute(method, id, body, store);
    else if (resource === 'notes') result = handleNotesRoute(method, id, body, store);
    else if (resource === 'transcripts') result = handleTranscriptsRoute(method, id, body, store);

    res.writeHead(result.status);
    res.end(JSON.stringify(result.body));
  });
}
