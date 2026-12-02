// Writes public/city-icons/{slug}.svg for every city in lib/city-search-data.ts.
// Bespoke landmark icons live in scripts/city-icons/icons.mjs; the six originals
// (paris, london, new-york, tokyo, sydney, dubai) are hand-edited files and are never overwritten.
// Run: node scripts/generate-city-icons.mjs
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { BESPOKE as BASE, GENERIC, genericFor, INK } from "./city-icons/icons.mjs"
import { EXTRA } from "./city-icons/extra.mjs"
import { EXTRA2 } from "./city-icons/extra2.mjs"
const BESPOKE = { ...BASE, ...EXTRA, ...EXTRA2 }

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const outDir = join(root, "public", "city-icons")
mkdirSync(outDir, { recursive: true })

const HANDMADE = new Set(["paris", "london", "new-york", "tokyo", "sydney", "dubai"])
const src = readFileSync(join(root, "lib", "city-search-data.ts"), "utf8")
const cities = [...src.matchAll(/^\s*\["([^"]+)", "([^"]+)", "([^"]+)", "([^"]+)"/gm)].map((m) => ({ slug: m[1], name: m[2], tz: m[3], country: m[4] }))

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;")
const wrap = (title, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120" role="img"><title>${esc(title)}</title><rect x=".5" y=".5" width="119" height="119" rx="26" fill="#F5F5F2" stroke="#E3E4DF"/><g transform="translate(12 12) scale(.8)" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>\n`

let bespoke = 0, generic = 0
const kinds = {}
for (const c of cities) {
  if (HANDMADE.has(c.slug)) continue
  let label, body
  if (BESPOKE[c.slug]) {
    ;[label, body] = BESPOKE[c.slug]
    bespoke++
  } else {
    const kind = genericFor(c.tz, c.country)
    ;[label, body] = GENERIC[kind]
    kinds[kind] = (kinds[kind] || 0) + 1
    generic++
  }
  writeFileSync(join(outDir, `${c.slug}.svg`), wrap(`${c.name} – ${label} icon`, body))
}
const missing = Object.keys(BESPOKE).filter((s) => !cities.some((c) => c.slug === s))
console.log(`cities=${cities.length} bespoke=${bespoke} generic=${generic}`, kinds, missing.length ? `UNKNOWN SLUGS: ${missing}` : "")
