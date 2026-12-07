# Changelog

## [2.0.0] — Multi-Module Expansion & 100+ PR Engineering Release
### Added
- **Reusable UI Library & Hooks:** `DataTable`, `Pagination`, `TagInput`, `Skeleton`, `StatCard`, `Avatar`, `FormField`, `useDebounce`, `useLocalStorageState`, `useClipboard`.
- **Optional Zero-Dependency REST Backend (`server/`):** `node:http` API router, `/api/health`, CRUD endpoints for meetings, tasks, decisions, notes, and transcripts, scrypt password hashing, HS256 JWT helpers, and `RemoteWorkspaceClient`.
- **Scheduling & Intelligence:** Recurring rule generator, agenda templates, meeting transition guards, Web Speech captioning bridge, pluggable `NotesAnalyzer`, markdown section parser, reading metrics, decision priority matrix, attendance analytics, and team directory helpers.
- **Accessibility & Performance:** Skip-to-main-content landmark, Modal focus trap & restoration, ARIA live regions, Calendar arrow-key navigation, print stylesheet, memoized analytics selectors, and async export helpers.
- **Testing & Tooling:** Over 70 Vitest unit, integration, accessibility, and React Testing Library component test suites plus `scripts/lint-check.mjs`.

## [1.0.0] — Initial SaaS Workspace Baseline
- Local-first React + TypeScript + IndexedDB MeetMind platform across 23 pages.
