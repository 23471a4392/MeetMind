# MeetMind — Development Tasks & GitHub Collaboration Plan

## 1. Repository Audit Summary

This task plan was produced by inspecting the existing MeetMind codebase (`46` files under `src/`, `3` test suites under `tests/`, `package.json`, `vite.config.ts`, and Windows launcher scripts).

### Observed Architecture
- **Frontend:** React 18, TypeScript, Vite 6, React Router v7, Recharts, Lucide React (`src/App.tsx`, `src/components/AppShell.tsx`, `src/pages/*`).
- **State & Local Persistence:** Centralized React context (`src/context/AppContext.tsx`) backed by `DataRepository` (`src/services/storage.ts`) using IndexedDB (`meetmind_local_db`) and LocalStorage (`meetmind_preferences_v1`).
- **Domain Engines:** `src/services/transcriptParser.ts`, `src/services/notesEngine.ts`, `src/services/analytics.ts`, `src/services/searchEngine.ts`, `src/services/exportEngine.ts`.

### Identified Gaps & Improvement Opportunities
1. **No Git / GitHub Remote Connected Yet:** `Projects/MeetMind` is not yet initialized as a Git repository, and `gh auth status` reports no authenticated GitHub host.
2. **No Backend API or Production Auth:** All persistence is local-first (`demoHashPassword` in `src/utils/security.ts`); no REST/GraphQL server, JWT auth, or database exists yet.
3. **Single-Key IndexedDB Storage:** `src/services/storage.ts` currently stores the entire workspace state under one key (`primary_workspace`) instead of normalized object stores with indexes.
4. **Bundle Chunk Size Warning:** `vite build` currently outputs a single `1,260.83 kB` main JS chunk without `React.lazy` route splitting or `manualChunks`.
5. **Missing Linting & E2E Automation:** `package.json` has `typecheck`, `test`, and `build`, but lacks ESLint configuration and automated Playwright viewport/E2E checks.
6. **Feature Enhancements:** Recurring meetings, `.ics` calendar export, deadline notification scheduler, Zod runtime validation on JSON imports, and opt-in LLM/Speech API adapters behind clean interfaces.

---

## 2. Contributor Assignment Policy

- **Total Tasks:** 24 independent tasks (`MM-01` to `MM-24`), split equally: **12 tasks for Collaborator A** and **12 tasks for Collaborator B**.
- Because no GitHub repository or accepted collaborators are connected yet, slots are labeled **`Collaborator A`** and **`Collaborator B`**. Replace each placeholder with the actual GitHub `@username` only after that person accepts the repository collaborator invitation.

---

## 3. Git Branch, Quality Gate & PR Workflow

### Prerequisites (Run Locally by Repository Owner)
```bash
# 1. Authenticate GitHub CLI via interactive browser login (never paste tokens/passwords)
gh auth login
gh auth status

# 2. Initialize Git in Projects/MeetMind and push main branch
cd Projects/MeetMind
git init -b main
git add .
git commit -m "chore: initial MeetMind v1.0 baseline"
gh repo create meetmind --private --source=. --remote=origin --push
```

### Adding Collaborators Safely
1. In GitHub: **Repository → Settings → Collaborators → Add people** (each collaborator accepts via their own GitHub account).
2. Verify accepted collaborators before assigning handles:
   ```bash
   gh api repos/<OWNER>/meetmind/collaborators --jq '.[].login'
   ```

### Per-Task Branch & PR Commands
```bash
git checkout main
git pull origin main
git checkout -b <branch-name>

# ... implement feature + unit/integration tests ...

# Mandatory Quality Checks before committing/pushing:
npm run typecheck
npm test
npm run build

git add <changed-files>
git commit -m "<type>(<scope>): <concise description>"
git push -u origin <branch-name>
gh pr create --base main --head <branch-name> --title "<PR Title>" --body-file .github/PULL_REQUEST_TEMPLATE.md
```

---

## 4. The 24 Development Tasks

### MM-01 — Route-Level Code Splitting & Vendor Chunking
- **Suggested Contributor:** Collaborator A
- **Branch:** `feature/route-code-splitting`
- **Category:** Performance
- **Feature Description:** Split page components in `src/App.tsx` using `React.lazy` and `Suspense`, and configure Vite `manualChunks` for `recharts` and `jspdf`.
- **Technical Requirements:** Wrap lazy routes with an accessible loading fallback in `App.tsx`; update `vite.config.ts` `build.rollupOptions.output.manualChunks`.
- **Expected Output:** Main entry JS bundle drops below `500 kB` during `npm run build` with zero broken routes.
- **Acceptance Criteria:**
  - All 23 routes load cleanly on demand.
  - `npm run build` emits no >500 kB chunk warning for the main bundle.
  - Existing `npm test` suite passes.
- **Dependencies:** None.

---

