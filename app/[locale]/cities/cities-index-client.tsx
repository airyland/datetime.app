'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { Search } from 'lucide-react'
import { PageIntro, Section, SectionHeading, cardClass, inputClass, monoLabel } from '@/components/ds'
import { getLocalePath } from '@/lib/locale-utils'
import { cn } from '@/lib/utils'
import { getLocaleCode, type CityRegion } from '@/lib/city-shared'

export interface CityDirectoryItem {
  slug: string
  name: string
  englishName: string
  country: string
  englishCountry: string
  timezone: string
  abbr: string
  offsetLabel: string
  region: CityRegion
}

const REGION_ORDER: CityRegion[] = [
  'North America',
  'Europe',
  'Asia',
  'Oceania',
  'South America',
  'Africa',
]

export default function CitiesIndexClient({
  locale,
  items,
}: {
  locale: string
  items: CityDirectoryItem[]
}) {
  const t = useTranslations('cities')
  const [query, setQuery] = useState('')
  const [selectedRegion, setSelectedRegion] = useState<CityRegion | 'all'>('all')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return items.filter((item) => {
      if (selectedRegion !== 'all' && item.region !== selectedRegion) return false
      if (!q) return true
      return (
        item.name.toLowerCase().includes(q) ||
        item.englishName.toLowerCase().includes(q) ||
        item.country.toLowerCase().includes(q) ||
        item.englishCountry.toLowerCase().includes(q) ||
        item.timezone.toLowerCase().includes(q) ||
        item.abbr.toLowerCase().includes(q)
      )
    })
  }, [items, query, selectedRegion])

  const grouped = useMemo(() => {
    const map = new Map<CityRegion, CityDirectoryItem[]>()
    for (const region of REGION_ORDER) {
      map.set(region, [])
    }
    for (const item of filtered) {
      map.get(item.region)?.push(item)
    }
    const localeCode = getLocaleCode(locale)
    return REGION_ORDER.map((region) => ({
      region,
      cities: (map.get(region) ?? []).sort((a, b) => a.name.localeCompare(b.name, localeCode)),
    })).filter((g) => g.cities.length > 0)
  }, [filtered, locale])

  return (
    <div className="pb-[clamp(56px,8vw,96px)]">
      <PageIntro
        wide
        crumbs={[
          { label: 'Home', href: getLocalePath('/', locale) },
          { label: t('citiesBreadcrumb') },
        ]}
        eyebrow={t('directory.eyebrow')}
        title={t('directory.title')}
        description={t('directory.description', { count: items.length })}
      />

      <Section top="clamp(20px,3vw,32px)">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[240px] flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-subtle" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('directory.searchPlaceholder')}
              className={cn(inputClass, 'rounded-full pl-10')}
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedRegion('all')}
              className={cn(
                'rounded-full border px-3.5 py-2 text-xs font-medium transition-colors',
                selectedRegion === 'all'
                  ? 'border-ink bg-ink text-paper'
                  : 'border-line bg-surface text-ink hover:border-ink',
              )}
            >
              {t('directory.allRegions')}
            </button>
            {REGION_ORDER.map((region) => (
              <button
                key={region}
                type="button"
                onClick={() => setSelectedRegion(region)}
                className={cn(
                  'rounded-full border px-3.5 py-2 text-xs font-medium transition-colors',
                  selectedRegion === region
                    ? 'border-ink bg-ink text-paper'
                    : 'border-line bg-surface text-ink hover:border-ink',
                )}
              >
                {t(`directory.regions.${region}`)}
              </button>
            ))}
          </div>
        </div>
      </Section>

      {grouped.length === 0 ? (
        <Section top="clamp(24px,4vw,40px)">
          <p className="m-0 text-sm text-subtle">{t('directory.noResults')}</p>
        </Section>
      ) : (
        grouped.map(({ region, cities }) => (
          <Section key={region} top="clamp(36px,5vw,56px)">
            <SectionHeading
              title={t(`directory.regions.${region}`)}
              right={<span className={monoLabel}>{t('directory.citiesCount', { count: cities.length })}</span>}
            />
            <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(min(100%,240px),1fr))' }}>
              {cities.map((city) => (
                <Link
                  key={city.slug}
                  href={getLocalePath(`/cities/${city.slug}`, locale)}
                  className={cn(
                    cardClass,
                    'flex min-w-0 flex-col justify-between gap-2 rounded-xl px-4 py-3.5 transition-colors hover:border-ink',
                  )}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="min-w-0 truncate text-[15px] font-medium text-ink">{city.name}</span>
                    <span className="shrink-0 font-mono text-xs text-subtle">{city.offsetLabel}</span>
                  </div>
                  <div className="flex items-baseline justify-between gap-2 text-xs text-subtle">
                    <span className="min-w-0 truncate">{city.country}</span>
                    <span className="shrink-0 font-mono">{city.abbr}</span>
                  </div>
                </Link>
              ))}
            </div>
          </Section>
        ))
      )}
    </div>
  )
}
