// Renders public/og/cities/{slug}.png (1200x630) for every city, embedding the city icon.
// Needs `rsvg-convert` (brew install librsvg). Run: node scripts/generate-city-og.mjs
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs"
import { execFileSync } from "node:child_process"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { tmpdir } from "node:os"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const outDir = join(root, "public", "og", "cities")
mkdirSync(outDir, { recursive: true })

const src = readFileSync(join(root, "lib", "city-search-data.ts"), "utf8")
const cities = [...src.matchAll(/^\s*\["([^"]+)", "([^"]+)", "([^"]+)", "([^"]+)"/gm)].map((m) => ({ slug: m[1], name: m[2], tz: m[3], country: m[4] }))

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;")
const year = new Date().getUTCFullYear()

function offsetAt(tz, month) {
  const part = new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "longOffset" })
    .formatToParts(new Date(Date.UTC(year, month, 15, 12)))
    .find((p) => p.type === "timeZoneName").value
  return part === "GMT" ? "+00:00" : part.replace("GMT", "")
}
function offsetLabel(tz) {
  const a = offsetAt(tz, 0), b = offsetAt(tz, 6)
  return a === b ? `UTC${a}` : `UTC${[a, b].sort().join(" / ")}`
}

const MONO = "Menlo, 'Courier New', monospace"
const SANS = "'Helvetica Neue', Helvetica, Arial, sans-serif"
const INK = "#101114", ACC = "#CF3416", MUTED = "#686B72"

function iconBody(slug) {
  const svg = readFileSync(join(root, "public", "city-icons", `${slug}.svg`), "utf8")
  const m = svg.match(/<g transform="translate\(12 12\) scale\(\.8\)"([^>]*)>([\s\S]*)<\/g><\/svg>/)
  if (!m) throw new Error(`cannot parse icon ${slug}`)
  return { attrs: m[1], inner: m[2] }
}

function render(c) {
  const { attrs, inner } = iconBody(c.slug)
  const size = Math.max(76, Math.min(176, Math.floor(640 / (c.name.length * 0.5))))
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<defs>
<pattern id="m" x="80" width="20" height="14" patternUnits="userSpaceOnUse"><rect width="2" height="14" fill="#CBCDC7"/></pattern>
<pattern id="M" x="80" width="100" height="26" patternUnits="userSpaceOnUse"><rect width="2" height="26" fill="${INK}"/></pattern>
<pattern id="d" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="12" cy="12" r="1.2" fill="${INK}" fill-opacity=".12"/></pattern>
</defs>
<rect width="1200" height="630" fill="#F5F5F2"/>
<rect x="80" y="84" width="28" height="3" rx="1.5" fill="${ACC}"/>
<text x="124" y="92" font-family="${MONO}" font-size="20" font-weight="bold" letter-spacing="3.6" fill="${MUTED}">WORLD CLOCK</text>
<text x="1120" y="92" text-anchor="end" font-family="${MONO}" font-size="20" font-weight="bold" letter-spacing="3.6" fill="${INK}">${esc(offsetLabel(c.tz))}</text>
<text x="80" y="226" font-family="${MONO}" font-size="26" font-weight="bold" letter-spacing="5" fill="${ACC}">CURRENT TIME IN</text>
<text x="${size > 150 ? 74 : 78}" y="410" font-family="${SANS}" font-size="${size}" font-weight="500" letter-spacing="${-Math.round(size / 20)}" fill="${INK}">${esc(c.name)}</text>
<text x="80" y="470" font-family="${SANS}" font-size="30" letter-spacing="-.5" fill="${MUTED}">${esc(c.country)}  ·  ${esc(c.tz)}</text>
<rect x="780" y="150" width="340" height="340" rx="64" fill="#fff" stroke="#E3E4DF" stroke-width="2"/>
<rect x="781" y="151" width="338" height="338" rx="63" fill="url(#d)"/>
<g transform="translate(806 178) scale(2.4)"${attrs}>${inner}</g>
<g transform="translate(0 544)"><rect x="80" y="12" width="1040" height="14" fill="url(#m)"/><rect x="80" y="0" width="1040" height="26" fill="url(#M)"/><rect x="580" y="-8" width="3" height="34" rx="1.5" fill="${ACC}"/></g>
</svg>`
}

const tmp = join(tmpdir(), "city-og")
mkdirSync(tmp, { recursive: true })
for (const c of cities) {
  const svgPath = join(tmp, `${c.slug}.svg`)
  writeFileSync(svgPath, render(c))
  execFileSync("rsvg-convert", ["-w", "1200", "-h", "630", svgPath, "-o", join(outDir, `${c.slug}.png`)])
}
rmSync(tmp, { recursive: true, force: true })
console.log(`wrote ${cities.length} images to public/og/cities`)
