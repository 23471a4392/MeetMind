import { describe, expect, it } from 'vitest';
import { formatCsvWithBom, UTF8_BOM } from '../src/utils/csvFormatter';

describe('UTF-8 BOM CSV Formatter', () => {
  it('prepends UTF-8 BOM, normalizes CRLF, and escapes formula cells', () => {
    const out = formatCsvWithBom(['Task', 'Formula'], [['Check', '=CMD()']]);
    expect(out.startsWith(UTF8_BOM)).toBe(true);
    expect(out).toContain('\r\n');
    expect(out).toContain("'=CMD()");
  });
});
