import { serializeJsonLd, sanitizeBlogHtml } from '@/lib/content';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { blogDb } from '@/lib/db';
import { Calendar, Clock, ArrowLeft } from 'lucide-react';
import GeometricNavigation from '@/components/geometric-navigation';

import BlogLanguageSwitcher from './language-switcher';
import { articleLanguages, blogHref, blogLabels, localizePost, type BlogLocale } from '@/lib/blog-localization';

export function findPublishedPost(slug: string) {
  return blogDb.getBySlug(slug, true)
    || blogDb.getBySlug(slug.replace(/\s+/g, '-'), true)
    || blogDb.getBySlug(slug.replace(/-/g, ' '), true);
}

export async function articleMetadata(slug: string, locale: BlogLocale): Promise<Metadata> {
  const original = findPublishedPost(slug);
  if (!original) return { title: 'Post Not Found', robots: { index: false } };
  const post = localizePost(original, locale);
  const translated = locale === 'en' || Boolean(original.translations?.ml);
  return {
    title: `${post.title} | Blog`, description: post.description,
    keywords: post.seoKeywords || post.tags, authors: [{ name: post.author }],
    robots: translated ? undefined : { index: false, follow: true },
    openGraph: {
      title: post.title, description: post.description, type: 'article',
      locale: locale === 'ml' && translated ? 'ml_IN' : 'en_IN',
      url: blogHref(translated ? locale : 'en', post.slug),
      publishedTime: post.createdAt, authors: [post.author], tags: post.tags,
      images: post.image ? [new URL(post.image, 'https://diljithh.vercel.app').href] : [],
    },
    alternates: { canonical: blogHref(translated ? locale : 'en', post.slug), languages: articleLanguages(original) },
  };
}

export default async function BlogArticle({ slug, locale }: { slug: string; locale: BlogLocale }) {
  const original = findPublishedPost(slug);
  if (!original) notFound();
  const post = localizePost(original, locale);
  const labels = blogLabels[locale];
  const contentLocale = locale === 'ml' && original.translations?.ml ? 'ml' : 'en';
  const relatedPosts = blogDb.getAll(true)
    .filter(item => item.slug !== original.slug && (item.category === original.category || item.tags.some(tag => original.tags.includes(tag))))
    .slice(0, 3).map(item => localizePost(item, locale));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "headline": post.title,
    "inLanguage": contentLocale,
    "description": post.description,
    "image": post.image ? new URL(post.image, 'https://diljithh.vercel.app').href : undefined,
    "datePublished": post.createdAt,
    "dateModified": post.updatedAt || post.createdAt,
    "author": {
      "@type": "Person",
      "name": post.author,
      "url": "https://diljithh.vercel.app"
    },
    "publisher": {
      "@type": "Person",
      "name": post.author
    },
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": `https://diljithh.vercel.app${blogHref(contentLocale, post.slug)}`
    },
    "articleSection": post.category,
    "keywords": post.tags.join(", ")
  };

  return (
    <main lang={locale} className="relative min-h-screen bg-black">
      <GeometricNavigation />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      <article className="relative min-h-screen py-32 md:py-40 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/[0.03] via-transparent to-rose-500/[0.03]" />

        <div className="relative z-10 w-full flex flex-col items-center px-6 md:px-12">
          <div className="max-w-4xl w-full">
            <BlogLanguageSwitcher locale={locale} slug={post.slug} />
            {locale === 'ml' && !original.translations?.ml && (
              <p className="mb-6 rounded-xl border border-indigo-300/20 bg-indigo-400/5 p-4 text-sm leading-relaxed text-indigo-100">{labels.translationMissing}</p>
            )}
            {/* Back Button */}
            <Link
              href={blogHref(locale)}
              className="inline-flex items-center gap-2 text-white/60 hover:text-white mb-8 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              {labels.back}
            </Link>

            {/* Article Header */}
            <header lang={contentLocale} className="mb-12">
              <div lang={locale} className="flex items-center gap-4 text-sm text-white/60 mb-4 flex-wrap">
                <span className="px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-300">
                  {post.category}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  {new Date(post.createdAt || '').toLocaleDateString(labels.dateLocale, {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {labels.readingTime(post.readTime)}
                </span>
              </div>

              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-snug tracking-tight">
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-300 via-white to-rose-300">
                  {post.title}
                </span>
              </h1>

              <p className="text-xl md:text-2xl text-white/80 leading-relaxed">
                {post.description}
              </p>

              <div className="flex flex-wrap gap-2 mt-6">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 text-sm rounded-full bg-white/[0.05] border border-white/10 text-white/70"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </header>

            {/* Article Content */}
            <div lang={contentLocale} className="prose prose-invert prose-lg max-w-none">
              <div
                className="text-white/90 leading-relaxed space-y-6 [&>h2]:text-2xl [&>h2]:font-bold [&>h2]:mt-8 [&>h2]:mb-4 [&>h2]:text-white [&>h3]:text-xl [&>h3]:font-semibold [&>h3]:mt-6 [&>h3]:mb-3 [&>h3]:text-white/95 [&>p]:mb-4 [&>p]:leading-relaxed [&>ul]:list-disc [&>ul]:ml-6 [&>ul]:mb-4 [&>ul]:space-y-2 [&>li]:text-white/80 [&>pre]:bg-white/[0.05] [&>pre]:border [&>pre]:border-white/10 [&>pre]:rounded-lg [&>pre]:p-4 [&>pre]:overflow-x-auto [&>code]:text-indigo-300 [&>code]:bg-white/[0.05] [&>code]:px-1 [&>code]:rounded"
                dangerouslySetInnerHTML={{ __html: sanitizeBlogHtml(post.content) }}
              />
            </div>

            {/* Author Info */}
            <div className="mt-16 pt-8 border-t border-white/10">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-500/20 to-rose-500/20 border border-white/10 flex items-center justify-center">
                  <span className="text-2xl font-bold text-white">DV</span>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">{post.author}</h3>
                  <p className="text-white/60">{labels.role}</p>
                </div>
              </div>
            </div>

            {/* Related Posts */}
            {relatedPosts.length > 0 && (
              <div className="mt-16 pt-8 border-t border-white/10">
                <h2 className="text-2xl font-bold text-white mb-6">{labels.related}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {relatedPosts.map((relatedPost) => (
                    <Link
                      key={relatedPost.slug}
                      lang={locale === 'ml' && relatedPost.translations?.ml ? 'ml' : 'en'}
                      href={blogHref(locale === 'ml' && relatedPost.translations?.ml ? 'ml' : 'en', relatedPost.slug)}
                      className="group p-6 rounded-xl bg-white/[0.03] border border-white/10 hover:bg-white/[0.05] hover:border-white/20 transition-all"
                    >
                      <h3 className="text-lg font-bold text-white mb-2 group-hover:text-indigo-300 transition-colors">
                        {relatedPost.title}
                      </h3>
                      <p className="text-white/60 text-sm line-clamp-2">
                        {relatedPost.description}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </article>
    </main>
  );
}