### MM-02 — Backend REST API Server Scaffold
- **Suggested Contributor:** Collaborator B
- **Branch:** `feature/backend-api-scaffold`
- **Category:** Backend APIs
- **Feature Description:** Create an optional `server/` Node.js (Express or Fastify) TypeScript API service providing REST CRUD endpoints for meetings, action items, decisions, notes, and transcripts.
- **Technical Requirements:** Implement `/api/health`, `/api/meetings`, `/api/tasks`, `/api/decisions`, `/api/notes`, `/api/transcripts` with JSON schema validation and SQLite/Postgres adapter interface.
- **Expected Output:** Runnable backend workspace under `server/` with automated API integration tests and updated `.env.example`.
- **Acceptance Criteria:**
  - All CRUD endpoints validate payloads and return consistent error JSON.
  - Backend unit/integration tests pass.
  - Frontend continues to work locally when backend is disabled.
- **Dependencies:** None.

---

### MM-03 — Remote API `DataRepository` Adapter
- **Suggested Contributor:** Collaborator A
- **Branch:** `feature/remote-data-repository`
- **Category:** Backend APIs
- **Feature Description:** Implement `RemoteApiRepository` conforming to `DataRepository` in `src/services/storage.ts` with configurable `VITE_API_BASE_URL` and local fallback.
- **Technical Requirements:** Keep `DataRepository` contract unchanged; select `LocalFirstRepository` or `RemoteApiRepository` via env flag; handle network errors gracefully with user toast feedback.
- **Expected Output:** Seamless mode toggle between local-first browser mode and backend API mode.
- **Acceptance Criteria:**
  - `AppContext.tsx` requires zero business-logic rewrites.
  - Unit tests cover mocked fetch success and offline error handling.
- **Dependencies:** `MM-02`.

---

### MM-04 — Production JWT Authentication & Password Hashing Upgrade
- **Suggested Contributor:** Collaborator B
- **Branch:** `feature/auth-jwt-upgrade`
- **Category:** Authentication
- **Feature Description:** Replace `demoHashPassword` in `RemoteApiRepository` mode with backend `/api/auth/register`, `/api/auth/login`, `/api/auth/logout`, and `/api/auth/me` using bcrypt/argon2 and HTTP-only cookies or short-lived JWTs.
- **Technical Requirements:** Keep existing local simulation explicitly labeled for offline demo mode; add server-side password policy enforcement and token verification middleware.
- **Expected Output:** Secure server-backed authentication flow when backend mode is enabled.
- **Acceptance Criteria:**
  - Passwords are never stored or returned in plaintext.
  - Unauthenticated requests to protected backend endpoints return `401`.
  - Auth tests cover registration, login, invalid credentials, and session expiry.
- **Dependencies:** `MM-02`.

---

### MM-05 — Auth Validation, Change Password & Session Lock UX
- **Suggested Contributor:** Collaborator A
- **Branch:** `fix/authentication-validation`
- **Category:** Authentication
- **Feature Description:** Add inline per-field validation messages on `LoginPage.tsx` and `RegisterPage.tsx`, plus a **Change Password** form inside `ProfilePage.tsx`.
- **Technical Requirements:** Verify current password before updating password in `AppContext.tsx`; reuse `evaluatePasswordStrength`; ensure accessible `aria-invalid` and `aria-describedby` bindings.
- **Expected Output:** Polished auth forms and in-app password rotation for local/remote users.
- **Acceptance Criteria:**
  - Invalid inputs display clear field-level errors before submission.
  - Changing password works and requires re-verification on next login.
  - Auth tests verify validation and password change flow.
- **Dependencies:** None.

---

### MM-06 — IndexedDB Normalized Object Stores & Secondary Indexes
- **Suggested Contributor:** Collaborator B
- **Branch:** `feature/indexeddb-schema-v2`
- **Category:** Database Optimization
- **Feature Description:** Migrate `src/services/storage.ts` from a single `primary_workspace` blob (`DB_VERSION = 1`) to normalized IndexedDB object stores (`meetings`, `tasks`, `decisions`, `notes`, `transcripts`, `notifications`) at `DB_VERSION = 2`.
- **Technical Requirements:** Add an automatic `onupgradeneeded` migration from v1 `workspace_state` so existing user data is preserved; create indexes on `date`, `meetingId`, `deadline`, and `assignee`.
- **Expected Output:** Incremental entity reads/writes instead of full-database serialization on every edit.
- **Acceptance Criteria:**
  - Upgrading from v1 retains 100% of existing records.
  - Individual meeting/task updates write only the modified record.
  - Unit tests verify v1→v2 migration with `fake-indexeddb`.
- **Dependencies:** None.

---

