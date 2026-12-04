import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { SUPPORTED_LOCALES } from '@/lib/locales'
import { OG_IMAGES, TWITTER_IMAGES, localeUrl, pageAlternates } from '@/lib/seo'
import { BreadcrumbJsonLd } from '@/components/breadcrumb-jsonld'
import { citiesData } from './[city]/metadata'
import { type CityRegion, getCityRegion, getTimezoneSnapshot } from '@/lib/city-seo'
import CitiesIndexClient, { type CityDirectoryItem } from './cities-index-client'

export const revalidate = 3600

export function generateStaticParams() {
  return SUPPORTED_LOCALES.map((locale) => ({ locale }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  if (!SUPPORTED_LOCALES.some((supported) => supported === locale)) {
    return {}
  }
  const t = await getTranslations({ locale, namespace: 'cities.directory' })
  const count = Object.keys(citiesData).length
  const title = t('metaTitle')
  const description = t('metaDescription', { count })
  const path = 'cities'

  return {
    title,
    description,
    alternates: pageAlternates(path, locale),
    openGraph: {
      title,
      description,
      type: 'website',
      url: localeUrl(locale, path),
      images: OG_IMAGES,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: TWITTER_IMAGES,
    },
  }
}

export default async function CitiesIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!SUPPORTED_LOCALES.some((supported) => supported === locale)) {
    notFound()
  }
  setRequestLocale(locale)

  const t = await getTranslations({ locale, namespace: 'cities' })
  const now = new Date()

  const tzSnapCache = new Map<string, ReturnType<typeof getTimezoneSnapshot>>()
  const getSnap = (tz: string) => {
    let snap = tzSnapCache.get(tz)
    if (!snap) {
      snap = getTimezoneSnapshot(tz, now)
      tzSnapCache.set(tz, snap)
    }
    return snap
  }

  const items: CityDirectoryItem[] = Object.entries(citiesData).map(([slug, info]) => {
    let localizedName = info.name
    try {
      localizedName = t(`cityNames.${slug}`)
    } catch {
      localizedName = info.name
    }
    let localizedCountry = info.country
    try {
      localizedCountry = t(`countryNames.${info.country}`)
    } catch {
      localizedCountry = info.country
    }
    const snap = getSnap(info.timezone)
    return {
      slug,
      name: localizedName,
      englishName: info.name,
      country: localizedCountry,
      englishCountry: info.country,
      timezone: info.timezone,
      abbr: snap.abbr,
      offsetLabel: snap.offsetLabel,
      region: getCityRegion(info) as CityRegion,
    }
  })

  const itemListJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: t('directory.title'),
    numberOfItems: items.length,
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: `${item.name}, ${item.country}`,
      url: localeUrl(locale, `cities/${item.slug}`),
    })),
  }

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: localeUrl(locale) },
          { name: t('citiesBreadcrumb'), url: localeUrl(locale, 'cities') },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd).replace(/</g, '\\u003c') }}
      />
      <CitiesIndexClient locale={locale} items={items} />
    </>
  )
}
