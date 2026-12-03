import type { BlogPost } from './db';

export type BlogLocale = 'en' | 'ml';

export interface BlogTranslation {
  title: string;
  description: string;
  content: string;
  category?: string;
}

export const blogLabels = {
  en: {
    heading: 'Blog & Articles', intro: 'Technical insights, tutorials, and thoughts on Flutter, AI, and software development',
    readMore: 'Read more', back: 'Back to Blog', related: 'Related Articles', empty: 'No blog posts yet. Check back soon!',
    readingTime: (minutes: number) => `${minutes} min read`, role: 'Full Stack & Flutter Developer',
    translationMissing: 'This article is currently available in English. A Malayalam translation has not been added yet.',
    englishOnly: 'Available in English', languageLabel: 'Article language', dateLocale: 'en-IN',
  },
  ml: {
    heading: 'ബ്ലോഗും ലേഖനങ്ങളും', intro: 'Flutter, AI, സോഫ്റ്റ്‌വെയർ വികസനം എന്നിവയെക്കുറിച്ചുള്ള അനുഭവങ്ങളും പഠനങ്ങളും',
    readMore: 'തുടർന്നു വായിക്കുക', back: 'ബ്ലോഗിലേക്ക് മടങ്ങുക', related: 'ബന്ധപ്പെട്ട ലേഖനങ്ങൾ', empty: 'ഇതുവരെ ലേഖനങ്ങളൊന്നും പ്രസിദ്ധീകരിച്ചിട്ടില്ല.',
    readingTime: (minutes: number) => `വായിക്കാൻ ${minutes} മിനിറ്റ്`, role: 'ഫുൾ സ്റ്റാക്ക്, Flutter ഡെവലപ്പർ',
    translationMissing: 'ഈ ലേഖനത്തിന്റെ മലയാള പരിഭാഷ ഇതുവരെ ചേർത്തിട്ടില്ല. ഇപ്പോൾ ഇംഗ്ലീഷിൽ വായിക്കാം.',
    englishOnly: 'ഇംഗ്ലീഷിൽ ലഭ്യമാണ്', languageLabel: 'ലേഖനത്തിന്റെ ഭാഷ', dateLocale: 'ml-IN',
  },
} as const;

export function blogHref(locale: BlogLocale, slug?: string): string {
  const base = locale === 'ml' ? '/blog/ml' : '/blog';
  return slug ? `${base}/${encodeURIComponent(slug)}` : base;
}

export function localizePost(post: BlogPost, locale: BlogLocale): BlogPost {
  const translated = locale === 'ml' ? post.translations?.ml : undefined;
  return translated ? { ...post, ...translated, category: translated.category || post.category } : post;
}

export function articleLanguages(post: BlogPost) {
  return {
    en: blogHref('en', post.slug),
    ...(post.translations?.ml ? { ml: blogHref('ml', post.slug) } : {}),
    'x-default': blogHref('en', post.slug),
  };
}
