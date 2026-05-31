#!/usr/bin/env bash
# Vertical-monorepo dev launcher: starts the backend (BFF) and the frontend
# (build + watch + static server) together, all reading shared config from .env.
set -e
source .env

( cd backend  && { [ -d node_modules ] || npm install; } && npm run dev ) &
( cd frontend && { [ -d node_modules ] || npm install; } && npm run dev ) &

wait
