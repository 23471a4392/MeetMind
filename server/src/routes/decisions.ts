import type { DecisionRecord } from '../../../src/types/index.ts';
import type { InMemoryApiStore } from '../store.ts';
import { validateDecisionPayload } from '../validators.ts';
import type { RouteResponse } from './meetings.ts';

export function handleDecisionsRoute(
  method: string,
  id: string | undefined,
  body: unknown,
  store: InMemoryApiStore
): RouteResponse {
  if (method === 'GET' && !id) {
    return { status: 200, body: { items: store.list('decisions') } };
  }
  if (method === 'GET' && id) {
    const found = store.findById('decisions', id);
    return found
      ? { status: 200, body: found }
      : { status: 404, body: { error: 'Decision not found' } };
  }
  if (method === 'POST') {
    const check = validateDecisionPayload(body);
    if (!check.ok) return { status: 400, body: { error: check.error } };
    const now = new Date().toISOString();
    const record = body as Partial<DecisionRecord>;
    const created: DecisionRecord = {
      id: record.id || `dec-${Date.now()}`,
      title: String(record.title).trim(),
      description: String(record.description ?? ''),
      meetingId: record.meetingId,
      owner: String(record.owner ?? 'Owner'),
      decisionDate: String(record.decisionDate ?? now.slice(0, 10)),
      impact: record.impact ?? 'Medium',
      status: record.status ?? 'Approved',
      history: Array.isArray(record.history)
        ? record.history
        : [{ date: now.slice(0, 10), note: 'Logged via API.' }],
      createdAt: now,
      updatedAt: now,
    };
    store.insert('decisions', created);
    return { status: 201, body: created };
  }
  if (method === 'PATCH' && id) {
    const updated = store.update('decisions', id, {
      ...(body as Partial<DecisionRecord>),
      updatedAt: new Date().toISOString(),
    });
    return updated
      ? { status: 200, body: updated }
      : { status: 404, body: { error: 'Decision not found' } };
  }
  if (method === 'DELETE' && id) {
    return store.remove('decisions', id)
      ? { status: 200, body: { deleted: true } }
      : { status: 404, body: { error: 'Decision not found' } };
  }
  return { status: 405, body: { error: 'Method not allowed' } };
}
