import type { Metadata } from "next"
import { getTimezoneById } from "@/lib/iana-timezones"
import { OG_IMAGES, TWITTER_IMAGES, localeUrl, pageAlternates } from "@/lib/seo"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ timezoneId: string; locale: string }>
}): Promise<Metadata> {
  const { timezoneId, locale } = await params
  const decodedId = decodeURIComponent(timezoneId)
  const tz = getTimezoneById(decodedId)

  if (!tz) {
    return {
      title: "Timezone Not Found | Datetime.app",
      description: "The requested IANA timezone identifier could not be found.",
      robots: { index: false, follow: true },
    }
  }

  const dstNote = tz.dstOffset && tz.dstAbbreviation
    ? ` (${tz.dstAbbreviation} ${tz.dstOffset} during DST)`
    : " (no DST)"
  const title = `${tz.id} — ${tz.name} (${tz.abbreviation}, ${tz.utcOffset}) | Datetime.app`
  const description = `Current local time in ${tz.id} (${tz.city}, ${tz.country}). Standard offset ${tz.utcOffset} (${tz.abbreviation})${dstNote}. Live clock, UTC comparison, and IANA timezone details.`
  const path = `iana-timezones/${encodeURIComponent(tz.id)}`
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
