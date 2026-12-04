import { citiesData } from '@/app/[locale]/cities/[city]/metadata'
import { ianaTimezones } from '@/lib/iana-timezones'
import {
  type CityDstInfo,
  type CityRegion,
  type DstTransition,
  type HubComparisonItem,
  type RelatedCityItem,
  type SolarTimes,
  getLocaleCode,
  parseOffsetMinutes,
} from '@/lib/city-shared'

export {
  type CityDstInfo,
  type CityRegion,
  type DstTransition,
  type HubComparisonItem,
  type RelatedCityItem,
  type SolarTimes,
  getLocaleCode,
  parseOffsetMinutes,
}

export type CitySlug = keyof typeof citiesData
export type CityInfo = (typeof citiesData)[CitySlug]

export const COUNTRY_CODE_MAP: Record<string, string> = {
  'United States': 'US',
  'Canada': 'CA',
  'Mexico': 'MX',
  'United Kingdom': 'GB',
  'France': 'FR',
  'Germany': 'DE',
  'Italy': 'IT',
  'Spain': 'ES',
  'Netherlands': 'NL',
  'Russia': 'RU',
  'Austria': 'AT',
  'Czech Republic': 'CZ',
  'Belgium': 'BE',
  'Switzerland': 'CH',
  'Sweden': 'SE',
  'Japan': 'JP',
  'China': 'CN',
  'Hong Kong': 'HK',
  'Singapore': 'SG',
  'South Korea': 'KR',
  'Thailand': 'TH',
  'India': 'IN',
  'United Arab Emirates': 'AE',
  'Taiwan': 'TW',
  'Malaysia': 'MY',
  'Australia': 'AU',
  'New Zealand': 'NZ',
  'Brazil': 'BR',
  'Argentina': 'AR',
  'Peru': 'PE',
  'Colombia': 'CO',
  'Chile': 'CL',
  'Egypt': 'EG',
  'South Africa': 'ZA',
  'Nigeria': 'NG',
  'Kenya': 'KE',
  'Morocco': 'MA',
  'Turkey': 'TR',
  'Israel': 'IL',
  'Saudi Arabia': 'SA',
  'Qatar': 'QA',
  'Kuwait': 'KW',
  'Cuba': 'CU',
  'Panama': 'PA',
  'Jamaica': 'JM',
  'Guatemala': 'GT',
  'Ireland': 'IE',
  'Portugal': 'PT',
  'Greece': 'GR',
  'Poland': 'PL',
  'Hungary': 'HU',
  'Denmark': 'DK',
  'Norway': 'NO',
  'Finland': 'FI',
  'Ukraine': 'UA',
  'Romania': 'RO',
  'Bulgaria': 'BG',
  'Serbia': 'RS',
  'Croatia': 'HR',
  'Iceland': 'IS',
  'Lithuania': 'LT',
  'Latvia': 'LV',
  'Estonia': 'EE',
  'Indonesia': 'ID',
  'Philippines': 'PH',
  'Vietnam': 'VN',
  'Pakistan': 'PK',
  'Bangladesh': 'BD',
  'Sri Lanka': 'LK',
  'Nepal': 'NP',
  'Uzbekistan': 'UZ',
  'Kazakhstan': 'KZ',
  'Macau': 'MO',
  'Mongolia': 'MN',
  'Myanmar': 'MM',
  'Cambodia': 'KH',
  'Azerbaijan': 'AZ',
  'Georgia': 'GE',
  'Armenia': 'AM',
  'Iran': 'IR',
  'Iraq': 'IQ',
  'Lebanon': 'LB',
  'Jordan': 'JO',
  'Papua New Guinea': 'PG',
  'Venezuela': 'VE',
  'Ecuador': 'EC',
  'Bolivia': 'BO',
  'Uruguay': 'UY',
  'Paraguay': 'PY',
  'Ethiopia': 'ET',
  'Ghana': 'GH',
  'Algeria': 'DZ',
  'Tunisia': 'TN',
  'Tanzania': 'TZ',
  'DR Congo': 'CD',
  'Angola': 'AO',
  'Senegal': 'SN',
  'Uganda': 'UG',
  'Zimbabwe': 'ZW',
  'Ivory Coast': 'CI',
}

