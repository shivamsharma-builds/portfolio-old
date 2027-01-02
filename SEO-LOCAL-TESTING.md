# SEO upgrade and local testing

## Changes
- Added crawlable fallback HTML for portfolio sections before JavaScript/API requests complete.
- Removed the hidden wrapper that prevented initial HTML from being visible.
- Preserved API-driven updates and the existing admin/API architecture.
- Added Person, WebSite and ProfilePage JSON-LD structured data.
- Improved metadata, social preview metadata, image dimensions and preload hints.
- Added keyboard skip navigation and semantic heading hierarchy.
- Removed manually maintained sitemap last-modified date to avoid stale dates.
- Added basic security and sitemap/robots response headers for Netlify.

## Run locally (static front-end)
1. Install Node.js 20 or later.
2. Open a terminal in this folder.
3. Run `npm install`.
4. Run `npm run serve:static`.
5. Visit `http://localhost:4173`.

Static front-end testing does not need database credentials. Admin features and live database content require valid environment variables and a reachable MySQL database.

## Run the full Express app
1. Copy `.env.example` to `.env`.
2. Add your own MySQL and session settings.
3. Run `npm install`.
4. Run `npm start`.
5. Visit `http://localhost:3000`.

Do not commit `.env` or database credentials.

## Verify SEO
- View page source and confirm the H1, section headings, intro and JSON-LD exist before JavaScript runs.
- Run `npm run check` for JavaScript syntax validation.
- After deployment, inspect the URL in Google Search Console and submit `/sitemap.xml`.
- Test performance with PageSpeed Insights and structured data with Google's Rich Results Test.

## Domain
Canonical, Open Graph, JSON-LD and sitemap URLs currently use `https://shivamsharma-builds.netlify.app/`. Update them together if the production domain changes.
