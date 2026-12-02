"use client"
import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import s from "./advent.module.css"
import type { AdventLocale } from "@/lib/advent/content"
import { ADVENT_SHARE, ADVENT_UI, fill } from "@/lib/advent/ui"
import { ADVENT_MORE } from "@/lib/advent/ui-more"
import { Lights, Snow } from "./festive"
import {
  AdventError, browserTz, deleteCalendar, editToken, forgetEditToken, getCalendar, myNote, ownerToken, remindersIcs, removeDoor,
  rotateOwnerToken, saveEditToken, saveMyNote, saveOwnerToken, updateCalendar, writeDoor, type AdventCalendar,
} from "@/lib/advent/api"
import { getLocalePath } from "@/lib/locale-utils"

export function CalendarView({ slug, loc, locale }: { slug: string; loc: AdventLocale; locale: string }) {
  const u = ADVENT_UI[loc]
  const [cal, setCal] = useState<AdventCalendar | null>(null)
  const [state, setState] = useState<"loading" | "ok" | "missing" | "error">("loading")
  const [sel, setSel] = useState<number | null>(null)
  const [author, setAuthor] = useState("")
  const [message, setMessage] = useState("")
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [copied, setCopied] = useState(false)
  const [today, setToday] = useState(0)
  const [fresh, setFresh] = useState(false)
  const [copied2, setCopied2] = useState("")
  const sh = ADVENT_SHARE[loc]
  const mo = ADVENT_MORE[loc]
  const [invited, setInvited] = useState(false)
  const [showPv, setShowPv] = useState(false)
  const [confirmRm, setConfirmRm] = useState(false)
  const [manage, setManage] = useState(false)
  const [newName, setNewName] = useState("")
  const [newTheme, setNewTheme] = useState("pine")
  const [armDel, setArmDel] = useState(false)
  const [note2, setNote2] = useState("")

  const load = useCallback(async () => {
    try {
      setCal(await getCalendar(slug, browserTz(), ownerToken(slug) || undefined))
      setState("ok")
    } catch (e) {
      setState(e instanceof AdventError && e.status === 404 ? "missing" : "error")
    }
  }, [slug])

  useEffect(() => {
    const m = /(?:^|[#&])k=([\w-]+)/.exec(window.location.hash)
    if (/(?:^|[#&])n=1/.test(window.location.hash)) setFresh(true)
    if (m) {
      saveOwnerToken(slug, m[1])
      history.replaceState(null, "", window.location.pathname + window.location.search)
    }
    const d = new Date()
    setToday(d.getFullYear() === 2026 && d.getMonth() === 11 ? d.getDate() : d.getFullYear() > 2026 ? 99 : 0)
    try {
      setInvited(!localStorage.getItem(`advent:seen:${slug}`))
    } catch {}
    load()
  }, [slug, load])

  function pick(n: number) {
    setSel(n)
    setMsg(null)
    setConfirmRm(false)
    setShowPv(false)
    const mine = myNote(slug, n)
    try {
      const o = mine ? JSON.parse(mine) : null
      setAuthor(o?.author || "")
      setMessage(o?.message || "")
    } catch {
      setAuthor("")
      setMessage("")
    }
  }

  async function save(n: number) {
    if (!author.trim() || !message.trim()) return setMsg({ ok: false, text: u.errors.author_and_message_required })
    setBusy(true)
    setMsg(null)
    try {
      const r = await writeDoor(slug, n, { author: author.trim(), message: message.trim(), editToken: editToken(slug, n) || undefined }, ownerToken(slug) || undefined)
      saveEditToken(slug, n, r.editToken)
      saveMyNote(slug, n, author.trim(), message.trim())
      setMsg({ ok: true, text: fill(u.saved, { n }) })
      await load()
    } catch (e) {
      const code = e instanceof AdventError ? e.code : ""
      setMsg({ ok: false, text: code === "network" ? u.errNetwork : u.errors[code] || u.errGeneric })
    } finally {
      setBusy(false)
    }
  }

  async function remove(n: number) {
    const tok = editToken(slug, n) || ownerToken(slug)
    if (!tok) return
    setBusy(true)
    try {
      await removeDoor(slug, n, tok)
      forgetEditToken(slug, n)
      saveMyNote(slug, n, "", "")
      setAuthor("")
      setMessage("")
      setMsg(null)
      await load()
    } catch (e) {
      const code = e instanceof AdventError ? e.code : ""
      setMsg({ ok: false, text: u.errors[code] || u.errGeneric })
    } finally {
      setBusy(false)
    }
  }

  function dismissInvite() {
    setInvited(false)
    try {
      localStorage.setItem(`advent:seen:${slug}`, "1")
    } catch {}
  }
  function surprise() {
    if (!cal) return
    const free = cal.doors.filter((d) => !d.unlocked && !d.filled)
    if (!free.length) return
    pick(free[Math.floor(Math.random() * free.length)].n)
  }
  async function ownerRemove(n: number) {
    if (!confirmRm) return setConfirmRm(true)
    const tok = ownerToken(slug)
    if (!tok) return
    setBusy(true)
    try {
      await removeDoor(slug, n, tok)
      setConfirmRm(false)
      setNote2(mo.removed)
      await load()
    } catch (e) {
      const code = e instanceof AdventError ? e.code : ""
      setMsg({ ok: false, text: u.errors[code] || u.errGeneric })
    } finally {
      setBusy(false)
    }
  }
  async function saveSettings() {
    const tok = ownerToken(slug)
    if (!tok || !newName.trim()) return
    setBusy(true)
    try {
      await updateCalendar(slug, { name: newName.trim(), theme: newTheme }, tok)
      setNote2(mo.savedOk)
      await load()
    } catch (e) {
      setNote2(e instanceof AdventError ? u.errors[e.code] || u.errGeneric : u.errGeneric)
    } finally {
      setBusy(false)
    }
  }
  async function rotate() {
    const tok = ownerToken(slug)
    if (!tok) return
    setBusy(true)
    try {
      const r = await rotateOwnerToken(slug, tok)
      saveOwnerToken(slug, r.ownerToken)
      try {
        await navigator.clipboard.writeText(`${shareUrl()}#k=${r.ownerToken}`)
        setNote2(mo.rotated)
      } catch {
        setNote2(`${mo.rotateNew}: ${shareUrl()}#k=${r.ownerToken}`)
      }
    } catch (e) {
      setNote2(e instanceof AdventError ? u.errors[e.code] || u.errGeneric : u.errGeneric)
    } finally {
      setBusy(false)
    }
  }
  async function wipe() {
    if (!armDel) return setArmDel(true)
    const tok = ownerToken(slug)
    if (!tok) return
    setBusy(true)
    try {
      await deleteCalendar(slug, tok)
      try {
        localStorage.removeItem(`advent:o:${slug}`)
      } catch {}
      setCal(null)
      setState("missing")
    } catch (e) {
      setNote2(e instanceof AdventError ? u.errors[e.code] || u.errGeneric : u.errGeneric)
      setArmDel(false)
    } finally {
      setBusy(false)
    }
  }
  function download() {
    if (!cal) return
    const ics = remindersIcs(cal.name, window.location.origin + getLocalePath(`/advent-calendar/${slug}`, locale), (n) => fill(u.reminderTitle, { n }))
    const a = document.createElement("a")
    a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }))
    a.download = "advent-2026.ics"
    a.click()
    URL.revokeObjectURL(a.href)
  }
  const shareUrl = () => window.location.origin + getLocalePath(`/advent-calendar/${slug}`, locale)
  const privUrl = () => `${shareUrl()}#k=${ownerToken(slug) ?? ""}`
  const privBox = (btnCls: string) => (
    <div className={s.privBox}>
      <div className={s.kicker}>{mo.privLabel} <span className={s.privTag}>{mo.privTag}</span></div>
      <input className={`${s.inp} ${s.privInp}`} readOnly aria-label={mo.privLabel} value={typeof window === "undefined" ? "" : privUrl()} onFocus={(e) => e.currentTarget.select()} />
      <p style={{ margin: "6px 0 0", fontSize: 13 }}>{mo.privHelp}</p>
      <div className={s.actions}>
        <button type="button" className={`${s.btn} ${btnCls}`} onClick={() => copyText("o", privUrl())}>{copied2 === "o" ? u.copied : mo.copyPriv}</button>
      </div>
    </div>
  )
  async function copyText(key: string, v: string) {
    try {
      await navigator.clipboard.writeText(v)
      setCopied2(key)
      setTimeout(() => setCopied2(""), 1800)
    } catch {}
  }
  async function nativeShare() {
    const text = fill(sh.msg, { url: shareUrl() })
    try {
      await navigator.share({ text })
    } catch {}
  }
  async function copyShare() {
    try {
      await navigator.clipboard.writeText(window.location.origin + getLocalePath(`/advent-calendar/${slug}`, locale))
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {}
  }

  const filledCount = cal ? cal.doors.filter((d) => d.filled).length : 0
  const freeCount = cal ? cal.doors.filter((d) => !d.unlocked && !d.filled).length : 0
  const door = sel && cal ? cal.doors.find((d) => d.n === sel) : null
  const mineTok = door ? !!editToken(slug, door.n) : false
  const cls = (d: AdventCalendar["doors"][number]) =>
    d.unlocked ? (d.filled ? (d.n === today ? s.dToday : s.dOpen) : s.dEmpty) : d.filled ? s.dFilled : s.dLocked

  return (
    <div className={s.band} style={{ minHeight: 520 }}>
      <Snow />
      <Lights />
      <div className={s.wrap}>
        <div className={s.cal}>
          {state === "loading" && <div className={s.status}>{u.loading}</div>}
          {state === "missing" && <div className={s.status}>{u.notFound}</div>}
          {state === "error" && <div className={s.status}>{u.errGeneric}</div>}
          {state === "ok" && cal && (
            <>
              <div className={s.calTop}>
                <div>
                  {cal.owner && <div className={s.pill}>👑 {mo.ownerBadge}</div>}
                  <h1 className={s.hd}>{fill(u.calTitle, { name: cal.name })}</h1>
                  <p>{u.calSub}</p>
                </div>
              </div>
              {!cal.owner && invited && (
                <div className={s.note} style={{ margin: "24px 0 0", maxWidth: "none" }}>
                  <div className={s.kicker}>{mo.inviteBadge}</div>
                  <h2 className={s.hd}>{fill(mo.inviteTitle, { name: cal.name })}</h2>
                  <p className="msg" style={{ fontSize: 16 }}>{fill(mo.inviteLead, { name: cal.name })}</p>
                  <ol className={s.list} style={{ fontSize: 15, lineHeight: 1.7 }}><li>{mo.step1}</li><li>{mo.step2}</li><li>{mo.step3}</li></ol>
                  <p style={{ margin: "10px 0 0", fontSize: 14 }}>{fill(mo.privacy, { name: cal.name })}</p>
                  <div className={s.actions}><button type="button" className={`${s.btn} ${s.btnDark}`} onClick={dismissInvite}>{mo.start}</button></div>
                </div>
              )}
              {cal.owner && fresh && (
                <div className={s.note} style={{ margin: "24px 0 0", maxWidth: "none" }}>
                  <h2 className={s.hd}>{sh.title}</h2>
                  <p className="msg" style={{ fontSize: 16 }}>{sh.lead}</p>
                  <div className={s.kicker} style={{ marginTop: 16 }}>{sh.link}</div>
                  <input className={s.inp} readOnly value={typeof window === "undefined" ? "" : shareUrl()} onFocus={(e) => e.currentTarget.select()} />
                  <div className={s.actions}>
                    <button type="button" className={`${s.btn} ${s.btnDark}`} onClick={() => copyText("l", shareUrl())}>{copied2 === "l" ? u.copied : u.copy}</button>
                    <button type="button" className={`${s.btn} ${s.btnDark}`} onClick={() => copyText("m", fill(sh.msg, { url: shareUrl() }))}>{copied2 === "m" ? u.copied : sh.copyMsg}</button>
                    {typeof navigator !== "undefined" && "share" in navigator && <button type="button" className={`${s.btn} ${s.btnDark}`} onClick={nativeShare}>{sh.native}</button>}
                  </div>
                  {privBox(s.btnDark)}
                  <ol className={s.list} style={{ fontSize: 15, lineHeight: 1.7 }}>{sh.next.map((x) => <li key={x}>{x}</li>)}</ol>
                  <div className={s.actions}><button type="button" className={s.linkBtn} onClick={() => setFresh(false)}>{sh.dismiss}</button></div>
                </div>
              )}
              {cal.owner && (
                <div className={s.ownerBar}>
                  <strong>{u.ownerHello}</strong>
                  <div>
                    <button type="button" className={`${s.btn} ${s.btnO}`} onClick={copyShare}>{copied ? u.copied : u.copyShare}</button>
                    <button type="button" className={`${s.btn} ${s.btnO}`} onClick={() => setFresh(true)}>{sh.show}</button>
                    <button type="button" className={`${s.btn} ${s.btnO}`} onClick={download}>{u.reminders}</button>
                    <button type="button" className={`${s.btn} ${s.btnO}`} onClick={() => copyText("n", fill(mo.nudgeMsg, { n: freeCount, url: shareUrl() }))} disabled={!freeCount}>{copied2 === "n" ? u.copied : freeCount ? fill(mo.nudge, { n: freeCount }) : mo.nudgeNone}</button>
                    <button type="button" className={`${s.btn} ${s.btnO}`} aria-expanded={manage} onClick={() => { setManage(!manage); setNewName(cal.name); setNewTheme(cal.theme); setArmDel(false) }}>{mo.manage}</button>
                  </div>
                  {manage && (
                    <div style={{ marginTop: 16, display: "grid", gap: 10 }}>
                      {privBox(s.btnO)}
                      <label htmlFor="adv-nm">{mo.manageName}</label>
                      <input id="adv-nm" className={s.inp} maxLength={40} value={newName} onChange={(e) => setNewName(e.target.value)} />
                      <label>{mo.manageTheme}</label>
                      <div className={s.chips}>
                        {Object.keys(mo.themes).map((k) => (
                          <button key={k} type="button" className={`${s.chip} ${newTheme === k ? s.chipOn : ""}`} aria-pressed={newTheme === k} onClick={() => setNewTheme(k)}>{mo.themes[k]}</button>
                        ))}
                      </div>
                      <div><button type="button" className={`${s.btn} ${s.btnO}`} disabled={busy || !newName.trim()} onClick={saveSettings}>{mo.save}</button></div>
                      <p style={{ margin: "6px 0 0", fontSize: 13 }}>{mo.rotateHelp}</p>
                      <div><button type="button" className={`${s.btn} ${s.btnO}`} disabled={busy} onClick={rotate}>{mo.rotate}</button></div>
                      <p style={{ margin: "6px 0 0", fontSize: 13 }}>{mo.delHelp}</p>
                      <div><button type="button" className={`${s.btn} ${s.btnO}`} disabled={busy} onClick={wipe} style={armDel ? { background: "#B3261E", borderColor: "#B3261E" } : undefined}>{armDel ? mo.delConfirm : mo.del}</button></div>
                    </div>
                  )}
                  {note2 && <div role="status" style={{ marginTop: 12, fontSize: 14, wordBreak: "break-all" }}>{note2}</div>}
                </div>
              )}
              <div style={{ marginTop: 20, maxWidth: 420 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: "#E6F0EA", marginBottom: 6 }}>{fill(mo.progress, { a: filledCount })}</div>
                <div style={{ height: 8, borderRadius: 99, background: "rgba(255,255,255,.18)", overflow: "hidden" }} role="progressbar" aria-valuemin={0} aria-valuemax={24} aria-valuenow={filledCount}>
                  <div style={{ height: "100%", borderRadius: 99, background: "#F2C14E", width: `${Math.round((filledCount / 24) * 100)}%` }} />
                </div>
                {!cal.owner && freeCount > 0 && <button type="button" className={`${s.btn} ${s.btnO}`} style={{ marginTop: 12 }} onClick={surprise}>{mo.surprise}</button>}
              </div>
              <div className={s.doors} style={{ marginTop: 24, gridTemplateColumns: "repeat(auto-fill,minmax(64px,1fr))" }}>
                {cal.doors.map((d) => (
                  <button key={d.n} type="button" className={`${s.door} ${cls(d)} ${sel === d.n ? s.sel : ""}`} aria-label={fill(u.doorN, { n: d.n })} aria-pressed={sel === d.n} onClick={() => pick(d.n)}>
                    <span className={s.num}>{d.n}</span>
                  </button>
                ))}
              </div>
              <div className={s.legend} style={{ color: "#BFD6CA" }}>
                <span><i style={{ background: "#1F5C46", border: "1px solid #F2C14E" }} />{u.lgFree}</span>
                <span><i style={{ background: "#E8453C" }} />{u.lgTaken}</span>
                <span><i style={{ background: "linear-gradient(135deg,#F7D774,#E9A93A)" }} />{u.lgOpen}</span>
                <span><i style={{ background: "#B3261E" }} />{u.lgToday}</span>
                <span><i style={{ border: "1.5px dashed #B8A27A" }} />{u.lgEmpty}</span>
              </div>
              {door && (
                <div className={s.note} aria-live="polite">
                  <h2 className={s.hd}>{fill(u.doorN, { n: door.n })}</h2>
                  {door.unlocked ? (
                    door.filled ? (
                      <>
                        <p className="msg">{door.message}</p>
                        <div className={s.from}>{u.fromLbl} {door.author}</div>
                        {cal.owner && (
                          <div className={s.actions}>
                            <button type="button" className={s.linkBtn} disabled={busy} onClick={() => ownerRemove(door.n)}>{confirmRm ? `${mo.removeTitle} ${mo.removeYes}` : mo.ownerRemove}</button>
                            {confirmRm && <button type="button" className={s.linkBtn} onClick={() => setConfirmRm(false)}>{mo.removeNo}</button>}
                          </div>
                        )}
                      </>
                    ) : (
                      <p className="msg">{u.emptyPast}</p>
                    )
                  ) : door.filled && !mineTok ? (
                    <p className="msg">{fill(u.sealedFull, { n: door.n })}</p>
                  ) : (
                    <div className={s.noteInp}>
                      <div className={s.kicker}>{fill(u.opensOn, { n: door.n })}</div>
                      {mineTok && <p style={{ margin: "8px 0 0", fontSize: 14 }}>{u.mine}</p>}
                      <label htmlFor="adv-a">{u.yourName}</label>
                      <input id="adv-a" className={s.inp} maxLength={30} value={author} onChange={(e) => setAuthor(e.target.value)} />
                      <label htmlFor="adv-m">{u.yourNote}</label>
                      <textarea id="adv-m" className={`${s.inp} ${s.ta}`} maxLength={200} value={message} onChange={(e) => setMessage(e.target.value)} />
                      <div className="count">{message.length}/200 · {u.hint}</div>
                      <div className={s.kicker} style={{ marginTop: 10 }}>{mo.ideas}</div>
                      <div className={s.chips} style={{ marginTop: 6 }}>
                        {mo.ideaList.map((x) => (
                          <button key={x} type="button" className={s.chip} style={{ color: "#141414", borderColor: "#B9A57C" }} onClick={() => setMessage((m) => (m ? m : x).slice(0, 200))}>{x}</button>
                        ))}
                      </div>
                      <button type="button" className={s.linkBtn} aria-expanded={showPv} onClick={() => setShowPv(!showPv)}>{showPv ? mo.previewOff : mo.previewOn}</button>
                      {showPv && (
                        <div className={s.panel} style={{ marginTop: 6 }} aria-live="polite">
                          <div className={s.kicker}>{fill(u.doorN, { n: door.n })}</div>
                          <p style={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{message || "…"}</p>
                          <div className={s.from}>{u.fromLbl} {author || "…"}</div>
                        </div>
                      )}
                      <div className={s.actions}>
                        <button type="button" className={`${s.btn} ${s.btnDark}`} disabled={busy} onClick={() => save(door.n)}>{busy ? u.saving : mineTok ? u.update : u.seal}</button>
                        {mineTok && <button type="button" className={s.linkBtn} disabled={busy} onClick={() => remove(door.n)}>{u.remove}</button>}
                      </div>
                    </div>
                  )}
                  {msg && <div className={msg.ok ? s.okDark : s.errDark} role={msg.ok ? "status" : "alert"}>{msg.text}</div>}
                </div>
              )}
              <div style={{ textAlign: "center", marginTop: 32 }}>
                <Link className={s.btn} href={getLocalePath("/advent-calendar#create", locale)}>{u.makeOwn}</Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
