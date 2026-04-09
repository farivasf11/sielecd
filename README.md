# SIELECD monorepo

- **`backend/`** — Express API + Prisma (SQLite)
- **`client/`** — Vite + React (Mantine)
- **`apps/desktop/`** — Electron shell (Windows installer via NSIS)

## Prerequisites

- Node.js 18+ and npm

## Install

From this directory (`sielecd/`):

```bash
npm install
```

Nested installs keep a full `node_modules` inside `backend/` so the API can be copied into the desktop bundle.

## Development (API + Vite + Electron)

```bash
npm run dev
```

Starts the API on `http://127.0.0.1:4000`, Vite on `http://127.0.0.1:5173`, then opens Electron pointed at Vite.

## Development without Electron

Terminal 1:

```bash
npm run dev:api
```

Terminal 2:

```bash
npm run dev:web
```

Open `http://127.0.0.1:5173` in a browser. Routing uses hash URLs (`#/cotizaciones`, etc.) so the same build works in Electron (`file://`).

## Build Windows desktop installer

Build the React app and API, then run Electron Builder (run this on **Windows** for a standard NSIS `.exe`; cross-compiling the NSIS target from macOS usually needs extra setup):

```bash
npm run build:desktop
```

Output: `apps/desktop/dist/` (e.g. `SIELECD-Setup-1.0.0.exe`).

The packaged app:

- Runs migrations against a SQLite file in the user data directory (`sielecd.db`).
- Serves the API on `127.0.0.1:4000` inside the same process as Electron (no separate Node install for end users).

## Environment

| Context | Notes |
|--------|--------|
| API `DATABASE_URL` | Defaults to `backend/prisma/dev.db` via `bootstrap-env.js` if unset. Scripts set `DATABASE_URL=file:./dev.db` for Prisma CLI. |
| Desktop DB | Set at runtime to `%APPDATA%/SIELECD/sielecd.db` (Windows) or the platform equivalent. |
| Client API URL | `VITE_BACKEND_URL` (see `client/.env.production`). |
