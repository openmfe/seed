# AGENTS.md — Building an OpenMFE Microfrontend

This repository is a **seed**: a minimal, working OpenMFE microfrontend. Read this
file, then turn the `acme-hello` example into your own microfrontend.

**The spec is the source of truth.** When in doubt, consult it (rules cited below as §x):
https://github.com/openmfe/specification/blob/main/specification.md

## What you are building
A microfrontend = a **Custom Element** (the web component) + a **YAML manifest** (its
public contract) + a small **backend (BFF)** exposing three endpoints:
- `runtime`   — data the element fetches at runtime
- `prerender` — server-rendered skeleton HTML (**mandatory**, §7)
- `semantic`  — JSON-LD describing the rendered state (optional, §8)

It is **self-contained and framework-free**. All markup/CSS live in the Shadow DOM; it
never touches the host page beyond its declared attributes and events.

## Layout
```
frontend/src/main.js                 the custom element
frontend/src/styles.scss             styles, compiled into the Shadow DOM
frontend/src/openmfe/manifest.yaml   the contract
frontend/src/openmfe/{icon.svg,documentation.md}
backend/src/{server,runtime,prerender,semantic}.mjs   the BFF
```

## Hard rules (distilled — the spec is authoritative)
Structure
- Custom Element, registered via `customElements.define` when the script loads (§3.1–3.2).
- One JS bundle at one URL; never publish a breaking change under the same URL (§3.3).
- All markup + CSS inside the Shadow DOM; nothing outside the root node (§3.4–3.5).

Isolation — do NOT
- create globals or monkeypatch built-ins (§3.8–3.9);
- read/write the host URL or cookies, or react to environment state — react only to
  attribute changes (§3.7, §3.10, §3.12);
- inject `<style>`/`<link>` into the host; load fonts via `FontFace`, tag-prefixed (§3.6).

Interface
- **Input = attributes only**: scalar, lowercase-with-dashes; handle changes like the
  initial config (§4).
- **Output = `CustomEvent`s** dispatched on the element, reverse-DNS and tag-prefixed,
  payload in `detail` (§5.1–5.4).
- Throw an `Error` on invalid input (§5.5). Optional host-callable functions take no
  config and no callbacks (§6).
- Analytics: emit the standardised `openmfe.analytics` envelope and document it (§5.8).

Quality
- Responsive to its container; WCAG A; valid HTML/CSS (§3.13, §3.15–3.16).

## Manifest
`frontend/src/openmfe/manifest.yaml` is the contract: `version, name, icon, tag,
url{frontend,prerender,semantic?}, publisher, description, attributes[], events[],
examples[]` — attribute/event shapes are JSON Schema. **Manifest and code MUST agree**:
every declared attribute/event exists in `main.js`, and vice versa.

## Definition of done — verify, don't assume
After **any change to the element's attributes/events/functions or to the manifest**:
1. `cd frontend && npm run validate` — validates the manifest against the spec schema
   (fetches the served manifest, so the dev server must be running).
2. When available: `npx @openmfe/check-runtime <manifest-url>` — runtime compliance + prerender.

Static self-checks (no tooling):
- defined tag === `manifest.tag`; `observedAttributes` === manifest `attributes`;
- every dispatched event is in the manifest (and vice versa), dispatched on the element;
- no globals, host-state writes, cookies, or external resources in the prerender output.

## Run / build
```sh
./run.dev.sh           # backend + frontend on the ports in .env
./cicd.sh              # build the two container images (or: docker compose up)
```
