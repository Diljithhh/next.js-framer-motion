import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { NextRequest } from 'next/server';
import jwt from 'jsonwebtoken';
import { sanitizeBlogHtml, safeContentUrl, serializeJsonLd } from '../src/lib/content';
import { credentials, readJson, validatePost } from '../src/lib/api-validation';
import { generateToken, verifyToken } from '../src/lib/auth';

const post = { slug: 'safe-post', title: 'Title', description: 'Description', content: '<p>Hello</p>', category: 'Flutter' };

test('HTML rendering removes executable tags, attributes and encoded URLs', () => {
  const attacks = [
    '<script>alert(1)</script><p onclick="alert(1)">Hello</p>',
    '<img src="https://example.com/a.jpg" onerror="alert(1)">',
    '<a href="jav&#x61;script:alert(1)">link</a>',
    '<svg><a href="javascript:alert(1)">x</a></svg>',
    '<math><mtext><img src=x onerror=alert(1)></mtext></math>',
    '<a href="java&#10;script:alert(1)">x</a>',
    '<iframe srcdoc="<script>alert(1)</script>"></iframe>',
    '<style><img src=x onerror=alert(1)></style>',
  ];
  for (const attack of attacks) {
    const html = sanitizeBlogHtml(attack);
    assert.doesNotMatch(html, /<\/?(?:script|svg|math|iframe|style)|\son\w+=|javascript:/i);
    assert.equal(sanitizeBlogHtml(html), html);
  }
  assert.equal(sanitizeBlogHtml('<h2>Title</h2><p><strong>Hello</strong> &amp; goodbye</p>'), '<h2>Title</h2><p><strong>Hello</strong> &amp; goodbye</p>');
  assert.equal(safeContentUrl('//evil.example'), false);
  assert.equal(safeContentUrl('/\\evil.example'), false);
  assert.equal(safeContentUrl('data:text/html,test'), false);
  assert.equal(safeContentUrl('/blog/image.png'), true);
});

test('JSON-LD cannot close its script element', () => {
  const data = { title: '</script><script>alert(1)</script>' };
  const json = serializeJsonLd(data);
  assert.equal(json.includes('<'), false);
  assert.deepEqual(JSON.parse(json), data);
});

test('JWT requires a configured secret and validates payloads', () => {
  const previous = process.env.JWT_SECRET;
  try {
    delete process.env.JWT_SECRET;
    assert.throws(() => generateToken({ userId: 1, username: 'test' }), /JWT_SECRET/);
    process.env.JWT_SECRET = 'a'.repeat(64);
    const token = generateToken({ userId: 1, username: 'test' });
    assert.deepEqual(verifyToken(token), { userId: 1, username: 'test' });
    assert.equal(verifyToken(token + 'tampered'), null);
    assert.equal(verifyToken(jwt.sign({ userId: 1, username: 'admin' }, 'your-secret-key-change-this-in-production')), null);
    assert.equal(verifyToken(jwt.sign({ userId: '1', username: 'test' }, process.env.JWT_SECRET)), null);
    process.env.JWT_SECRET = 'b'.repeat(64);
    assert.equal(verifyToken(token), null);
  } finally {
    if (previous === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = previous;
  }
});

test('API validation rejects malformed and unsafe input', async () => {
  for (const fields of [{ ...post, category: '' }, { ...post, tags: [2] }, { ...post, published: 'false' }, { ...post, readTime: -1 }, { ...post, image: 'javascript:alert(1)' }, { ...post, slug: '../admin' }]) {
    assert.throws(() => validatePost(fields));
  }
  assert.throws(() => credentials({ username: {}, password: 'x' }));
  assert.throws(() => credentials({ username: 'test', password: '😀'.repeat(19) }));
  assert.deepEqual(validatePost({ published: false }, true), { published: false });
  assert.equal(validatePost({ ...post, content: '<p onmouseover="x()">safe</p>' }).content, '<p>safe</p>');
  await assert.rejects(readJson(new Request('http://localhost', { method: 'POST', body: 'null' })));
  await assert.rejects(readJson(new Request('http://localhost', { method: 'POST', body: '{' })));
  await assert.rejects(readJson(new Request('http://localhost', { method: 'POST', body: ' '.repeat(2000001) })), /too large/);
});

test('SQLite limits attempts and protects drafts; HTTP admin provisioning is disabled', async () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'portfolio-security-'));
  const previous = process.env.BLOG_DB_PATH;
  process.env.BLOG_DB_PATH = path.join(dir, 'test.db');
  const { default: db, blogDb, loginLimits } = await import('../src/lib/db');
  try {
    for (let i = 0; i < 10; i++) assert.equal(loginLimits.consume('test', 1000), 0);
    assert.equal(loginLimits.consume('test', 1000), 900);
    assert.equal(loginLimits.consume('test', 901000), 0);
    loginLimits.clear('test');
    assert.equal(loginLimits.consume('test', 901001), 0);
    const created = blogDb.create({ ...post, author: 'Test', tags: [], published: false, readTime: 5 });
    assert.equal(blogDb.getBySlug(post.slug, true), null);
    const { GET, POST: createPost } = await import('../src/app/api/blog/route');
    const { GET: getPost, PUT, DELETE } = await import('../src/app/api/blog/[slug]/route');
    const publicList = await GET(new NextRequest('http://localhost/api/blog'));
    assert.deepEqual((await publicList.json()).posts, []);
    const context = { params: Promise.resolve({ slug: post.slug }) };
    assert.equal((await getPost(new NextRequest(`http://localhost/api/blog/${post.slug}`), context)).status, 404);
    assert.equal((await createPost(new NextRequest('http://localhost/api/blog', { method: 'POST', body: '{}' }))).status, 401);
    assert.equal((await PUT(new NextRequest(`http://localhost/api/blog/${post.slug}`, { method: 'PUT', body: '{}' }), context)).status, 401);
    assert.equal((await DELETE(new NextRequest(`http://localhost/api/blog/${post.slug}`, { method: 'DELETE' }), context)).status, 401);
    blogDb.update(created.id!, { published: true });
    assert.equal(blogDb.getBySlug(post.slug, true)?.title, 'Title');
    blogDb.delete(created.id!);
    assert.equal(blogDb.getBySlug(post.slug), null);
    const { POST } = await import('../src/app/api/auth/init/route');
    assert.equal((await POST()).status, 403);
  } finally {
    db.close();
    if (previous === undefined) delete process.env.BLOG_DB_PATH;
    else process.env.BLOG_DB_PATH = previous;
    rmSync(dir, { recursive: true, force: true });
  }
});
