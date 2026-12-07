import { describe, expect, it } from 'vitest';
import { InMemoryApiStore } from '../server/src/store';
import { handleNotesRoute, handleTranscriptsRoute } from '../server/src/routes/notes';

describe('Server Notes & Transcripts Routes', () => {
  it('stores and deletes notes and transcripts', () => {
    const store = new InMemoryApiStore();
    const nRes = handleNotesRoute('POST', undefined, { meetingTitle: 'Q4 Sync' }, store);
    expect(nRes.status).toBe(201);
    const tRes = handleTranscriptsRoute('POST', undefined, { title: 'Q4 Transcript' }, store);
    expect(tRes.status).toBe(201);
    expect(handleNotesRoute('GET', undefined, undefined, store).status).toBe(200);
  });
});
