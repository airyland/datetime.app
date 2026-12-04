import type { Metadata } from "next"
import Link from "next/link"
import { ADVENT_COPY, ADVENT_LOCALES, adventLocale } from "@/lib/advent/content"
import { fraunces } from "@/components/advent/fonts"
import s from "@/components/advent/advent.module.css"
import { Lights, Snow, Star, Trees } from "@/components/advent/festive"
import { DaysText, HeroPill } from "@/components/advent/hero-pill"
import { Preview } from "@/components/advent/preview"
import { CreateForm } from "@/components/advent/create-form"
import { AdventCredit } from "@/components/advent/credit"
import { getLocalePath } from "@/lib/locale-utils"
import { localeUrl, OG_IMAGES, TWITTER_IMAGES } from "@/lib/seo"

type P = { params: Promise<{ locale: string }> }

const META: Record<string, { title: string; description: string }> = {
  en: { title: "Advent Calendar for Friends 2026 | Free Online Countdown | Datetime.app", description: "Make a free 2026 advent calendar for friends. Share one link, let your group chat hide a note behind each of the 24 doors, and open one a day until Christmas." },
  "zh-hans": { title: "好友圣诞倒数日历 2026 | 免费在线制作 | Datetime.app", description: "免费制作 2026 年好友降临节日历。发一个链接，让朋友在 24 扇门后各藏一张小纸条，圣诞前每天开一扇。" },
  ja: { title: "友だちとつくるアドベントカレンダー 2026 | 無料 | Datetime.app", description: "2026 年のアドベントカレンダーを無料で作成。リンクを 1 つ送るだけで、友だちが 24 の扉にメッセージを隠し、クリスマスまで毎日 1 つずつ開けられます。" },
  ko: { title: "친구와 만드는 어드벤트 캘린더 2026 | 무료 | Datetime.app", description: "2026 어드벤트 캘린더를 무료로 만드세요. 링크 하나로 친구들이 24개의 문 뒤에 쪽지를 숨기고, 크리스마스까지 매일 하나씩 엽니다." },
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale } = await params
  const loc = adventLocale(locale)
  const m = META[loc]
  const path = "advent-calendar"
  const languages: Record<string, string> = Object.fromEntries(ADVENT_LOCALES.map((l) => [l, localeUrl(l, path)]))
  languages["x-default"] = localeUrl("en", path)
  const url = localeUrl(loc, path)
  return {
    title: m.title,
    description: m.description,
    alternates: { canonical: url, languages },
    openGraph: { images: OG_IMAGES, title: m.title, description: m.description, type: "website", url },
    twitter: { images: TWITTER_IMAGES, card: "summary_large_image", title: m.title, description: m.description },
  }
}

