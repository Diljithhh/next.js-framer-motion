import { NextResponse } from 'next/server';
import type { BlogPost } from './db';
import { safeContentUrl, sanitizeBlogHtml } from './content';

export class InputError extends Error {}

export async function readJson(request: Request): Promise<Record<string, unknown>> {
  // Bound actual bytes as well as Content-Length, which may be absent or untrusted.
  const reader = request.body?.getReader();
  if (!reader) throw new InputError('A JSON object is required');
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 2_000_000) {
        await reader.cancel();
        throw new InputError('Request body is too large');
      }
      chunks.push(value);
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
    const body: unknown = JSON.parse(new TextDecoder().decode(bytes));
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new InputError('A JSON object is required');
    return body as Record<string, unknown>;
  } catch (error) {
    if (error instanceof InputError) throw error;
    throw new InputError('Invalid JSON body');
  } finally {
    reader.releaseLock();
  }
}

export function credentials(body: Record<string, unknown>) {
  const { username, password } = body;
  if (typeof username !== 'string' || !username.trim() || username.length > 64 || typeof password !== 'string' || !password || Buffer.byteLength(password, 'utf8') > 72) {
    throw new InputError('Username and password are required (username up to 64 characters; password up to 72 bytes)');
  }
  return { username: username.trim(), password };
}

export function validatePost(body: Record<string, unknown>, partial = false): Partial<BlogPost> {
  const result: Partial<BlogPost> = {};
  const limits = { slug: 160, title: 200, description: 1000, content: 250000, category: 80, author: 120 } as const;
  for (const [key, limit] of Object.entries(limits) as [keyof typeof limits, number][]) {
    const value = body[key];
    if (value === undefined && (partial || key === 'author')) continue;
    if (typeof value !== 'string' || !value.trim() || value.length > limit) throw new InputError(`${key} is required and must be at most ${limit} characters`);
    result[key] = key === 'content' ? sanitizeBlogHtml(value) : value.trim();
  }
  if (result.slug === 'ml') throw new InputError('The slug ml is reserved for the Malayalam blog');
  if (result.slug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(result.slug)) throw new InputError('Slug must contain lowercase letters, numbers and single hyphens');
  if (result.content !== undefined && !result.content.trim()) throw new InputError('Content must contain supported text or images');
  for (const key of ['tags', 'seoKeywords'] as const) {
    const value = body[key];
    if (value === undefined) continue;
    if (!Array.isArray(value) || value.length > 30 || value.some(item => typeof item !== 'string' || !item.trim() || item.length > 100)) throw new InputError(`${key} must contain up to 30 strings of at most 100 characters`);
    result[key] = value.map(item => (item as string).trim());
  }
  if (body.published !== undefined) {
    if (typeof body.published !== 'boolean') throw new InputError('published must be a boolean');
    result.published = body.published;
  }
  if (body.readTime !== undefined) {
    if (typeof body.readTime !== 'number' || !Number.isInteger(body.readTime) || body.readTime < 1 || body.readTime > 180) throw new InputError('readTime must be an integer between 1 and 180');
    result.readTime = body.readTime;
  }
  if (body.image !== undefined) {
    if (typeof body.image !== 'string' || body.image.length > 2048 || (body.image !== '' && !safeContentUrl(body.image))) throw new InputError('image must be a local path or HTTP(S) URL');
    result.image = body.image;
  }
  if (body.translations !== undefined) {
    const translations = body.translations;
    if (!translations || typeof translations !== 'object' || Array.isArray(translations)) throw new InputError('translations must be an object');
    const entries = Object.entries(translations);
    result.translations = {};
    for (const [locale, translation] of entries) {
      if (locale !== 'ml') throw new InputError('Only Malayalam translations are supported');
      if (!translation || typeof translation !== 'object' || Array.isArray(translation)) throw new InputError('Malayalam translation must be an object');
      const fields = translation as Record<string, unknown>;
      for (const [key, limit] of Object.entries({ title: 200, description: 1000, content: 250000 })) {
        if (typeof fields[key] !== 'string' || !(fields[key] as string).trim() || (fields[key] as string).length > limit) throw new InputError(`Malayalam ${key} is required and must be at most ${limit} characters`);
      }
      if (fields.category !== undefined && (typeof fields.category !== 'string' || fields.category.length > 80)) throw new InputError('Malayalam category must be at most 80 characters');
      const content = sanitizeBlogHtml(fields.content as string);
      if (!content.trim()) throw new InputError('Malayalam content must contain supported text or images');
      result.translations.ml = {
        title: (fields.title as string).trim(), description: (fields.description as string).trim(), content,
        ...(typeof fields.category === 'string' && fields.category.trim() ? { category: fields.category.trim() } : {}),
      };
    }
  }
  return result;
}

export function apiError(error: unknown) {
  if (error instanceof InputError) return NextResponse.json({ error: error.message }, { status: 400 });
  console.error('API request failed:', error);
  return NextResponse.json({ error: 'Unable to complete the request' }, { status: 500 });
}
