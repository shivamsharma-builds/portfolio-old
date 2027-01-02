import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const siteUrl = (process.env.URL || process.env.DEPLOY_PRIME_URL || 'https://shivamsharma-builds.netlify.app').replace(/\/$/, '');
const configSource = await fs.readFile(path.join(root, 'blog-config.js'), 'utf8');
function configValue(key, fallback) {
  const match = configSource.match(new RegExp(`${key}:\\s*["']([^"']+)["']`));
  return match ? match[1] : fallback;
}
const owner = configValue('owner', '');
const repo = configValue('repo', '');
const branch = configValue('branch', 'main');
const postsDirectory = configValue('postsDirectory', 'posts');
const manifestPath = configValue('manifestPath', `${postsDirectory}/posts.json`);

async function readJson(file) { return JSON.parse(await fs.readFile(file, 'utf8')); }
async function loadPosts() {
  const localManifest = path.join(root, manifestPath);
  let posts = await readJson(localManifest);
  if (owner && repo && !owner.includes('YOUR_') && !repo.includes('YOUR_')) {
    try {
      const base = `https://raw.githubusercontent.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/${encodeURIComponent(branch)}`;
      const response = await fetch(`${base}/${manifestPath}`, { signal: AbortSignal.timeout(8000) });
      if (response.ok) posts = await response.json();
    } catch (error) {
      console.warn(`Could not fetch GitHub blog manifest; using bundled posts: ${error.message}`);
    }
  }
  if (!Array.isArray(posts)) throw new Error('Blog manifest must contain an array of posts.');
  return posts;
}
function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
}
function inline(md) {
  return esc(md)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" rel="noopener noreferrer">$1</a>');
}
function markdownToHtml(markdown, pageTitle = '') {
  const body = markdown.replace(/^---\s*[\s\S]*?\n---\s*\n/, '');
  const lines = body.split(/\r?\n/);
  if (lines[0] && /^#\s+/.test(lines[0]) && lines[0].replace(/^#\s+/, '').trim().toLowerCase() === String(pageTitle).trim().toLowerCase()) lines.shift();
  const out = [];
  let paragraph = [], list = null, code = false, codeLines = [];
  const flushParagraph = () => { if (paragraph.length) out.push(`<p>${inline(paragraph.join(' '))}</p>`); paragraph = []; };
  const flushList = () => { if (list) { out.push(`</${list}>`); list = null; } };
  for (const line of lines) {
    if (/^```/.test(line)) {
      flushParagraph(); flushList();
      if (code) { out.push(`<pre><code>${esc(codeLines.join('\n'))}</code></pre>`); codeLines = []; code = false; }
      else code = true;
      continue;
    }
    if (code) { codeLines.push(line); continue; }
    const heading = line.match(/^(#{1,6})\s+(.+)$/);
    const item = line.match(/^\s*[-*+]\s+(.+)$/);
    if (heading) { flushParagraph(); flushList(); const level = heading[1].length; out.push(`<h${level}>${inline(heading[2])}</h${level}>`); }
    else if (item) { flushParagraph(); if (list !== 'ul') { flushList(); list = 'ul'; out.push('<ul>'); } out.push(`<li>${inline(item[1])}</li>`); }
    else if (!line.trim()) { flushParagraph(); flushList(); }
    else { flushList(); paragraph.push(line.trim()); }
  }
  if (code) out.push(`<pre><code>${esc(codeLines.join('\n'))}</code></pre>`);
  flushParagraph(); flushList();
  return out.join('\n');
}
function validSlug(slug) { return typeof slug === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug); }
function dateIso(value) { return /^\d{4}-\d{2}-\d{2}$/.test(String(value || '')) ? value : ''; }
function tagsSafe(tags) { return Array.isArray(tags) && tags.length ? ` · ${tags.map(esc).join(', ')}` : ''; }

const posts = await loadPosts();
const sitemapEntries = [];
const listCards = [];
for (const post of posts) {
  if (!validSlug(post.slug)) { console.warn(`Skipping invalid blog slug: ${post.slug}`); continue; }
  if (!post.title || !post.file || path.basename(post.file) !== post.file) { console.warn(`Skipping incomplete or unsafe blog entry: ${post.slug}`); continue; }
  let markdown;
  try {
    const rawBase = `https://raw.githubusercontent.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/${encodeURIComponent(branch)}`;
    if (owner && repo) {
      try {
        const response = await fetch(`${rawBase}/${postsDirectory}/${encodeURIComponent(post.file)}`, { signal: AbortSignal.timeout(8000) });
        if (response.ok) markdown = await response.text();
      } catch {}
    }
    if (markdown === undefined) markdown = await fs.readFile(path.join(root, postsDirectory, post.file), 'utf8');
  } catch (error) {
    console.warn(`Skipping ${post.slug}: Markdown source unavailable (${error.message})`);
    continue;
  }
  const url = `${siteUrl}/blog/${post.slug}/`;
  const description = post.description || `Read ${post.title} by Shivam Sharma.`;
  const content = markdownToHtml(markdown, post.title);
  const published = dateIso(post.date);
  const tags = Array.isArray(post.tags) ? post.tags : [];
  sitemapEntries.push(`<url><loc>${esc(url)}</loc>${published ? `<lastmod>${published}</lastmod>` : ''}<changefreq>monthly</changefreq><priority>${post.featured ? '0.8' : '0.7'}</priority></url>`);
  listCards.push(`<article class=\"blog-card\">${post.featured ? '<span class=\"blog-featured-label\">Featured</span>' : ''}<h2><a href=\"/blog/${encodeURIComponent(post.slug)}/\">${esc(post.title)}</a></h2><p>${esc(description)}</p><p class=\"blog-post-meta\">${esc(post.date || '')}${tagsSafe(post.tags)}</p></article>`);
  const schema = {
    '@context': 'https://schema.org', '@type': 'BlogPosting', headline: post.title,
    description, datePublished: published || undefined, author: { '@type': 'Person', name: 'Shivam Sharma' },
    publisher: { '@type': 'Person', name: 'Shivam Sharma' }, mainEntityOfPage: url, url,
    keywords: tags.length ? tags.join(', ') : undefined
  };
  const html = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(post.title)} | Shivam Sharma</title><meta name="description" content="${esc(description)}">
<meta name="robots" content="index,follow,max-image-preview:large"><link rel="canonical" href="${esc(url)}">
<meta property="og:type" content="article"><meta property="og:title" content="${esc(post.title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${esc(url)}">
<meta name="twitter:card" content="summary"><meta name="author" content="Shivam Sharma">
${published ? `<meta property="article:published_time" content="${published}">` : ''}
<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>
<link rel="icon" type="image/png" href="/public/icons/favicon.png"><link rel="stylesheet" href="/styles.css">
</head><body><a class="skip-link" href="#article-main">Skip to article</a>
<header class="site-header"><nav class="vertical-nav" aria-label="Main navigation"><a class="brand" href="/index.html">Shivam Sharma</a><div class="right"><ul><li><a href="/index.html">Home</a></li><li><a href="/blog.html">Blog</a></li></ul></div></nav></header>
<main id="article-main" class="blog-page"><nav aria-label="Breadcrumb"><a href="/blog.html">Blog</a> / <span>${esc(post.title)}</span></nav>
<article class="blog-article"><header><span class="section-kicker">${tags.map(esc).join(' · ')}</span><h1>${esc(post.title)}</h1><p class="blog-post-meta">By Shivam Sharma${published ? ` · <time datetime="${published}">${published}</time>` : ''}</p><p>${esc(description)}</p></header>${content}</article>
<p><a href="/blog.html">← Back to all articles</a></p></main><footer class="blog-footer"><a href="/index.html">← Back to portfolio</a><p>© 2027 Shivam Sharma</p></footer></body></html>`;
  const output = path.join(root, 'blog', post.slug, 'index.html');
  await fs.mkdir(path.dirname(output), { recursive: true });
  await fs.writeFile(output, html, 'utf8');
  console.log(`Generated ${path.relative(root, output)}`);
}

const blogPage = path.join(root, 'blog.html');
let blogHtml = await fs.readFile(blogPage, 'utf8');
blogHtml = blogHtml.replace(/(<section id=\"blog-list\"[^>]*>)[\s\S]*?(<\/section>)/, `$1\n${listCards.join('\n')}\n$2`);
await fs.writeFile(blogPage, blogHtml, 'utf8');
const sitemapPath = path.join(root, 'sitemap.xml');
let sitemap = await fs.readFile(sitemapPath, 'utf8');
sitemap = sitemap.replace(/\\n<\/urlset>/, '</urlset>');
sitemap = sitemap.replace(/<url><loc>[^<]*\/blog\/[^<]*<\/loc>[\s\S]*?<\/url>/g, '');
sitemap = sitemap.replace('</urlset>', `${sitemapEntries.join('\n')}\n</urlset>`);
await fs.writeFile(sitemapPath, sitemap, 'utf8');
