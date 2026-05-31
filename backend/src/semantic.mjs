// Semantic endpoint (spec §8, optional). Returns compacted JSON-LD describing the state
// that matches the given configuration — so crawlers and agents can read the content
// without executing the component.
export default async function ({ name }) {
    if (!name) throw new RangeError(`"name" query parameter is required`)

    return {
        type: "application/ld+json",
        body: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Thing",
            name: `Hello, ${name}!`
        })
    }
}
