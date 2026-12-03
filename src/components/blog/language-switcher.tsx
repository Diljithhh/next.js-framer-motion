import Link from 'next/link';
import { blogHref, type BlogLocale } from '@/lib/blog-localization';

export default function BlogLanguageSwitcher({ locale, slug }: { locale: BlogLocale; slug?: string }) {
  return (
    <nav aria-label={locale === 'ml' ? 'ഭാഷ തിരഞ്ഞെടുക്കുക' : 'Choose language'} className="mb-8 flex flex-wrap items-center justify-center gap-2">
      {(['en', 'ml'] as const).map(language => (
        <Link key={language} href={blogHref(language, slug)} hrefLang={language} lang={language} aria-current={locale === language ? 'page' : undefined}
          className={`rounded-full border px-4 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-300 ${locale === language ? 'border-indigo-300/40 bg-indigo-400/10 text-white' : 'border-white/10 text-white/60 hover:text-white'}`}>
          {language === 'en' ? 'English' : 'മലയാളം'}
        </Link>
      ))}
    </nav>
  );
}
