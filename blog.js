(() => {
  const list = document.getElementById("blog-list");
  const article = document.getElementById("blog-article");
  const status = document.getElementById("blog-status");
  if (!list || !article || !status) return;
  const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  const postUrl = slug => `/blog.html?post=${encodeURIComponent(slug)}`;
  function card(post) {
    const el = document.createElement("article"); el.className = "blog-card";
    el.innerHTML = `${post.featured ? '<span class="blog-featured-label">Featured</span>' : ''}<h2><a href="${postUrl(post.slug)}">${escapeHtml(post.title)}</a></h2><p>${escapeHtml(post.description || "")}</p><p class="blog-post-meta">${escapeHtml(post.published_date || "")}${post.tags ? ` · ${escapeHtml(post.tags)}` : ""}</p>`;
    return el;
  }
  async function load() {
    try {
      const response = await fetch("/api/public", { cache: "no-store" });
      if (!response.ok) throw new Error("Could not load published posts.");
      const payload = await response.json();
      const posts = payload.blogPosts || [];
      const slug = new URLSearchParams(location.search).get("post");
      if (slug) {
        const post = posts.find(item => item.slug === slug);
        if (!post) throw new Error("That article was not found or is not published.");
        article.innerHTML = window.marked && window.DOMPurify ? DOMPurify.sanitize(marked.parse(post.markdown || "")) : `<pre>${escapeHtml(post.markdown || "")}</pre>`;
        article.hidden = false; list.hidden = true; status.hidden = true;
        document.title = `${post.title} | Shivam Sharma`;
        const description = document.querySelector('meta[name="description"]'); if (description) description.content = post.description || "";
        const canonical = document.querySelector('link[rel="canonical"]'); if (canonical) canonical.href = `${location.origin}${postUrl(post.slug)}`;
        const schema = {"@context":"https://schema.org","@type":"BlogPosting",headline:post.title,description:post.description,datePublished:post.published_date,author:{"@type":"Person",name:"Shivam Sharma"},mainEntityOfPage:`${location.origin}${postUrl(post.slug)}`};
        const schemaNode = document.getElementById("blog-schema"); if (schemaNode) schemaNode.textContent = JSON.stringify(schema);
      } else {
        list.replaceChildren(...posts.map(card));
        status.textContent = posts.length ? `${posts.length} published post(s)` : "No posts published yet.";
      }
    } catch (error) { status.textContent = `${error.message} Sign in to the admin portal to manage blog content.`; }
  }
  load();
})();
