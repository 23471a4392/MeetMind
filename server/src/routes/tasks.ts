import type { ActionItem } from '../../../src/types/index.ts';
import type { InMemoryApiStore } from '../store.ts';
import { validateTaskPayload } from '../validators.ts';
import type { RouteResponse } from './meetings.ts';

export function handleTasksRoute(
  method: string,
  id: string | undefined,
  body: unknown,
  store: InMemoryApiStore
): RouteResponse {
  if (method === 'GET' && !id) {
    return { status: 200, body: { items: store.list('tasks') } };
  }
  if (method === 'GET' && id) {
    const found = store.findById('tasks', id);
    return found ? { status: 200, body: found } : { status: 404, body: { error: 'Task not found' } };
  }
  if (method === 'POST') {
    const check = validateTaskPayload(body);
    if (!check.ok) return { status: 400, body: { error: check.error } };
    const now = new Date().toISOString();
    const record = body as Partial<ActionItem>;
    const created: ActionItem = {
      id: record.id || `tsk-${Date.now()}`,
      title: String(record.title).trim(),
      description: String(record.description ?? ''),
      assignee: String(record.assignee ?? 'Unassigned'),
      priority: record.priority ?? 'Medium',
      deadline: String(record.deadline),
      status: record.status ?? 'Not Started',
      meetingId: record.meetingId,
      createdAt: now,
      updatedAt: now,
    };
    store.insert('tasks', created);
    return { status: 201, body: created };
  }
  if (method === 'PATCH' && id) {
    const updated = store.update('tasks', id, {
      ...(body as Partial<ActionItem>),
      updatedAt: new Date().toISOString(),
    });
    return updated ? { status: 200, body: updated } : { status: 404, body: { error: 'Task not found' } };
  }
  if (method === 'DELETE' && id) {
    return store.remove('tasks', id)
      ? { status: 200, body: { deleted: true } }
      : { status: 404, body: { error: 'Task not found' } };
  }
  return { status: 405, body: { error: 'Method not allowed' } };
}
