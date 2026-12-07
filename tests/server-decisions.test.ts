import { describe, expect, it } from 'vitest';
import { InMemoryApiStore } from '../server/src/store';
import { handleDecisionsRoute } from '../server/src/routes/decisions';

describe('Server Decisions REST Route', () => {
  it('validates and executes decision CRUD', () => {
    const store = new InMemoryApiStore();
    expect(handleDecisionsRoute('POST', undefined, { title: '' }, store).status).toBe(400);

    const res = handleDecisionsRoute(
      'POST',
      undefined,
      { title: 'Adopt REST v1 contract', owner: 'Marcus Chen', impact: 'High' },
      store
    );
    expect(res.status).toBe(201);
    const id = (res.body as { id: string }).id;
    expect(handleDecisionsRoute('GET', id, undefined, store).status).toBe(200);
    expect(handleDecisionsRoute('DELETE', id, undefined, store).status).toBe(200);
  });
});