### MM-07 — Storage Quota Diagnostics & Orphan Audio Pruning
- **Suggested Contributor:** Collaborator A
- **Branch:** `feature/storage-quota-diagnostics`
- **Category:** Database Optimization
- **Feature Description:** Display real browser storage usage (`navigator.storage.estimate()`) and recorded audio counts in `SettingsPage.tsx`, plus an action to prune unlinked audio blobs.
- **Technical Requirements:** Add `pruneOrphanedAudioRecordings()` to `storage.ts`; handle environments lacking `navigator.storage` gracefully; confirm before pruning.
- **Expected Output:** Transparent storage usage meter and cleanup tool in Settings.
- **Acceptance Criteria:**
  - Orphaned audio blobs not referenced by any transcript are safely removed.
  - Confirmed via unit tests and build check.
- **Dependencies:** `MM-06` (recommended, can run independently).

---

### MM-08 — Reusable Sortable DataTable & Bulk Actions Component
- **Suggested Contributor:** Collaborator B
- **Branch:** `feature/reusable-datatable`
- **Category:** Frontend Components
- **Feature Description:** Extract a reusable `DataTable` component under `src/components/DataTable.tsx` with sortable headers, pagination, and multi-row bulk actions (archive/delete/complete).
- **Technical Requirements:** Support generic typed columns, keyboard-accessible sort buttons, responsive scroll wrapper, and bulk confirmation dialogs.
- **Expected Output:** Cleaner `MeetingsPage.tsx`, `ActionItemsPage.tsx`, and `DecisionsPage.tsx` with pagination for large datasets.
- **Acceptance Criteria:**
  - Eliminates duplicated table markup across pages.
  - Bulk complete/archive/delete updates state and recalculates Dashboard KPIs.
- **Dependencies:** None.

---

### MM-09 — Global `Ctrl+K` Command Palette Modal
- **Suggested Contributor:** Collaborator A
- **Branch:** `feature/command-palette`
- **Category:** Frontend Components
- **Feature Description:** Upgrade `Ctrl+K` / `Cmd+K` in `src/components/AppShell.tsx` to open an instant Command Palette modal with live search hits, quick page jumps, and quick actions (New Meeting, Toggle Theme, New Task).
- **Technical Requirements:** Support ArrowUp/ArrowDown/Enter/Escape keyboard navigation; integrate `runGlobalSearch` from `src/services/searchEngine.ts`.
- **Expected Output:** Fast keyboard-first navigation from any authenticated route.
- **Acceptance Criteria:**
  - `Ctrl+K` opens the palette anywhere inside the workspace.
  - Selecting a meeting, task, or route navigates directly and closes the modal.
- **Dependencies:** None.

---

### MM-10 — Recurring Meetings & Reusable Agenda Templates
- **Suggested Contributor:** Collaborator B
- **Branch:** `feature/recurring-meetings-templates`
- **Category:** Meeting Management
- **Feature Description:** Add meeting recurrence (`None`, `Weekly`, `Bi-weekly`, `Monthly`) and starter agenda templates (`Standup`, `Sprint Planning`, `Retrospective`, `Client Discovery`) in `CreateMeetingPage.tsx`.
- **Technical Requirements:** Extend `Meeting` type with optional `recurrenceSeriesId` and `recurrenceRule`; generate series instances cleanly with conflict checking across generated dates.
- **Expected Output:** One-click recurring series creation and pre-filled structured agendas.
- **Acceptance Criteria:**
  - Series occurrences appear on Calendar and Meetings list.
  - Deleting a single occurrence or full series works with confirmation.
- **Dependencies:** None.

---

### MM-11 — Participant Attendance & Live Meeting Timer Mode
- **Suggested Contributor:** Collaborator A
- **Branch:** `feature/meeting-attendance-mode`
- **Category:** Meeting Management
- **Feature Description:** Add attendance status toggles (`Invited`, `Attended`, `Absent`) per participant and an in-meeting elapsed agenda timer on `MeetingDetailPage.tsx`.
- **Technical Requirements:** Store `attendance` map on `Meeting`; display attendance rate in `MeetingDetailPage.tsx` and factor attended counts into `analytics.ts`.
- **Expected Output:** Richer meeting execution tracking during live calls.
- **Acceptance Criteria:**
  - Attendance updates persist in storage.
  - Analytics reflects updated participation cleanly.
- **Dependencies:** None.

---

### MM-12 — `.ics` Calendar Export & Timezone Display
- **Suggested Contributor:** Collaborator B
- **Branch:** `feature/calendar-ics-export`
- **Category:** Scheduling
- **Feature Description:** Generate RFC 5545 `.ics` calendar files for individual meetings (`MeetingDetailPage.tsx`) and full upcoming schedules (`CalendarPage.tsx`), and display the active local IANA timezone.
- **Technical Requirements:** Escape special characters in `.ics` fields (`SUMMARY`, `DESCRIPTION`, `DTSTART`, `DTEND`); add unit tests verifying valid `VCALENDAR`/`VEVENT` formatting.
- **Expected Output:** Users can download `.ics` invites directly into Outlook, Google Calendar, or Apple Calendar.
- **Acceptance Criteria:**
  - Downloaded `.ics` file contains valid `BEGIN:VCALENDAR` / `END:VCALENDAR` blocks.
  - Timezone string renders accurately in Calendar header.
