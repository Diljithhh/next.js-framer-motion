import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtempSync, rmSync } from 'node:fs';
import path from 'node:path';
import { tmpdir } from 'node:os';
import Database from 'better-sqlite3';
import { validatePost } from '../src/lib/api-validation';
import { articleLanguages, blogHref, localizePost } from '../src/lib/blog-localization';
import type { BlogPost } from '../src/lib/db';

const translation = { title: 'മലയാളം തലക്കെട്ട്', description: 'മലയാളം വിവരണം', content: '<p>മലയാളം ലേഖനം</p>', category: 'സാങ്കേതികവിദ്യ' };
const post: BlogPost = { slug: 'example-post', title: 'English title', description: 'English description', content: '<p>English content</p>', category: 'Technology', author: 'Test', tags: [], readTime: 3, published: false };

test('localized URLs and content preserve the English original', () => {
  const bilingual = { ...post, translations: { ml: translation } };
  assert.equal(blogHref('ml', post.slug), '/blog/ml/example-post');
  assert.equal(blogHref('en'), '/blog');
  assert.equal(localizePost(bilingual, 'ml').title, translation.title);
  assert.equal(localizePost(bilingual, 'en').title, post.title);
  assert.equal(bilingual.title, post.title);
  assert.equal(articleLanguages(bilingual).ml, '/blog/ml/example-post');
  assert.equal(localizePost(post, 'ml'), post);
  assert.equal(articleLanguages(post).ml, undefined);
});

test('translation validation rejects partial translations and removes unsafe markup', () => {
  for (const translations of [null, [], { fr: translation }, { ml: {} }, { ml: { ...translation, title: '' } }, { ml: { ...translation, content: '<script>x()</script>' } }]) {
    assert.throws(() => validatePost({ translations }, true));
  }
  assert.deepEqual(validatePost({ translations: {} }, true).translations, {});
  const validated = validatePost({ translations: { ml: { ...translation, content: '<p onclick="x()">മലയാളം</p>' } } }, true);
  assert.equal(validated.translations?.ml?.content, '<p>മലയാളം</p>');
  assert.throws(() => validatePost({ slug: 'ml' }, true), /reserved/);
});

test('SQLite saves, updates and removes translations without changing publish status', async () => {
  const directory = mkdtempSync(path.join(tmpdir(), 'blog-localization-'));
  const previous = process.env.BLOG_DB_PATH;
  process.env.BLOG_DB_PATH = path.join(directory, 'test.db');
  // Simulate a real database from before translation support, including an existing draft.
  const legacy = new Database(process.env.BLOG_DB_PATH);
  legacy.exec(`CREATE TABLE blog_posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL, description TEXT NOT NULL, content TEXT NOT NULL,
    author TEXT NOT NULL, category TEXT NOT NULL, tags TEXT NOT NULL,
    read_time INTEGER NOT NULL DEFAULT 5, image TEXT, published BOOLEAN NOT NULL DEFAULT 0,
    seo_keywords TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);
  legacy.prepare('INSERT INTO blog_posts (slug, title, description, content, author, category, tags) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run('legacy-post', 'Existing English post', 'Original description', '<p>Original article</p>', 'Test', 'Technology', '[]');
  legacy.close();
  const { default: db, blogDb } = await import('../src/lib/db');
  try {
    const original = blogDb.getBySlug('legacy-post')!;
    assert.equal(original.title, 'Existing English post');
    assert.equal(original.content, '<p>Original article</p>');
    assert.equal(original.published, false);
    assert.deepEqual(original.translations, {});
    const created = blogDb.create({ ...post, translations: { ml: translation } });
    assert.deepEqual(created.translations?.ml, translation);
    assert.equal(blogDb.getAll(true).length, 0);
    blogDb.update(created.id!, { published: true });
    assert.equal(blogDb.getBySlug(post.slug, true)?.translations?.ml?.title, translation.title);
    const updated = blogDb.update(created.id!, { translations: { ml: { ...translation, title: 'പുതിയ തലക്കെട്ട്' } } })!;
    assert.equal(updated.title, post.title);
    assert.equal(updated.published, true);
    assert.equal(updated.translations?.ml?.title, 'പുതിയ തലക്കെട്ട്');
    blogDb.update(created.id!, { description: 'Changed English description' });
    assert.equal(blogDb.getById(created.id!)?.translations?.ml?.title, 'പുതിയ തലക്കെട്ട്');
    blogDb.update(created.id!, { translations: {} });
    assert.deepEqual(blogDb.getById(created.id!)?.translations, {});
  } finally {
    db.close();
    if (previous === undefined) delete process.env.BLOG_DB_PATH;
    else process.env.BLOG_DB_PATH = previous;
    rmSync(directory, { recursive: true, force: true });
  }
});