export function getHolidayLanguage(locale: string): string {
  const map: Record<string, string> = {
    en: 'en',
    de: 'de',
    es: 'es',
    fr: 'fr',
    it: 'it',
    nl: 'nl',
    'zh-hans': 'zh',
    'zh-hant': 'zh',
    ja: 'ja',
    ko: 'ko',
    pt: 'pt',
    ru: 'ru',
    ar: 'ar',
    tr: 'tr',
  }
  return map[locale] || 'en'
}

export function parseCoordinates(coordinates: string): { lat: number; lon: number } | null {
  const parts = coordinates.split(',')
  if (parts.length !== 2) return null

  const parsePart = (part: string) => {
    const trimmed = part.trim()
    const value = parseFloat(trimmed)
    if (Number.isNaN(value)) return null
    const lastChar = trimmed.charAt(trimmed.length - 1).toUpperCase()
    const sign = lastChar === 'S' || lastChar === 'W' ? -1 : 1
    return value * sign
  }

  const lat = parsePart(parts[0])
  const lon = parsePart(parts[1])
  if (lat == null || lon == null) return null
  return { lat, lon }
}

export function formatUtcOffset(offsetMinutes: number): string {
  if (offsetMinutes === 0) return 'UTC+0'
  const sign = offsetMinutes > 0 ? '+' : '-'
  const abs = Math.abs(offsetMinutes)
  const h = Math.floor(abs / 60)
  const m = abs % 60
  return m === 0 ? `UTC${sign}${h}` : `UTC${sign}${h}:${String(m).padStart(2, '0')}`
}

export function formatDiffHours(diffMinutes: number): string {
  if (diffMinutes === 0) return '0h'
  const sign = diffMinutes > 0 ? '+' : '-'
  const abs = Math.abs(diffMinutes)
  const h = Math.floor(abs / 60)
  const m = abs % 60
  return m === 0 ? `${sign}${h}h` : `${sign}${h}h ${m}m`
}

export function getTimezoneSnapshot(timezone: string, date: Date): {
  offsetMinutes: number
  offsetLabel: string
  gmtOffset: string
  abbr: string
  longName: string
} {
  const offsetParts = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    timeZoneName: 'shortOffset',
  }).formatToParts(date)
  const gmtOffset = offsetParts.find((p) => p.type === 'timeZoneName')?.value ?? 'GMT'
  const offsetMinutes = parseOffsetMinutes(gmtOffset)
  const offsetLabel = formatUtcOffset(offsetMinutes)

  const shortParts = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    timeZoneName: 'short',
  }).formatToParts(date)
  const abbr = shortParts.find((p) => p.type === 'timeZoneName')?.value ?? offsetLabel

  const longParts = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    timeZoneName: 'long',
  }).formatToParts(date)
  const longName = longParts.find((p) => p.type === 'timeZoneName')?.value ?? timezone

  return { offsetMinutes, offsetLabel, gmtOffset, abbr, longName }
}

/**
 * Inspects IANA timezone rules via Intl.DateTimeFormat over the next 370 days to determine
 * whether the city observes upcoming DST transitions, current state, and the exact next clock change.
 */
