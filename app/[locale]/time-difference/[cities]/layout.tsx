import type { Metadata } from "next"
import { citiesData } from "@/app/[locale]/cities/[city]/metadata"
import { OG_IMAGES, TWITTER_IMAGES, localeUrl, pageAlternates } from "@/lib/seo"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ cities: string; locale: string }>
}): Promise<Metadata> {
  const { cities, locale } = await params
  const [a, b] = cities.split("-vs-")
  const cityA = citiesData[a as keyof typeof citiesData]
  const cityB = citiesData[b as keyof typeof citiesData]
  if (!cityA || !cityB) {
    return {
      title: "Time Difference Not Found | Datetime.app",
      robots: { index: false, follow: true },
    }
  }
  const title = `Time Difference Between ${cityA.name} and ${cityB.name} | Datetime.app`
  const description = `Current time difference between ${cityA.name} (${cityA.timezone}) and ${cityB.name} (${cityB.timezone}), with live clocks, 24-hour comparison table, and overlapping business hours.`
  const path = `time-difference/${cities}`
  const canonicalUrl = localeUrl(locale, path)

  return {
    title,
    description,
    alternates: pageAlternates(path, locale),
    openGraph: {
      title,
      description,
      type: "website",
      url: canonicalUrl,
      images: OG_IMAGES,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: TWITTER_IMAGES,
    },
  }
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
