import type { Metadata } from 'next';
import BlogList from '@/components/blog/blog-list';

export const metadata: Metadata = {
  title: 'Blog — Flutter, AI & Development Articles',
  description: 'Articles on Flutter, AI, and software development by Diljith V D.',
  alternates: { canonical: '/blog', languages: { en: '/blog', ml: '/blog/ml', 'x-default': '/blog' } },
};

export default function BlogPage() { return <BlogList locale="en" />; }
