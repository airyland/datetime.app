import { Metadata } from "next"
import { permanentRedirect } from 'next/navigation'
import { OG_IMAGES, TWITTER_IMAGES, englishOnlyAlternates } from "@/lib/seo"

interface LayoutProps {
  params: Promise<{ locale: string }>;
  children: React.ReactNode;
}

export const metadata: Metadata = {
  title: "World Holidays Calendar | Browse Holidays by Country | Datetime.app",
  description: "Browse public holidays, bank holidays, and observances by country and region worldwide with accurate dates.",
  keywords: ["holidays", "world holidays", "public holidays", "international holidays", "holiday calendar", "national holidays", "regional holidays"],
  openGraph: {
    images: OG_IMAGES,
    title: "World Holidays Calendar | Browse Holidays by Country | Datetime.app",
    description: "Browse public holidays, bank holidays, and observances by country and region worldwide with accurate dates.",
    type: "website",
    url: "https://datetime.app/holidays",
  },
  twitter: {
    card: "summary_large_image",
    title: "World Holidays Calendar | Browse Holidays by Country | Datetime.app",
    description: "Browse public holidays, bank holidays, and observances by country and region worldwide with accurate dates.",
    images: TWITTER_IMAGES,
  },
  alternates: englishOnlyAlternates("holidays"),
}

export default async function HolidaysLayout({ params: paramsPromise, children }: LayoutProps) {
  const params = await paramsPromise
  // Permanently redirect non-English locales to English version since holidays is English-only
  if (params.locale !== 'en') {
    permanentRedirect('/holidays');
  }
  
  return <>{children}</>
}
