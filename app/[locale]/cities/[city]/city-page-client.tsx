"use client"

import { useEffect, useMemo, useState } from "react"
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { Copy, Check, Maximize2, ArrowRight } from 'lucide-react'
import { LANGUAGE_OPTIONS, type Locale } from '@/lib/locales'
import { getLocalePath } from '@/lib/locale-utils'
import { AdSlot } from "@/components/ad-slot"
import { Eyebrow, PageIntro, Section, SectionHeading, Faq, cardClass, monoLabel } from "@/components/ds"
import { cn } from "@/lib/utils"
import { citiesData } from './metadata'
import { FullscreenTime } from '@/components/fullscreen-time'
import {
  type CityDstInfo,
  type HubComparisonItem,
  type RelatedCityItem,
  type SolarTimes,
  getLocaleCode,
  parseOffsetMinutes,
} from '@/lib/city-shared'

export interface SimplifiedHoliday {
  name: string;
  day: string;
  month: string;
  rel: string;
  slug: string | null;
}

export interface CityServerData {
  dstInfo: CityDstInfo
  solarTimes: SolarTimes | null
  relations: {
    sameCountry: RelatedCityItem[]
    sameTimezone: RelatedCityItem[]
    nearby: RelatedCityItem[]
    hubComparisons: HubComparisonItem[]
    hasIanaPage: boolean
  }
  upcomingHolidays: SimplifiedHoliday[]
  holidayCountryCode: string | null
  faqs: { question: string; answer: string }[]
}

interface CityPageProps {
  city: string;
  locale: string;
  serverData: CityServerData;
}

function formatDayLengthDelta(seconds: number): string {
  const sign = seconds >= 0 ? '+' : '-'
  const abs = Math.abs(seconds)
  const mins = Math.floor(abs / 60)
  const secs = abs % 60
  if (mins === 0) return `${sign}${secs}s`
  return `${sign}${mins}m ${secs}s`
}

