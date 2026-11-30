import { Metadata } from "next"
import { getTranslations } from 'next-intl/server'
import { OG_IMAGES, TWITTER_IMAGES, localeUrl, pageAlternates } from "@/lib/seo"

interface LayoutProps {
  params: Promise<{ locale: string }>;
  children: React.ReactNode;
}

export async function generateMetadata({ params: paramsPromise }: LayoutProps): Promise<Metadata> {
  const params = await paramsPromise
  const locale = params.locale;
  const t = await getTranslations({ locale, namespace: 'ageCalculator' });
  const title = t('metaTitle');
  const description = t('metaDescription');
  const canonicalUrl = localeUrl(locale, 'age-calculator');

  return {
    title,
    description,
    keywords: t('metaKeywords').split(', '),
    alternates: pageAlternates('age-calculator', locale),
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
  };
}

export default function AgeCalculatorLayout({ children }: LayoutProps) {
  return <>{children}</>
}
