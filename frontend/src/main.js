/**
 * OpenMFE microfrontend: <acme-hello>
 *
 * Contract (see ./openmfe/manifest.yaml):
 *   in  — attribute `name` (required)
 *   out — event `acme-hello.pinged`; analytics via `openmfe.analytics`
 *
 * Self-contained: all markup/CSS live in the Shadow DOM; the element talks only to its
 * own backend (BFF) and never touches the host page. Spec rules are cited as §x.
 */

import css from "./styles.scss"

// Single source for the tag. The spec requires event names to be tag-prefixed (§5.4),
// so deriving them from TAG keeps a fork to a one-line rename.
const TAG = "acme-hello"

class AcmeHello extends HTMLElement {
    // Attributes the element reacts to; mirrors the manifest's `attributes`.
    static observedAttributes = ["name"]

    constructor() {
        super()
        // Shadow DOM is mandatory (§3.4) and holds all markup + CSS (§3.5). Seed it with
        // the prerendered light-DOM children so server-rendered content stays visible
        // until live data replaces it.
        this.attachShadow({ mode: "open" }).innerHTML = `<style>${css}</style><div id="view">${this.innerHTML}</div>`
    }

    // Initial config and later changes are handled identically (§4.4).
    connectedCallback() { this.#update() }
    attributeChangedCallback() { if (this.isConnected) this.#update() }

    // Synchronous so invalid configuration throws to the host (§5.5); then renders.
    #update() {
        const name = this.getAttribute("name")
        if (!name) throw new Error(`${TAG}: attribute "name" is required`)
        this.#render(name)
    }

    async #render(name) {
        // `__BACKEND_URL__` is replaced with the BFF origin at build time (rollup replace).
        const res = await fetch(`__BACKEND_URL__/runtime?name=${encodeURIComponent(name)}`)
        if (!res.ok) throw new Error(`${TAG}: backend responded ${res.status}`)
        const { greeting } = await res.json()

        const view = this.shadowRoot.getElementById("view")
        // Static structure is a trusted literal — safe as innerHTML.
        view.innerHTML = `<p></p><button type="button">Ping</button>`
        // XSS: server/user-supplied values are assigned via textContent, NEVER innerHTML.
        view.querySelector("p").textContent = greeting
        view.querySelector("button").onclick = () => this.#emit(name)
    }

    #emit(name) {
        // Dispatched on the element itself (§5.2); bubbles + composed so a host listener
        // above the element can catch it. Reverse-DNS, tag-prefixed (§5.4); detail = payload (§5.3).
        const opts = { bubbles: true, composed: true }
        this.dispatchEvent(new CustomEvent(`${TAG}.pinged`, { ...opts, detail: { name } }))
        // Analytics uses the standardised envelope (§5.8.2).
        this.dispatchEvent(new CustomEvent("openmfe.analytics", { ...opts, detail: {
            name: `${TAG}.pinged`, origin: TAG, id: this.id || null,
            variant: null, action: "ping", category: null, data: { name }
        } }))
    }
}

// Registers the element when this script loads via <script> (§3.2).
customElements.define(TAG, AcmeHello)
