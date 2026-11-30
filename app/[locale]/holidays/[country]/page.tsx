import { holidayQuerySchema } from '@/lib/holiday-query'
import { getHolidays } from '@/lib/server/holidays'
import { notFound } from "next/navigation"
import { Section, Card, PageIntro, SectionHeading, Pill, h2Class } from "@/components/ds"
import {
  COUNTRIES,
  REGIONS,
  RegionInfo
} from "@/lib/holidays"
import CountryHolidaysClientPage from "./client-page"
import { Metadata } from "next"
import { OG_IMAGES, TWITTER_IMAGES } from "@/lib/seo"
import { BreadcrumbJsonLd } from "@/components/breadcrumb-jsonld"

interface CountryHolidaysProps {
  params: Promise<{ country: string }>
  searchParams: Promise<{ lang?: string; year?: string }>
}

export async function generateMetadata({ params, searchParams: searchParamsPromise }: CountryHolidaysProps): Promise<Metadata> {
  const { country } = await params
  const searchParams = await searchParamsPromise
  const countryInfo = COUNTRIES.find(c => c.code.toLowerCase() === country.toLowerCase())
  
  if (!countryInfo) {
    return {
      title: "Country Not Found | Datetime.app",
      description: "The requested country could not be found.",
      robots: { index: false, follow: true },
    }
  }
  
  const year = searchParams.year ? parseInt(searchParams.year) : new Date().getFullYear()
  const canonicalUrl = `https://datetime.app/holidays/${countryInfo.code.toLowerCase()}`
  const title = `${countryInfo.name} Holidays ${year} | Public Holiday Calendar | Datetime.app`
  const description = `Complete list of public holidays and observances in ${countryInfo.name} for ${year}. National holidays, bank holidays, and special observances with dates.`
  
  return {
    title,
    description,
    keywords: [`${countryInfo.name} holidays`, `${countryInfo.name} public holidays`, `${countryInfo.name} holiday calendar`, `${year} holidays`, `national holidays ${countryInfo.name}`],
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
    alternates: {
      canonical: canonicalUrl
    }
  }
}

export default async function CountryHolidaysPage({ params, searchParams }: CountryHolidaysProps) {
  const { country } = await params
  const searchParams_ = await searchParams
  const langParam = searchParams_.lang || 'en'


  // Find country info
  const countryInfo = COUNTRIES.find(c => c.code.toLowerCase() === country.toLowerCase())

  // If country doesn't exist, show 404
  if (!countryInfo) {
    notFound()
  }

  // Get regions for this country
  const countryRegions = REGIONS[countryInfo.code] || []

  // Get holidays for server-side rendering
  const query = holidayQuerySchema.safeParse({
    country: countryInfo.code, year: searchParams_.year, language: langParam,
  })
  if (!query.success) notFound()
  const yearParam = query.data.year
  const holidays = await getHolidays(query.data)

  const publicHolidays = holidays.filter((h) => h.type === "public")
  const observanceHolidays = holidays.filter((h) => h.type !== "public")
  const longWeekendHolidays = publicHolidays.filter((h) => {
    const day = new Date(h.date).getUTCDay()
    return day === 1 || day === 5
  })
  const firstPublic = publicHolidays[0]
  const lastPublic = publicHolidays[publicHolidays.length - 1]
  const formatShortDate = (iso: string) =>
    new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })

  const faqItems = [
    {
      q: `How many public holidays are in ${countryInfo.name} in ${yearParam}?`,
      a: `There are ${publicHolidays.length} official public holidays and ${observanceHolidays.length} additional observances listed for ${countryInfo.name} in ${yearParam} (${holidays.length} entries total).`,
    },
    ...(firstPublic && lastPublic
      ? [
          {
            q: `What are the first and last public holidays in ${countryInfo.name} in ${yearParam}?`,
            a: `The first public holiday is ${firstPublic.name} on ${formatShortDate(firstPublic.date)}, and the last is ${lastPublic.name} on ${formatShortDate(lastPublic.date)}.`,
          },
        ]
      : []),
    {
      q: `How many long-weekend public holidays fall on a Monday or Friday in ${countryInfo.name} in ${yearParam}?`,
      a: `${longWeekendHolidays.length} public holidays in ${countryInfo.name} fall on a Monday or Friday in ${yearParam}, creating natural three-day weekends.`,
    },
  ]

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  }

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${countryInfo.name} Public Holidays ${yearParam}`,
    numberOfItems: publicHolidays.length,
    itemListElement: publicHolidays.slice(0, 30).map((h, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: `${h.name} (${formatShortDate(h.date)})`,
    })),
  }

  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }} />
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://datetime.app" },
          { name: "Holidays", url: "https://datetime.app/holidays" },
          { name: countryInfo.name, url: `https://datetime.app/holidays/${country.toLowerCase()}` },
        ]}
      />
      <PageIntro
        crumbs={[{ label: "Home", href: "/" }, { label: "Holidays", href: "/holidays" }, { label: countryInfo.name }]}
        eyebrow={`Public holidays · ${countryInfo.code}`}
        title={`Holidays in ${countryInfo.name}`}
        description={`Public holidays and observances in ${countryInfo.name} for ${yearParam}, grouped by month.`}
      />

      {/* Client-side interactive components */}
      <Section top="clamp(24px,3vw,40px)">
        <CountryHolidaysClientPage
          countryCode={countryInfo.code}
          countryName={countryInfo.name}
          initialYear={yearParam}
          initialLanguage={langParam}
          initialHolidays={holidays}
        />
      </Section>

      {/* Regions section (if available) */}
      {countryRegions.length > 0 && (
        <Section top="clamp(40px,5vw,64px)">
          <SectionHeading title="Regions" description="Some holidays differ by state or region." />
          <div className="flex flex-wrap gap-2.5">
            {countryRegions.map((region: RegionInfo) => (
              <Pill
                key={region.code}
                href={`/holidays/${country}/${region.code.toLowerCase()}?lang=${langParam}`}
                title={`View holidays in ${region.name}`}
              >
                {region.name}
              </Pill>
            ))}
          </div>
        </Section>
      )}

      {/* Data-driven summary */}
      <Section>
        <Card className="p-[clamp(22px,3vw,36px)]">
          <h2 className={h2Class}>{countryInfo.name} {yearParam} Holiday Overview</h2>
          <p className="mb-0 mt-4 max-w-[70ch] leading-relaxed text-subtle">
            In {yearParam}, {countryInfo.name} has{" "}
            <strong className="font-medium text-ink">{publicHolidays.length} national public holidays</strong>
            {observanceHolidays.length > 0 && (
              <> and <strong className="font-medium text-ink">{observanceHolidays.length} observances</strong></>
            )}
            .{" "}
            {firstPublic && lastPublic && (
              <>
                The public holiday calendar opens with {firstPublic.name} ({formatShortDate(firstPublic.date)}) and concludes with {lastPublic.name} ({formatShortDate(lastPublic.date)}).
              </>
            )}
          </p>
          <p className="mb-0 mt-3 max-w-[70ch] leading-relaxed text-subtle">
            {longWeekendHolidays.length > 0
              ? `${longWeekendHolidays.length} public holidays fall on a Monday or Friday in ${yearParam}, offering extended three-day weekends.`
              : `Check individual weekday dates above to plan bridge days around mid-week holidays.`}
            {countryRegions.length > 0
              ? ` ${countryInfo.name} also observes regional holidays across ${countryRegions.length} states or territories—select a region above for local dates.`
              : ` Holiday dates are sourced from the open-source date-holidays dataset.`}
          </p>
        </Card>
      </Section>
    </div>
  )
}
