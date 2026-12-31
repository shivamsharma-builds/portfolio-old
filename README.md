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
