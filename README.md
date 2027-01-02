# Shivam Portfolio — Netlify Production Build

This build is prepared for Netlify with:

- Netlify Functions for `/api/*` so the admin API works in a serverless deployment.
- Netlify Blobs for persistent uploads. Uploaded hero/profile images no longer depend on the read-only deploy filesystem.
- A signed, HttpOnly admin session cookie instead of Express in-memory sessions.
- A distinct hero image and profile image target on `index.html`, so the Admin panel's **Hero Photo** and **Profile Image** update the correct sections.
- Browser image compression and local preview before upload.
- Existing TiDB Cloud Serverless (MySQL-compatible) data remains the source of portfolio content.

## Deploy to Netlify

1. Upload/push this project to Netlify.
2. Netlify should detect `netlify.toml`; the publish directory is the project root and Functions are in `netlify/functions`.
3. Add these environment variables in Netlify Project configuration → Environment variables:
   - `DB_HOST`
   - `DB_PORT`
   - `DB_USER`
   - `DB_PASSWORD`
   - `DB_NAME`
   - `DB_SSL=true` (the function enforces TLS 1.2+ for TiDB Serverless)
   - `ADMIN_EMAIL`
   - `ADMIN_PASSWORD`
   - `SESSION_SECRET`
4. Set `DB_PORT=4000`, use the PUBLIC endpoint hostname copied from TiDB Cloud > Connect (hostname only, without `https://` or a port), and use the username/password shown there. TiDB Cloud Serverless requires TLS; the function enables TLS 1.2+.
5. Test the database connection at `/api/health`. A successful response looks like `{"ok":true,"database":"connected","driver":"mysql2"}`.
6. The first non-health API request creates any missing compatible tables/columns and creates the first admin from `ADMIN_EMAIL`/`ADMIN_PASSWORD` if the `admins` table is empty.
7. Open `/admin.html`, sign in, upload a Hero Photo and Profile Image, save, then open the public site and hard-refresh.

## Database

Run `schema.sql` against the existing MySQL database if it has never been initialized. The Netlify function also adds compatible missing columns automatically.

## Important security note

Do **not** commit `.env` or database credentials. Never put real database credentials, admin passwords, or session secrets in the ZIP or a public repository. If any real credentials have previously been shared or committed, rotate them in TiDB Cloud and Netlify.


## Social links and GitHub Markdown blog

The portfolio now includes a Social Links panel, a featured-post panel, and a separate `/blog.html` page. The additions are isolated in `blog-config.js`, `featured-post.js`, `blog.js`, `blog.html`, and an appended CSS section; the existing admin/API/database implementation is not changed.

1. Create a **public** GitHub repository named `portfolio-blog` under `shivamsharma-builds` (or change `owner` and `repo` in `blog-config.js`).
2. Add a `posts/` folder containing Markdown files (`.md`) and a `posts/posts.json` manifest. Keep the manifest format like this:

   ```json
   [
     {
       "slug": "my-first-post",
       "title": "My First Post",
       "description": "A useful summary of the article.",
       "date": "2027-01-02",
       "tags": ["Web Development"],
       "featured": true,
       "file": "my-first-post.md"
     }
   ]
   ```

3. Upload the Markdown file and `posts/posts.json` to GitHub. Mark only one post `featured: true` (the first post is used if none is featured).
4. Update the LinkedIn URL in the Social Links section of `index.html` to your actual profile.
5. Commit/push this portfolio update to the GitHub repository connected to Netlify. Netlify will redeploy the site. Blog post edits in `portfolio-blog` are fetched from GitHub Raw at runtime and do not require a Netlify redeploy.

**SEO note:** the portfolio home page and blog index have crawlable metadata and canonical URLs. Individual Markdown articles are rendered in the browser, so their article-specific title/description/schema are updated client-side; some crawlers may not see the full article. For strongest SEO, generate one static HTML page per Markdown post during the Netlify build (or use a static-site generator). Avoid assuming client-rendered Markdown alone guarantees indexing or rich results.


## Publishing SEO-friendly blog posts

Blog articles are generated as static HTML pages during the Netlify build. This gives each post a crawlable URL such as `/blog/my-article/`, its own title and description, canonical URL, Open Graph tags, BlogPosting JSON-LD, and a sitemap entry.

1. Add a Markdown file under `posts/` (or in the configured public GitHub repository).
2. Add its metadata to `posts/posts.json` with a unique lowercase `slug`, `title`, `description`, `date`, `tags`, `featured`, and `file`.
3. Keep `blog-config.js` pointed at the public GitHub repository if you want Netlify builds to fetch the latest manifest and Markdown from GitHub.
4. Commit and push. Netlify runs `node scripts/build-blog.mjs` and generates the static article pages.

The build uses the bundled `posts/` files as a fallback when GitHub cannot be reached. Update `siteUrl` in `scripts/build-blog.mjs` if your production domain changes and Netlify does not provide the `URL` environment variable.


## Admin-managed blog and LinkedIn content

The Admin portal now includes a **Blog & Featured LinkedIn Post** section. Blog articles are stored in the configured MySQL/TiDB database in `blog_posts`; the API creates this table automatically on the next request. Admins can create/edit/delete posts, set title/slug/description/date/tags, mark one featured, and publish/unpublish. Markdown is rendered on `/blog.html?post=<slug>`. The Featured LinkedIn Post fields are stored in `site_content` and editable from the same admin section.

**SEO note:** The database-backed article view updates its title, description, canonical URL and BlogPosting JSON-LD in the browser. This is convenient for immediate admin edits, but is not equivalent to server-rendered static HTML for every article. For strongest crawlability and clean `/blog/<slug>/` URLs, add a protected build/revalidation workflow or server-rendered article route before relying on this as the only SEO delivery path.
