.PHONY: backend frontend reset

backend:
	cd backend && uv run uvicorn main:app --reload

frontend:
	cd frontend && npm run dev

reset:
	rm -f backend/data/chat.db
