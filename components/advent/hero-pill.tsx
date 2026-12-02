"use client"
import { useEffect, useState } from "react"
import s from "./advent.module.css"
import { fill } from "@/lib/advent/ui"

export function HeroPill({ pill, pillOne }: { pill: string; pillOne?: string }) {
  const [v, setV] = useState<{ h: number } | null>(null)
  useEffect(() => {
    const calc = () => {
      const now = new Date()
      const mid = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
      const h = Math.max(1, Math.ceil((mid.getTime() - now.getTime()) / 3600000))
      setV({ h })
    }
    calc()
    const id = setInterval(calc, 60000)
    return () => clearInterval(id)
  }, [])
  const text = v ? fill(v.h === 1 && pillOne ? pillOne : pill, { h: v.h }) : fill(pill, { h: 24 })
  return (
    <>
      <p className={s.pill}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
        <span suppressHydrationWarning>{text}</span>
      </p>
    </>
  )
}

/** Plain text with a live "days to Christmas" figure. */
export function DaysText({ template }: { template: string }) {
  const [d, setD] = useState<number | null>(null)
  useEffect(() => {
    setD(Math.max(0, Math.ceil((new Date(2026, 11, 25).getTime() - Date.now()) / 86400000)))
  }, [])
  return <span suppressHydrationWarning>{d === null ? fill(template, { d: 24 }) : fill(template, { d })}</span>
}
