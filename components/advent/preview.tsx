"use client"
import { useState } from "react"
import s from "./advent.module.css"
import type { AdventCopy } from "@/lib/advent/content"
import { fill } from "@/lib/advent/ui"

const EMPTY = [14, 19, 22]
const TODAY = 9

export function Preview({ t }: { t: AdventCopy }) {
  const [sel, setSel] = useState(TODAY)
  const state = (n: number) => (EMPTY.includes(n) ? "empty" : n < TODAY ? "open" : n === TODAY ? "today" : "locked")
  const cls = { empty: s.dEmpty, open: s.dOpen, today: s.dToday, locked: s.dFilled } as const
  const label = { empty: t.dEmpty, open: t.dOpen, today: t.dToday, locked: t.dLocked } as const
  const st = state(sel)
  const note = t.notes[sel % t.notes.length]
  return (
    <div className={s.preview}>
      <div className={s.pvHead}>
        <b className={s.hd}>{t.calName}</b>
        <span>{t.preview}</span>
      </div>
      <div className={s.doors}>
        {Array.from({ length: 24 }, (_, i) => i + 1).map((n) => (
          <button key={n} type="button" className={`${s.door} ${cls[state(n)]} ${sel === n ? s.sel : ""}`} aria-label={`${t.door} ${n}, ${label[state(n)]}`} aria-pressed={sel === n} onClick={() => setSel(n)}>
            <span className={s.num}>{n}</span>
          </button>
        ))}
      </div>
      <div className={s.panel} aria-live="polite">
        <div className={s.kicker}>
          {t.door} {sel} · {st === "empty" ? t.kEmpty : st === "locked" ? t.kSealed : `${t.kOpen} ${sel}`}
        </div>
        <p>{st === "empty" ? t.bEmpty : st === "locked" ? fill(t.bSealed, { n: sel }) : note}</p>
        <div className={s.from}>{st === "locked" ? t.fSealed : st === "empty" ? "" : `${t.from} ${["Leo", "Ana", "Kai", "Sofia"][sel % 4]}`}</div>
      </div>
      <div className={s.legend}>
        <span><i style={{ background: "linear-gradient(135deg,#F7D774,#E9A93A)" }} />{t.lgOpen}</span>
        <span><i style={{ background: "#B3261E" }} />{t.lgToday}</span>
        <span><i style={{ background: "#1F5C46" }} />{t.lgLocked}</span>
        <span><i style={{ border: "1.5px dashed #777" }} />{t.lgEmpty}</span>
      </div>
    </div>
  )
}
