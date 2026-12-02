"use client"
import { useEffect, useState } from "react"
import s from "./advent.module.css"
import type { AdventCopy, AdventLocale } from "@/lib/advent/content"
import { ADVENT_UI } from "@/lib/advent/ui"
import { AdventError, browserTz, createCalendar, saveOwnerToken } from "@/lib/advent/api"
import { getLocalePath } from "@/lib/locale-utils"

const THEMES = ["pine", "snow", "candy"] as const

export function CreateForm({ t, loc, locale }: { t: AdventCopy; loc: AdventLocale; locale: string }) {
  const u = ADVENT_UI[loc]
  const [name, setName] = useState("")
  const [theme, setTheme] = useState<(typeof THEMES)[number]>("pine")
  const [tz, setTz] = useState("UTC")
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState("")
    useEffect(() => setTz(browserTz()), [])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return setErr(u.errName)
    setBusy(true)
    setErr("")
    try {
      const r = await createCalendar({ name: name.trim(), theme, lang: loc, tz })
      saveOwnerToken(r.slug, r.ownerToken)
      window.location.assign(`${getLocalePath(`/advent-calendar/${r.slug}`, locale)}#k=${r.ownerToken}&n=1`)
      return
    } catch (x) {
      const code = x instanceof AdventError ? x.code : ""
      setErr(code === "network" ? u.errNetwork : u.errors[code] || u.errGeneric)
    } finally {
      setBusy(false)
    }
  }
  return (
    <form onSubmit={submit} noValidate>
      <label htmlFor="adv-name">{t.cName}</label>
      <input id="adv-name" className={s.inp} value={name} maxLength={40} placeholder={t.cPh} onChange={(e) => setName(e.target.value)} />
      <div className="lbl" id="adv-style" style={{ display: "block", fontSize: 14, fontWeight: 600, margin: "20px 0 8px" }}>{t.cStyle}</div>
      <div className={s.chips} role="group" aria-labelledby="adv-style">
        {THEMES.map((k, i) => (
          <button key={k} type="button" className={`${s.chip} ${theme === k ? s.chipOn : ""}`} aria-pressed={theme === k} onClick={() => setTheme(k)}>{t.th[i]}</button>
        ))}
      </div>
      <div className="lbl" style={{ display: "block", fontSize: 14, fontWeight: 600, margin: "20px 0 8px" }}>{t.cTz}</div>
      <div className={s.tzBox}>{t.cTzVal.replace("{tz}", tz)}</div>
      <button type="submit" className={s.btn} style={{ marginTop: 22, width: "100%" }} disabled={busy}>{busy ? u.creating : t.cBtn}</button>
      {err && <div className={s.err} role="alert">{err}</div>}
    </form>
  )
}
