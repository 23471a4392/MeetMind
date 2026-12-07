# MeetMind Testing & Quality Assurance Guide

## Automated Commands
```bash
npm run typecheck   # Strict TypeScript compiler checks (tsc --noEmit)
npm run lint        # Static quality audit via scripts/lint-check.mjs
npm test            # Full Vitest + React Testing Library suite
npm run build       # Production Vite bundle with vendor chunking
```

## Test Coverage Areas
- **Core Engines (`tests/engines.test.ts`):** Notes generation, transcript TXT/VTT/SRT/JSON parsing, CSV escaping, search ranking, overdue calculation, and conflict checks.
- **Backend API (`tests/server-*.test.ts`):** Store CRUD, scrypt/JWT crypto, payload validators, resource route handlers, and real Node `node:http` integration requests.
- **UI Workflows & Accessibility (`tests/*.test.tsx`):** Route splitting, skip links, Modal focus trapping, ARIA live regions, Calendar keyboard shortcuts, Reports preview/print, Decisions, Action Items Kanban, Search, Help FAQ, and Capture Studio.
