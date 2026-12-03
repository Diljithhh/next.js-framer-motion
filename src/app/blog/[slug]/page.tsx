import BlogArticle, { articleMetadata } from '@/components/blog/blog-article';
import { blogDb } from '@/lib/db';

type Props = { params: Promise<{ slug: string }> };
export async function generateStaticParams() { return blogDb.getAll(true).map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: Props) { return articleMetadata((await params).slug, 'en'); }
export default async function BlogPostPage({ params }: Props) { return <BlogArticle slug={(await params).slug} locale="en" />; }