- **Dependencies:** None.

---

### MM-13 — Available Time-Slot Finder & Conflict Resolution Drawer
- **Suggested Contributor:** Collaborator A
- **Branch:** `feature/meeting-scheduler`
- **Category:** Scheduling
- **Feature Description:** Add a "Suggest Next Available Slot" helper in `CreateMeetingPage.tsx` and a conflict-inspection drawer in `CalendarPage.tsx` when overlapping meetings exist.
- **Technical Requirements:** Reuse `detectMeetingConflicts` in `src/utils/date.ts` to scan 30/45/60-minute gaps between 09:00 and 18:00 on the selected date.
- **Expected Output:** Instant conflict resolution and zero-overlap slot recommendations.
- **Acceptance Criteria:**
  - Suggested slot never overlaps any non-archived, non-cancelled meeting on that date.
  - Unit tests cover edge cases (fully booked day, back-to-back meetings).
- **Dependencies:** None.

---

### MM-14 — Pluggable AI Notes Provider Interface (Local + Opt-In Endpoint)
- **Suggested Contributor:** Collaborator B
- **Branch:** `feature/ai-meeting-summary`
- **Category:** AI Features
- **Feature Description:** Refactor `src/services/notesEngine.ts` behind an async `NotesAnalyzer` interface supporting both the zero-key Local Demo Engine and an optional user-supplied local Ollama / OpenAI-compatible endpoint configured in `SettingsPage.tsx`.
- **Technical Requirements:** Never store API keys in source control; clearly label which engine generated the note (`local-demo-engine` vs `external-configured`); fall back cleanly on error.
- **Expected Output:** Modular AI integration architecture ready for real LLM inference without breaking zero-dependency local usage.
- **Acceptance Criteria:**
  - Local Demo Engine remains the default and passes all existing tests.
  - Mocked external provider tests verify request/response mapping and error fallback.
- **Dependencies:** None.

---

### MM-15 — Live Web Speech Captioning Bridge & Segment Merge/Split
- **Suggested Contributor:** Collaborator A
- **Branch:** `feature/capture-speech-captions`
- **Category:** AI Features
- **Feature Description:** Add opt-in browser `SpeechRecognition` live caption capture (with clear browser-support detection) plus segment merge/split controls in `CaptureStudioPage.tsx` and `TranscriptEditorPage.tsx`.
- **Technical Requirements:** Check `window.SpeechRecognition || window.webkitSpeechRecognition`; never claim audio-file transcription when unsupported; keep manual/import flows untouched.
- **Expected Output:** Live browser dictation into transcript segments on supported Chromium browsers plus cleaner transcript editing.
- **Acceptance Criteria:**
  - Gracefully disables or explains availability when `SpeechRecognition` is absent (e.g., JSDOM).
  - Merge/split segment actions preserve timestamps and speaker labels.
- **Dependencies:** None.

---

### MM-16 — Ranked Search Scoring, Date-Range Filters & Saved Queries
- **Suggested Contributor:** Collaborator B
- **Branch:** `feature/search-ranking-filters`
- **Category:** Search Functionality
- **Feature Description:** Enhance `src/services/searchEngine.ts` and `SearchPage.tsx` with field-weighted relevance scoring (Title > Tags > Summary > Transcript body), date-range filtering, and participant filtering.
- **Technical Requirements:** Preserve `HighlightText` compatibility; sort results by relevance score descending; allow pinning favorite search queries in `db.searchHistory`.
- **Expected Output:** Accurate ranked search results for large meeting archives.
- **Acceptance Criteria:**
  - Title matches rank above body-only matches in unit tests.
  - Date-range and participant filters compose cleanly with category tabs.
- **Dependencies:** None.

---

### MM-17 — Automated Deadline Alert Scanner & Web Notification Opt-In
- **Suggested Contributor:** Collaborator A
- **Branch:** `feature/notification-system`
- **Category:** Notifications
- **Feature Description:** Implement an automatic deadline scanner in `AppContext.tsx` that generates deduplicated `deadline_approaching` (within 24h) and `task_overdue` notifications based on `preferences.notifications` settings.
- **Technical Requirements:** Prevent duplicate notifications for the same task on the same local day; add optional browser `Notification` API permission prompt button in `SettingsPage.tsx`.
- **Expected Output:** Real-time, accurate deadline notifications driven by actual task deadlines.
- **Acceptance Criteria:**
  - Overdue and approaching-deadline alerts appear once per day per task when enabled.
  - Disabling `overdueAlerts` in Settings suppresses new overdue alerts.
- **Dependencies:** None.

---

