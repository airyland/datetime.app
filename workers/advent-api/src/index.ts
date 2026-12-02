// Advent calendar API: Cloudflare Worker + D1.
// Unlock rule: door N opens at 00:00 on 1 + N-1 December of `year` in the VIEWER's time zone.
// The server never returns a locked door's text (except to the calendar owner).

export interface Env {
  DB: D1Database
  ALLOWED_ORIGINS: string
}

const YEAR = 2026
const THEMES = ['pine', 'snow', 'candy']
const ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789'
const MAX_NAME = 40
const MAX_AUTHOR = 30
const MAX_MESSAGE = 200

const enc = new TextEncoder()

async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', enc.encode(text))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

function token(): string {
  const b = crypto.getRandomValues(new Uint8Array(24))
  return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function newSlug(): string {
  const b = crypto.getRandomValues(new Uint8Array(8))
  return [...b].map((x) => ALPHABET[x % ALPHABET.length]).join('')
}

function validTz(tz: string | null | undefined): string | null {
  if (!tz) return null
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz })
    return tz
  } catch {
    return null
  }
}

/** Local calendar date (y, m, d) of `now` in `tz`. */
function localDate(now: number, tz: string): { y: number; m: number; d: number } {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: tz, year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(new Date(now))
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value)
  return { y: get('year'), m: get('month'), d: get('day') }
}

function isUnlocked(n: number, now: number, tz: string): boolean {
  const { y, m, d } = localDate(now, tz)
  if (y > YEAR) return true
  if (y < YEAR) return false
  return m === 12 && d >= n
}

function cors(req: Request, env: Env): Record<string, string> {
  const origin = req.headers.get('Origin') || ''
  const allowed = env.ALLOWED_ORIGINS.split(',').map((s) => s.trim())
  const ok = allowed.includes(origin) || /^https:\/\/[a-z0-9-]+\.datetime\.app$/.test(origin)
  return {
    'Access-Control-Allow-Origin': ok ? origin : allowed[0],
    'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  }
}

function json(data: unknown, status: number, headers: Record<string, string>): Response {
  return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers } })
}

/** Fixed-window rate limit keyed by hashed IP; returns true when allowed. */
async function allow(env: Env, req: Request, scope: string, limit: number, windowSec: number): Promise<boolean> {
  const ip = req.headers.get('CF-Connecting-IP') || 'local'
  const key = scope + ':' + (await sha256('advent|' + ip)).slice(0, 24)
  const bucket = Math.floor(Date.now() / 1000 / windowSec)
  await env.DB.prepare('INSERT INTO hits (key, bucket, count) VALUES (?1, ?2, 1) ON CONFLICT(key, bucket) DO UPDATE SET count = count + 1').bind(key, bucket).run()
  const row = await env.DB.prepare('SELECT count FROM hits WHERE key = ?1 AND bucket = ?2').bind(key, bucket).first<{ count: number }>()
  if (Math.random() < 0.02) await env.DB.prepare('DELETE FROM hits WHERE bucket < ?1').bind(bucket - 2).run()
  return (row?.count ?? 1) <= limit
}

function clean(s: unknown, max: number): string {
  return typeof s === 'string' ? s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max) : ''
}

function bearer(req: Request): string {
  const h = req.headers.get('Authorization') || ''
  return h.startsWith('Bearer ') ? h.slice(7).trim() : ''
}

