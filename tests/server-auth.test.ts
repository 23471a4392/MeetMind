import { describe, expect, it } from 'vitest';
import {
  hashPasswordScrypt,
  signJwtToken,
  verifyJwtToken,
  verifyPasswordScrypt,
} from '../server/src/auth';

describe('Server Scrypt & JWT Auth Utilities', () => {
  it('hashes and verifies salted scrypt passwords securely', () => {
    const hash = hashPasswordScrypt('MeetMindSecret#2026');
    expect(verifyPasswordScrypt('MeetMindSecret#2026', hash)).toBe(true);
    expect(verifyPasswordScrypt('WrongPassword', hash)).toBe(false);
  });

  it('signs and verifies HMAC-SHA256 JWT tokens', () => {
    const secret = 'test-signing-secret';
    const token = signJwtToken({ sub: 'user-1', email: 'elena@meetmind.local' }, secret, 120);
    const verified = verifyJwtToken(token, secret);
    expect(verified?.sub).toBe('user-1');
    expect(verifyJwtToken(token, 'wrong-secret')).toBeNull();
  });
});
