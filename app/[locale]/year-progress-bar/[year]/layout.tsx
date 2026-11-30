import { Metadata } from "next"
import { calculateYearProgress, calculateTimeLeft, getYearStatus } from "@/lib/year-progress"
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
  const t = await getTranslations({ locale, namespace: 'yearProgress' });

  const currentYear = new Date().getFullYear();
  const minYear = currentYear - 15;
  const maxYear = currentYear + 15;
  if (isNaN(year) || year < minYear || year > maxYear) {
    return {
      title: "Invalid Year | Year Progress Bar | Datetime.app",
      description: `The requested year is invalid. Please select a valid year between ${minYear} and ${maxYear}.`,
      robots: { index: false, follow: true },
    }
  }

  const now = new Date()
  const progress = calculateYearProgress(now, year)
  const timeLeft = calculateTimeLeft(now, year)
  const { isCurrentYear, isCompleted, isFuture } = getYearStatus(now, year)
  const title = t('yearMetaTitle', { year, progress: progress.toFixed(2) })
  const description = t('yearMetaDescription', { year, progress: progress.toFixed(2), timeLeft, isCurrentYear, isCompleted, isFuture })
  const path = `year-progress-bar/${year}`
  const canonicalUrl = localeUrl(locale, path)

  return {
    title,
    description,
    keywords: t('yearMetaKeywords', { year }).split(', '),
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

export default function YearProgressBarLayout({ children }: LayoutProps) {
  return <>{children}</>
}
