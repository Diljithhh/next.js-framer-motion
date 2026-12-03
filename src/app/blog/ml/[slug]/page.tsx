import BlogArticle, { articleMetadata } from '@/components/blog/blog-article';
import { blogDb } from '@/lib/db';

type Props = { params: Promise<{ slug: string }> };
export async function generateStaticParams() { return blogDb.getAll(true).filter(post => post.translations?.ml).map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: Props) { return articleMetadata((await params).slug, 'ml'); }
export default async function MalayalamBlogPostPage({ params }: Props) { return <BlogArticle slug={(await params).slug} locale="ml" />; }
