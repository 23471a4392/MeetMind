import type {
  ActionItem,
  DecisionRecord,
  Meeting,
  MeetingNote,
  TranscriptRecord,
  UserProfile,
} from '../../src/types/index.ts';

export interface ServerDatabase {
  users: UserProfile[];
  meetings: Meeting[];
  tasks: ActionItem[];
  decisions: DecisionRecord[];
  notes: MeetingNote[];
  transcripts: TranscriptRecord[];
}

export class InMemoryApiStore {
  private data: ServerDatabase;

  constructor(initial?: Partial<ServerDatabase>) {
    this.data = {
      users: initial?.users ? [...initial.users] : [],
      meetings: initial?.meetings ? [...initial.meetings] : [],
      tasks: initial?.tasks ? [...initial.tasks] : [],
      decisions: initial?.decisions ? [...initial.decisions] : [],
      notes: initial?.notes ? [...initial.notes] : [],
      transcripts: initial?.transcripts ? [...initial.transcripts] : [],
    };
  }

  snapshot(): ServerDatabase {
    return {
      users: [...this.data.users],
      meetings: [...this.data.meetings],
      tasks: [...this.data.tasks],
      decisions: [...this.data.decisions],
      notes: [...this.data.notes],
      transcripts: [...this.data.transcripts],
    };
  }

  list<K extends keyof ServerDatabase>(collection: K): ServerDatabase[K] {
    return [...this.data[collection]] as ServerDatabase[K];
  }

  findById<K extends keyof ServerDatabase>(
    collection: K,
    id: string
  ): ServerDatabase[K][number] | undefined {
    return (this.data[collection] as Array<{ id: string }>).find((item) => item.id === id) as
      | ServerDatabase[K][number]
      | undefined;
  }

  insert<K extends keyof ServerDatabase>(collection: K, item: ServerDatabase[K][number]): void {
    (this.data[collection] as Array<unknown>).unshift(item);
  }

  update<K extends keyof ServerDatabase>(
    collection: K,
    id: string,
    patch: Partial<ServerDatabase[K][number]>
  ): ServerDatabase[K][number] | null {
    const arr = this.data[collection] as Array<{ id: string }>;
    const idx = arr.findIndex((item) => item.id === id);
    if (idx === -1) return null;
    const updated = { ...arr[idx], ...patch };
    arr[idx] = updated;
    return updated as ServerDatabase[K][number];
  }

  remove<K extends keyof ServerDatabase>(collection: K, id: string): boolean {
    const arr = this.data[collection] as Array<{ id: string }>;
    const before = arr.length;
    this.data[collection] = arr.filter((item) => item.id !== id) as ServerDatabase[K];
    return this.data[collection].length < before;
  }
}
