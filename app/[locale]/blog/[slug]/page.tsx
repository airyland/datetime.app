import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import BlogPost from '@/components/blog/BlogPost'
import { BreadcrumbJsonLd } from '@/components/breadcrumb-jsonld'
import { promises as fs } from 'fs'
import path from 'path'
import { OG_IMAGES, TWITTER_IMAGES, englishOnlyAlternates } from '@/lib/seo'

interface BlogPostData {
  slug: string
  title: string
  description: string
  date: string
  updated?: string
  author: string
  tags: string[]
  keywords: string
  image: string
  readTime: string
  content: string
  published: boolean
  noindex?: boolean
}

async function getPost(slug: string): Promise<BlogPostData | null> {
  try {
    const filePath = path.join(process.cwd(), 'data', 'blog', 'posts.json')
    const fileContent = await fs.readFile(filePath, 'utf8')
    const posts = JSON.parse(fileContent)
    const now = new Date()
    const post = posts.find((p: BlogPostData) => p.slug === slug && p.published && new Date(p.date) <= now)
    return post || null
  } catch (error) {
    console.error('Error loading blog post:', error)
    return null
  }
}

async function getAllPosts(): Promise<BlogPostData[]> {
  try {
    const filePath = path.join(process.cwd(), 'data', 'blog', 'posts.json')
    const fileContent = await fs.readFile(filePath, 'utf8')
    const posts = JSON.parse(fileContent)
    const now = new Date()
    return posts.filter((p: BlogPostData) => p.published && new Date(p.date) <= now)
  } catch (error) {
    console.error('Error loading blog posts:', error)
    return []
  }
}

export async function generateStaticParams() {
  const posts = await getAllPosts()
  return posts.map(post => ({
    slug: post.slug,
  }))
}

export async function generateMetadata({ params: paramsPromise }: { params: Promise<{ slug: string; locale: string }> }): Promise<Metadata> {
  const params = await paramsPromise
  const post = await getPost(params.slug)

  if (!post) {
    return {
      title: 'Post Not Found | Datetime.app',
      description: 'The requested blog post could not be found.',
      robots: { index: false, follow: true },
    }
  }

  const canonicalUrl = `https://datetime.app/blog/${post.slug}`

  return {
    title: `${post.title} | Datetime.app`,
    description: post.description,
    keywords: post.keywords,
    authors: [{ name: post.author, url: 'https://datetime.app/about' }],
    robots: post.noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      title: post.title,
      description: post.description,
      type: 'article',
      publishedTime: post.date,
      modifiedTime: post.updated || post.date,
      authors: [post.author],
      tags: post.tags,
      images: OG_IMAGES,
      url: canonicalUrl,
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.description,
      images: TWITTER_IMAGES,
    },
    alternates: englishOnlyAlternates(`blog/${post.slug}`),
  }
}

export default async function BlogPostPage({ params: paramsPromise }: { params: Promise<{ slug: string; locale: string }> }) {
  const params = await paramsPromise
  const post = await getPost(params.slug)

  if (!post) {
    notFound()
  }

  const allPosts = await getAllPosts()
  const relatedPosts = allPosts
    .filter(p => p.slug !== post.slug && !p.noindex)
    .filter(p => p.tags.some(tag => post.tags.includes(tag)))
    .slice(0, 3)

  const canonicalUrl = `https://datetime.app/blog/${post.slug}`

  const blogPostingJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.updated || post.date,
    url: canonicalUrl,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonicalUrl,
    },
    image: ['https://datetime.app/og.png'],
    keywords: post.tags,
    inLanguage: 'en',
    author: {
      '@type': 'Organization',
      name: post.author,
      url: 'https://datetime.app/about',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Datetime.app',
      url: 'https://datetime.app',
      logo: {
        '@type': 'ImageObject',
        url: 'https://datetime.app/favicon-512x512.png',
      },
    },
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogPostingJsonLd) }}
      />
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: 'https://datetime.app' },
          { name: 'Blog', url: 'https://datetime.app/blog' },
          { name: post.title, url: canonicalUrl },
        ]}
      />
      <BlogPost post={post} relatedPosts={relatedPosts} locale={params.locale} />
    </>
  )
}
