import { NextRequest, NextResponse } from 'next/server';
import { blogDb } from '@/lib/db';
import { getAuthFromRequest } from '@/lib/utils/auth-helpers';
import { apiError, readJson, validatePost } from '@/lib/api-validation';
import { refreshBlogPages } from '@/lib/blog-cache';

type Params = { params: Promise<{ slug: string }> };

export async function GET(request: NextRequest, { params }: Params) {
  try {
    const { slug } = await params;
    const publishedOnly = !getAuthFromRequest(request);
    // Next.js already decodes route params. Preserve legacy space/hyphen lookups.
    const post = blogDb.getBySlug(slug, publishedOnly)
      || blogDb.getBySlug(slug.replace(/\s+/g, '-'), publishedOnly)
      || blogDb.getBySlug(slug.replace(/-/g, ' '), publishedOnly);
    if (!post) return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    return NextResponse.json({ post });
  } catch (error) {
    return apiError(error);
  }
}

export async function PUT(request: NextRequest, { params }: Params) {
  try {
    if (!getAuthFromRequest(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const { slug } = await params;
    const existing = blogDb.getBySlug(slug);
    if (!existing?.id) return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    const updates = validatePost(await readJson(request), true);
    if (updates.slug && updates.slug !== slug && blogDb.getBySlug(updates.slug)) return NextResponse.json({ error: 'A post with this slug already exists' }, { status: 409 });
    const updated = blogDb.update(existing.id, updates);
    refreshBlogPages();
    return NextResponse.json({ post: updated });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(request: NextRequest, { params }: Params) {
  try {
    if (!getAuthFromRequest(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const { slug } = await params;
    const existing = blogDb.getBySlug(slug);
    if (!existing?.id) return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    blogDb.delete(existing.id);
    refreshBlogPages();
    return NextResponse.json({ success: true });
  } catch (error) {
    return apiError(error);
  }
}