export default function CityPageClient({ city, locale, serverData }: CityPageProps) {
  const t = useTranslations('cities')
  const tHome = useTranslations('home')
  const cityInfo = citiesData[city as keyof typeof citiesData]
  if (!cityInfo) {
    notFound()
  }

  const getLocalizedCityName = (cityKey: string, fallback?: string) => {
    try {
      return t(`cityNames.${cityKey}`)
    } catch {
      return fallback ?? cityInfo.name
    }
  }

  const getLocalizedCountryName = (countryName: string) => {
    try {
      return t(`countryNames.${countryName}`)
    } catch {
      return countryName
    }
  }

  const localizedCityName = getLocalizedCityName(city, cityInfo.name)
  const localizedCountryName = getLocalizedCountryName(cityInfo.country)
  const [currentTime, setCurrentTime] = useState<Date | null>(null)
  const [copiedStates, setCopiedStates] = useState<Record<string, boolean>>({})
  const [isFullscreen, setIsFullscreen] = useState(false)

  const clockReady = currentTime !== null
  const userTimezone = useMemo(() => {
    if (!clockReady) return null
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone
    } catch {
      return null
    }
  }, [clockReady])

  const { dstInfo, solarTimes, relations, upcomingHolidays, holidayCountryCode, faqs } = serverData

  useEffect(() => {
    const refresh = () => setCurrentTime(new Date())
    const initialFrame = requestAnimationFrame(refresh)
    const timer = setInterval(refresh, 1000)
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') refresh()
    }

    document.addEventListener('visibilitychange', onVisibilityChange)
    window.addEventListener('pageshow', refresh)
    return () => {
      cancelAnimationFrame(initialFrame)
      clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      window.removeEventListener('pageshow', refresh)
    }
  }, [])

  const formattedTime = currentTime?.toLocaleTimeString('en-US', {
    timeZone: cityInfo.timezone,
    hourCycle: 'h23',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })

  const formattedDate = currentTime?.toLocaleDateString(getLocaleCode(locale), {
    timeZone: cityInfo.timezone,
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  const timestamp = currentTime ? Math.floor(currentTime.getTime() / 1000).toString() : '—'
  const utcTime = currentTime?.toUTCString() ?? '—'
  const isoTime = currentTime?.toISOString() ?? '—'
  const wallClockFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat('en-US', {
        timeZone: cityInfo.timezone,
        hourCycle: 'h23',
        hour: '2-digit',
        minute: '2-digit',
        timeZoneName: 'shortOffset',
      }),
    [cityInfo.timezone],
  )
  const cityParts = currentTime ? wallClockFormatter.formatToParts(currentTime) : []
  const offsetString = cityParts.find((part) => part.type === 'timeZoneName')?.value ?? dstInfo.currentOffsetLabel
  const cityHour = Number(cityParts.find((part) => part.type === 'hour')?.value)
  const cityMinute = Number(cityParts.find((part) => part.type === 'minute')?.value)
  const offsetMinutes = currentTime ? parseOffsetMinutes(offsetString) : dstInfo.currentOffsetMinutes

  const businessStartHour = 9
  const businessEndHour = 18
  const isWithinBusinessHours = currentTime ? cityHour >= businessStartHour && cityHour < businessEndHour : false

  // Local + server-computed major hub comparisons (always rendered on SSR!)
  const hubCards = useMemo(() => {
    const cards: {
      key: string
      label: string
      diffLabel: string
      timeLabel: string
      night: boolean
      pairSlug?: string
      overlapHours?: number
    }[] = []

    if (userTimezone && currentTime && userTimezone !== cityInfo.timezone) {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: userTimezone,
        hour: '2-digit',
        hourCycle: 'h23',
        timeZoneName: 'shortOffset',
      }).formatToParts(currentTime)
      const hour = Number(parts.find((p) => p.type === 'hour')?.value)
      const offset = parts.find((p) => p.type === 'timeZoneName')?.value ?? 'GMT'
      const diffMinutes = parseOffsetMinutes(offset) - offsetMinutes
      const diffHours = Math.trunc(diffMinutes / 60)
      const rem = Math.abs(diffMinutes % 60)
      let diffLabel = '0h'
      if (diffMinutes !== 0) {
        const sign = diffMinutes > 0 ? '+' : '-'
        diffLabel = rem === 0 ? `${sign}${Math.abs(diffHours)}h` : `${sign}${Math.abs(diffHours)}h ${rem}m`
      }
      cards.push({
        key: 'local',
        label: tHome('localTime'),
        diffLabel,
        timeLabel: currentTime.toLocaleTimeString(getLocaleCode(locale), {
          timeZone: userTimezone,
          hour: '2-digit',
          minute: '2-digit',
        }),
        night: hour < 6 || hour >= 22,
      })
    }

    for (const hub of relations.hubComparisons) {
      const hubInfo = citiesData[hub.slug as keyof typeof citiesData]
      const label = getLocalizedCityName(hub.slug, hubInfo?.name)
      let timeLabel = '—'
      let night = false
      if (currentTime) {
        const parts = new Intl.DateTimeFormat('en-US', {
          timeZone: hub.timezone,
          hour: '2-digit',
          hourCycle: 'h23',
        }).formatToParts(currentTime)
        const hour = Number(parts.find((p) => p.type === 'hour')?.value)
        night = hour < 6 || hour >= 22
        timeLabel = currentTime.toLocaleTimeString(getLocaleCode(locale), {
          timeZone: hub.timezone,
          hour: '2-digit',
          minute: '2-digit',
        })
      }
      cards.push({
        key: hub.slug,
        label,
        diffLabel: hub.diffLabel,
        timeLabel,
        night,
        pairSlug: hub.pairSlug,
        overlapHours: hub.overlapHours,
      })
    }

    return cards
  }, [currentTime, userTimezone, cityInfo.timezone, offsetMinutes, relations.hubComparisons, locale, t, tHome])

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard
      .writeText(text)
      .then(() => {
        setCopiedStates((prev) => ({ ...prev, [key]: true }))
        setTimeout(() => {
          setCopiedStates((prev) => ({ ...prev, [key]: false }))
        }, 2000)
      })
      .catch(console.error)
  }

  const splitIdx = formattedTime?.lastIndexOf(':') ?? 0
  const hm = formattedTime?.slice(0, splitIdx) ?? '--:--'
  const ss = formattedTime?.slice(splitIdx) ?? ':--'
  const cardTitle = 'm-0 text-lg font-semibold tracking-[-0.02em]'
  const copyBtn =
    'inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-line text-subtle transition-colors hover:border-ink hover:text-ink'
  const snippet = [
    'const date = new Date();',
    `const options = { timeZone: "${cityInfo.timezone}", hour: "2-digit", minute: "2-digit" };`,
    "const formatter = new Intl.DateTimeFormat('en-US', options);",
    'console.log(formatter.format(date));',
  ].join('\n')

  const readouts = [
    { key: 'timestamp', label: t('unixTimestamp'), value: timestamp },
    { key: 'utc', label: t('utcTime'), value: utcTime },
    { key: 'iso', label: t('isoFormat'), value: isoTime },
  ]

  const copyIcon = (k: string) =>
    copiedStates[k] ? <Check className="size-4 text-ok" /> : <Copy className="size-4" />

  // Static city name translations for cross-language links
  const cityNameTranslations: Record<string, Record<string, string>> = {
    london: { 'zh-hans': '伦敦', 'zh-hant': '倫敦' },
    tokyo: { 'zh-hans': '东京', 'zh-hant': '東京' },
    'new-york': { 'zh-hans': '纽约', 'zh-hant': '紐約' },
    shanghai: { 'zh-hans': '上海', 'zh-hant': '上海' },
    beijing: { 'zh-hans': '北京', 'zh-hant': '北京' },
    seoul: { 'zh-hans': '首尔', 'zh-hant': '首爾' },
    kolkata: { 'zh-hans': '加尔各答', 'zh-hant': '加爾各答' },
    dubai: { 'zh-hans': '迪拜', 'zh-hant': '杜拜' },
    cairo: { 'zh-hans': '开罗', 'zh-hant': '開羅' },
    moscow: { 'zh-hans': '莫斯科', 'zh-hant': '莫斯科' },
    istanbul: { 'zh-hans': '伊斯坦布尔', 'zh-hant': '伊斯坦堡' },
    paris: { 'zh-hans': '巴黎', 'zh-hant': '巴黎' },
    sydney: { 'zh-hans': '悉尼', 'zh-hant': '雪梨' },
  }

  const getCityNameForLanguage = (targetLocale: string): string => {
    const cityTranslation = cityNameTranslations[city]
    if (cityTranslation && cityTranslation[targetLocale]) {
      return cityTranslation[targetLocale]
    }
    return cityInfo.name
  }

  const translations = {
    en: `Current Time in ${getCityNameForLanguage('en')}`,
    'zh-hans': `${getCityNameForLanguage('zh-hans')}当前时间`,
    'zh-hant': `${getCityNameForLanguage('zh-hant')}當前時間`,
    ar: `الوقت الحالي في ${getCityNameForLanguage('ar')}`,
    de: `Aktuelle Zeit in ${getCityNameForLanguage('de')}`,
    es: `Hora Actual en ${getCityNameForLanguage('es')}`,
    fr: `Heure Actuelle à ${getCityNameForLanguage('fr')}`,
    hi: `${getCityNameForLanguage('hi')} में वर्तमान समय`,
    it: `Ora attuale a ${getCityNameForLanguage('it')}`,
    ja: `${getCityNameForLanguage('ja')}の現在時刻`,
    ko: `${getCityNameForLanguage('ko')}의 현재 시간`,
    pt: `Hora atual em ${getCityNameForLanguage('pt')}`,
    ru: `Текущее время в ${getCityNameForLanguage('ru')}`,
    tr: `${getCityNameForLanguage('tr')} için güncel saat`,
  } satisfies Record<Locale, string>

  const overviewParagraph = dstInfo.observesDst && dstInfo.dstAbbr && dstInfo.dstOffsetLabel
    ? t('overview.summaryWithDst', {
        cityName: localizedCityName,
        country: localizedCountryName,
        timezone: cityInfo.timezone,
        abbr: dstInfo.currentAbbr,
        offset: dstInfo.currentOffsetLabel,
        standardAbbr: dstInfo.standardAbbr,
        standardOffset: dstInfo.standardOffsetLabel,
        dstAbbr: dstInfo.dstAbbr,
        dstOffset: dstInfo.dstOffsetLabel,
      })
    : t('overview.summaryNoDst', {
        cityName: localizedCityName,
        country: localizedCountryName,
        timezone: cityInfo.timezone,
        abbr: dstInfo.currentAbbr,
        offset: dstInfo.currentOffsetLabel,
      })

  const solarSentence =
    solarTimes?.sunrise && solarTimes?.sunset && solarTimes?.dayLength
      ? t('overview.solarSentence', {
          cityName: localizedCityName,
          sunrise: solarTimes.sunrise,
          sunset: solarTimes.sunset,
          dayLength: solarTimes.dayLength,
        })
      : null

  const renderRelatedGroup = (title: string, items: RelatedCityItem[], showDistance = false) => {
    if (items.length === 0) return null
    return (
      <div className={cn(cardClass, 'min-w-0 rounded-[18px] p-[22px]')}>
        <h3 className={cardTitle}>{title}</h3>
        <ul className="m-0 mt-4 list-none divide-y divide-line p-0">
          {items.map((item) => {
            const label = getLocalizedCityName(item.slug, item.name)
            const countryLabel = getLocalizedCountryName(item.country)
            return (
              <li key={item.slug} className="first:pt-0">
                <Link
                  href={getLocalePath(`/cities/${item.slug}`, locale)}
                  className="flex items-center justify-between gap-3 py-2.5 text-sm transition-colors hover:text-brand"
                >
                  <span className="min-w-0 truncate">
                    <span className="font-medium text-ink">{label}</span>
                    {!showDistance && item.country !== cityInfo.country && (
                      <span className="ml-1.5 text-xs text-subtle">{countryLabel}</span>
                    )}
                    {showDistance && item.distanceKm != null && (
                      <span className="ml-1.5 font-mono text-xs text-subtle">
                        {t('related.distanceKm', { km: item.distanceKm.toLocaleString(getLocaleCode(locale)) })}
                      </span>
                    )}
                  </span>
                  <span className="shrink-0 font-mono text-xs text-subtle">{item.diffLabel}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    )
  }

  return (
    <div>
      <PageIntro
        wide
        crumbs={[
          { label: 'Home', href: getLocalePath('/', locale) },
          { label: t('citiesBreadcrumb'), href: getLocalePath('/cities', locale) },
          { label: localizedCityName },
        ]}
        eyebrow={`${localizedCountryName} · ${cityInfo.timezone} · ${dstInfo.currentAbbr} (${dstInfo.currentOffsetLabel})`}
        title={t('pageTitle', { cityName: localizedCityName, countryName: localizedCountryName })}
        description={overviewParagraph}
        icon={
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`/city-icons/${city}.svg`} width={72} height={72} alt={`${localizedCityName} icon`} />
        }
      />

      {/* Live clock */}
      <Section top="clamp(8px,2vw,24px)">
        <div className={cn(cardClass, 'overflow-hidden')}>
          <div className="p-[clamp(24px,3.4vw,44px)]">
            <div className={cn(monoLabel, 'flex flex-wrap items-center gap-x-3 gap-y-1')}>
              <span className="tnum text-ink">{offsetString}</span>
              <span aria-hidden="true" className="opacity-45">/</span>
              <span>{dstInfo.currentAbbr}</span>
              <span aria-hidden="true" className="opacity-45">/</span>
              <span>{cityInfo.timezone}</span>
              <span className="flex-1" />
              <button
                type="button"
                disabled={!currentTime}
                onClick={() => currentTime && setIsFullscreen(true)}
                className={copyBtn}
                title={t('enterFullscreen')}
                aria-label={t('enterFullscreen')}
              >
                <Maximize2 className="size-4" />
              </button>
            </div>
            <div
              className="tnum mt-4 cursor-pointer whitespace-nowrap font-mono text-[clamp(56px,13vw,176px)] font-light leading-none tracking-[-0.055em]"
              onClick={() => currentTime && setIsFullscreen(true)}
              title={t('enterFullscreen')}
              suppressHydrationWarning
            >
              <time dateTime={currentTime?.toISOString()}>{hm}<span className="text-brand">{ss}</span></time>
            </div>
            <div className="mt-[22px] flex h-[30px] items-end justify-between" aria-hidden="true">
              {Array.from({ length: 60 }, (_, i) => {
                const sec = currentTime?.getUTCSeconds() ?? -1
                return (
                  <span
                    key={i}
                    className={cn('block w-0.5 rounded-[1px]', i === sec ? 'bg-brand' : i < sec ? 'bg-ink' : 'bg-tick')}
                    style={{ height: i === sec ? 30 : i % 15 === 0 ? 22 : i % 5 === 0 ? 16 : 10 }}
                  />
                )
              })}
            </div>
            <div className="mt-[30px]" suppressHydrationWarning>
              <Eyebrow>
                {currentTime?.toLocaleDateString(getLocaleCode(locale), { timeZone: cityInfo.timezone, weekday: 'long' }) ?? dstInfo.currentLongName}
              </Eyebrow>
              <div className="mt-2 text-[clamp(28px,4vw,48px)] font-medium leading-[1.05] tracking-[-0.035em]">
                {formattedDate ?? `${dstInfo.currentAbbr} · ${dstInfo.currentOffsetLabel}`}
              </div>
            </div>
          </div>
          <div className="px-[clamp(24px,3.4vw,44px)] pb-[clamp(24px,3.4vw,44px)]">
            <div
              className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line"
              style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,300px),1fr))' }}
            >
              {readouts.map((r) => (
                <div key={r.key} className="flex min-w-0 items-center justify-between gap-3 bg-surface px-[22px] py-[18px]">
                  <div className="min-w-0">
                    <div className={monoLabel}>{r.label}</div>
                    <p className="tnum m-0 mt-1.5 break-words font-mono text-[15px]" suppressHydrationWarning>{r.value}</p>
                  </div>
                  <button
                    type="button"
                    disabled={!currentTime}
                    onClick={() => copyToClipboard(r.value, r.key)}
                    className={copyBtn}
                    title={t('copyToClipboard')}
                    aria-label={t('copyToClipboard')}
                  >
                    {copyIcon(r.key)}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Section>

      {/* Sun & Astronomy + Daylight Saving Time + Working hours */}
      <Section top="14px">
        <div className="grid gap-3.5" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,460px),1fr))' }}>
          <div className={cn(cardClass, 'min-w-0 rounded-[18px] px-[26px] pb-[26px] pt-6')}>
            <div className="flex items-baseline justify-between gap-3">
              <h2 className={cardTitle}>{tHome('sections.sunriseSunset')}</h2>
              {solarTimes?.dayLengthDeltaSeconds != null && (
                <span className={monoLabel}>
                  {t('sun.vsYesterday', { delta: formatDayLengthDelta(solarTimes.dayLengthDeltaSeconds) })}
                </span>
              )}
            </div>
            {solarTimes ? (
              <>
                {solarTimes.riseMin != null && solarTimes.setMin != null && (
                  <>
                    <div className="relative mt-6 h-2.5 rounded-full bg-night" aria-hidden="true">
                      <div
                        className="absolute top-0 h-full rounded-full bg-day"
                        style={{
                          left: `${(solarTimes.riseMin / 1440) * 100}%`,
                          width: `${Math.max(0, (solarTimes.setMin - solarTimes.riseMin) / 14.4)}%`,
                        }}
                      />
                      {currentTime && (
                        <div
                          className="absolute -top-1 h-[18px] w-0.5 rounded-sm bg-brand"
                          style={{ left: `${((cityHour * 60 + cityMinute) / 1440) * 100}%` }}
                        />
                      )}
                    </div>
                    <div className="tnum mt-2 flex justify-between font-mono text-[10.5px] text-subtle" aria-hidden="true">
                      <span>00</span><span>06</span><span>12</span><span>18</span><span>24</span>
                    </div>
                  </>
                )}
                <div className="mt-5 grid grid-cols-3 overflow-hidden rounded-2xl border border-line">
                  {[
                    [tHome('labels.sunrise'), solarTimes.sunrise],
                    [tHome('labels.sunset'), solarTimes.sunset],
                    [t('sun.dayLength'), solarTimes.dayLength],
                  ].map(([label, value]) => (
                    <div key={String(label)} className="min-w-0 border-l border-line px-4 py-4 first:border-l-0">
                      <div className={monoLabel}>{label}</div>
                      <div className="tnum mt-2 font-mono text-[clamp(20px,2.4vw,28px)] font-light tracking-[-0.03em]">
                        {value ?? '—'}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl border border-line bg-paper/50 px-4 py-3 text-xs">
                  <div>
                    <div className={monoLabel}>{t('sun.dawn')}</div>
                    <div className="tnum mt-1 font-mono text-sm text-ink">{solarTimes.dawn ?? '—'}</div>
                  </div>
                  <div>
                    <div className={monoLabel}>{t('sun.solarNoon')}</div>
                    <div className="tnum mt-1 font-mono text-sm text-ink">{solarTimes.solarNoon ?? '—'}</div>
                  </div>
                  <div>
                    <div className={monoLabel}>{t('sun.dusk')}</div>
                    <div className="tnum mt-1 font-mono text-sm text-ink">{solarTimes.dusk ?? '—'}</div>
                  </div>
                </div>
                {solarSentence && <p className="m-0 mt-4 text-sm leading-relaxed text-subtle">{solarSentence}</p>}
              </>
            ) : (
              <p className="m-0 mt-5 text-sm text-subtle">—</p>
            )}
          </div>

          <div className="flex min-w-0 flex-col gap-3.5">
            {/* DST Card */}
            <div className={cn(cardClass, 'min-w-0 rounded-[18px] p-[22px]')}>
              <div className="flex items-baseline justify-between gap-3">
                <h2 className={cardTitle}>{t('dst.title')}</h2>
                <span
                  className={cn(
                    'rounded-full border px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-[.08em]',
                    dstInfo.isDstActive ? 'border-ok text-ok' : 'border-line2 text-subtle',
                  )}
                >
                  {dstInfo.observesDst
                    ? dstInfo.isDstActive
                      ? t('dst.activeNow')
                      : t('dst.standardNow')
                    : t('dst.notObserved')}
                </span>
              </div>

              {dstInfo.observesDst && dstInfo.dstOffsetLabel && dstInfo.dstAbbr ? (
                <>
                  <div className="mt-4 grid grid-cols-2 gap-2.5">
                    <div className="rounded-xl border border-line bg-paper/50 px-3.5 py-2.5">
                      <div className={monoLabel}>{t('dst.standardTime')}</div>
                      <div className="tnum mt-1 font-mono text-sm font-medium text-ink">
                        {dstInfo.standardAbbr} ({dstInfo.standardOffsetLabel})
                      </div>
                    </div>
                    <div className="rounded-xl border border-line bg-paper/50 px-3.5 py-2.5">
                      <div className={monoLabel}>{t('dst.daylightTime')}</div>
                      <div className="tnum mt-1 font-mono text-sm font-medium text-ink">
                        {dstInfo.dstAbbr} ({dstInfo.dstOffsetLabel})
                      </div>
                    </div>
                  </div>
                  {dstInfo.nextTransition && (
                    <div className="mt-3.5 rounded-xl border border-line px-3.5 py-3 text-sm">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className={monoLabel}>{t('dst.nextChange')}</span>
                        <span className="font-mono text-xs text-brand">
                          {t('dst.inDays', { days: dstInfo.nextTransition.daysUntil })}
                        </span>
                      </div>
                      <div className="mt-1 font-medium text-ink">{dstInfo.nextTransition.formattedDate}</div>
                      <div className="mt-0.5 text-xs text-subtle">
                        {dstInfo.nextTransition.direction === 'forward'
                          ? t('dst.springForward', {
                              from: dstInfo.nextTransition.fromOffset,
                              to: dstInfo.nextTransition.toOffset,
                            })
                          : t('dst.fallBack', {
                              from: dstInfo.nextTransition.fromOffset,
                              to: dstInfo.nextTransition.toOffset,
                            })}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <p className="m-0 mt-4 text-sm leading-relaxed text-subtle">
                  {t('dst.noDstNote', {
                    cityName: localizedCityName,
                    offset: dstInfo.standardOffsetLabel,
                    abbr: dstInfo.standardAbbr,
                  })}
                </p>
              )}
            </div>

            {/* Working Hours Card */}
            <div className={cn(cardClass, 'min-w-0 flex-1 rounded-[18px] p-[22px]')}>
              <div className="flex items-baseline justify-between gap-3">
                <h2 className={cardTitle}>{t('workingHours.title')}</h2>
                <span
                  className={cn(
                    'rounded-full border px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-[.08em]',
                    isWithinBusinessHours ? 'border-ok text-ok' : 'border-line2 text-subtle',
                  )}
                >
                  {currentTime ? (isWithinBusinessHours ? t('workingHours.inBusiness') : t('workingHours.outOfBusiness')) : '09:00–18:00'}
                </span>
              </div>
              <div className="relative mt-5" aria-hidden="true">
                <div className="flex h-7 gap-0.5">
                  {Array.from({ length: 24 }, (_, h) => (
                    <div
                      key={h}
                      className={cn('flex-1 rounded-[3px]', h >= businessStartHour && h < businessEndHour ? 'bg-ink' : 'bg-line')}
                    />
                  ))}
                </div>
                {currentTime && (
                  <div
                    className="absolute -top-1 h-9 w-0.5 rounded-sm bg-brand"
                    style={{ left: `${((cityHour * 60 + cityMinute) / 1440) * 100}%` }}
                  />
                )}
              </div>
              <div className="tnum mt-2 flex justify-between font-mono text-[10.5px] text-subtle" aria-hidden="true">
                <span>00</span><span>06</span><span>12</span><span>18</span><span>24</span>
              </div>
              <p className="m-0 mt-4 text-sm text-subtle">{t('workingHours.approximate')}</p>
            </div>
          </div>
        </div>
      </Section>

      {/* Time comparison + direct links to /time-difference */}
      <Section>
        <SectionHeading title={t('timeComparisonSection.title')} />
        {hubCards.length === 0 ? (
          <p className="m-0 text-sm text-subtle">{t('timeComparisonSection.unavailable')}</p>
        ) : (
          <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(min(100%,220px),1fr))' }}>
            {hubCards.map((item) => {
              const cls = cn(
                'flex min-w-0 flex-col justify-between gap-3 rounded-xl border px-4 py-3.5',
                item.night ? 'border-night bg-night text-[#ECECE8]' : 'border-line bg-surface text-ink',
              )
              const mutedText = item.night ? 'text-[rgba(236,236,232,.6)]' : 'text-subtle'

              if (item.key === 'local') {
                return (
                  <div key={item.key} className={cls}>
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="min-w-0 truncate text-sm font-medium">{item.label}</span>
                      <span className={cn('shrink-0 font-mono text-[11.5px]', mutedText)}>{item.diffLabel}</span>
                    </div>
                    <div className="tnum font-mono text-[30px] font-light leading-none tracking-[-0.05em]" suppressHydrationWarning>
                      {item.timeLabel}
                    </div>
                  </div>
                )
              }

              return (
                <div key={item.key} className={cls}>
                  <Link
                    href={getLocalePath(`/cities/${item.key}`, locale)}
                    className="block transition-opacity hover:opacity-80"
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="min-w-0 truncate text-sm font-medium">{item.label}</span>
                      <span className={cn('shrink-0 font-mono text-[11.5px]', mutedText)}>{item.diffLabel}</span>
                    </div>
                    <div className="tnum mt-2.5 font-mono text-[28px] font-light leading-none tracking-[-0.05em]" suppressHydrationWarning>
                      {item.timeLabel}
                    </div>
                  </Link>
                  {item.pairSlug && (
                    <div className={cn('flex items-center justify-between gap-2 border-t pt-2 text-[11.5px]', item.night ? 'border-white/15' : 'border-line')}>
                      <span className={mutedText}>
                        {item.overlapHours && item.overlapHours > 0
                          ? t('timeComparisonSection.overlapHours', { hours: item.overlapHours })
                          : t('timeComparisonSection.noOverlap')}
                      </span>
                      <Link
                        href={getLocalePath(`/time-difference/${item.pairSlug}`, locale)}
                        className="inline-flex shrink-0 items-center gap-1 font-medium hover:underline"
                        title={t('timeComparisonSection.compareLink', { cityA: localizedCityName, cityB: item.label })}
                      >
                        <span>vs</span>
                        <ArrowRight className="size-3" />
                      </Link>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </Section>

      {/* Holidays + developer snippet */}
      <Section>
        <div className="grid items-stretch gap-3.5" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,460px),1fr))' }}>
          <div className={cn(cardClass, 'min-w-0 overflow-hidden rounded-[18px]')}>
            <div className="flex items-baseline justify-between gap-3 px-6 pb-3.5 pt-[22px]">
              <h2 className={cardTitle}>{t('upcomingHolidays.title')}</h2>
              {holidayCountryCode && (
                <Link
                  href={`/holidays/${holidayCountryCode.toLowerCase()}`}
                  className="text-[13px] text-subtle transition-colors hover:text-ink"
                  title={`${t('upcomingHolidays.title')} - ${localizedCountryName}`}
                >
                  {t('upcomingHolidays.all')} →
                </Link>
              )}
            </div>
            {!holidayCountryCode ? (
              <p className="m-0 border-t border-line px-[22px] py-4 text-sm text-subtle">
                {t('upcomingHolidays.noDataForCountry', { country: localizedCountryName })}
              </p>
            ) : upcomingHolidays.length === 0 ? (
              <p className="m-0 border-t border-line px-[22px] py-4 text-sm text-subtle">{t('upcomingHolidays.none')}</p>
            ) : (
              <ul className="m-0 list-none p-0">
                {upcomingHolidays.map((holiday, index) => {
                  const body = (
                    <>
                      <div className="w-12 shrink-0 text-center">
                        <div className="tnum font-mono text-2xl font-light leading-none tracking-[-0.04em]">{holiday.day}</div>
                        <div className="mt-1 font-mono text-[10.5px] uppercase tracking-[.08em] text-subtle">{holiday.month}</div>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[15px] font-medium">{holiday.name}</div>
                        <div className="mt-0.5 text-[13px] text-subtle first-letter:uppercase">{holiday.rel}</div>
                      </div>
                      {holiday.slug && <span aria-hidden="true" className="text-subtle">→</span>}
                    </>
                  )
                  const cls = 'flex items-center gap-4 border-t border-line px-6 py-3.5'
                  return (
                    <li key={`${holiday.name}-${holiday.day}-${holiday.month}-${index}`}>
                      {holiday.slug ? (
                        <Link href={holiday.slug} className={cn(cls, 'transition-colors hover:bg-paper')} title={`${holiday.name} countdown`}>
                          {body}
                        </Link>
                      ) : (
                        <div className={cls}>{body}</div>
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
          </div>

          <div className={cn(cardClass, 'flex min-w-0 flex-col rounded-[18px] px-6 pb-6 pt-[22px]')}>
            <div className="flex items-center justify-between gap-3">
              <h2 className={cardTitle}>{t('developerSnippet.title')}</h2>
              <button
                type="button"
                onClick={() => copyToClipboard(snippet, 'dev-snippet')}
                className="inline-flex size-[34px] items-center justify-center rounded-lg text-subtle transition-colors hover:bg-paper hover:text-ink"
                title={t('copyToClipboard')}
                aria-label={t('copyToClipboard')}
              >
                {copyIcon('dev-snippet')}
              </button>
            </div>
            <p className="m-0 mb-4 mt-1.5 text-sm text-subtle">{t('developerSnippet.description')}</p>
            <pre className="m-0 flex-1 overflow-auto whitespace-pre rounded-xl bg-foot px-5 py-[18px] text-left font-mono text-[13px] leading-[1.7] text-foot-ink">
              <code>{snippet}</code>
            </pre>
          </div>
        </div>
      </Section>

      {/* City Information */}
      <Section>
        <SectionHeading title={t('cityInfo')} description={t('timezoneInfo')} />
        <div className={cn(cardClass, 'rounded-[18px] px-[26px] pb-3 pt-2.5')}>
          <div className="cl">
            <div className="flex items-baseline justify-between gap-6 border-t border-line py-3.5 first:border-t-0">
              <span className="text-sm text-subtle">{t('country')}</span>
              <span className="min-w-0 break-words text-right font-mono text-sm">{localizedCountryName}</span>
            </div>
            <div className="flex items-baseline justify-between gap-6 border-t border-line py-3.5">
              <span className="text-sm text-subtle">{t('timezone')}</span>
              <span className="min-w-0 break-words text-right font-mono text-sm">
                {relations.hasIanaPage ? (
                  <Link
                    href={getLocalePath(`/iana-timezones/${encodeURIComponent(cityInfo.timezone)}`, locale)}
                    className="underline decoration-line2 underline-offset-4 transition-colors hover:text-brand"
                    title={t('related.viewTimezone')}
                  >
                    {cityInfo.timezone}
                  </Link>
                ) : (
                  cityInfo.timezone
                )}
                {' · '}
                {dstInfo.currentAbbr} ({dstInfo.currentOffsetLabel})
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-6 border-t border-line py-3.5">
              <span className="text-sm text-subtle">{t('dst.title')}</span>
              <span className="min-w-0 break-words text-right font-mono text-sm">
                {dstInfo.observesDst ? t('dst.observed') : t('dst.notObserved')}
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-6 border-t border-line py-3.5">
              <span className="text-sm text-subtle">{t('coordinates')}</span>
              <span className="min-w-0 break-words text-right font-mono text-sm">{cityInfo.coordinates}</span>
            </div>
            <div className="flex items-baseline justify-between gap-6 border-t border-line py-3.5">
              <span className="text-sm text-subtle">{t('population')}</span>
              <span className="min-w-0 break-words text-right font-mono text-sm">{cityInfo.population}</span>
            </div>
          </div>
        </div>
      </Section>

      {/* Related Cities (Same Country / Nearby / Same Timezone) */}
      {(relations.sameCountry.length > 0 || relations.nearby.length > 0 || relations.sameTimezone.length > 0) && (
        <Section>
          <SectionHeading title={t('related.title')} description={t('related.description')} />
          <div className="grid gap-3.5" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,300px),1fr))' }}>
            {renderRelatedGroup(t('related.sameCountry', { country: localizedCountryName }), relations.sameCountry)}
            {renderRelatedGroup(t('related.nearby'), relations.nearby, true)}
            {renderRelatedGroup(t('related.sameTimezone', { offset: dstInfo.currentOffsetLabel }), relations.sameTimezone)}
          </div>
        </Section>
      )}

      {/* FAQ (SSR rendered!) */}
      <Faq
        title={t('faq')}
        items={faqs.map((f) => ({ q: f.question, a: <p className="m-0">{f.answer}</p> }))}
      />

      {/* Language Links */}
      <Section className="pb-[clamp(56px,8vw,96px)]">
        <h2 className={cn(monoLabel, 'mb-4')}>
          {t('related.otherLanguages')}
        </h2>
        <div className="flex flex-wrap gap-2">
          {LANGUAGE_OPTIONS.map(({ code: loc, name }) => (
            <Link
              key={loc}
              href={getLocalePath(`/cities/${city}`, loc)}
              className={cn(
                'inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm transition-colors',
                locale === loc ? 'border-ink bg-ink text-paper' : 'border-line bg-surface text-ink hover:border-ink',
              )}
              title={translations[loc]}
              hrefLang={loc}
            >
              {translations[loc]}
              <span className="text-xs opacity-60">({name})</span>
            </Link>
          ))}
        </div>
      </Section>

      {/* City banner (same artwork as the OG image) */}
      <Section top="clamp(8px,2vw,24px)">
        <div className="overflow-hidden rounded-2xl border border-line leading-[0]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/og/cities/${city}.png`}
            width={1200}
            height={630}
            loading="lazy"
            alt={`Current time in ${localizedCityName}, ${localizedCountryName}`}
            className="block h-auto w-full"
          />
        </div>
      </Section>

      {/* Google AdSense Advertisement */}
      <Section top="clamp(24px,3vw,40px)">
        <AdSlot />
      </Section>

      {isFullscreen && formattedTime && (
        <FullscreenTime
          time={formattedTime}
          isFullscreen={isFullscreen}
          onClose={() => setIsFullscreen(false)}
        />
      )}
    </div>
  )
}
