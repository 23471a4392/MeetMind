# MeetMind REST API Specification

Base URL: `http://127.0.0.1:4000` (configurable via `MEETMIND_API_HOST` and `MEETMIND_API_PORT`).

## Health Check
- `GET /api/health` — Returns `200 OK` with `{ "status": "ok", "service": "meetmind-api" }`.

## Resources
All CRUD endpoints return JSON payloads and use strict validation in `server/src/validators.ts`.

### Meetings (`/api/meetings`)
- `GET /api/meetings` — List all meetings.
- `GET /api/meetings/:id` — Fetch single meeting or `404`.
- `POST /api/meetings` — Create meeting (validates ISO `YYYY-MM-DD` date and `startTime < endTime`).
- `PATCH /api/meetings/:id` — Update meeting fields.
- `DELETE /api/meetings/:id` — Remove meeting.

### Action Items (`/api/tasks`)
- `GET /api/tasks` / `GET /api/tasks/:id`
- `POST /api/tasks` / `PATCH /api/tasks/:id` / `DELETE /api/tasks/:id`

### Decisions (`/api/decisions`)
- `GET /api/decisions` / `GET /api/decisions/:id`
- `POST /api/decisions` / `PATCH /api/decisions/:id` / `DELETE /api/decisions/:id`

### Notes & Transcripts (`/api/notes`, `/api/transcripts`)
- `GET`, `POST`, and `DELETE` endpoints backed by `InMemoryApiStore`.
