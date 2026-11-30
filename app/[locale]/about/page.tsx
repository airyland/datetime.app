import type { Metadata } from "next"
import { PageIntro, Section, SectionHeading, CardList, RowLink, cardClass, h2Class, monoLabel } from "@/components/ds"
import { BreadcrumbJsonLd } from "@/components/breadcrumb-jsonld"
import Link from "next/link"
import { getLocale } from "next-intl/server"
import { getLocalePath } from "@/lib/locale-utils"
import UtcClock from "./utc-clock"
import { OG_IMAGES, TWITTER_IMAGES, englishOnlyAlternates } from "@/lib/seo"

export async function generateMetadata(): Promise<Metadata> {
  const title = "About Datetime.app — Data Sources, Accuracy & Methodology"
  const description =
    "Learn how Datetime.app calculates world time, time zone offsets, DST transitions, and public holidays using the IANA Time Zone Database, ISO 8601 standards, and open-source datasets."

  return {
    title,
    description,
    alternates: englishOnlyAlternates("about"),
    openGraph: {
      title,
      description,
      type: "website",
      url: "https://datetime.app/about",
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

const features = [
  ["Clean and intuitive interface", "Nothing between you and the time. Large type, calm colour, no clutter."],
  ["IANA-backed time zone conversion", "Live clocks and offsets computed directly from the IANA Time Zone Database (tzdb), including automatic Daylight Saving Time transitions."],
  ["Standardized time formats", "ISO 8601, Unix epoch (seconds & milliseconds), RFC 2822, and localized formats, each one tap away to copy."],
  ["Side-by-side city & zone comparison", "Compare cities and zones at a glance and find overlapping working hours for remote teams."],
  ["Global holiday & calendar reference", "Public holidays, regional observances, week numbers, and yearly/monthly calendars across countries."],
  ["Open & developer-friendly", "Copy-ready timestamps, embeddable widgets, and transparent open-source code on GitHub."],
]

const methodology = [
  [
    "Time Zones & DST Rules",
    "All time zone identifiers, UTC offsets, and Daylight Saving Time (DST) rules are powered by the IANA Time Zone Database (tzdb) via the ECMAScript Intl.DateTimeFormat API and the spacetime library.",
  ],
  [
    "Clock Accuracy & Sync",
    "Live clocks run on your device's system clock, which modern operating systems synchronize via Network Time Protocol (NTP). Displayed times are as accurate as your device's NTP sync—typically within tens of milliseconds of UTC.",
  ],
  [
    "Public Holidays Dataset",
    "National and regional holiday calendars are sourced from the open-source date-holidays dataset and reviewed periodically. Always verify statutory observances with your local government authority when planning legal or banking deadlines.",
  ],
  [
    "Editorial & Open-Source Corrections",
    "Datetime.app is maintained as an open-source project. If you spot a holiday discrepancy, DST edge case, or translation error, please open an issue on GitHub so we can verify and patch it transparently.",
  ],
]

const linkClass = "text-ink underline decoration-line2 underline-offset-4 transition-colors hover:decoration-brand"

export default async function AboutPage() {
  const locale = await getLocale()

  const aboutJsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: "About Datetime.app",
    url: "https://datetime.app/about",
    description:
      "Data sources, accuracy methodology, and open-source maintenance details for Datetime.app.",
    mainEntity: {
      "@id": "https://datetime.app/#organization",
    },
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutJsonLd) }}
      />
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://datetime.app" },
          { name: "About", url: "https://datetime.app/about" },
        ]}
      />
      <PageIntro
        crumbs={[{ label: "Home", href: getLocalePath("/", locale) }, { label: "About" }]}
        eyebrow="About"
        title="About datetime.app"
      />

      <Section top="clamp(8px,2vw,24px)">
        <div className="mt-[clamp(8px,2vw,24px)] flex flex-wrap items-end gap-x-16 gap-y-7">
          <p className="m-0 max-w-[26em] flex-[3_1_460px] text-[clamp(24px,3.2vw,40px)] font-medium leading-[1.25] tracking-[-0.03em]">
            datetime.app is an open-source world clock, time zone converter, and calendar reference built for developers, remote teams, and{" "}
            <span className="text-subtle">anyone working across time zones.</span>
          </p>
          <UtcClock label="UTC now" />
        </div>
      </Section>

      <Section>
        <SectionHeading title="Data Sources & Methodology" description="How we compute time zones, offsets, and holiday schedules." />
        <ul className="m-0 grid list-none gap-px overflow-hidden rounded-[18px] border border-line bg-line p-0" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,300px),1fr))" }}>
          {methodology.map(([title, desc], i) => (
            <li key={title} className="min-w-0 bg-surface px-[26px] py-6">
              <div className={monoLabel}>{String(i + 1).padStart(2, "0")}</div>
              <h3 className="m-0 mt-5 text-lg font-semibold tracking-[-0.02em]">{title}</h3>
              <p className="m-0 mt-2 text-[14.5px] leading-[1.65] text-subtle">{desc}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section>
        <SectionHeading title="Features" description="What you get, and nothing you do not." />
        <ul className="m-0 grid list-none gap-px overflow-hidden rounded-[18px] border border-line bg-line p-0" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,300px),1fr))" }}>
          {features.map(([title, desc], i) => (
            <li key={title} className="min-w-0 bg-surface px-[26px] py-6">
              <div className={monoLabel}>{String(i + 1).padStart(2, "0")}</div>
              <h3 className="m-0 mt-5 text-lg font-semibold tracking-[-0.02em]">{title}</h3>
              <p className="m-0 mt-2 text-[14.5px] leading-[1.65] text-subtle">{desc}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section>
        <div className={`${cardClass} flex flex-wrap gap-x-16 gap-y-5 p-[clamp(24px,3.4vw,44px)]`}>
          <div className="min-w-0 flex-[1_1_220px]">
            <h2 className={h2Class}>Maintainer & Contact</h2>
          </div>
          <div className="min-w-0 max-w-[72ch] flex-[3_1_520px] text-[15.5px] leading-[1.75] text-subtle">
            <p className="m-0">
              datetime.app is built and maintained by independent developer{" "}
              <a href="https://github.com/airyland" target="_blank" rel="noopener noreferrer" className={linkClass}>airyland</a>{" "}
              and contributors. All source code is publicly auditable on{" "}
              <a href="https://github.com/airyland/datetime.app" target="_blank" rel="noopener noreferrer" className={linkClass}>GitHub</a>,
              and release history is documented in our{" "}
              <Link href="/changelog" className={linkClass}>Changelog</Link>.
            </p>
            <p className="m-0 mt-4">
              For bug reports, holiday or timezone corrections, or feature requests, please{" "}
              <a href="https://github.com/airyland/datetime.app/issues" target="_blank" rel="noopener noreferrer" className={linkClass}>open a GitHub issue</a>{" "}
              or reach out on{" "}
              <a href="https://x.com/we_webmaster" target="_blank" rel="noopener noreferrer" className={linkClass}>X (@we_webmaster)</a>.
            </p>
          </div>
        </div>
      </Section>

      <Section className="pb-[clamp(56px,8vw,96px)]">
        <SectionHeading title="Elsewhere" />
        <CardList>
          <RowLink href="https://github.com/airyland/datetime.app" title="GitHub" label="GitHub" description="airyland/datetime.app — open-source repository & issue tracker" />
          <RowLink href="https://x.com/we_webmaster" title="X (Twitter)" label="X (Twitter)" description="@we_webmaster" />
          <RowLink href="https://www.producthunt.com/products/datetime-app-world-clock-time" title="Product Hunt" label="Product Hunt" description="datetime.app on Product Hunt" />
          <RowLink href="https://status.datetime.app" title="Service Status" label="Status" description="Real-time uptime monitoring" />
        </CardList>
      </Section>
    </>
  )
}
