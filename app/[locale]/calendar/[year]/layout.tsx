import { Metadata } from "next"
import { getTranslations } from 'next-intl/server'
import { OG_IMAGES, TWITTER_IMAGES, localeUrl, pageAlternates } from "@/lib/seo"

interface LayoutProps {
  params: Promise<{ year: string; locale: string }>
  children: React.ReactNode
}

export async function generateMetadata({ params: paramsPromise }: Omit<LayoutProps, 'children'>): Promise<Metadata> {
  const params = await paramsPromise
  const year = parseInt(params.year)
  const locale = params.locale;
  const t = await getTranslations({ locale, namespace: 'calendar' });

  const currentYear = new Date().getFullYear();
  const minYear = currentYear - 15;
  const maxYear = currentYear + 15;
  if (isNaN(year) || year < minYear || year > maxYear) {
    return {
      title: "Invalid Year | Calendar | Datetime.app",
      description: `The requested year is invalid. Please select a valid year between ${minYear} and ${maxYear}.`,
      robots: { index: false, follow: true },
    }
  }

  const isCurrentYear = year === currentYear;
  const isLeapYear = (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
  const yearType = isLeapYear ? t('leapYear') : t('regularYear');
  const currentYearSuffix = isCurrentYear ? ` (${t('currentYear')})` : '';

  const title = t('yearMetaTitle', { year })
  const description = t('yearMetaDescription', { year, yearType, currentYearSuffix })
  const path = `calendar/${year}`
  const canonicalUrl = localeUrl(locale, path)

  return {
    title,
    description,
    keywords: t('yearMetaKeywords', { year, yearType }).split(', '),
    alternates: pageAlternates(path, locale),
    openGraph: {
      images: OG_IMAGES,
      title,
      description,
      type: "website",
      url: canonicalUrl,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: TWITTER_IMAGES,
    },
  }
}

export async function generateStaticParams() {
  const currentYear = new Date().getFullYear();
  const years = [];
  for (let year = currentYear - 5; year <= currentYear + 5; year++) {
    years.push({ year: year.toString() });
  }
  return years;
}

export default function CalendarLayout({ children }: LayoutProps) {
  return <>{children}</>
}
