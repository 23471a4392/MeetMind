# MeetMind Deployment & Configuration Guide

## Local Development
```bash
npm install
npm run dev
```

## Production Static Build
```bash
npm run typecheck
npm test
npm run build
```
Deploy the generated `dist/` directory to any static host (Vercel, Netlify, Cloudflare Pages, Nginx, or GitHub Pages) with SPA fallback routing to `index.html`.

## Optional Backend Environment Variables
| Variable | Default | Purpose |
| :--- | :--- | :--- |
| `MEETMIND_API_HOST` | `127.0.0.1` | HTTP bind address |
| `MEETMIND_API_PORT` | `4000` | HTTP listen port |
| `MEETMIND_CORS_ORIGIN` | `http://127.0.0.1:5173` | Allowed frontend origin |
| `MEETMIND_JWT_SECRET` | ephemeral local secret | HS256 JWT signing key |
| `MEETMIND_RATE_LIMIT` | `120` | Requests per minute cap |
