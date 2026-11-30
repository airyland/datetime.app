import { Metadata } from "next"
import { getTranslations } from 'next-intl/server'
import { getMonthNames } from '@/lib/calendar'
import { OG_IMAGES, TWITTER_IMAGES, localeUrl, pageAlternates } from "@/lib/seo"

interface LayoutProps {
  params: Promise<{ year: string; month: string; locale: string }>
  children: React.ReactNode
}

export async function generateMetadata({ params: paramsPromise }: Omit<LayoutProps, 'children'>): Promise<Metadata> {
  const params = await paramsPromise
  const year = parseInt(params.year)
  const month = parseInt(params.month)
  const locale = params.locale;
  const t = await getTranslations({ locale, namespace: 'calendar' });

  const currentYear = new Date().getFullYear();
  const minYear = currentYear - 15;
  const maxYear = currentYear + 15;
  if (isNaN(year) || year < minYear || year > maxYear || isNaN(month) || month < 1 || month > 12) {
    return {
      title: "Invalid Date | Calendar | Datetime.app",
      description: `The requested date is invalid. Please select a valid year between ${minYear} and ${maxYear}.`,
      robots: { index: false, follow: true },
    }
  }

  const currentMonth = new Date().getMonth() + 1;
  const isCurrentMonth = year === currentYear && month === currentMonth;
  const monthNames = getMonthNames(locale);
  const monthName = monthNames.full[month - 1];
  const currentMonthSuffix = isCurrentMonth ? ` ${t('currentMonth')}.` : '';

  const monthStr = String(month).padStart(2, '0')
  const title = t('monthMetaTitle', { monthName, year, month })
  const description = t('monthMetaDescription', { year, month, monthName, currentMonthSuffix })
  const path = `calendar/${year}/${monthStr}`
  const canonicalUrl = localeUrl(locale, path)

  return {
    title,
    description,
    keywords: t('monthMetaKeywords', { year, month, monthName }).split(', '),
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
  const params = [];
  for (let year = currentYear; year <= currentYear + 2; year++) {
    for (let month = 1; month <= 12; month++) {
      params.push({
        year: year.toString(),
        month: String(month).padStart(2, '0'),
      });
    }
  }
  return params;
}

export default function MonthLayout({ children }: LayoutProps) {
  return <>{children}</>
}
