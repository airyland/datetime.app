import { notFound } from 'next/navigation'
import { setRequestLocale, getTranslations } from 'next-intl/server'
import { SUPPORTED_LOCALES } from '@/lib/locales'
import { citiesData } from './metadata'
import CityPageClient, { type CityServerData, type SimplifiedHoliday } from './city-page-client'
import { BreadcrumbJsonLd } from '@/components/breadcrumb-jsonld'
import { localeUrl } from '@/lib/seo'
import {
  COUNTRY_CODE_MAP,
  type CitySlug,
  getCityRelations,
  getDstInfo,
  getHolidayLanguage,
  getLocaleCode,
  getSolarTimes,
  parseCoordinates,
} from '@/lib/city-seo'
import { getHolidays } from '@/lib/server/holidays'
import { countdownSlugFor } from '@/lib/countdown'

export const revalidate = 3600

// Generate supported city/locale combinations on first request.
export function generateStaticParams() {
  return []
}

async function loadUpcomingHolidays(
  countryCode: string | undefined,
  timezone: string,
  locale: string,
  now: Date,
): Promise<SimplifiedHoliday[]> {
  if (!countryCode) return []
  try {
    const localParts = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
    }).formatToParts(now)
    const year = Number(localParts.find((p) => p.type === 'year')?.value)
    const month = Number(localParts.find((p) => p.type === 'month')?.value)
    const day = Number(localParts.find((p) => p.type === 'day')?.value)
    const today = Date.UTC(year, month - 1, day)

    const language = getHolidayLanguage(locale)
    const currentYearHolidays = await getHolidays({ country: countryCode, year, language })
    const code = getLocaleCode(locale)

    const parseHoliday = (holiday: (typeof currentYearHolidays)[number]) => {
      const [y, m, d] = String(holiday.date ?? holiday.start).slice(0, 10).split('-').map(Number)
      return { name: holiday.name, y, m, d, utcDay: Date.UTC(y, m - 1, d) }
    }

    let upcoming = currentYearHolidays.map(parseHoliday).filter((h) => h.utcDay >= today)

    // Near year-end (e.g. late December), pull next year's holidays so the list stays populated
    if (upcoming.length < 4) {
      try {
        const nextYearHolidays = await getHolidays({ country: countryCode, year: year + 1, language })
        upcoming = [...upcoming, ...nextYearHolidays.map(parseHoliday).filter((h) => h.utcDay >= today)]
      } catch {
        // Keep current year holidays if next year fails
      }
    }

    const seen = new Set<string>()
    return upcoming
      .sort((a, b) => a.utcDay - b.utcDay)
      .filter((h) => {
        const key = `${h.y}-${h.m}-${h.d}-${h.name}`
        if (seen.has(key)) return false
        seen.add(key)
        return true
      })
      .slice(0, 4)
      .map(({ name, y, m, d, utcDay }) => {
        const refDate = new Date(Date.UTC(y, m - 1, d))
        const countdownSlug = countdownSlugFor(name, new Date(y, m - 1, d))
        return {
          name,
          day: String(d),
          month: refDate.toLocaleDateString(code, { month: 'short', timeZone: 'UTC' }),
          rel: new Intl.RelativeTimeFormat(code, { numeric: 'auto' }).format(
            Math.round((utcDay - today) / 864e5),
            'day',
          ),
          slug: countdownSlug
            ? `/countdown/${countdownSlug}`
            : `/countdown/h?c=${countryCode}&n=${encodeURIComponent(name)}&d=${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
        }
      })
  } catch {
    return []
  }
}

export default async function CityPage({ params }: {
  params: Promise<{ city: string; locale: string }>
}) {
  const { city, locale } = await params
  if (!SUPPORTED_LOCALES.some(supported => supported === locale) || !Object.hasOwn(citiesData, city)) {
    notFound()
  }
  setRequestLocale(locale)
  const citySlug = city as CitySlug
  const cityInfo = citiesData[citySlug]
  const t = await getTranslations({ locale, namespace: 'cities' })

  const getLocalizedCityName = (key: string, fallback: string) => {
    try {
      return t(`cityNames.${key}`)
    } catch {
      return fallback
    }
  }
  const getLocalizedCountryName = (countryName: string) => {
    try {
      return t(`countryNames.${countryName}`)
    } catch {
      return countryName
    }
  }

  const cityName = getLocalizedCityName(citySlug, cityInfo.name)
  const countryName = getLocalizedCountryName(cityInfo.country)
  const now = new Date()

  const dstInfo = getDstInfo(cityInfo.timezone, now, locale)
  const solarTimes = getSolarTimes(cityInfo.coordinates, cityInfo.timezone, now, locale)
  const relations = getCityRelations(citySlug, now)
  const holidayCountryCode = COUNTRY_CODE_MAP[cityInfo.country]
  const upcomingHolidays = await loadUpcomingHolidays(holidayCountryCode, cityInfo.timezone, locale, now)

  const hubSummary = relations.hubComparisons
    .slice(0, 4)
    .map((hub) => {
      const hubInfo = citiesData[hub.slug as CitySlug]
      const hubLabel = getLocalizedCityName(hub.slug, hubInfo.name)
      return `${hubLabel} (${hub.diffLabel})`
    })
    .join(' • ')

  const faqs: { question: string; answer: string }[] = [
    {
      question: t('faqQuestions.currentTime', { cityName }),
      answer: t('faqAnswers.currentTimeStable', {
        cityName,
        country: countryName,
        timezone: cityInfo.timezone,
        longName: dstInfo.currentLongName,
        abbr: dstInfo.currentAbbr,
        offset: dstInfo.currentOffsetLabel,
      }),
    },
    {
      question: t('faqQuestions.utcDifference', { cityName }),
      answer: t('faqAnswers.utcDifference', {
        cityName,
        timezone: cityInfo.timezone,
        offset: dstInfo.currentOffsetMinutes / 60,
      }),
    },
    {
      question: t('faqQuestions.daylightSaving', { cityName }),
      answer: dstInfo.observesDst && dstInfo.dstAbbr && dstInfo.dstOffsetLabel && dstInfo.nextTransition
        ? t('faqAnswers.daylightSavingObserved', {
            cityName,
            standardAbbr: dstInfo.standardAbbr,
            standardOffset: dstInfo.standardOffsetLabel,
            dstAbbr: dstInfo.dstAbbr,
            dstOffset: dstInfo.dstOffsetLabel,
            nextDate: dstInfo.nextTransition.formattedDate,
          })
        : t('faqAnswers.daylightSavingNotObserved', {
            cityName,
            standardAbbr: dstInfo.standardAbbr,
            standardOffset: dstInfo.standardOffsetLabel,
          }),
    },
  ]

  if (solarTimes?.sunrise && solarTimes?.sunset && solarTimes?.solarNoon && solarTimes?.dayLength) {
    faqs.push({
      question: t('faqQuestions.sunriseSunset', { cityName }),
      answer: t('faqAnswers.sunriseSunset', {
        cityName,
        sunrise: solarTimes.sunrise,
        solarNoon: solarTimes.solarNoon,
        sunset: solarTimes.sunset,
        dayLength: solarTimes.dayLength,
      }),
    })
  }

  if (hubSummary) {
    faqs.push({
      question: t('faqQuestions.timeComparison', { cityName }),
      answer: t('faqAnswers.timeComparison', {
        cityName,
        comparison: hubSummary,
      }),
    })
  }

  const coords = parseCoordinates(cityInfo.coordinates)
  const pageUrl = localeUrl(locale, `cities/${city}`)

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  }

  const placeJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'City',
    name: cityName,
    url: pageUrl,
    containedInPlace: {
      '@type': 'Country',
      name: countryName,
    },
    ...(coords
      ? {
          geo: {
            '@type': 'GeoCoordinates',
            latitude: coords.lat,
            longitude: coords.lon,
          },
        }
      : {}),
  }

  const serverData: CityServerData = {
    dstInfo,
    solarTimes,
    relations,
    upcomingHolidays,
    holidayCountryCode: holidayCountryCode ?? null,
    faqs,
  }

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: localeUrl(locale) },
          { name: t('citiesBreadcrumb'), url: localeUrl(locale, 'cities') },
          { name: cityName, url: pageUrl },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(placeJsonLd).replace(/</g, '\\u003c') }}
      />
      <CityPageClient key={locale + '/' + city} city={city} locale={locale} serverData={serverData} />
    </>
  )
}
