import type { Meeting } from '../../../src/types/index.ts';
import type { InMemoryApiStore } from '../store.ts';
import { validateMeetingPayload } from '../validators.ts';

export interface RouteResponse {
  status: number;
  body: unknown;
}

export function handleMeetingsRoute(
  method: string,
  id: string | undefined,
  body: unknown,
  store: InMemoryApiStore
): RouteResponse {
  if (method === 'GET' && !id) {
    return { status: 200, body: { items: store.list('meetings') } };
  }
  if (method === 'GET' && id) {
    const found = store.findById('meetings', id);
    return found ? { status: 200, body: found } : { status: 404, body: { error: 'Meeting not found' } };
  }
  if (method === 'POST') {
    const check = validateMeetingPayload(body);
    if (!check.ok) return { status: 400, body: { error: check.error } };
    const now = new Date().toISOString();
    const record = body as Partial<Meeting>;
    const created: Meeting = {
      id: record.id || `mtg-${Date.now()}`,
      title: String(record.title).trim(),
      description: String(record.description ?? ''),
      date: String(record.date),
      startTime: String(record.startTime),
      endTime: String(record.endTime),
      meetingType: record.meetingType ?? 'Product Review',
      participants: Array.isArray(record.participants) ? record.participants : [],
      organizer: String(record.organizer ?? 'Organizer'),
      agenda: Array.isArray(record.agenda) ? record.agenda : [],
      status: record.status ?? 'Scheduled',
      tags: Array.isArray(record.tags) ? record.tags : [],
      createdAt: now,
      updatedAt: now,
    };
    store.insert('meetings', created);
    return { status: 201, body: created };
  }
  if (method === 'PATCH' && id) {
    const updated = store.update('meetings', id, {
      ...(body as Partial<Meeting>),
      updatedAt: new Date().toISOString(),
    });
    return updated ? { status: 200, body: updated } : { status: 404, body: { error: 'Meeting not found' } };
  }
  if (method === 'DELETE' && id) {
    const removed = store.remove('meetings', id);
    return removed ? { status: 200, body: { deleted: true } } : { status: 404, body: { error: 'Meeting not found' } };
  }
  return { status: 405, body: { error: 'Method not allowed' } };
}