async function readJson(req: Request): Promise<Record<string, unknown> | null> {
  try {
    const v = await req.json()
    return v && typeof v === 'object' ? (v as Record<string, unknown>) : null
  } catch {
    return null
  }
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const h = cors(req, env)
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h })
    const url = new URL(req.url)
    const path = url.pathname.replace(/\/+$/, '')
    const now = Date.now()

    try {
      if (path === '/v1/health') return json({ ok: true, year: YEAR }, 200, h)

      // Create a calendar
      if (path === '/v1/calendars' && req.method === 'POST') {
        if (!(await allow(env, req, 'create', 10, 3600))) return json({ error: 'rate_limited' }, 429, h)
        const body = await readJson(req)
        if (!body) return json({ error: 'invalid_json' }, 400, h)
        const name = clean(body.name, MAX_NAME)
        if (!name) return json({ error: 'name_required' }, 400, h)
        const theme = THEMES.includes(body.theme as string) ? (body.theme as string) : 'pine'
        const lang = ['en', 'zh-hans', 'ja', 'ko'].includes(body.lang as string) ? (body.lang as string) : 'en'
        const tz = validTz(body.tz as string) || 'UTC'
        const ownerToken = token()
        const ownerHash = await sha256(ownerToken)
        for (let i = 0; i < 5; i++) {
          const slug = newSlug()
          try {
            await env.DB.prepare('INSERT INTO calendars (slug, name, theme, lang, tz, year, owner_hash, created_at) VALUES (?1,?2,?3,?4,?5,?6,?7,?8)').bind(slug, name, theme, lang, tz, YEAR, ownerHash, now).run()
            return json({ slug, ownerToken }, 201, h)
          } catch {
            /* slug collision, retry */
          }
        }
        return json({ error: 'try_again' }, 503, h)
      }

      const m = path.match(/^\/v1\/calendars\/([a-z0-9]{8})(?:\/doors\/(\d{1,2})|\/(rotate))?$/)
      if (!m) return json({ error: 'not_found' }, 404, h)
      const slug = m[1]
      const cal = await env.DB.prepare('SELECT slug, name, theme, lang, tz, year, owner_hash FROM calendars WHERE slug = ?1').bind(slug).first<{ slug: string; name: string; theme: string; lang: string; tz: string; year: number; owner_hash: string }>()
      if (!cal) return json({ error: 'not_found' }, 404, h)
      const auth = bearer(req)
      const isOwner = auth !== '' && (await sha256(auth)) === cal.owner_hash

      // Owner-only calendar management
      if (!m[2] && (m[3] || req.method === 'PATCH' || (req.method === 'DELETE'))) {
        if (!isOwner) return json({ error: 'forbidden' }, 403, h)
        if (!(await allow(env, req, 'manage', 30, 3600))) return json({ error: 'rate_limited' }, 429, h)
        if (m[3] === 'rotate' && req.method === 'POST') {
          const ownerToken = token()
          await env.DB.prepare('UPDATE calendars SET owner_hash = ?1 WHERE slug = ?2').bind(await sha256(ownerToken), slug).run()
          return json({ ownerToken }, 200, h)
        }
        if (!m[3] && req.method === 'PATCH') {
          const body = await readJson(req)
          if (!body) return json({ error: 'invalid_json' }, 400, h)
          const name = body.name === undefined ? cal.name : clean(body.name, MAX_NAME)
          if (!name) return json({ error: 'name_required' }, 400, h)
          const theme = body.theme === undefined ? cal.theme : THEMES.includes(body.theme as string) ? (body.theme as string) : cal.theme
          await env.DB.prepare('UPDATE calendars SET name = ?1, theme = ?2 WHERE slug = ?3').bind(name, theme, slug).run()
          return json({ ok: true, name, theme }, 200, h)
        }
        if (!m[3] && req.method === 'DELETE') {
          await env.DB.prepare('DELETE FROM doors WHERE slug = ?1').bind(slug).run()
          await env.DB.prepare('DELETE FROM calendars WHERE slug = ?1').bind(slug).run()
          return json({ ok: true }, 200, h)
        }
        return json({ error: 'method_not_allowed' }, 405, h)
      }

      // Read a calendar
      if (!m[2] && req.method === 'GET') {
        const tz = validTz(url.searchParams.get('tz')) || cal.tz
        const rows = (await env.DB.prepare('SELECT n, author, message FROM doors WHERE slug = ?1').bind(slug).all<{ n: number; author: string; message: string }>()).results
        const byN = new Map(rows.map((r) => [r.n, r]))
        const doors = Array.from({ length: 24 }, (_, i) => {
          const n = i + 1
          const r = byN.get(n)
          const unlocked = isUnlocked(n, now, tz)
          const visible = !!r && unlocked // sealed for everyone, owner included, until the door opens
          return { n, filled: !!r, unlocked, ...(visible ? { author: r!.author, message: r!.message } : {}) }
        })
        return json({ slug, name: cal.name, theme: cal.theme, lang: cal.lang, year: cal.year, tz, owner: isOwner, now, doors }, 200, h)
      }

      if (!m[2]) return json({ error: 'method_not_allowed' }, 405, h)
      const n = Number(m[2])
      if (!(n >= 1 && n <= 24)) return json({ error: 'bad_door' }, 400, h)

      // Friend writes a note behind a door (no account; edit token returned)
      if (req.method === 'PUT') {
        if (!(await allow(env, req, 'write', 40, 3600))) return json({ error: 'rate_limited' }, 429, h)
        // Locked once it has opened anywhere on Earth (UTC+14 is first).
        if (isUnlocked(n, now, 'Pacific/Kiritimati')) return json({ error: 'door_already_open' }, 409, h)
        const body = await readJson(req)
        if (!body) return json({ error: 'invalid_json' }, 400, h)
        const author = clean(body.author, MAX_AUTHOR)
        const message = clean(body.message, MAX_MESSAGE)
        if (!author || !message) return json({ error: 'author_and_message_required' }, 400, h)
        const existing = await env.DB.prepare('SELECT edit_hash FROM doors WHERE slug = ?1 AND n = ?2').bind(slug, n).first<{ edit_hash: string }>()
        const given = typeof body.editToken === 'string' ? body.editToken : ''
        if (existing && !(isOwner || (given && (await sha256(given)) === existing.edit_hash))) return json({ error: 'door_taken' }, 409, h)
        const editToken = token()
        await env.DB.prepare('INSERT INTO doors (slug, n, author, message, edit_hash, updated_at) VALUES (?1,?2,?3,?4,?5,?6) ON CONFLICT(slug, n) DO UPDATE SET author=?3, message=?4, edit_hash=?5, updated_at=?6').bind(slug, n, author, message, await sha256(editToken), now).run()
        return json({ n, editToken }, 200, h)
      }

      // Owner (moderation) or the author removes a note
      if (req.method === 'DELETE') {
        const existing = await env.DB.prepare('SELECT edit_hash FROM doors WHERE slug = ?1 AND n = ?2').bind(slug, n).first<{ edit_hash: string }>()
        if (!existing) return json({ error: 'not_found' }, 404, h)
        const ok = isOwner || (auth !== '' && (await sha256(auth)) === existing.edit_hash)
        if (!ok) return json({ error: 'forbidden' }, 403, h)
        await env.DB.prepare('DELETE FROM doors WHERE slug = ?1 AND n = ?2').bind(slug, n).run()
        return json({ ok: true }, 200, h)
      }

      return json({ error: 'method_not_allowed' }, 405, h)
    } catch (e) {
      return json({ error: 'server_error' }, 500, h)
    }
  },
}
