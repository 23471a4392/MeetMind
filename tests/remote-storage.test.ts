import { describe, expect, it, vi } from 'vitest';
import { RemoteWorkspaceClient } from '../src/services/remoteStorage';

describe('RemoteWorkspaceClient', () => {
  it('checks health and hydrates workspace snapshot from REST endpoints', async () => {
    const mockFetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith('/api/health')) {
        return new Response(JSON.stringify({ status: 'ok' }), { status: 200 });
      }
      return new Response(JSON.stringify({ items: [] }), { status: 200 });
    }) as unknown as typeof fetch;

    const client = new RemoteWorkspaceClient({ baseUrl: 'http://127.0.0.1:4000', fetchImpl: mockFetch });
    expect(await client.checkHealth()).toBe(true);
    const snap = await client.fetchWorkspaceSnapshot();
    expect(snap.meetings).toEqual([]);
  });
});
