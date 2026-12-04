import type { Metadata } from 'next'
import { citiesData } from './metadata'
import { getTranslations } from 'next-intl/server'
import { SITE_URL, localeUrl, pageAlternates } from '@/lib/seo'
import { getTimezoneSnapshot } from '@/lib/city-seo'

interface LayoutProps {
  params: Promise<{ city: string; locale: string }>;
  children: React.ReactNode;
}

export async function generateMetadata({ params: paramsPromise }: LayoutProps): Promise<Metadata> {
  const params = await paramsPromise
  const city = params.city;
  const locale = params.locale;
  if (!Object.hasOwn(citiesData, city)) {
    return {
      title: 'City Not Found | Datetime.app',
      robots: { index: false, follow: true },
    }
  }
  const cityInfo = citiesData[city as keyof typeof citiesData];
  const t = await getTranslations({ locale, namespace: 'cities' });

  const getLocalizedCityName = (cityKey: string) => {
    try {
      return t(`cityNames.${cityKey}`);
    } catch {
      return cityInfo.name;
    }
  };

  const getLocalizedCountryName = (countryName: string) => {
    try {
      return t(`countryNames.${countryName}`);
    } catch {
      return countryName;
    }
  };

  const localizedCityName = getLocalizedCityName(city);
  const localizedCountryName = getLocalizedCountryName(cityInfo.country);
  const tzSnap = getTimezoneSnapshot(cityInfo.timezone, new Date());

  const title = t('metaTitle', {
    cityName: localizedCityName,
    countryName: localizedCountryName,
  });

  const description = t('metaDescriptionRich', {
    cityName: localizedCityName,
    countryName: localizedCountryName,
    timezone: cityInfo.timezone,
    abbr: tzSnap.abbr,
    offset: tzSnap.offsetLabel,
  });

  const path = `cities/${city}`
  const canonicalUrl = localeUrl(locale, path)
  const ogUrl = `${SITE_URL}/og/cities/${city}.png`
  const ogImages = [{ url: ogUrl, width: 1200, height: 630, alt: `Current time in ${cityInfo.name}, ${cityInfo.country}` }]

  return {
    title,
    description,
    alternates: pageAlternates(path, locale),
    openGraph: {
      title,
      description,
      type: 'website',
      url: canonicalUrl,
      images: ogImages,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogUrl],
    },
  };
}

export default function Layout({ children }: LayoutProps) {
  return <>{children}</>
}
