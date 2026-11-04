# Rivalio

- **Backend** (`backend/server.js`): Express 5 API, Socket.IO and Prisma (PostgreSQL) on Node.js 22. Start with `npm start` from the repository root.
- **Frontend** (`frontend/`): Vite + React web app. Build with `npm run build`, serve with `npm start`.
- **Mobile** (`mobile/`): Expo app.

## Local setup

1. Copy `.env.example` to `.env` in the repository root and fill in the values.
2. `npm ci` (also generates the Prisma client).
3. `npm run dev` for the API, and `npm run dev` inside `frontend/` for the web app.

## Tests

```bash
npm test
```
