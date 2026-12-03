import type { Metadata } from 'next';
import BlogList from '@/components/blog/blog-list';

export const metadata: Metadata = {
  title: 'ബ്ലോഗും ലേഖനങ്ങളും — ദിൽജിത്ത്',
  description: 'Flutter, AI, സോഫ്റ്റ്‌വെയർ വികസനം എന്നിവയെക്കുറിച്ചുള്ള മലയാള ലേഖനങ്ങൾ.',
  alternates: { canonical: '/blog/ml', languages: { en: '/blog', ml: '/blog/ml', 'x-default': '/blog' } },
  openGraph: { locale: 'ml_IN', url: '/blog/ml', type: 'website' },
};

export default function MalayalamBlogPage() { return <BlogList locale="ml" />; }
