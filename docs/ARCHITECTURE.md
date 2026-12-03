# MeetMind Architecture & Contributor Guide

## 1. System Architecture

MeetMind is structured as a modular, local-first React + TypeScript Single Page Application where UI pages communicate exclusively with centralized state (`src/context/AppContext.tsx`) and domain services (`src/services/*`), backed by the `DataRepository` abstraction (`src/services/storage.ts`).

```mermaid
flowchart TD
  Pages["23 Lazy-Loaded Pages (src/pages/*)"] --> Shell["AppShell + CommandPalette (src/components/*)"]
  Pages --> Ctx["AppContext State & Actions (src/context/AppContext.tsx)"]
  Ctx --> Engines["Domain Engines (notesEngine, transcriptParser, analytics, searchEngine, exportEngine, icsExport, notificationScanner)"]
  Ctx --> Repo["DataRepository Interface (src/services/storage.ts)"]
  Repo --> IDB["IndexedDB (meetmind_local_db: workspace_state & audio_recordings)"]
  Repo --> LS["LocalStorage (preferences & demo auth session)"]
  Repo -. "Future Swap" .-> API["RemoteApiRepository (REST / GraphQL + Postgres)"]
```

---

## 2. Core Modules

| Layer | File(s) | Responsibility |
| :--- | :--- | :--- |
| **Routing & Code Splitting** | `src/App.tsx`, `vite.config.ts` | Lazy-loaded routes via `React.lazy` + `Suspense` and Rollup `manualChunks`. |
| **Layout & Navigation** | `src/components/AppShell.tsx`, `src/components/CommandPalette.tsx` | Collapsible sidebar, mobile drawer, breadcrumbs, theme switcher, and `Ctrl+K` Command Palette. |
| **State Orchestration** | `src/context/AppContext.tsx` | Auth simulation, CRUD actions, deadline alert scan, toast lifecycle cleanup, and JSON backup import/export. |
| **Persistence Adapter** | `src/services/storage.ts` | `DataRepository` interface with `LocalFirstRepository`, storage quota diagnostics, and orphan audio pruning. |
| **Scheduling & Calendar** | `src/utils/date.ts`, `src/services/icsExport.ts` | Local date/time helpers, conflict detection, next-free-slot finder, and RFC 5545 `.ics` generation. |
| **Search & Analytics** | `src/services/searchEngine.ts`, `src/services/analytics.ts` | Weighted relevance ranking, date/participant filters, dynamic `Overdue` derivation, and Recharts datasets. |
| **Security & Validation** | `src/utils/security.ts` | Input sanitization, CSV formula-injection guards, file size/type limits, and backup JSON schema validation. |

---

## 3. Quality Gates & CI Workflow

Before opening a pull request against `main`, run:

```bash
npm run typecheck
npm test
npm run build
```

A ready-to-use GitHub Actions workflow template is included at `docs/ci-workflow-template.yml`. To activate it on GitHub Actions, run `gh auth refresh -s workflow` and copy it to `.github/workflows/ci.yml`.