### MM-18 — Team Directory & Participant Management Module
- **Suggested Contributor:** Collaborator B
- **Branch:** `feature/team-directory-profiles`
- **Category:** User Profiles
- **Feature Description:** Allow adding, editing, and removing workspace participants (`db.participants`) from a Team Directory panel on `ProfilePage.tsx` / `SettingsPage.tsx`, and sync organizer/assignee dropdowns dynamically.
- **Technical Requirements:** Validate unique email addresses; prevent deleting participants who still have open tasks without reassignment or confirmation.
- **Expected Output:** Dynamic team roster instead of static initial participant list.
- **Acceptance Criteria:**
  - Newly added team members immediately appear in Meeting participant pickers and Task assignee dropdowns.
- **Dependencies:** None.

---

### MM-19 — Runtime JSON Schema Validation (Zod) & Security Hardening
- **Suggested Contributor:** Collaborator A
- **Branch:** `fix/security-schema-validation`
- **Category:** Security
- **Feature Description:** Add strict runtime schema validation (e.g., `zod`) for `importWorkspaceData` in `AppContext.tsx` and `.json` transcript imports in `transcriptParser.ts`, plus CSP meta tag guidance in `index.html`.
- **Technical Requirements:** Reject unexpected fields, enforce max string lengths and array caps on imported JSON, and verify CSV formula-injection guards across all report builders.
- **Expected Output:** Hardened ingestion boundary against malformed or oversized JSON payloads.
- **Acceptance Criteria:**
  - Malformed backup JSON returns clear validation errors without mutating state.
  - Security unit tests verify rejection of invalid schemas and oversized strings.
- **Dependencies:** None.

---

### MM-20 — WCAG AA Accessibility, Focus Traps & Keyboard Grid Navigation
- **Suggested Contributor:** Collaborator B
- **Branch:** `fix/accessibility-aria-audit`
- **Category:** Accessibility
- **Feature Description:** Perform a full accessibility pass adding focus trapping in `Modal.tsx` and mobile drawer (`AppShell.tsx`), skip-to-content link, `aria-live` status announcements, and keyboard navigation on `CalendarPage.tsx`.
- **Technical Requirements:** Restore focus to the trigger element when modals close; ensure all icon-only buttons have explicit `aria-label`; verify contrast in both themes.
- **Expected Output:** Full keyboard-operable UI meeting WCAG 2.1 AA basics.
- **Acceptance Criteria:**
  - Tabbing inside open modals stays trapped inside the modal until dismissed.
  - Skip-to-main-content link works on keyboard focus.
- **Dependencies:** None.

---

### MM-21 — ESLint Setup & Expanded Component Test Coverage
- **Suggested Contributor:** Collaborator A
- **Branch:** `chore/eslint-and-component-tests`
- **Category:** Testing
- **Feature Description:** Configure ESLint (`eslint`, `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-jsx-a11y`) with an `npm run lint` script, resolve all lint issues, and add Vitest tests for `CaptureStudioPage`, `CalendarPage`, `ReportsPage`, `NotesLibraryPage`, and `SettingsPage`.
- **Technical Requirements:** Achieve clean `npm run lint` (0 errors) and expand `tests/` to cover every major page workflow.
- **Expected Output:** Automated static analysis + broader unit/component regression suite.
- **Acceptance Criteria:**
  - `npm run lint`, `npm run typecheck`, and `npm test` all exit `0`.
- **Dependencies:** None.

---

### MM-22 — Playwright E2E & Multi-Viewport Responsive Test Suite
- **Suggested Contributor:** Collaborator B
- **Branch:** `test/playwright-e2e-responsive`
- **Category:** Testing
- **Feature Description:** Add Playwright E2E tests verifying the end-to-end user journey in real Chromium (sign in, create meeting, import transcript, generate notes, complete task, log decision, export report) with zero console errors and zero horizontal overflow at `1440px`, `1280px`, `768px`, and `390px`.
- **Technical Requirements:** Add `playwright.config.ts` and `e2e/meetmind.spec.ts` targeting `vite preview` or `vite dev`.
- **Expected Output:** Repeatable real-browser QA verification script.
- **Acceptance Criteria:**
  - Zero uncaught `pageerror` or `console.error` events across all primary routes.
  - `document.documentElement.scrollWidth <= window.innerWidth` passes at all 4 breakpoints.
- **Dependencies:** None.

---

### MM-23 — Web Worker PDF/Export Processing & Memoized Analytics
- **Suggested Contributor:** Collaborator A
- **Branch:** `feature/performance-worker-export`
- **Category:** Performance
- **Feature Description:** Move heavy `jsPDF` generation and large transcript parsing off the main UI thread where supported, and optimize `AnalyticsPage.tsx` / `analytics.ts` for workspaces with 500+ records.
- **Technical Requirements:** Keep synchronous fallback for JSDOM/test environments; add benchmark test in `tests/` verifying `computeDashboardKPIs` and `buildAnalyticsDatasets` execute in <25ms on 500 tasks.
- **Expected Output:** Smooth UI responsiveness even with large imported datasets.
- **Acceptance Criteria:**
  - Benchmark test passes under 25ms for 500 tasks and 200 meetings.
  - All export formats (`PDF`, `CSV`, `TXT`, `JSON`) remain intact.
