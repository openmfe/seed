import replace from "@rollup/plugin-replace"
import terser from "@rollup/plugin-terser"
import copy from "rollup-plugin-copy"
import * as sass from "sass"

const prod = process.env.BUILD === "prod"

// Replace the URL placeholders that point the bundle (and the copied manifest) at the
// running services. Set at build time from .env; see cicd.sh / docker-compose for prod.
const subst = c => c.toString()
    .replaceAll("__BACKEND_URL__", process.env.MFE_BACKEND_URL || "")
    .replaceAll("__FRONTEND_URL__", process.env.MFE_FRONTEND_URL || "")

export default {
    input: "src/main.js",
    // Single self-registering IIFE bundle, loaded via one <script> tag (spec §3.2).
    output: { file: "dist/main.js", format: "iife" },
    plugins: [
        // Compile an imported .scss file to a CSS string, injected into the Shadow DOM.
        {
            name: "scss-string",
            transform: (code, id) => id.endsWith(".scss")
                ? { code: `export default ${JSON.stringify(sass.compileString(code, { style: "compressed" }).css)}`, map: { mappings: "" } }
                : null
        },
        // Ship the contract + assets next to the bundle. Only text files get placeholder
        // substitution; the dev preview and (your) fonts are copied verbatim.
        copy({ targets: [
            { src: "src/openmfe/manifest.yaml", dest: "dist/openmfe", transform: subst },
            { src: ["src/openmfe/icon.svg", "src/openmfe/documentation.md"], dest: "dist/openmfe" },
            { src: "src/index.html", dest: "dist" }
            // { src: "src/fonts/*", dest: "dist/fonts" }   // drop your .woff2 here
        ] }),
        // Inline the BFF origin into the bundle (the element fetches `__BACKEND_URL__/...`).
        replace({ preventAssignment: true, values: {
            __BACKEND_URL__: process.env.MFE_BACKEND_URL || "",
            __FRONTEND_URL__: process.env.MFE_FRONTEND_URL || ""
        } }),
        prod && terser()
    ]
}
