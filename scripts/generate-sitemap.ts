import fs from 'fs';
import path from 'path';
import { DEFAULT_LOCALE, SUPPORTED_LOCALES } from '../lib/locales';

const WEBSITE_URL = 'https://datetime.app';
const locales = SUPPORTED_LOCALES;
const defaultLocale = DEFAULT_LOCALE;
const BUILD_DATE = new Date().toISOString().split('T')[0];

// Localized static pages (exist in all 14 locales)
const staticPages = [
  '', // home page
  'cities',
  'age-calculator',
  'utc',
  'unix-timestamp',
  'time-difference',
  'iana-timezones',
  'year-progress-bar',
  'glossary',
  'privacy',
  'terms',
  'embed',
];

// English-only static pages
const englishOnlyPages = [
  'about',
  'changelog',
  'holidays',
  'countdown',
  'alarm',
];

// Popular city pairs featured on /time-difference
const POPULAR_TIME_DIFFERENCE_PAIRS: [string, string][] = [
  ['new-york', 'london'],
  ['new-york', 'tokyo'],
  ['london', 'tokyo'],
  ['los-angeles', 'london'],
  ['sydney', 'london'],
  ['dubai', 'new-york'],
  ['singapore', 'london'],
  ['paris', 'new-york'],
  ['shanghai', 'san-francisco'],
  ['mumbai', 'new-york'],
];

interface SitemapURL {
  loc: string;
  lastmod: string;
  changefreq: string;
  priority: string;
}

function getCities(): string[] {
  const citiesFile = path.join(process.cwd(), 'app/[locale]/cities/[city]/metadata.ts');
  const content = fs.readFileSync(citiesFile, 'utf-8');
  const matches = content.match(/['"]([^'"]+)['"]:\s*{/g);
  if (!matches) return [];
  return matches.map((m) => m.match(/['"]([^'"]+)['"]/)?.[1] || '').filter(Boolean);
}

function getGlossaryTerms(): string[] {
  const glossaryFile = path.join(process.cwd(), 'app/[locale]/glossary/glossary-data.ts');
  const content = fs.readFileSync(glossaryFile, 'utf-8');
  const matches = content.match(/['"]([^'"]+)['"]:\s*{[^}]*id:\s*['"]([^'"]+)['"]/g);
  if (!matches) return [];
  return matches.map((m) => m.match(/id:\s*['"]([^'"]+)['"]/)?.[1] || '').filter(Boolean);
}

function getTimezones(): string[] {
  const timezoneFile = path.join(process.cwd(), 'app/[locale]/timezones/config.ts');
  const content = fs.readFileSync(timezoneFile, 'utf-8');
  const matches = content.match(/slug:\s*['"]([^'"]+)['"]/g);
  if (!matches) return [];
  return matches.map((m) => m.match(/['"]([^'"]+)['"]/)?.[1] || '').filter(Boolean);
}

function getIanaTimezones(): string[] {
  const ianaFile = path.join(process.cwd(), 'lib/iana-timezones.ts');
  const content = fs.readFileSync(ianaFile, 'utf-8');
  const matches = content.match(/id:\s*'([^']+)'/g);
  if (!matches) return [];
  return matches.map((m) => m.match(/'([^']+)'/)?.[1] || '').filter(Boolean);
}

function getCountries(): string[] {
  const holidaysFile = path.join(process.cwd(), 'lib/holidays.ts');
  const content = fs.readFileSync(holidaysFile, 'utf-8');
  const matches = content.match(/code:\s*['"]([^'"]+)['"]/g);
  if (!matches) return [];
  return matches.map((m) => m.match(/['"]([^'"]+)['"]/)?.[1] || '').filter(Boolean);
}

function getBlogEntries(): { url: string; lastmod: string; changefreq: string; priority: number }[] {
  const entriesFile = path.join(process.cwd(), 'data/blog/sitemap-entries.json');
  if (!fs.existsSync(entriesFile)) return [];
  try {
    return JSON.parse(fs.readFileSync(entriesFile, 'utf-8'));
  } catch {
    return [];
  }
}