- **Dependencies:** None.

---

### MM-24 — GitHub Actions CI Pipeline & Architecture Documentation
- **Suggested Contributor:** Collaborator B
- **Branch:** `docs/ci-and-architecture`
- **Category:** Documentation
- **Feature Description:** Create `.github/workflows/ci.yml` to run `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` on every pull request, and author `docs/ARCHITECTURE.md` with data-flow diagrams and backend migration guide.
- **Technical Requirements:** Include Mermaid diagrams for `AppContext` ↔ `DataRepository` data flow, contributor onboarding steps, and security boundary checklist.
- **Expected Output:** Automated PR quality gates on GitHub and clear onboarding documentation.
- **Acceptance Criteria:**
  - Workflow YAML is valid and references real scripts in `package.json`.
  - `docs/ARCHITECTURE.md` accurately matches actual file paths and symbol names.
- **Dependencies:** `MM-21` (for `npm run lint` step in CI, or temporarily run `typecheck` + `test` + `build`).


---

## 5. Extended 100+ PR Engineering Roadmap (MM-25 to MM-112)

The tasks below extend MeetMind from its 12-PR v1.0 baseline (`#1`–`#12`) to 100+ genuine, independently tested Pull Requests across hooks, UI primitives, security, backend API, IndexedDB v2, scheduling, capture/AI, analytics, accessibility, tests, and documentation.

### Batch A — Custom Hooks & Reusable UI Primitives (MM-25 to MM-34)
- **MM-25** (`feature/hook-use-debounce`): `src/hooks/useDebounce.ts` + wire into `MeetingsPage`, `ActionItemsPage`, `DecisionsPage`, `SearchPage` + tests.
- **MM-26** (`feature/hook-use-local-storage`): `src/hooks/useLocalStorageState.ts` with safe JSON parsing and storage-event sync + tests.
- **MM-27** (`feature/hook-use-clipboard`): `src/hooks/useClipboard.ts` with copied state feedback + wire into `NotesGeneratorPage` & `NotesLibraryPage` + tests.
- **MM-28** (`feature/ui-data-table`): `src/components/DataTable.tsx` generic sortable table + tests.
- **MM-29** (`feature/ui-pagination`): `src/components/Pagination.tsx` accessible pagination controls + wire into `MeetingsPage` & `ActionItemsPage`.
- **MM-30** (`feature/ui-tag-input`): `src/components/TagInput.tsx` chip/tag editor + wire into `CreateMeetingPage`.
- **MM-31** (`feature/ui-skeleton-loader`): `src/components/Skeleton.tsx` loading skeletons + wire into `App.tsx` suspense fallback.
- **MM-32** (`feature/ui-stat-card`): `src/components/StatCard.tsx` reusable KPI card + refactor `DashboardPage`.
- **MM-33** (`feature/ui-avatar`): `src/components/Avatar.tsx` deterministic initials badge + wire into `AppShell` & `ProfilePage`.
- **MM-34** (`feature/ui-form-field`): `src/components/FormField.tsx` accessible label/error/hint wrapper.

### Batch B — Core Validation, Security & Export Utilities (MM-35 to MM-44)
- **MM-35** (`fix/date-range-validation`): `isValidDateKey`, `isValidTime24`, `compareTimes` in `src/utils/date.ts` + tests.
- **MM-36** (`feature/time-duration-presets`): `calculateEndTime` helper in `src/utils/date.ts` + auto-adjust end time in `CreateMeetingPage` + tests.
- **MM-37** (`fix/security-url-sanitizer`): `sanitizeSafeUrl` blocking `javascript:`, `vbscript:`, and HTML `data:` URLs + tests.
- **MM-38** (`feature/security-audit-log`): `src/services/auditLog.ts` local security/data audit log + tests.
- **MM-39** (`feature/csv-utf8-bom`): UTF-8 BOM & CRLF normalization for Windows Excel in `exportEngine.ts` + tests.
- **MM-40** (`feature/markdown-exporter`): Markdown `.md` export option in `exportEngine.ts` and `ReportsPage.tsx` + tests.
- **MM-41** (`feature/notes-action-extractor`): `extractActionCandidates` & `extractDecisionCandidates` in `notesEngine.ts` + tests.
- **MM-42** (`feature/transcript-srt-exporter`): `segmentsToVtt` & `segmentsToSrt` in `transcriptParser.ts` + download buttons in `TranscriptEditorPage` + tests.
- **MM-43** (`feature/transcript-segment-ops`): `mergeAdjacentSegments` & `splitSegmentAt` in `transcriptParser.ts` + editor buttons + tests.
- **MM-44** (`feature/transcript-word-stats`): `computeSpeakerTalkTimeStats` in `transcriptParser.ts` + speaker breakdown card + tests.

