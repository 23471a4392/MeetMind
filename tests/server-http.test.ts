import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createMeetMindHttpServer } from '../server/src/server';
import { InMemoryApiStore } from '../server/src/store';

describe('MeetMind HTTP REST Server', () => {
  const server = createMeetMindHttpServer(new InMemoryApiStore());
  let baseUrl = '';

  beforeAll(async () => {
    await new Promise<void>((resolve) => {
      server.listen(0, '127.0.0.1', () => {
        const addr = server.address() as AddressInfo;
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  it('serves /api/health and /api/meetings over HTTP', async () => {
    const health = await fetch(`${baseUrl}/api/health`);
    expect(health.status).toBe(200);
    expect(await health.json()).toEqual({ status: 'ok', service: 'meetmind-api' });

    const createRes = await fetch(`${baseUrl}/api/meetings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Live HTTP Integration Meeting',
        date: '2026-12-08',
        startTime: '14:00',
        endTime: '14:45',
      }),
    });
    expect(createRes.status).toBe(201);
  });
});
