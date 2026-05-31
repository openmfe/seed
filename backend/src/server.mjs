// Backend for Frontend (BFF) — the server half of the vertical monorepo.
// Zero dependencies (node:http + global fetch); OpenMFE is framework-agnostic, so the
// BFF stays minimal. It exposes exactly the endpoints an OpenMFE microfrontend uses.
import { createServer } from "node:http"
import runtime from "./runtime.mjs"
import prerender from "./prerender.mjs"
import semantic from "./semantic.mjs"

const handlers = { runtime, prerender, semantic }
const PORT = process.env.MFE_BACKEND_PORT || 8080

createServer(async (req, res) => {
    // A microfrontend is embedded cross-origin, so its BFF must allow it.
    res.setHeader("Access-Control-Allow-Origin", "*")

    const { pathname, searchParams } = new URL(req.url, `http://${req.headers.host}`)
    const handler = handlers[pathname.replace(/\//g, "")]
    if (!handler) return res.writeHead(404).end("Not found")

    try {
        // Handlers receive the attributes as plain params and return { type, body }.
        const { type, body } = await handler(Object.fromEntries(searchParams))
        res.writeHead(200, { "Content-Type": type }).end(body)
    } catch (e) {
        // Invalid input → 400 (spec §5.5 maps to a thrown error), everything else → 500.
        res.writeHead(e instanceof RangeError ? 400 : 500).end(e.message)
    }
}).listen(PORT, () => console.log(`BFF listening on http://localhost:${PORT}`))
