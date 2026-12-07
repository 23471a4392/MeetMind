import { describe, expect, it } from 'vitest';
import { InMemoryApiStore } from '../server/src/store';
import { handleMeetingsRoute } from '../server/src/routes/meetings';

describe('Server Meetings REST Route', () => {
  it('handles POST, GET, PATCH, and DELETE meeting lifecycle', () => {
    const store = new InMemoryApiStore();
    const bad = handleMeetingsRoute('POST', undefined, { title: '' }, store);
    expect(bad.status).toBe(400);

    const created = handleMeetingsRoute(
      'POST',
      undefined,
      { title: 'API Sync', date: '2026-12-08', startTime: '10:00', endTime: '10:30' },
      store
    );
    expect(created.status).toBe(201);
    const id = (created.body as { id: string }).id;

    expect(handleMeetingsRoute('GET', id, undefined, store).status).toBe(200);
    expect(handleMeetingsRoute('PATCH', id, { status: 'Completed' }, store).status).toBe(200);
    expect(handleMeetingsRoute('DELETE', id, undefined, store).status).toBe(200);
  });
});
