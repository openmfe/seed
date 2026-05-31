#!/usr/bin/env bash
# Reference deploy: builds the two container images that make up this microfrontend.
# A "vertical monorepo" ships one repo as one unit — a static frontend bundle and a
# backend (BFF). CI (GitHub/GitLab) and cloud targets can wrap this later.
set -e
source .env

docker build -t acme-hello-frontend \
  --build-arg MFE_BACKEND_URL="$MFE_BACKEND_URL" \
  --build-arg MFE_FRONTEND_URL="$MFE_FRONTEND_URL" \
  ./frontend

docker build -t acme-hello-backend ./backend

echo "Built images: acme-hello-frontend, acme-hello-backend"
