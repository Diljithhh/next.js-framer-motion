import { NextRequest, NextResponse } from 'next/server';
import { blogDb, type BlogPost } from '@/lib/db';
import { getAuthFromRequest } from '@/lib/utils/auth-helpers';
import { apiError, readJson, validatePost } from '@/lib/api-validation';
import { refreshBlogPages } from '@/lib/blog-cache';

export async function GET(request: NextRequest) {
  try {
    const auth = getAuthFromRequest(request);
    return NextResponse.json({ posts: blogDb.getAll(!auth) });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!getAuthFromRequest(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const fields = validatePost(await readJson(request));
    if (blogDb.getBySlug(fields.slug!)) return NextResponse.json({ error: 'A post with this slug already exists' }, { status: 409 });
    const post = {
      author: 'Diljith V D', tags: [], seoKeywords: [], readTime: 5, published: false,
      ...fields,
    } as Omit<BlogPost, 'id' | 'createdAt' | 'updatedAt'>;
    const created = blogDb.create(post);
    refreshBlogPages();
    return NextResponse.json({ post: created }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
