import type { MeetMindDatabaseState } from '../types';
import { buildSeedDatabase } from '../data/seedData';

export interface RemoteClientOptions {
  baseUrl: string;
  fetchImpl?: typeof fetch;
}

export class RemoteWorkspaceClient {
  private readonly baseUrl: string;
  private readonly fetchImpl: typeof fetch;

  constructor(options: RemoteClientOptions) {
    this.baseUrl = options.baseUrl.replace(/\/+$/, '');
    this.fetchImpl = options.fetchImpl ?? fetch;
  }

  async checkHealth(): Promise<boolean> {
    try {
      const res = await this.fetchImpl(`${this.baseUrl}/api/health`);
      return res.ok;
    } catch {
      return false;
    }
  }

  async fetchWorkspaceSnapshot(): Promise<MeetMindDatabaseState> {
    const seed = buildSeedDatabase();
    const [mRes, tRes, dRes, nRes, trRes] = await Promise.all([
      this.fetchImpl(`${this.baseUrl}/api/meetings`),
      this.fetchImpl(`${this.baseUrl}/api/tasks`),
      this.fetchImpl(`${this.baseUrl}/api/decisions`),
      this.fetchImpl(`${this.baseUrl}/api/notes`),
      this.fetchImpl(`${this.baseUrl}/api/transcripts`),
    ]);

    if (!mRes.ok || !tRes.ok || !dRes.ok) {
      throw new Error('Failed to fetch remote workspace records');
    }

    const [mJson, tJson, dJson, nJson, trJson] = await Promise.all([
      mRes.json() as Promise<{ items: MeetMindDatabaseState['meetings'] }>,
      tRes.json() as Promise<{ items: MeetMindDatabaseState['tasks'] }>,
      dRes.json() as Promise<{ items: MeetMindDatabaseState['decisions'] }>,
      nRes.ok ? (nRes.json() as Promise<{ items: MeetMindDatabaseState['notes'] }>) : { items: [] },
      trRes.ok
        ? (trRes.json() as Promise<{ items: MeetMindDatabaseState['transcripts'] }>)
        : { items: [] },
    ]);

    return {
      meetings: mJson.items ?? [],
      tasks: tJson.items ?? [],
      decisions: dJson.items ?? [],
      notes: nJson.items ?? [],
      transcripts: trJson.items ?? [],
      participants: seed.participants,
      notifications: [],
      searchHistory: [],
    };
  }
}
