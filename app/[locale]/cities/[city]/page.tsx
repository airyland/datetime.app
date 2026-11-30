import { notFound } from 'next/navigation'
import { setRequestLocale, getTranslations } from 'next-intl/server'
import { SUPPORTED_LOCALES } from '@/lib/locales'
import { citiesData } from './metadata'
import CityPageClient from './city-page-client'
import { BreadcrumbJsonLd } from '@/components/breadcrumb-jsonld'
import { localeUrl } from '@/lib/seo'

export const revalidate = 3600

// Generate supported city/locale combinations on first request.
export function generateStaticParams() {
  return []
}

export default async function CityPage({ params }: {
  params: Promise<{ city: string; locale: string }>
}) {
  const { city, locale } = await params
  if (!SUPPORTED_LOCALES.some(supported => supported === locale) || !Object.hasOwn(citiesData, city)) {
    notFound()
  }
  setRequestLocale(locale)
  const cityInfo = citiesData[city as keyof typeof citiesData]
  const t = await getTranslations({ locale, namespace: 'cities' })
  let cityName = cityInfo.name
  try {
    cityName = t(`cityNames.${city}`)
  } catch {
    cityName = cityInfo.name
  }

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: localeUrl(locale) },
          { name: cityName, url: localeUrl(locale, `cities/${city}`) },
        ]}
      />
      <CityPageClient key={locale + '/' + city} city={city} locale={locale} />
    </>
  )
}
