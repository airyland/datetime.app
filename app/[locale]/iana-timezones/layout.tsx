import { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { OG_IMAGES, TWITTER_IMAGES, localeUrl, pageAlternates } from "@/lib/seo"

interface LayoutProps {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params: paramsPromise }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const params = await paramsPromise
  const t = await getTranslations({ locale: params.locale, namespace: 'ianaTimezones' })
  const canonicalUrl = localeUrl(params.locale, 'iana-timezones')
  
  return {
    title: t('title'),
    description: t('description'),
    keywords: [
      'IANA timezone',
      'timezone database',
      'world time zones',
      'UTC offset',
      'time zone converter',
      'international time',
      'timezone list',
      'time zone information',
      'global timezones',
      'timezone search'
    ].join(', '),
    alternates: pageAlternates('iana-timezones', params.locale),
    openGraph: {
      images: OG_IMAGES,
      title: t('title'),
      description: t('description'),
      type: 'website',
      url: canonicalUrl,
      siteName: 'Datetime.app'
    },
    twitter: {
      images: TWITTER_IMAGES,
      card: 'summary_large_image',
      title: t('title'),
      description: t('description')
    }
  }
}

export default function IANATimezonesLayout({ children }: LayoutProps) {
  return children
}