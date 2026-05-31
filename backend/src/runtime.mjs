// Runtime data endpoint: returns the JSON the web component fetches.
//
// This example is self-contained (no upstream). A real BFF usually fetches an upstream
// API, caches the response, and reshapes it for the UI — that seam is marked below.
export default async function ({ name }) {
    if (!name) throw new RangeError(`"name" query parameter is required`)

    // --- upstream seam -------------------------------------------------------------
    // const data = await fetch(`https://api.example.com/...`).then(r => r.json())
    // ...with a small cache (e.g. a timestamped file in /tmp) and a transform to the
    // exact shape the component needs. Global fetch is available on Node 20+.
    // -------------------------------------------------------------------------------

    return { type: "application/json", body: JSON.stringify({ greeting: `Hello, ${name}!` }) }
}
