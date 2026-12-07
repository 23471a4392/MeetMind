import { describe, expect, it } from 'vitest';
import { AGENDA_TEMPLATES } from '../src/data/agendaTemplates';

describe('Agenda Templates Catalog', () => {
  it('provides structured non-empty agenda templates for core meeting types', () => {
    expect(AGENDA_TEMPLATES.length).toBeGreaterThanOrEqual(5);
    for (const tpl of AGENDA_TEMPLATES) {
      expect(tpl.items.length).toBeGreaterThanOrEqual(3);
      expect(tpl.defaultDuration).toBeGreaterThan(0);
    }
  });
});
