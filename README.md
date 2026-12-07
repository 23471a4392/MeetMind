# MeetMind — Meeting Intelligence & Productivity Platform

MeetMind is a local-first React + TypeScript meeting management, transcript capture, structured notes generation, action item tracking, decision register, and analytics platform. It requires **no API keys, no paid subscriptions, and no external database**.

---

## Technologies

- **Frontend:** React 18, TypeScript, Vite 6, React Router v7
- **Charts & Icons:** Recharts, Lucide React
- **Exports:** jsPDF (PDF), native CSV (formula-injection protected), TXT, JSON
- **Local Persistence:** IndexedDB (`meetmind_local_db` for meetings, transcripts, notes, tasks, decisions, notifications, and recorded audio blobs) + LocalStorage (`meetmind_preferences_v1`, demo auth state)
- **Testing:** Vitest, React Testing Library, JSDOM, `fake-indexeddb`

---

## Folder Structure

```text
MeetMind/
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
├── START_WEBSITE.bat
├── STOP_WEBSITE.bat
├── README.md
├── src/
│   ├── components/       # AppShell, Modal, ConfirmDialog, ErrorBoundary, Badges, Toasts
│   ├── context/          # Centralized AppContext state & persistence orchestration
│   ├── data/             # Realistic seed dataset (16 meetings, 32 tasks, 16 decisions, 12 participants)
│   ├── pages/            # All 23 application pages and routes
│   ├── services/         # storage, transcriptParser, notesEngine, analytics, searchEngine, exportEngine
│   ├── styles/           # Design tokens (Warm Ivory / Dark Charcoal themes) & responsive CSS
│   ├── types/            # Domain TypeScript interfaces
│   └── utils/            # Local date/time helpers, conflict checks, input sanitization, password strength
├── server/               # Optional zero-dependency Node HTTP REST API & scrypt/JWT auth helpers
├── scripts/              # Static quality audit script (npm run lint)
├── docs/                 # API_SPEC.md, SECURITY.md, TESTING.md, DEPLOYMENT.md
├── CHANGELOG.md          # Release history
└── tests/                # 82 Vitest unit, HTTP integration, a11y, and UI component test files
```

---

## Installation & Running Locally

### Option 1: One-Click Windows Launcher
1. Double-click **`START_WEBSITE.bat`**.
2. It verifies Node.js, runs `npm install` if `node_modules` is missing, starts the Vite dev server, detects the active localhost port, and opens MeetMind in Google Chrome.
3. Double-click **`STOP_WEBSITE.bat`** to shut down the server cleanly.

### Option 2: Manual CLI
```bash
npm install
npm run dev
```
Open the `http://127.0.0.1:5173` (or reported port) URL printed in the terminal.

### Demo Credentials
Click **Quick Sign In as Demo Lead (Elena Vance)** on `/login`, or sign in manually:
- **Email:** `elena.vance@meetmind.local`
- **Password:** `MeetMind@2026`

---

## Features Implemented

- **Authentication Simulation:** Registration, login, logout, forgot-password simulation, password visibility toggle, password strength meter, profile editing.
- **Main Dashboard:** 8 dynamic KPI cards, productivity charts, recent & upcoming meetings, pending/overdue action items, recent activity, quick shortcuts.
- **Meeting Management:** Full CRUD, list & grouped calendar views, search, filters, sorting, duplicate, archive, agenda builder, participant selection, conflict alerts.
- **Meeting Capture Studio & Transcript Editor:** Browser `MediaRecorder` start/pause/resume/stop, elapsed timer, audio playback, audio upload (50 MB cap), TXT/VTT/SRT/MD/JSON transcript import (5 MB cap), speaker renaming, timestamps, draft saving.
- **AI Notes Generator & Library:** Transparent local analysis engine producing 9 structured editable sections across 5 formats (Concise, Detailed, Bullet-Point, Professional Minutes, Custom length), single-section regeneration, copy Markdown, save to library.
- **Action Item Intelligence:** Full CRUD, Kanban & Table views, automatic Overdue calculation from local date, priority & status updates, assignee/deadline filters.
- **Decision Tracker:** Full CRUD, meeting filtering, impact/status badges, audit revision history modal.
- **Calendar & Scheduling:** Monthly, Weekly, Daily, and Agenda views with conflict indicators and task deadlines.
- **Global Search (`Ctrl+K`):** Cross-entity search with suggestions, history, category filters, and highlighted matches.
- **Analytics & Reports:** 8 dynamic Recharts visualizations and 6 downloadable reports (PDF, CSV, TXT, JSON) with live preview.
- **Notifications, Settings & Help:** Event-driven notifications, Light/Dark theme persistence, date/time preferences, JSON workspace backup export/import, and reset-to-demo-data.

---

## Testing & Verification

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

---

## Known Limitations & Future Backend Integration

1. **Local Demo Authentication:** User accounts and password resets are stored in `localStorage` using a deterministic demo hash—not suitable for production authentication.
2. **Local Analysis Engine (No Cloud LLM):** Notes generation uses a deterministic rule-based parser/template engine rather than an external LLM.
3. **Audio Transcription:** `MediaRecorder` captures and saves audio locally to IndexedDB for playback; automatic speech-to-text requires connecting an external transcription service in a future backend.
4. **Browser Storage Scope:** Data lives inside the current browser profile (`IndexedDB` + `localStorage`) and is not encrypted at rest. Avoid storing confidential recordings on shared machines.
5. **Backend Integration Path:** All persistence flows through the `DataRepository` interface in `src/services/storage.ts`. Implementing that interface with REST/GraphQL API calls allows migrating to PostgreSQL/cloud storage without rewriting UI components.
