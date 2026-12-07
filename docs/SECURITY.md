# MeetMind Security Architecture & Threat Model

## 1. Browser Client Controls
- **Input Sanitization:** Single-line fields and rich notes text pass through `sanitizeSingleLine` and `sanitizeText` in `src/utils/security.ts`, stripping control characters and enforcing length bounds.
- **Safe URL Validation:** `sanitizeHttpUrl` permits only `http:`, `https:`, and `mailto:` protocols, rejecting `javascript:` and `data:` schemes.
- **CSV Formula Injection Protection:** `escapeCsvCell` prefixes cells beginning with `=`, `+`, `-`, `@`, `\t`, or `\r` with an apostrophe.
- **Backup & Upload Caps:** Transcripts capped at 5 MB, JSON backups at 10 MB, and audio files at 50 MB; JSON backup imports pass `validateWorkspaceBackupJson`.

## 2. Optional Node Backend Controls
- **Password Hashing:** `server/src/auth.ts` uses `crypto.scryptSync` with per-user 16-byte random salt and `crypto.timingSafeEqual`.
- **Stateless Tokens:** HS256 JWT tokens use `crypto.createHmac('sha256', secret)` and constant-time signature comparison.
- **Request Limits:** HTTP request bodies in `server/src/server.ts` reject payloads over 1 MB.

## 3. Known Demo Boundaries
- Client-only demo accounts stored in browser `localStorage` are unencrypted on disk and designed strictly for local prototyping unless backed by a remote server deployment.
