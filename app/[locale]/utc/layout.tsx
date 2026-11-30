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
  const t = await getTranslations({ locale, namespace: 'utc' });
  const canonicalUrl = localeUrl(locale, 'utc');

  let title: string;
  let description: string;

  try {
    title = t('metaTitle');
    description = t('metaDescription');
  } catch {
    title = t('title') + ' | Datetime.app';
    description = t('description');
  }

  return {
    title,
    description,
    alternates: pageAlternates('utc', locale),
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

export default function UTCLayout({ children }: LayoutProps) {
  return <>{children}</>
}
