import type { AdventLocale } from "@/lib/advent/content"
import s from "./advent.module.css"

const ORIGINAL = "https://adventwithfriends.com/"

/* Attribution requested by the creator of Advent With Friends: name the inspiration and link to it. */
const COPY: Record<AdventLocale, [string, string]> = {
  en: ["This advent calendar was inspired by ", ". We built our own version for Datetime.app."],
  "zh-hans": ["这个圣诞倒数日历受 ", " 启发，是我们为 Datetime.app 自己做的版本。"],
  ja: ["このアドベントカレンダーは ", " に着想を得て、Datetime.app 向けに独自に作ったものです。"],
  ko: ["이 어드벤트 캘린더는 ", "에서 영감을 받아 Datetime.app용으로 직접 만들었습니다."],
}

export function AdventCredit({ loc }: { loc: AdventLocale }) {
  const [before, after] = COPY[loc]
  return (
    <p className={s.credit}>
      {before}
      <a href={ORIGINAL} target="_blank" rel="noopener">Advent With Friends</a>
      {after}
    </p>
  )
}