export function getDstInfo(timezone: string, now: Date, locale: string): CityDstInfo {
  const current = getTimezoneSnapshot(timezone, now)

  // Scan the next 370 days to find any upcoming clock transition, then binary-search down to the hour.
  // Using forward transitions avoids false positives when a jurisdiction abolished DST earlier in the year.
  const dayMs = 86_400_000
  let nextTransition: DstTransition | null = null
  let altSnap: ReturnType<typeof getTimezoneSnapshot> | null = null

  let prevTime = now.getTime()
  let prevOffset = current.offsetMinutes
  for (let d = 1; d <= 370; d++) {
    const probeTime = now.getTime() + d * dayMs
    const probeOffset = getTimezoneSnapshot(timezone, new Date(probeTime)).offsetMinutes
    if (probeOffset !== prevOffset) {
      let lo = prevTime
      let hi = probeTime
      while (hi - lo > 3_600_000) {
        const mid = Math.floor((lo + hi) / 2)
        const midOffset = getTimezoneSnapshot(timezone, new Date(mid)).offsetMinutes
        if (midOffset === prevOffset) {
          lo = mid
        } else {
          hi = mid
        }
      }
      const beforeSnap = getTimezoneSnapshot(timezone, new Date(lo))
      const afterSnap = getTimezoneSnapshot(timezone, new Date(hi))
      altSnap = afterSnap
      const transitionDate = new Date(hi)
      const formattedDate = transitionDate.toLocaleDateString(getLocaleCode(locale), {
        timeZone: timezone,
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
      const daysUntil = Math.max(1, Math.round((hi - now.getTime()) / dayMs))
      nextTransition = {
        dateIso: transitionDate.toISOString(),
        formattedDate,
        daysUntil,
        direction: afterSnap.offsetMinutes > beforeSnap.offsetMinutes ? 'forward' : 'backward',
        fromOffset: beforeSnap.offsetLabel,
        toOffset: afterSnap.offsetLabel,
        fromAbbr: beforeSnap.abbr,
        toAbbr: afterSnap.abbr,
      }
      break
    }
    prevTime = probeTime
    prevOffset = probeOffset
  }

  const observesDst = nextTransition !== null && altSnap !== null
  const standardSnap =
    observesDst && altSnap && altSnap.offsetMinutes < current.offsetMinutes ? altSnap : current
  const dstSnap =
    observesDst && altSnap ? (altSnap.offsetMinutes > current.offsetMinutes ? altSnap : current) : null
  const isDstActive = observesDst && dstSnap !== null && current.offsetMinutes === dstSnap.offsetMinutes

  return {
    observesDst,
    isDstActive,
    currentOffsetMinutes: current.offsetMinutes,
    currentOffsetLabel: current.offsetLabel,
    currentAbbr: current.abbr,
    currentLongName: current.longName,
    standardOffsetLabel: standardSnap.offsetLabel,
    standardAbbr: standardSnap.abbr,
    dstOffsetLabel: dstSnap ? dstSnap.offsetLabel : null,
    dstAbbr: dstSnap ? dstSnap.abbr : null,
    nextTransition,
  }
}

const DEG2RAD = Math.PI / 180
const RAD2DEG = 180 / Math.PI

function julianDayFromYMD(year: number, month: number, day: number): number {
  let y = year
  let m = month
  if (m <= 2) {
    y -= 1
    m += 12
  }
  const A = Math.floor(y / 100)
  const B = 2 - A + Math.floor(A / 4)
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + B - 1524.5
}

/**
 * Pure NOAA solar equations for a given local calendar date (year, month, day),
 * latitude/longitude (degrees, N+/E+), and UTC offset in minutes.
 * Returns minutes from local midnight [0..1440].
 */
function computeSolarMinutesForDate(
  year: number,
  month: number,
  day: number,
  lat: number,
  lon: number,
  offsetMinutes: number,
): {
  solarNoonMin: number
  sunriseMin: number | null
  sunsetMin: number | null
  dawnMin: number | null
  duskMin: number | null
  polarState: 'normal' | 'midnight-sun' | 'polar-night'
} {
  // Evaluate at local solar noon (approx 12:00 local time -> UTC)
  const jd = julianDayFromYMD(year, month, day) + (0.5 - offsetMinutes / 1440)
  const T = (jd - 2451545.0) / 36525.0

  // Geometric mean longitude & anomaly of the sun (degrees)
  const L0 = (280.46646 + T * (36000.76983 + 0.0003032 * T)) % 360
  const M = 357.52911 + T * (35999.05029 - 0.0001537 * T)
  const e = 0.016708634 - T * (0.000042037 + 0.0000001267 * T)

  const C =
    Math.sin(M * DEG2RAD) * (1.914602 - T * (0.004817 + 0.000014 * T)) +
    Math.sin(2 * M * DEG2RAD) * (0.019993 - 0.000101 * T) +
    Math.sin(3 * M * DEG2RAD) * 0.000289

  const trueLong = L0 + C
  const omega = 125.04 - 1934.136 * T
  const lambda = trueLong - 0.00569 - 0.00478 * Math.sin(omega * DEG2RAD)

  const meanObliq = 23 + (26 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60) / 60
  const obliqCorr = meanObliq + 0.00256 * Math.cos(omega * DEG2RAD)

  const decl = Math.asin(Math.sin(obliqCorr * DEG2RAD) * Math.sin(lambda * DEG2RAD))
  const y = Math.tan((obliqCorr / 2) * DEG2RAD) ** 2

  const eqTime =
    4 *
    RAD2DEG *
    (y * Math.sin(2 * L0 * DEG2RAD) -
      2 * e * Math.sin(M * DEG2RAD) +
      4 * e * y * Math.sin(M * DEG2RAD) * Math.cos(2 * L0 * DEG2RAD) -
      0.5 * y * y * Math.sin(4 * L0 * DEG2RAD) -
      1.25 * e * e * Math.sin(2 * M * DEG2RAD))

  const solarNoonMin = 720 - 4 * lon - eqTime + offsetMinutes

  const hourAngleForZenith = (zenithDeg: number): { ha: number | null; state: 'normal' | 'midnight-sun' | 'polar-night' } => {
    const cosH =
      Math.cos(zenithDeg * DEG2RAD) / (Math.cos(lat * DEG2RAD) * Math.cos(decl)) -
      Math.tan(lat * DEG2RAD) * Math.tan(decl)
    if (cosH < -1) return { ha: null, state: 'midnight-sun' }
    if (cosH > 1) return { ha: null, state: 'polar-night' }
    return { ha: Math.acos(cosH) * RAD2DEG, state: 'normal' }
  }

  const sun = hourAngleForZenith(90.833)
  const civil = hourAngleForZenith(96.0)

  const sunriseMin = sun.ha != null ? solarNoonMin - sun.ha * 4 : null
  const sunsetMin = sun.ha != null ? solarNoonMin + sun.ha * 4 : null
  const dawnMin = civil.ha != null ? solarNoonMin - civil.ha * 4 : null
  const duskMin = civil.ha != null ? solarNoonMin + civil.ha * 4 : null

  return {
    solarNoonMin,
    sunriseMin,
    sunsetMin,
    dawnMin,
    duskMin,
    polarState: sun.state,
  }
}

function formatMinutesAsLocalTime(totalMinutes: number | null, locale: string): string | null {
  if (totalMinutes == null || !Number.isFinite(totalMinutes)) return null
  const normalized = ((Math.round(totalMinutes) % 1440) + 1440) % 1440
  const hours = Math.floor(normalized / 60)
  const minutes = normalized % 60
  const refDate = new Date(Date.UTC(2026, 0, 1, hours, minutes, 0))
  return refDate.toLocaleTimeString(getLocaleCode(locale), {
    timeZone: 'UTC',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function getSolarTimes(
  coordinates: string,
  timezone: string,
  now: Date,
  locale: string,
): SolarTimes | null {
  const coords = parseCoordinates(coordinates)
  if (!coords) return null

  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    timeZoneName: 'shortOffset',
  }).formatToParts(now)
  const year = Number(parts.find((p) => p.type === 'year')?.value)
  const month = Number(parts.find((p) => p.type === 'month')?.value)
  const day = Number(parts.find((p) => p.type === 'day')?.value)
  const offsetMinutes = parseOffsetMinutes(parts.find((p) => p.type === 'timeZoneName')?.value ?? 'GMT')

  const today = computeSolarMinutesForDate(year, month, day, coords.lat, coords.lon, offsetMinutes)

  // Compute yesterday's daylight length to show daily daylight change
  const yesterdayDate = new Date(Date.UTC(year, month - 1, day - 1))
  const yesterday = computeSolarMinutesForDate(
    yesterdayDate.getUTCFullYear(),
    yesterdayDate.getUTCMonth() + 1,
    yesterdayDate.getUTCDate(),
    coords.lat,
    coords.lon,
    offsetMinutes,
  )

  let dayLength: string | null = null
  let dayLengthMinutes: number | null = null
  let dayLengthDeltaSeconds: number | null = null

  if (today.sunriseMin != null && today.sunsetMin != null) {
    const lenMin = today.sunsetMin - today.sunriseMin
    dayLengthMinutes = Math.round(lenMin)
    const hours = Math.floor(dayLengthMinutes / 60)
    const mins = dayLengthMinutes % 60
    dayLength = `${hours}h ${mins}m`

    if (yesterday.sunriseMin != null && yesterday.sunsetMin != null) {
      const prevLenMin = yesterday.sunsetMin - yesterday.sunriseMin
      dayLengthDeltaSeconds = Math.round((lenMin - prevLenMin) * 60)
    }
  }

  const clampMin = (v: number | null) =>
    v == null ? null : Math.max(0, Math.min(1440, Math.round(v)))

  return {
    sunrise: formatMinutesAsLocalTime(today.sunriseMin, locale),
    sunset: formatMinutesAsLocalTime(today.sunsetMin, locale),
    solarNoon: formatMinutesAsLocalTime(today.solarNoonMin, locale),
    dawn: formatMinutesAsLocalTime(today.dawnMin, locale),
    dusk: formatMinutesAsLocalTime(today.duskMin, locale),
    dayLength,
    dayLengthMinutes,
    dayLengthDeltaSeconds,
    riseMin: clampMin(today.sunriseMin),
    setMin: clampMin(today.sunsetMin),
    polarState: today.polarState,
  }
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371
  const dLat = (lat2 - lat1) * DEG2RAD
  const dLon = (lon2 - lon1) * DEG2RAD
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * DEG2RAD) * Math.cos(lat2 * DEG2RAD) * Math.sin(dLon / 2) ** 2
  return Math.round(2 * R * Math.asin(Math.min(1, Math.sqrt(a))))
}

const MAJOR_HUB_SLUGS: CitySlug[] = [
  'new-york',
  'london',
  'tokyo',
  'paris',
  'dubai',
  'singapore',
  'sydney',
  'los-angeles',
]

/**
 * Counts how many whole hours in a 24h day both cities are within 09:00–18:00 local time.
 */
function countBusinessOverlapHours(offsetAMin: number, offsetBMin: number): number {
  let overlap = 0
  for (let utcH = 0; utcH < 24; utcH++) {
    const hA = (((utcH * 60 + offsetAMin) % 1440) + 1440) % 1440
    const hB = (((utcH * 60 + offsetBMin) % 1440) + 1440) % 1440
    if (hA >= 9 * 60 && hA < 18 * 60 && hB >= 9 * 60 && hB < 18 * 60) {
      overlap++
    }
  }
  return overlap
}

export function getCityRelations(citySlug: CitySlug, now: Date): {
  sameCountry: RelatedCityItem[]
  sameTimezone: RelatedCityItem[]
  nearby: RelatedCityItem[]
  hubComparisons: HubComparisonItem[]
  hasIanaPage: boolean
} {
  const current = citiesData[citySlug]
  const currentCoords = parseCoordinates(current.coordinates)
  const currentOffset = getTimezoneSnapshot(current.timezone, now).offsetMinutes

  const allEntries = Object.entries(citiesData) as [CitySlug, CityInfo][]

  // Cache offset by timezone so we only call Intl once per distinct timezone
  const tzOffsetCache = new Map<string, number>()
  const getOffset = (tz: string) => {
    let val = tzOffsetCache.get(tz)
    if (val === undefined) {
      val = getTimezoneSnapshot(tz, now).offsetMinutes
      tzOffsetCache.set(tz, val)
    }
    return val
  }

  const sameCountry: RelatedCityItem[] = []
  const sameTimezone: RelatedCityItem[] = []
  const nearbyCandidates: RelatedCityItem[] = []

  for (const [slug, info] of allEntries) {
    if (slug === citySlug) continue
    const otherOffset = getOffset(info.timezone)
    const diffLabel = formatDiffHours(otherOffset - currentOffset)

    if (info.country === current.country) {
      sameCountry.push({ slug, name: info.name, country: info.country, timezone: info.timezone, diffLabel })
    }
    if (info.timezone === current.timezone || otherOffset === currentOffset) {
      sameTimezone.push({ slug, name: info.name, country: info.country, timezone: info.timezone, diffLabel })
    }
    if (currentCoords) {
      const otherCoords = parseCoordinates(info.coordinates)
      if (otherCoords) {
        const distanceKm = haversineKm(currentCoords.lat, currentCoords.lon, otherCoords.lat, otherCoords.lon)
        nearbyCandidates.push({
          slug,
          name: info.name,
          country: info.country,
          timezone: info.timezone,
          diffLabel,
          distanceKm,
        })
      }
    }
  }

  nearbyCandidates.sort((a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity))

  // Prefer exact IANA match first in sameTimezone
  sameTimezone.sort((a, b) => {
    const aExact = a.timezone === current.timezone ? 0 : 1
    const bExact = b.timezone === current.timezone ? 0 : 1
    return aExact - bExact
  })

  const seenHubTimezones = new Set<string>([current.timezone])
  const hubComparisons: HubComparisonItem[] = []
  for (const hubSlug of MAJOR_HUB_SLUGS) {
    if (hubSlug === citySlug) continue
    const hubInfo = citiesData[hubSlug]
    if (!hubInfo || seenHubTimezones.has(hubInfo.timezone)) continue
    seenHubTimezones.add(hubInfo.timezone)
    const hubOffset = getOffset(hubInfo.timezone)
    const diffMinutes = hubOffset - currentOffset
    hubComparisons.push({
      slug: hubSlug,
      timezone: hubInfo.timezone,
      diffMinutes,
      diffLabel: formatDiffHours(diffMinutes),
      overlapHours: countBusinessOverlapHours(currentOffset, hubOffset),
      pairSlug: `${citySlug}-vs-${hubSlug}`,
    })
    if (hubComparisons.length >= 6) break
  }

  const hasIanaPage = ianaTimezones.some((tz) => tz.id === current.timezone)

  return {
    sameCountry: sameCountry.slice(0, 6),
    sameTimezone: sameTimezone.slice(0, 6),
    nearby: nearbyCandidates.slice(0, 6),
    hubComparisons,
    hasIanaPage,
  }
}

const REGION_BY_PREFIX: Record<string, CityRegion> = {
  Europe: 'Europe',
  Asia: 'Asia',
  Africa: 'Africa',
  Australia: 'Oceania',
  Pacific: 'Oceania',
  Atlantic: 'Europe',
}

const SOUTH_AMERICA_COUNTRIES = new Set([
  'Brazil',
  'Argentina',
  'Peru',
  'Colombia',
  'Chile',
  'Venezuela',
  'Ecuador',
  'Bolivia',
  'Uruguay',
  'Paraguay',
])

export function getCityRegion(city: CityInfo): CityRegion {
  if (city.timezone.startsWith('America/')) {
    return SOUTH_AMERICA_COUNTRIES.has(city.country) ? 'South America' : 'North America'
  }
  if (city.country === 'United States' && city.timezone.startsWith('Pacific/')) {
    return 'North America'
  }
  const prefix = city.timezone.split('/')[0]
  return REGION_BY_PREFIX[prefix] ?? 'Asia'
}
