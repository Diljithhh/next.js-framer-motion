import { MetadataRoute } from 'next'
import { blogDb } from '@/lib/db'
import { articleLanguages, blogHref } from '@/lib/blog-localization'

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://diljithh.vercel.app'
  const posts = blogDb.getAll(true) // Only published posts

  const postEntries: MetadataRoute.Sitemap = posts.flatMap((post) => {
    const languages = Object.fromEntries(Object.entries(articleLanguages(post)).map(([language, url]) => [language, `${baseUrl}${url}`]));
    const locales = post.translations?.ml ? ['en', 'ml'] as const : ['en'] as const;
    return locales.map(locale => ({
      url: `${baseUrl}${blogHref(locale, post.slug)}`,
      lastModified: new Date(post.updatedAt || post.createdAt || new Date()),
      changeFrequency: 'monthly' as const, priority: 0.8,
      alternates: { languages },
    }));
  });

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 1,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/services`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/social`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/blog/ml`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.8,
      alternates: { languages: { en: `${baseUrl}/blog`, ml: `${baseUrl}/blog/ml` } },
    },
    ...postEntries,
  ]
}

