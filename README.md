# KMVChat

A simple live chat webapp.

## Stack

- Backend: FastAPI + Postgres
- Frontend: React + Vite + TypeScript
- Realtime: WebSockets

## Running locally

Start Postgres:

```sh
docker compose up -d
```

Start the backend (runs on http://localhost:8000):

```sh
cd backend
uv sync
uv run uvicorn main:app --reload
```

Start the frontend:

```sh
cd frontend
npm install
npm run dev
```

Open http://localhost:5173, pick a username and password, and start chatting.
