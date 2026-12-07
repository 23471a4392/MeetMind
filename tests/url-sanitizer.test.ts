import { describe, expect, it } from 'vitest';
import { sanitizeSafeUrl } from '../src/utils/urlSanitizer';

describe('URL Sanitizer Security Guard', () => {
  it('allows https, mailto, and relative paths while blocking dangerous schemes', () => {
    expect(sanitizeSafeUrl('https://github.com/23471a4392/MeetMind')).toBe(
      'https://github.com/23471a4392/MeetMind'
    );
    expect(sanitizeSafeUrl('/meetings/mtg-101')).toBe('/meetings/mtg-101');
    expect(sanitizeSafeUrl('javascript:alert(1)')).toBeNull();
    expect(sanitizeSafeUrl('data:text/html,<script>alert(1)</script>')).toBeNull();
    expect(sanitizeSafeUrl('vbscript:msgbox(1)')).toBeNull();
  });
});
