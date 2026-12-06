.PHONY: frontend build

frontend:
	cd frontend && npm run dev

build:
	cd frontend && npm run build
