(() => {
  const list = document.getElementById("blog-list");
  const article = document.getElementById("blog-article");
  const status = document.getElementById("blog-status");
  if (!list || !article || !status) return;
  const cfg = window.PORTFOLIO_BLOG || {};
  const esc = value => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  const cleanSlug = value => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(value || ""));
  const postUrl = slug => `/blog/${encodeURIComponent(slug)}/`;
  const tagsText = tags => Array.isArray(tags) ? tags.join(", ") : String(tags || "");
  function card(post) {
    const el = document.createElement("article"); el.className = "blog-card";
    el.innerHTML = `${post.featured ? '<span class="blog-featured-label">Featured</span>' : ''}<h2><a href="${postUrl(post.slug)}">${esc(post.title)}</a></h2><p>${esc(post.description || "")}</p><p class="blog-post-meta">${esc(post.published_date || post.date || "")}${tagsText(post.tags) ? ` · ${esc(tagsText(post.tags))}` : ""}</p>`;
    return el;
  }
  async function json(url) { const r = await fetch(url, {cache:"no-store"}); if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); }
  async function githubPosts() {
    if (!cfg.owner || !cfg.repo) return [];
    const base = `https://raw.githubusercontent.com/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}/${encodeURIComponent(cfg.branch || "main")}`;
    const manifest = await json(`${base}/${cfg.manifestPath || "posts/posts.json"}`);
    if (!Array.isArray(manifest)) return [];
    return Promise.all(manifest.filter(p => cleanSlug(p.slug) && p.file && !p.file.includes("/")).map(async p => {
      try { const markdown = await (await fetch(`${base}/${cfg.postsDirectory || "posts"}/${encodeURIComponent(p.file)}`, {cache:"no-store"})).text(); return {...p, markdown, published_date:p.published_date || p.date || "", source:"github"}; }
      catch { return {...p, markdown:"", published_date:p.published_date || p.date || "", source:"github"}; }
    }));
  }
  async function load() {
    const results = await Promise.allSettled([json("/api/public"), githubPosts()]);
    const dbPosts = results[0].status === "fulfilled" && Array.isArray(results[0].value.blogPosts) ? results[0].value.blogPosts : [];
    const ghPosts = results[1].status === "fulfilled" ? results[1].value : [];
    const bySlug = new Map();
    // Database takes precedence when the same slug exists; GitHub-only entries are appended.
    [...ghPosts, ...dbPosts].forEach(p => { if (p && cleanSlug(p.slug) && p.title) bySlug.set(p.slug, {...(bySlug.get(p.slug)||{}), ...p}); });
    const posts = [...bySlug.values()].sort((a,b) => String(b.published_date || b.date || "").localeCompare(String(a.published_date || a.date || "")));
    const pathSlug = location.pathname.match(/^\/blog\/([a-z0-9]+(?:-[a-z0-9]+)*)\/?$/)?.[1];
    const slug = pathSlug || new URLSearchParams(location.search).get("post");
    if (slug) {
      const post = posts.find(item => item.slug === slug);
      if (!post) { status.textContent = "This article could not be found. Check that it is published in the database or listed in the GitHub posts manifest."; return; }
      const markdown = post.markdown || "";
      article.innerHTML = window.marked && window.DOMPurify ? DOMPurify.sanitize(marked.parse(markdown)) : `<pre>${esc(markdown)}</pre>`;
      article.hidden = false; list.hidden = true; status.hidden = true;
      document.title = `${post.title} | Shivam Sharma`;
      const description = document.querySelector('meta[name="description"]'); if (description) description.content = post.description || "";
      const canonical = document.querySelector('link[rel="canonical"]'); if (canonical) canonical.href = `${location.origin}${postUrl(post.slug)}`;
      const schema = {"@context":"https://schema.org","@type":"BlogPosting",headline:post.title,description:post.description,datePublished:post.published_date || post.date,author:{"@type":"Person",name:"Shivam Sharma"},mainEntityOfPage:`${location.origin}${postUrl(post.slug)}`};
      const schemaNode = document.getElementById("blog-schema"); if (schemaNode) schemaNode.textContent = JSON.stringify(schema);
      if (!markdown) status.textContent = "Post details loaded, but its Markdown file could not be retrieved.";
    } else {
      if (posts.length) list.replaceChildren(...posts.map(card));
      // Keep pre-rendered cards from the Netlify build if both live sources are temporarily unavailable.
      status.textContent = posts.length ? `${posts.length} published post(s)` : "No posts published yet. Add a published post in Admin or add it to the GitHub posts manifest.";
    }
  }
  load().catch(error => { status.textContent = `Could not load blog posts: ${error.message}`; });
})();