### Batch C — Backend REST API (`server/`) & IndexedDB v2 (MM-45 to MM-56)
- **MM-45** (`feature/backend-scaffold`): `server/package.json`, `server/tsconfig.json`, `server/src/config.ts`.
- **MM-46** (`feature/backend-store`): `server/src/store.ts` JSON-backed entity store + tests.
- **MM-47** (`feature/backend-auth-crypto`): `server/src/auth.ts` scrypt password hashing + HMAC-SHA256 JWT + tests.
- **MM-48** (`feature/backend-validation`): `server/src/validators.ts` strict payload validation + tests.
- **MM-49** (`feature/backend-meetings-routes`): `server/src/routes/meetings.ts` CRUD handlers + tests.
- **MM-50** (`feature/backend-tasks-routes`): `server/src/routes/tasks.ts` CRUD handlers + tests.
- **MM-51** (`feature/backend-decisions-routes`): `server/src/routes/decisions.ts` CRUD handlers + tests.
- **MM-52** (`feature/backend-notes-routes`): `server/src/routes/notes.ts` & `transcripts.ts` handlers + tests.
- **MM-53** (`feature/backend-health-router`): `server/src/server.ts` HTTP router with `/api/health`, CORS, & rate-limit guard + integration tests.
- **MM-54** (`feature/remote-data-repository`): `src/services/remoteStorage.ts` implementing `DataRepository` over REST + mocked tests.
- **MM-55** (`feature/storage-indexeddb-v2`): Upgrade `src/services/storage.ts` to `DB_VERSION = 2` with per-entity stores & migration + tests.
- **MM-56** (`feature/storage-entity-queries`): Indexed query helpers (`getTasksByMeeting`, `getDecisionsByMeeting`) in `storage.ts` + tests.

### Batch D — Meetings, Scheduling, Capture & Notes UX (MM-57 to MM-70)
- **MM-57** (`feature/meeting-agenda-templates`): `src/data/agendaTemplates.ts` + template selector in `CreateMeetingPage` + tests.
- **MM-58** (`feature/recurring-meetings`): `src/utils/recurrence.ts` (`generateRecurringDates`) + recurrence UI in `CreateMeetingPage` + tests.
- **MM-59** (`feature/meeting-bulk-actions`): Bulk selection + Archive/Delete in `MeetingsPage.tsx`.
- **MM-60** (`feature/meeting-quick-status`): Inline status switcher on `MeetingsPage.tsx` & `MeetingDetailPage.tsx`.
- **MM-61** (`feature/meeting-notes-checklist`): Interactive agenda completion checkboxes on `MeetingDetailPage.tsx`.
- **MM-62** (`feature/calendar-week-timegrid`): Enhanced weekly view highlighting & current-day indicator in `CalendarPage.tsx`.
- **MM-63** (`feature/calendar-quick-schedule`): Quick-add `+` date link from `CalendarPage` to `/meetings/new?date=...`.
- **MM-64** (`feature/capture-speech-bridge`): Opt-in `SpeechRecognition` live dictation bridge with capability fallback in `CaptureStudioPage.tsx`.
- **MM-65** (`feature/capture-auto-timestamp`): Incremental timestamp helper & "Insert Timestamp" button in `CaptureStudioPage.tsx`.
- **MM-66** (`feature/capture-sample-library`): `src/data/sampleTranscripts.ts` expanded sample transcripts + tests.
- **MM-67** (`feature/notes-engine-provider`): `NotesAnalyzer` interface + opt-in external endpoint stub in `notesEngine.ts` + tests.
- **MM-68** (`feature/notes-bulk-extract`): "Extract All Action Items" batch creator in `NotesGeneratorPage.tsx`.
- **MM-69** (`feature/notes-markdown-preview`): Raw Markdown vs Structured toggle in `NotesLibraryPage.tsx`.
- **MM-70** (`feature/notes-diff-wordcount`): Word count & reading time helper + badge in `NotesGeneratorPage` & `NotesLibraryPage`.

