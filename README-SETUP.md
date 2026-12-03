# Portfolio and blog setup

## Run locally

Use a Node.js version supported by the installed Next.js and better-sqlite3 packages.

```sh
npm ci
npm run dev
```

Set `JWT_SECRET` in `.env.local` before signing in. It must contain at least 32 bytes of unpredictable data. Generate it with `openssl rand -hex 48`. Never commit the value. Changing this secret invalidates existing sessions. A local secret does not configure a deployed environment; set the production secret in your hosting provider too.

## Admin accounts

Create an account on the machine that owns the database:

```sh
node --env-file=.env.local --import tsx scripts/init-admin.ts <username> <password>
```

Use a unique password of at least 12 characters (at most 72 UTF-8 bytes, the bcrypt limit). Sign in at `/admin/login`. `/api/auth/init` is disabled; new admins cannot be provisioned over HTTP.

The admin panel supports rich-text posts, editing, deletion, drafts, publishing, tags, categories, featured images and SEO keywords. Posts are written manually; AI generation and scheduled publishing are not implemented.

## Storage and deployment

SQLite defaults to `data/blog.db`. Set `BLOG_DB_PATH` to an absolute path on a persistent writable volume when deploying. Back up this database: it contains accounts and articles. Ephemeral/serverless filesystems such as Vercel functions are unsuitable for this storage design; use persistent Node.js hosting or migrate to a hosted database before deploying there. Multiple workers must share the same database for the login limiter to work across them.

Login allows ten attempts per username in a fifteen-minute window. The counter is stored in SQLite and resets on successful login. Add an edge/IP limiter at your reverse proxy for broader bot protection.

## Blog safety and updates

Blog input is validated and HTML is rebuilt from an allowlist using an HTML parser. Scripts, event handlers, embeds, inline styles and unsafe URLs are removed. Existing content is also sanitized when rendered. Supported formatting includes headings, paragraphs, lists, emphasis, quotes, code, links and images.

Blog mutations invalidate the listing, article pages (including related posts and old slugs), and sitemap. Only published posts are visible to unauthenticated readers. API writes require an admin cookie. Session cookies are HTTP-only and secure in production.

## Blog languages

English uses `/blog` and `/blog/<slug>`. Malayalam uses `/blog/ml` and `/blog/ml/<slug>`. Readers can switch languages from either the listing or an article. Malayalam pages label English-only articles clearly rather than presenting English text as a translation.

In Admin, expand **മലയാളം · Malayalam translation** and add the title, description and article together. The optional Malayalam category replaces the English category in that reading view. Empty every translation field to remove it. English and Malayalam share one post and its published status. This is stored translation support; there is no automatic translation service or paid AI call.

The database adds a translations column to existing posts without replacing content. Localized pages include language metadata, canonical and alternate links, localized dates, and sitemap entries for published translations. Existing English URLs continue working.

## Contact

Both contact forms submit directly to Web3Forms, without opening the visitor’s email app.

1. Create a free access key at https://web3forms.com for **diljithdevflutter@gmail.com** and complete email verification.
2. Add the key to `.env.local`:

   ```env
   NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY=your_verified_access_key
   ```

3. Restart `npm run dev`. In production, set the same variable in the hosting provider and rebuild/redeploy. Next.js embeds `NEXT_PUBLIC_` variables at build time.
4. Submit a test enquiry and confirm it arrives in the target inbox (check Spam too).

The access key determines the recipient: use the key verified for the email above. It is intended for client-side forms and is visible in the browser; never place Gmail passwords, app passwords, or JWT secrets in this variable. No Gmail mailbox access is required.

The forms disable repeated submissions, include a honeypot, show provider-confirmed submission status, and retain input on failure. A missing key produces an email fallback rather than a false success message. Submissions are processed by Web3Forms; no local message database is used.

## Checks

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm audit
```

Build and lint run separately under Next.js 16. The lint configuration uses the native flat config. TypeScript 5.9 is used because the installed TypeScript ESLint integration does not support TypeScript 7.
