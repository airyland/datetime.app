export const ADVENT_YEAR = 2026

/** Base URL of the Cloudflare Worker (workers/advent-api). */
export const ADVENT_API = (process.env.NEXT_PUBLIC_ADVENT_API || "https://advent-api.datetime.app").replace(/\/+$/, "")

export type AdventDoor = { n: number; filled: boolean; unlocked: boolean; author?: string; message?: string }
export type AdventCalendar = {
  slug: string
  name: string
  theme: "pine" | "snow" | "candy"
  lang: string
  year: number
  tz: string
  owner: boolean
  now: number
  doors: AdventDoor[]
}

export class AdventError extends Error {
  constructor(public code: string, public status: number) {
    super(code)
  }
}

async function call<T>(path: string, init?: RequestInit & { token?: string }): Promise<T> {
  const headers: Record<string, string> = { ...(init?.body ? { "Content-Type": "application/json" } : {}) }
  if (init?.token) headers.Authorization = `Bearer ${init.token}`
  let res: Response
  try {
    res = await fetch(ADVENT_API + path, { ...init, headers, cache: "no-store" })
  } catch {
    throw new AdventError("network", 0)
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new AdventError((data as { error?: string }).error || "server_error", res.status)
  return data as T
}

export const browserTz = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"
  } catch {
    return "UTC"
  }
}

export const createCalendar = (b: { name: string; theme: string; lang: string; tz: string }) =>
  call<{ slug: string; ownerToken: string }>("/v1/calendars", { method: "POST", body: JSON.stringify(b) })

export const getCalendar = (slug: string, tz: string, token?: string) =>
  call<AdventCalendar>(`/v1/calendars/${slug}?tz=${encodeURIComponent(tz)}`, { token })

export const writeDoor = (slug: string, n: number, b: { author: string; message: string; editToken?: string }, token?: string) =>
  call<{ n: number; editToken: string }>(`/v1/calendars/${slug}/doors/${n}`, { method: "PUT", body: JSON.stringify(b), token })

export const removeDoor = (slug: string, n: number, token: string) =>
  call<{ ok: true }>(`/v1/calendars/${slug}/doors/${n}`, { method: "DELETE", token })

export const updateCalendar = (slug: string, b: { name?: string; theme?: string }, token: string) =>
  call<{ ok: true; name: string; theme: string }>(`/v1/calendars/${slug}`, { method: "PATCH", body: JSON.stringify(b), token })

export const rotateOwnerToken = (slug: string, token: string) =>
  call<{ ownerToken: string }>(`/v1/calendars/${slug}/rotate`, { method: "POST", token })

export const deleteCalendar = (slug: string, token: string) =>
  call<{ ok: true }>(`/v1/calendars/${slug}`, { method: "DELETE", token })

/* Tokens live in this browser only. The owner token can also travel in a URL fragment (#k=...), which is never sent to a server. */
const get = (k: string) => {
  try {
    return localStorage.getItem(k) || ""
  } catch {
    return ""
  }
}
const set = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v)
  } catch {}
}
const del = (k: string) => {
  try {
    localStorage.removeItem(k)
  } catch {}
}
export const ownerToken = (slug: string) => get(`advent:o:${slug}`)
export const saveOwnerToken = (slug: string, t: string) => set(`advent:o:${slug}`, t)
export const editToken = (slug: string, n: number) => get(`advent:e:${slug}:${n}`)
export const saveEditToken = (slug: string, n: number, t: string) => set(`advent:e:${slug}:${n}`, t)
export const forgetEditToken = (slug: string, n: number) => del(`advent:e:${slug}:${n}`)
export const myNote = (slug: string, n: number) => get(`advent:m:${slug}:${n}`)
export const saveMyNote = (slug: string, n: number, author: string, message: string) => set(`advent:m:${slug}:${n}`, JSON.stringify({ author, message }))

/** RFC 5545 file with a 09:00 (floating, local time) reminder for each of the 24 doors. */
export function remindersIcs(name: string, url: string, title: (n: number) => string): string {
  const esc = (s: string) => s.replace(/[\;,]/g, (c) => "\\" + c).replace(/\n/g, "\\n")
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//datetime.app//advent//EN", "CALSCALE:GREGORIAN"]
  for (let n = 1; n <= 24; n++) {
    const d = `${ADVENT_YEAR}12${String(n).padStart(2, "0")}`
    lines.push("BEGIN:VEVENT", `UID:advent-${ADVENT_YEAR}-${n}@datetime.app`, `DTSTAMP:${ADVENT_YEAR}1201T000000Z`, `DTSTART:${d}T090000`, `DTEND:${d}T091500`, `SUMMARY:${esc(title(n))}`, `DESCRIPTION:${esc(name)}\\n${esc(url)}`, `URL:${esc(url)}`, "END:VEVENT")
  }
  lines.push("END:VCALENDAR")
  return lines.join("\r\n")
}
