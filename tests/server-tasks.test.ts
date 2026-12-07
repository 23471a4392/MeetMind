import { describe, expect, it } from 'vitest';
import { InMemoryApiStore } from '../server/src/store';
import { handleTasksRoute } from '../server/src/routes/tasks';

describe('Server Tasks REST Route', () => {
  it('validates and executes task CRUD', () => {
    const store = new InMemoryApiStore();
    expect(handleTasksRoute('POST', undefined, { title: '' }, store).status).toBe(400);

    const res = handleTasksRoute(
      'POST',
      undefined,
      { title: 'Add API tests', deadline: '2026-12-10', priority: 'High' },
      store
    );
    expect(res.status).toBe(201);
    const id = (res.body as { id: string }).id;
    expect(handleTasksRoute('PATCH', id, { status: 'Completed' }, store).status).toBe(200);
    expect(handleTasksRoute('DELETE', id, undefined, store).status).toBe(200);
  });
});
