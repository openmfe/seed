// Minimal static file server for local dev — zero dependencies.
// Serves the built `dist/` and sends permissive CORS, so the microfrontend also works
// when embedded from a different origin (the normal integration case).
import { createServer } from "node:http"
import { readFile } from "node:fs/promises"
import { extname, join, normalize } from "node:path"

const DIR = "dist"
const PORT = process.env.MFE_FRONTEND_PORT || 8081
const TYPES = {
    ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml",
    ".woff2": "font/woff2", ".yaml": "text/yaml", ".json": "application/json", ".md": "text/markdown"
}

createServer(async (req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*")
    // Resolve within DIR; normalize() + stripping leading ../ prevents path traversal.
    const rel = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^(\.\.(\/|\\|$))+/, "")
    const path = join(DIR, rel.endsWith("/") ? `${rel}index.html` : rel)
    try {
        const file = await readFile(path)
        res.writeHead(200, { "Content-Type": TYPES[extname(path)] || "application/octet-stream" }).end(file)
    } catch {
        res.writeHead(404).end("Not found")
    }
}).listen(PORT, () => console.log(`frontend on http://localhost:${PORT}`))
