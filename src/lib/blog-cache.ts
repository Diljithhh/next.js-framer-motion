import { revalidatePath } from 'next/cache';

export function refreshBlogPages() {
  revalidatePath('/blog');
  revalidatePath('/blog/ml');
  revalidatePath('/blog/ml/[slug]', 'page');
  // Includes related-post lists and old URLs after a slug change or deletion.
  revalidatePath('/blog/[slug]', 'page');
  revalidatePath('/sitemap.xml');
}
