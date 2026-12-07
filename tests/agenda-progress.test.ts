import { describe, expect, it } from 'vitest';
import {
  computeAgendaCompletionPercent,
  toggleAgendaItemDone,
} from '../src/utils/agendaProgress';

describe('Agenda Progress Helpers', () => {
  it('toggles checklist indices and computes completion percentage', () => {
    let done = toggleAgendaItemDone([], 0);
    done = toggleAgendaItemDone(done, 2);
    expect(done).toEqual([0, 2]);
    expect(computeAgendaCompletionPercent(4, done)).toBe(50);

    done = toggleAgendaItemDone(done, 0);
    expect(computeAgendaCompletionPercent(4, done)).toBe(25);
  });
});
