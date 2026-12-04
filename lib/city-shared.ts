export type CityRegion = 'North America' | 'South America' | 'Europe' | 'Asia' | 'Africa' | 'Oceania'

export interface DstTransition {
  dateIso: string
  formattedDate: string
  daysUntil: number
  direction: 'forward' | 'backward'
  fromOffset: string
  toOffset: string
  fromAbbr: string
  toAbbr: string
}

export interface CityDstInfo {
  observesDst: boolean
  isDstActive: boolean
  currentOffsetMinutes: number
  currentOffsetLabel: string
  currentAbbr: string
  currentLongName: string
  standardOffsetLabel: string
  standardAbbr: string
  dstOffsetLabel: string | null
  dstAbbr: string | null
  nextTransition: DstTransition | null
}

export interface SolarTimes {
  sunrise: string | null
  sunset: string | null
  solarNoon: string | null
  dawn: string | null
  dusk: string | null
  dayLength: string | null
  dayLengthMinutes: number | null
  dayLengthDeltaSeconds: number | null
  riseMin: number | null
  setMin: number | null
  polarState: 'normal' | 'midnight-sun' | 'polar-night'
}

export interface RelatedCityItem {
  slug: string
  name: string
  country: string
  timezone: string
  diffLabel: string
  distanceKm?: number
}

export interface HubComparisonItem {
  slug: string
  timezone: string
  diffMinutes: number
  diffLabel: string
  overlapHours: number
  pairSlug: string
}

export function getLocaleCode(locale: string): string {
  const localeMap: Record<string, string> = {
    'zh-hans': 'zh-CN',
    'zh-hant': 'zh-TW',
    en: 'en-US',
    ja: 'ja-JP',
    ko: 'ko-KR',
    ar: 'ar-SA',
    de: 'de-DE',
    es: 'es-ES',
    fr: 'fr-FR',
    hi: 'hi-IN',
    it: 'it-IT',
    pt: 'pt-BR',
    ru: 'ru-RU',
    tr: 'tr-TR',
  }
  return localeMap[locale] || 'en-US'
}

export function parseOffsetMinutes(offset: string): number {
  const match = /^(?:GMT|UTC)([+-])(\d+)(?::(\d+))?$/.exec(offset)
  if (!match) return 0
  const [, sign, hours, minutes = '0'] = match
  return (sign === '-' ? -1 : 1) * (Number(hours) * 60 + Number(minutes))
}
