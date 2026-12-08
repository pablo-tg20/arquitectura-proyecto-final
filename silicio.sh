#!/usr/bin/env bash
# Arranca Silicio en Mac o Linux (instala lo necesario la primera vez)
set -e
cd "$(dirname "$0")"
[ -d backend/venv ] || { python3 -m venv backend/venv && backend/venv/bin/pip install -r backend/requirements.txt; }
[ -d frontend/node_modules ] || (cd frontend && npm install)
(cd backend && venv/bin/python -m uvicorn app:app --port 8010) &
(cd frontend && npm run dev) &
sleep 4 && echo "Abre http://localhost:5180" && wait
