"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useLocale } from "next-intl"
import { useEffect, useState } from "react"
import { ArrowUpRight } from "lucide-react"
import { getLocalePath } from "@/lib/locale-utils"

const COPY: Record<string, { title: string; sub: string; cta: string }> = {
  en: { title: "Advent Calendar for Friends 2026", sub: "Friends seal a note behind each door, and it opens on its day.", cta: "Make yours free" },
  ja: { title: "友だちとアドベントカレンダー 2026", sub: "友だちが封印したメッセージが、その日に開きます。", cta: "無料で作る" },
  ko: { title: "친구들과 어드벤트 캘린더 2026", sub: "친구의 쪽지가 그날 열립니다.", cta: "무료로 만들기" },
}

/** Sitewide strip promoting the advent calendar on non-Chinese pages, until the end of Christmas Day 2026 (UTC). */
export function AdventBanner() {
  const locale = useLocale()
  const pathname = usePathname() || ""
  const [show, setShow] = useState(true)
  useEffect(() => {
    if (Date.now() >= Date.UTC(2026, 11, 26)) setShow(false)
  }, [])

  if (!show || locale.startsWith("zh") || pathname.includes("/advent-calendar")) return null
  const c = COPY[locale] || COPY.en
  // The calendar page exists in en, ja and ko (plus zh); other locales get the English page.
  const href = locale in COPY ? getLocalePath("/advent-calendar", locale) : "/advent-calendar"

  return (
    <Link
      href={href}
      className="group flex items-center justify-center gap-x-3 bg-[#0F2A22] px-4 py-2 text-[13.5px] leading-snug text-[#FFF6E5] no-underline"
    >
      <span aria-hidden="true" className="text-[16px] leading-none">🎄</span>
      <span className="min-w-0 truncate">
        <strong className="font-semibold">{c.title}</strong>
        <span className="hidden text-[#BFD6CA] sm:inline"> · {c.sub}</span>
      </span>
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#F2C14E] px-3 py-1 text-[12.5px] font-semibold text-[#2A1D00] group-hover:bg-[#FFD978]">
        {c.cta}
        <ArrowUpRight aria-hidden="true" className="size-3.5" strokeWidth={2.2} />
      </span>
    </Link>
  )
}