function generateURLs(): SitemapURL[] {
  const urls: SitemapURL[] = [];

  const getLocalizedURL = (locale: string, pagePath: string = '') => {
    const clean = pagePath.replace(/^\/+/, '');
    if (locale === defaultLocale) {
      const url = clean ? `${WEBSITE_URL}/${clean}` : WEBSITE_URL;
      return url.replace(/([^:]\/)\/+/g, '$1');
    }
    const url = clean ? `${WEBSITE_URL}/${locale}/${clean}` : `${WEBSITE_URL}/${locale}`;
    return url.replace(/([^:]\/)\/+/g, '$1');
  };

  // Static localized pages
  for (const locale of locales) {
    for (const page of staticPages) {
      urls.push({
        loc: getLocalizedURL(locale, page),
        lastmod: BUILD_DATE,
        changefreq: 'weekly',
        priority: locale === defaultLocale ? '1.0' : '0.9',
      });
    }
  }

  // Advent calendar landing page (4 languages)
  for (const l of ['en', 'zh-hans', 'ja', 'ko']) {
    urls.push({ loc: getLocalizedURL(l, 'advent-calendar'), lastmod: BUILD_DATE, changefreq: 'weekly', priority: '0.8' });
  }

  // English-only static pages
  for (const page of englishOnlyPages) {
    urls.push({
      loc: getLocalizedURL('en', page),
      lastmod: BUILD_DATE,
      changefreq: 'weekly',
      priority: '0.9',
    });
  }

  // Blog index + published indexable blog posts (English-only)
  for (const entry of getBlogEntries()) {
    urls.push({
      loc: getLocalizedURL('en', entry.url),
      lastmod: entry.lastmod || BUILD_DATE,
      changefreq: entry.changefreq || 'monthly',
      priority: String(entry.priority ?? 0.7),
    });
  }

  // City pages for all locales
  const cities = getCities();
  for (const locale of locales) {
    for (const citySlug of cities) {
      urls.push({
        loc: getLocalizedURL(locale, `cities/${citySlug}`),
        lastmod: BUILD_DATE,
        changefreq: 'weekly',
        priority: locale === defaultLocale ? '0.8' : '0.7',
      });
    }
  }

  // Popular time-difference pairs for all locales
  for (const locale of locales) {
    for (const [cityA, cityB] of POPULAR_TIME_DIFFERENCE_PAIRS) {
      urls.push({
        loc: getLocalizedURL(locale, `time-difference/${cityA}-vs-${cityB}`),
        lastmod: BUILD_DATE,
        changefreq: 'weekly',
        priority: locale === defaultLocale ? '0.8' : '0.7',
      });
    }
  }

  // Timezone abbreviation pages for all locales
  const timezones = getTimezones();
  for (const locale of locales) {
    for (const timezone of timezones) {
      urls.push({
        loc: getLocalizedURL(locale, `timezones/${timezone}`),
        lastmod: BUILD_DATE,
        changefreq: 'weekly',
        priority: locale === defaultLocale ? '0.8' : '0.7',
      });
    }
  }

  // IANA timezone detail pages for all locales
  const ianaZones = getIanaTimezones();
  for (const locale of locales) {
    for (const tzId of ianaZones) {
      urls.push({
        loc: getLocalizedURL(locale, `iana-timezones/${encodeURIComponent(tzId)}`),
        lastmod: BUILD_DATE,
        changefreq: 'monthly',
        priority: locale === defaultLocale ? '0.7' : '0.6',
      });
    }
  }

  // Glossary term pages for all locales
  const terms = getGlossaryTerms();
  for (const locale of locales) {
    for (const term of terms) {
      urls.push({
        loc: getLocalizedURL(locale, `glossary/${term}`),
        lastmod: BUILD_DATE,
        changefreq: 'monthly',
        priority: locale === defaultLocale ? '0.8' : '0.7',
      });
    }
  }

  // Holiday pages (English only)
  const countries = getCountries();
  for (const countryCode of countries) {
    urls.push({
      loc: getLocalizedURL('en', `holidays/${countryCode.toLowerCase()}`),
      lastmod: BUILD_DATE,
      changefreq: 'weekly',
      priority: '0.8',
    });
  }

  // Countdown pages (English only): every holiday x year
  {
    const dataSrc = fs.readFileSync(path.join(process.cwd(), 'lib/countdown.ts'), 'utf-8');
    const ids = Array.from(dataSrc.matchAll(/\["([a-z-]+)", "[^"]+", "[^"]+", [^\]]+\]/g)).map((m) => m[1]);
    const years = (dataSrc.match(/COUNTDOWN_YEARS = \[([^\]]+)\]/)?.[1] || '')
      .split(',')
      .map((x) => x.trim())
      .filter(Boolean);
    for (const id of ids) {
      for (const y of years) {
        urls.push({
          loc: getLocalizedURL('en', `countdown/${id}-${y}`),
          lastmod: BUILD_DATE,
          changefreq: 'daily',
          priority: '0.7',
        });
      }
    }
  }

  // Year progress pages for current and next year
  const currentYear = new Date().getFullYear();
  for (const locale of locales) {
    for (const year of [currentYear, currentYear + 1]) {
      urls.push({
        loc: getLocalizedURL(locale, `year-progress-bar/${year}`),
        lastmod: BUILD_DATE,
        changefreq: 'weekly',
        priority: locale === defaultLocale ? '0.6' : '0.5',
      });
    }
  }

  // Calendar pages for current year ± 5 years
  for (const locale of locales) {
    for (let year = currentYear - 5; year <= currentYear + 5; year++) {
      urls.push({
        loc: getLocalizedURL(locale, `calendar/${year}`),
        lastmod: BUILD_DATE,
        changefreq: 'monthly',
        priority:
          year === currentYear
            ? locale === defaultLocale
              ? '0.8'
              : '0.7'
            : locale === defaultLocale
              ? '0.6'
              : '0.5',
      });
    }
  }

  // Monthly calendar pages for current year and next 2 years
  const currentMonth = new Date().getMonth() + 1;
  for (const locale of locales) {
    for (let year = currentYear; year <= currentYear + 2; year++) {
      for (let month = 1; month <= 12; month++) {
        const monthStr = String(month).padStart(2, '0');
        const isCurrentMonth = year === currentYear && month === currentMonth;
        urls.push({
          loc: getLocalizedURL(locale, `calendar/${year}/${monthStr}`),
          lastmod: BUILD_DATE,
          changefreq: 'monthly',
          priority: isCurrentMonth
            ? locale === defaultLocale
              ? '0.7'
              : '0.6'
            : locale === defaultLocale
              ? '0.5'
              : '0.4',
        });
      }
    }
  }

  // Deduplicate by loc while preserving order
  const seen = new Set<string>();
  return urls.filter((u) => {
    if (seen.has(u.loc)) return false;
    seen.add(u.loc);
    return true;
  });
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

async function generateSitemap() {
  const urls = generateURLs();

  const entries = urls
    .map(
      (url) =>
        `  <url>\n    <loc>${escapeXml(url.loc)}</loc>\n    <lastmod>${url.lastmod}</lastmod>\n    <changefreq>${url.changefreq}</changefreq>\n    <priority>${url.priority}</priority>\n  </url>`
    )
    .join('\n');

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;

  fs.writeFileSync(path.join(process.cwd(), 'public', 'sitemap.xml'), sitemap);

  console.log(`Sitemap generated successfully with ${urls.length} URLs!`);
}

generateSitemap().catch(console.error);
