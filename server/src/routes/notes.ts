import type { MeetingNote, TranscriptRecord } from '../../../src/types/index.ts';
import type { InMemoryApiStore } from '../store.ts';
import type { RouteResponse } from './meetings.ts';

export function handleNotesRoute(
  method: string,
  id: string | undefined,
  body: unknown,
  store: InMemoryApiStore
): RouteResponse {
  if (method === 'GET' && !id) return { status: 200, body: { items: store.list('notes') } };
  if (method === 'POST') {
    const r = body as Partial<MeetingNote>;
    if (!r?.meetingTitle?.trim()) return { status: 400, body: { error: 'meetingTitle required' } };
    const now = new Date().toISOString();
    const note: MeetingNote = {
      ...(r as MeetingNote),
      id: r.id || `note-${Date.now()}`,
      createdAt: r.createdAt || now,
      updatedAt: now,
    };
    store.insert('notes', note);
    return { status: 201, body: note };
  }
  if (method === 'DELETE' && id) {
    return store.remove('notes', id)
      ? { status: 200, body: { deleted: true } }
      : { status: 404, body: { error: 'Note not found' } };
  }
  return { status: 405, body: { error: 'Method not allowed' } };
}

export function handleTranscriptsRoute(
  method: string,
  id: string | undefined,
  body: unknown,
  store: InMemoryApiStore
): RouteResponse {
  if (method === 'GET' && !id) return { status: 200, body: { items: store.list('transcripts') } };
  if (method === 'POST') {
    const r = body as Partial<TranscriptRecord>;
    if (!r?.title?.trim()) return { status: 400, body: { error: 'title required' } };
    const now = new Date().toISOString();
    const tr: TranscriptRecord = {
      ...(r as TranscriptRecord),
      id: r.id || `tr-${Date.now()}`,
      segments: Array.isArray(r.segments) ? r.segments : [],
      rawText: String(r.rawText ?? ''),
      isDraft: Boolean(r.isDraft),
      createdAt: r.createdAt || now,
      updatedAt: now,
    };
    store.insert('transcripts', tr);
    return { status: 201, body: tr };
  }
  if (method === 'DELETE' && id) {
    return store.remove('transcripts', id)
      ? { status: 200, body: { deleted: true } }
      : { status: 404, body: { error: 'Transcript not found' } };
  }
  return { status: 405, body: { error: 'Method not allowed' } };
}
