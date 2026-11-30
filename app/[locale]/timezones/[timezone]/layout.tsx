import { timezones } from '../config'
import { getTranslations } from 'next-intl/server'
import { OG_IMAGES, TWITTER_IMAGES, localeUrl, pageAlternates } from "@/lib/seo"

interface LayoutProps {
  params: Promise<{ timezone: string; locale: string }>;
  children: React.ReactNode;
}

export async function generateMetadata({ params: paramsPromise }: LayoutProps) {
  const params = await paramsPromise
  const timezone = params.timezone;
  const locale = params.locale;
  const timezoneConfig = timezones.find(tz => tz.slug === timezone);
  
  if (!timezoneConfig) {
    return {
      title: 'Timezone Not Found | Datetime.app',
      robots: { index: false, follow: true },
    };
  }
  
  const t = await getTranslations({ locale, namespace: 'timezones' });
  const timezoneName = t(`names.${timezoneConfig.slug}`);
  const timezoneDescription = t(`descriptions.${timezoneConfig.slug}`);
  
  const title = t('title', { timezone: timezoneName });
  const description = t('subtitle', { description: timezoneDescription });
  const path = `timezones/${timezone}`;
  const canonicalUrl = localeUrl(locale, path);
  
  return {
    title,
    description,
    alternates: pageAlternates(path, locale),
    openGraph: {
      images: OG_IMAGES,
      title,
      description,
      type: "website",
      url: canonicalUrl,
    },
    twitter: {
      images: TWITTER_IMAGES,
      card: "summary_large_image",
      title,
      description,
    }
  };
}

export async function generateStaticParams() {
  return timezones.map((timezone) => ({
    timezone: timezone.slug,
  }));
}

export default function Layout({ children }: LayoutProps) {
  return <>{children}</>
}