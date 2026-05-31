// Prerender endpoint (spec §7, mandatory). Returns a self-contained HTML skeleton that
// is embeddable in a host <body>, is a single block element, and references no external
// resources (§7.5–7.7). It accepts the same attributes as the element, as query params
// (§7.3). The element keeps this markup visible until live data arrives.
//
// Styles are inline (not a <style>/<link>) to satisfy "no external resources"; with no
// class attributes there are no class names to tag-prefix (§7.6).
export default async function ({ name }) {
    if (!name) throw new RangeError(`"name" query parameter is required`)

    return {
        type: "text/html",
        body: `<div style="font:1rem/1.4 system-ui,sans-serif"><p>Loading…</p></div>`
    }
}
