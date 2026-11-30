import { Section, Card, PageIntro, h2Class } from "@/components/ds"
import { BreadcrumbJsonLd } from "@/components/breadcrumb-jsonld"
import HolidaysClientPage from "./client-page"

export default function HolidaysPage() {
  return (
    <div>
      <BreadcrumbJsonLd
        items={[
          { name: "Home", url: "https://datetime.app" },
          { name: "Holidays", url: "https://datetime.app/holidays" },
        ]}
      />
      <PageIntro
        crumbs={[{ label: "Home", href: "/" }, { label: "Holidays" }]}
        eyebrow="Holidays"
        title="World Holidays Calendar"
        description="Browse holidays from countries and regions around the world"
      />

      {/* Client-side interactive components */}
      <Section top="clamp(24px,3vw,40px)">
        <HolidaysClientPage />
      </Section>

      {/* Information section */}
      <Section>
        <Card className="p-[clamp(22px,3vw,36px)]">
          <h2 className={h2Class}>About World Holidays</h2>
          <p className="mb-0 mt-4 max-w-[70ch] leading-relaxed text-subtle">
            This page provides information about holidays around the world. You can browse holidays by country and region,
            and view them in different languages. The data includes public holidays, bank holidays, school holidays,
            and observances.
          </p>
          <p className="mb-0 mt-3 max-w-[70ch] leading-relaxed text-subtle">
            Select a country from the list above to see its holidays. For some countries, you can also view holidays
            for specific regions or states.
          </p>
        </Card>
      </Section>
    </div>
  )
}
