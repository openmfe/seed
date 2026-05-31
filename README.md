# OpenMFE Seed

A minimal, working **OpenMFE microfrontend** to copy and adapt. One repository = one
self-contained, full-stack unit: a Custom Element (the web component) plus a small
backend (BFF) for its data, prerender and semantic endpoints.

**Building it with a coding agent? Read [`AGENTS.md`](./AGENTS.md) first.**

## Quick start
```sh
./run.dev.sh        # backend + frontend (build, watch, serve) on the ports in .env
```
Then open `http://localhost:8081/`.

## Layout
```
.env                       shared ports/URLs (sourced by build, backend, launchers)
run.dev.sh                 dev launcher
cicd.sh / docker-compose   build & run the two container images
frontend/                  the web component (+ manifest, the contract)
backend/                   the BFF: runtime / prerender / semantic
```

## Canonical sources
- Spec: https://github.com/openmfe/specification/blob/main/specification.md
- Manifest validator: `@openmfe/manifest` (`npm run validate` in `frontend/`)
