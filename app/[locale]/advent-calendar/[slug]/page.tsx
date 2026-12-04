import type { Metadata } from "next"
import { adventLocale } from "@/lib/advent/content"
import { fraunces } from "@/components/advent/fonts"
import s from "@/components/advent/advent.module.css"
import { CalendarView } from "@/components/advent/calendar-view"
import { AdventCredit } from "@/components/advent/credit"

type P = { params: Promise<{ locale: string; slug: string }> }

export const metadata: Metadata = {
  title: "Advent Calendar 2026 | Datetime.app",
  robots: { index: false, follow: false },
}

export default async function AdventCalendarPage({ params }: P) {
  const { locale, slug } = await params
  return (
    <div className={`${s.root} ${fraunces.variable}`}>
      <CalendarView slug={slug} loc={adventLocale(locale)} locale={locale} />
      <AdventCredit loc={adventLocale(locale)} />
    </div>
  )
}
