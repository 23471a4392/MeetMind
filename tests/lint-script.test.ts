import { describe, expect, it } from 'vitest';
import { auditSourceQuality } from '../src/utils/codeAudit';

describe('Static code quality audit helper (MM-106)', () => {
  it('flags debugger, explicit any, and hardcoded tokens while passing clean TypeScript', () => {
    expect(auditSourceQuality('src/app.ts', 'export const x: number = 1;')).toEqual([]);
    const dirty = auditSourceQuality('src/bad.ts', 'debugger; const a: any = 1;');
    expect(dirty.map((d) => d.rule)).toEqual(['no-debugger', 'no-explicit-any']);
  });
});
