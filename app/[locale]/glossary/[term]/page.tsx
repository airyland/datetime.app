import { Metadata } from "next"
import { notFound, permanentRedirect } from "next/navigation"
import Link from "next/link"
import { getTranslations } from "next-intl/server"
import { PageIntro, Section, cardClass, monoLabel } from "@/components/ds"
import { BreadcrumbJsonLd } from "@/components/breadcrumb-jsonld"
import { getLocalePath } from "@/lib/locale-utils"
import { OG_IMAGES, TWITTER_IMAGES, localeUrl, pageAlternates } from "@/lib/seo"

interface TermPageProps {
  params: Promise<{ term: string; locale: string }>
}

const availableTerms = [
  "utc",
  "gmt",
  "iso8601",
  "unixTimestamp",
  "timezone",
  "dst",
  "leapSecond",
  "atomicTime",
  "julianDate",
  "epoch",
] as const

const kebabToCamelMap: Record<string, string> = {
  "iso-8601": "iso8601",
  "leap-second": "leapSecond",
  "atomic-time": "atomicTime",
  "julian-date": "julianDate",
  "unix-timestamp": "unixTimestamp",
}

const camelToKebabMap: Record<string, string> = {
  iso8601: "iso-8601",
  leapSecond: "leap-second",
  atomicTime: "atomic-time",
  julianDate: "julian-date",
  unixTimestamp: "unix-timestamp",
}

const toCanonicalSlug = (camelOrSlug: string) => camelToKebabMap[camelOrSlug] || camelOrSlug

const relatedToolsMap: Record<string, { label: string; href: string }[]> = {
  utc: [
    { label: "Live UTC Clock", href: "/utc" },
    { label: "IANA Timezones", href: "/iana-timezones" },
  ],
  gmt: [
    { label: "GMT Timezone", href: "/timezones/gmt" },
    { label: "Live UTC Clock", href: "/utc" },
  ],
  iso8601: [
    { label: "Unix Timestamp Converter", href: "/unix-timestamp" },
    { label: "Live UTC Clock", href: "/utc" },
  ],
  unixTimestamp: [
    { label: "Unix Timestamp Converter", href: "/unix-timestamp" },
    { label: "Live UTC Clock", href: "/utc" },
  ],
  timezone: [
    { label: "Time Difference Calculator", href: "/time-difference" },
    { label: "IANA Timezones", href: "/iana-timezones" },
  ],
  dst: [
    { label: "IANA Timezones", href: "/iana-timezones" },
    { label: "Time Difference Calculator", href: "/time-difference" },
  ],
  epoch: [{ label: "Unix Timestamp Converter", href: "/unix-timestamp" }],
}

