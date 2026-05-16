# KMVChat

A simple live chat webapp.

## Stack

- Backend: FastAPI + SQLite
- Frontend: React + Vite + TypeScript
- Realtime: WebSockets

## Prerequisites

Install these tools before running the app:

- **[uv](https://docs.astral.sh/uv/)** — Python package/environment manager,
  used to install backend dependencies and run the server. Requires Python
  **3.11+** (uv can install a suitable version for you).
- **[Node.js](https://nodejs.org/) 18+** with **npm** — used to install and run
  the frontend (Vite + React).
- **make** — used to run the `backend`, `frontend`, and `reset` targets in the
  [`Makefile`](./Makefile). Preinstalled on macOS (via Xcode Command Line
  Tools) and most Linux distributions.

No Docker or standalone database is required — the backend uses SQLite and
creates its database file automatically (see below).

## Running locally

Start the backend (runs on http://localhost:8000):

```sh
uv sync
make backend
```

Start the frontend:

```sh
npm install
make frontend
```

Open http://localhost:5173. The first screen is sign-up, or use **Explore with
the demo account** to prefill `user` / `password` and inspect existing rooms
and messages immediately.

The backend automatically creates a persistent SQLite database at
`backend/data/chat.db`; no Docker or database installation is required. On the
first run, it installs the committed baseline fixture with demo users, rooms,
and messages. The database is ignored by Git, so each local clone has its own
data. To reset your local chat data and reinstall the fixture, stop the backend
and run `make reset`.