export default async function AdventPage({ params }: P) {
  const { locale } = await params
  const loc = adventLocale(locale)
  const t = ADVENT_COPY[loc]
  const ld = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: t.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  }
  const link = (p: string) => getLocalePath(p, locale)
  return (
    <div className={`${s.root} ${fraunces.variable}`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <div className={s.band}>
        <Snow />
        <Lights />
        <div className={s.wrap}>
          <nav className={s.crumb} aria-label="Breadcrumb">
            <Link href={link("/")}>{t.bHome}</Link> / <Link href="/holidays">{t.bHol}</Link> / <span>{t.bCur}</span>
          </nav>
          <section className={s.hero}>
            <div className={s.heroL}>
              <HeroPill pill={t.pill} pillOne={"pillOne" in t ? (t as { pillOne?: string }).pillOne : undefined} />
              <h1 className={`${s.h1} ${s.hd}`}>{t.h1}</h1>
              <p className={s.lead}>{t.lead}</p>
              <div className={s.btnRow}>
                <a className={s.btn} href="#create">{t.cta}</a>
                <a className={`${s.btn} ${s.btnO}`} href="#how">{t.howBtn}</a>
              </div>
              <p className={s.sub}><DaysText template={t.days} /></p>
            </div>
            <div className={s.heroR}>
              <Preview t={t} />
            </div>
          </section>
        </div>
        <Trees />
      </div>

      <main>
        <div className={s.wrap}>
          <section id="create" className={s.section} style={{ paddingTop: 8 }}>
            <div className={`${s.card} ${s.create}`}>
              <div className={s.split}>
                <div>
                  <h2 className={`${s.h2} ${s.hd}`} style={{ color: "#fff" }}>{t.cH2}</h2>
                  <p className={s.p} style={{ color: "#FFE9E5" }}>{t.cP}</p>
                </div>
                <div>
                  <CreateForm t={t} loc={loc} locale={locale} />
                </div>
              </div>
            </div>
          </section>

          <section id="how" className={s.section}>
            <h2 className={`${s.h2} ${s.hd}`}>{t.hH2}</h2>
            <p className={s.p}>{t.hP}</p>
            <ol className={s.steps}>
              {t.steps.map(([h, d], i) => (
                <li key={h} className={s.card}>
                  <div className={`${s.hd}`} style={{ fontSize: 40, color: "#A8231C" }}>{i + 1}</div>
                  <h3 className={s.hd}>{h}</h3>
                  <p>{d}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className={s.section}>
            <div className={s.split}>
              <div>
                <h2 className={`${s.h2} ${s.hd}`}>{t.zH2}</h2>
                <p className={s.p}>{t.zP}</p>
                <p className={s.p}><Link href={link("/time-difference")} style={{ fontWeight: 600 }}>{t.zLink}</Link></p>
              </div>
              <div className={`${s.card} ${s.tz}`}>
                <div className={s.tzHead}>{t.zHead}</div>
                {t.cities.map(([c, time, off]) => (
                  <div key={c} className={s.tzRow}><b>{c}</b><em>{time}</em><span>{off}</span></div>
                ))}
              </div>
            </div>
          </section>

          <section className={s.section}>
            <h2 className={`${s.h2} ${s.hd}`}>{t.fH2}</h2>
            <div className={s.grid3}>
              {t.feats.map(([h, d]) => (
                <div key={h} className={s.card}>
                  <div className={s.ficon}><Star /></div>
                  <h3 className={s.hd}>{h}</h3>
                  <p>{d}</p>
                </div>
              ))}
            </div>
          </section>

          <section className={s.section}>
            <div className={s.split}>
              <div>
                <h2 className={`${s.h2s} ${s.hd}`}>{t.dH2}</h2>
                <p className={s.p}>{t.dP}</p>
                <h3 className={`${s.hd}`} style={{ margin: "28px 0 0", fontSize: 22 }}>{t.tipH}</h3>
                <ul className={s.list}>{t.tips.map((x) => <li key={x}>{x}</li>)}</ul>
              </div>
              <div>
                <h2 className={`${s.h2s} ${s.hd}`}>{t.iH}</h2>
                <ul className={s.list}>{t.ideas.map((x) => <li key={x}>{x}</li>)}</ul>
              </div>
            </div>
          </section>

          <section className={`${s.section} ${s.faq}`} style={{ maxWidth: 820 }}>
            <h2 className={`${s.h2} ${s.hd}`} style={{ marginBottom: 16 }}>{t.qH2}</h2>
            {t.faq.map(([q, a]) => (
              <details key={q}><summary>{q}</summary><p>{a}</p></details>
            ))}
          </section>

          <section className={s.section} style={{ paddingBottom: 72 }}>
            <div className={`${s.card} ${s.cta}`}>
              <div className={s.stars} aria-hidden="true"><Star size={18} /><Star size={26} /><Star size={18} /></div>
              <h2 className={s.hd}>{t.endH}</h2>
              <p><DaysText template={t.end} /></p>
              <a className={s.btn} href="#create">{t.cta}</a>
            </div>
          </section>
          <AdventCredit loc={loc} />
        </div>
      </main>
    </div>
  )
}