export async function generateMetadata({ params }: TermPageProps): Promise<Metadata> {
  const { term, locale } = await params
  const t = await getTranslations({ locale, namespace: "glossary" })

  const resolvedTerm = kebabToCamelMap[term] || term
  if (!availableTerms.includes(resolvedTerm as (typeof availableTerms)[number])) {
    return {
      title: `Term Not Found | ${t("title")} | Datetime.app`,
      description: t("subtitle"),
      robots: { index: false, follow: true },
    }
  }

  const canonicalSlug = toCanonicalSlug(resolvedTerm)
  const termKey = `terms.${resolvedTerm}`
  const title = t(`${termKey}.title`)
  const description = t(`${termKey}.shortDescription`)
  const path = `glossary/${canonicalSlug}`
  const canonicalUrl = localeUrl(locale, path)

  return {
    title: `${title} | ${t("title")} | Datetime.app`,
    description,
    keywords: [canonicalSlug, "datetime", "time", "terminology", title.toLowerCase()],
    openGraph: {
      images: OG_IMAGES,
      title: `${title} | ${t("title")} | Datetime.app`,
      description,
      type: "article",
      url: canonicalUrl,
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${t("title")} | Datetime.app`,
      description,
      images: TWITTER_IMAGES,
    },
    alternates: pageAlternates(path, locale),
  }
}

export default async function TermPage({ params }: TermPageProps) {
  const { term, locale } = await params
  const t = await getTranslations({ locale, namespace: "glossary" })

  const resolvedTerm = kebabToCamelMap[term] || term

  if (!availableTerms.includes(resolvedTerm as (typeof availableTerms)[number])) {
    notFound()
  }

  const canonicalSlug = toCanonicalSlug(resolvedTerm)
  if (term !== canonicalSlug) {
    permanentRedirect(getLocalePath(`/glossary/${canonicalSlug}`, locale))
  }

  const termKey = `terms.${resolvedTerm}`
  const title = t(`${termKey}.title`)
  const shortDescription = t(`${termKey}.shortDescription`)
  const longDescription = t(`${termKey}.longDescription`)

  const formattedDescription = longDescription.split("\n\n").map((paragraph, index) => (
    <p key={index} className="m-0 mb-[18px]">{paragraph}</p>
  ))

  const relatedTermsMap: Record<string, string[]> = {
    utc: ["gmt", "atomicTime", "leapSecond", "timezone"],
    gmt: ["utc", "timezone"],
    iso8601: ["utc", "unixTimestamp"],
    unixTimestamp: ["epoch", "utc", "iso8601"],
    timezone: ["utc", "dst"],
    dst: ["timezone"],
    leapSecond: ["utc", "atomicTime"],
    atomicTime: ["utc", "leapSecond"],
    julianDate: ["epoch"],
    epoch: ["unixTimestamp", "julianDate"],
  }

  const relatedTerms = relatedTermsMap[resolvedTerm] || []
  const relatedTools = relatedToolsMap[resolvedTerm] || []

  const categoryMap: Record<string, string> = {
    utc: "standard",
    gmt: "standard",
    atomicTime: "standard",
    iso8601: "format",
    unixTimestamp: "format",
    julianDate: "format",
    timezone: "concept",
    dst: "concept",
    epoch: "concept",
    leapSecond: "calculation",
  }

  const glossaryHref = getLocalePath("/glossary", locale)
  const catLabel = t(`categories.${categoryMap[resolvedTerm]}`)
  const pageUrl = localeUrl(locale, `glossary/${canonicalSlug}`)
  const glossaryUrl = localeUrl(locale, "glossary")

  const definedTermJsonLd = {
    "@context": "https://schema.org",
    "@type": "DefinedTerm",
    name: title,
    description: shortDescription,
    url: pageUrl,
    inDefinedTermSet: {
      "@type": "DefinedTermSet",
      name: t("title"),
      url: glossaryUrl,
    },
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(definedTermJsonLd) }}
      />
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: localeUrl(locale) },
          { name: t("title"), url: glossaryUrl },
          { name: title, url: pageUrl },
        ]}
      />
      <PageIntro
        crumbs={[
          { label: "Home", href: getLocalePath("/", locale) },
          { label: t("title"), href: glossaryHref },
          { label: title },
        ]}
        eyebrow={catLabel}
        title={title}
        description={shortDescription}
      />

      <Section top="clamp(8px,2vw,24px)">
        <div className="flex flex-wrap items-start gap-3.5">
          <article className={`${cardClass} min-w-0 flex-[2_1_460px] p-[clamp(24px,3.4vw,44px)]`}>
            <div className={monoLabel}>{title}</div>
            <div className="mt-5 max-w-[68ch] text-[16.5px] leading-[1.8]">
              {formattedDescription}
            </div>
          </article>

          <aside className="flex min-w-0 flex-[1_1_300px] flex-col gap-3.5">
            {relatedTerms.length > 0 && (
              <div className={`${cardClass} cl overflow-hidden`}>
                <h2 className="m-0 px-[22px] pb-3.5 pt-5 text-lg font-semibold tracking-[-0.02em]">{t("relatedTerms")}</h2>
                {relatedTerms.map((relatedTerm) => (
                  <Link
                    key={relatedTerm}
                    href={getLocalePath(`/glossary/${toCanonicalSlug(relatedTerm)}`, locale)}
                    title={t(`terms.${relatedTerm}.title`)}
                    className="group flex items-center justify-between gap-3 border-t border-line px-[22px] py-3.5 transition-colors hover:bg-paper"
                  >
                    <span className="text-[15px] font-medium">{t(`terms.${relatedTerm}.title`)}</span>
                    <span aria-hidden="true" className="text-subtle transition-all group-hover:-translate-y-[3px] group-hover:translate-x-[3px] group-hover:text-brand">↗</span>
                  </Link>
                ))}
              </div>
            )}
            {relatedTools.length > 0 && (
              <div className={`${cardClass} cl overflow-hidden`}>
                <h2 className="m-0 px-[22px] pb-3.5 pt-5 text-lg font-semibold tracking-[-0.02em]">Related Tools</h2>
                {relatedTools.map((tool) => (
                  <Link
                    key={tool.href}
                    href={getLocalePath(tool.href, locale)}
                    title={tool.label}
                    className="group flex items-center justify-between gap-3 border-t border-line px-[22px] py-3.5 transition-colors hover:bg-paper"
                  >
                    <span className="text-[15px] font-medium">{tool.label}</span>
                    <span aria-hidden="true" className="text-subtle transition-all group-hover:-translate-y-[3px] group-hover:translate-x-[3px] group-hover:text-brand">↗</span>
                  </Link>
                ))}
              </div>
            )}
            <div className={`${cardClass} px-[22px] py-5`}>
              <div className={monoLabel}>{t("title")}</div>
              <div className="mt-3 text-[17px] font-medium tracking-[-0.015em]">{catLabel}</div>
            </div>
          </aside>
        </div>

        <div className="mt-7 pb-[clamp(56px,8vw,96px)]">
          <Link href={glossaryHref} title={t("title")} className="text-[14.5px] text-subtle transition-colors hover:text-ink">
            ← {t("title")}
          </Link>
        </div>
      </Section>
    </>
  )
}