### Batch E — Tasks, Decisions, Analytics, Search, Notifications & Profiles (MM-71 to MM-86)
- **MM-71** (`feature/tasks-bulk-complete`): Multi-row select & bulk Complete/Priority update in `ActionItemsPage.tsx`.
- **MM-72** (`feature/tasks-summary-strip`): Live summary strip (Total, Due Today, Overdue, Urgent, Completed %) in `ActionItemsPage.tsx`.
- **MM-73** (`feature/tasks-subtasks`): Sub-checklist (`checklist`) on `ActionItem` + editor in `TaskDetailPage.tsx` + tests.
- **MM-74** (`feature/decisions-impact-matrix`): Impact vs Status summary pills in `DecisionsPage.tsx`.
- **MM-75** (`feature/decisions-csv-export`): Quick CSV export action on `DecisionsPage.tsx`.
- **MM-76** (`feature/analytics-csv-export`): Export Analytics CSV summary button in `AnalyticsPage.tsx`.
- **MM-77** (`feature/analytics-date-window`): Timeframe selector (`14d`, `30d`, `all`) in `AnalyticsPage.tsx` & `analytics.ts` + tests.
- **MM-78** (`feature/analytics-attendance-rate`): Participant attendance rate calculation in `analytics.ts` & `AnalyticsPage.tsx` + tests.
- **MM-79** (`feature/search-pinned-queries`): Pinned search queries in `UserPreferences` & `SearchPage.tsx`.
- **MM-80** (`feature/search-keyboard-focus`): `/` focus shortcut & result count badges per category tab in `SearchPage.tsx`.
- **MM-81** (`feature/notifications-filter-type`): Category filter tabs (`All`, `Unread`, `Meetings`, `Tasks`, `Notes`) in `NotificationsPage.tsx`.
- **MM-82** (`feature/notifications-badge-sync`): Unread notification count synced to `document.title` in `AppShell.tsx`.
- **MM-83** (`feature/team-directory-crud`): Add/remove workspace participants in `AppContext.tsx` & `ProfilePage.tsx`.
- **MM-84** (`feature/profile-working-hours`): Working hours (`workStart`, `workEnd`) in `UserPreferences` wired to `suggestNextAvailableSlot`.
- **MM-85** (`feature/dashboard-focus-filter`): "My Action Items" vs "All Team Tasks" filter toggle on `DashboardPage.tsx`.
- **MM-86** (`feature/dashboard-skeleton-empty`): Empty-workspace onboarding banner on `DashboardPage.tsx`.

### Batch F — Accessibility, Performance, Tests & Documentation (MM-87 to MM-112)
- **MM-87** (`fix/a11y-skip-link`): Skip-to-main-content link & `#main-content` landmark in `AppShell.tsx` & `global.css`.
- **MM-88** (`fix/a11y-modal-focus-trap`): Focus trap & focus restoration in `Modal.tsx` + tests.
- **MM-89** (`fix/a11y-aria-live-announcer`): `aria-live="polite"` status announcer in `SearchPage.tsx` & `ToastContainer.tsx`.
- **MM-90** (`fix/a11y-calendar-keyboard`): Keyboard left/right period navigation on `CalendarPage.tsx`.
- **MM-91** (`fix/responsive-table-cards`): Mobile touch-target & table overflow CSS refinements in `global.css`.
- **MM-92** (`feature/reports-print-view`): `@media print` stylesheet in `global.css` & Print button in `ReportsPage.tsx`.
- **MM-93** (`feature/reports-meeting-selector-sync`): Auto-select latest completed meeting with notes & item counts in `ReportsPage.tsx`.
- **MM-94** (`feature/landing-live-metrics`): Keyboard shortcuts modal & capabilities matrix on `LandingPage.tsx`.
- **MM-95** (`feature/help-interactive-faq`): Searchable FAQ & troubleshooting accordion on `HelpPage.tsx`.
- **MM-96** (`perf/memoize-analytics-selectors`): Memoized KPI selectors + 500-task benchmark test in `tests/performance.test.ts`.
- **MM-97** (`perf/async-export-helper`): Async batch CSV/JSON builder helper in `exportEngine.ts` + tests.
- **MM-98** (`test/capture-studio-component`): Component test suite `tests/capture.test.tsx`.
- **MM-99** (`test/calendar-component`): Component test suite `tests/calendar.test.tsx`.
- **MM-100** (`test/reports-and-settings`): Component test suite `tests/reports-settings.test.tsx`.
- **MM-101** (`test/notes-library-component`): Component test suite `tests/notes-library.test.tsx`.
- **MM-102** (`test/decisions-component`): Component test suite `tests/decisions.test.tsx`.
- **MM-103** (`test/action-items-kanban`): Component test suite `tests/action-items.test.tsx`.
- **MM-104** (`test/notifications-component`): Component test suite `tests/notifications.test.tsx`.
- **MM-105** (`test/search-page-component`): Component test suite `tests/search.test.tsx`.
- **MM-106** (`chore/lint-script-and-checks`): `scripts/lint-check.mjs` static quality checker + `npm run lint`.
- **MM-107** (`docs/api-specification`): `docs/API_SPEC.md` REST API contract.
- **MM-108** (`docs/security-threat-model`): `docs/SECURITY.md` security & browser storage threat model.
- **MM-109** (`docs/testing-guide`): `docs/TESTING.md` testing guide.
- **MM-110** (`docs/deployment-guide`): `docs/DEPLOYMENT.md` deployment & configuration guide.
- **MM-111** (`docs/changelog-v2`): `CHANGELOG.md` release history.
- **MM-112** (`docs/update-readme-and-progress`): Final `README.md` & `CONTRIBUTOR_PROGRESS.md` sync.
