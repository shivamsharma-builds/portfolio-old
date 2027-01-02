(() => {
  const blogMount = document.getElementById("featured-post");
  const linkedin = document.getElementById("featured-linkedin");
  fetch("/api/public", { cache: "no-store" }).then(r => { if (!r.ok) throw new Error("Unavailable"); return r.json(); }).then(data => {
    const post = (data.blogPosts || []).find(item => Number(item.featured)) || (data.blogPosts || [])[0];
    if (post && blogMount) {
      const card = document.createElement("article"); card.className = "featured-post-card";
      const title = document.createElement("h3"); title.textContent = post.title;
      const desc = document.createElement("p"); desc.textContent = post.description || "";
      const link = document.createElement("a"); link.className = "button-link"; link.href = `/blog.html?post=${encodeURIComponent(post.slug)}`; link.textContent = "Read featured post";
      card.append(title, desc, link); blogMount.replaceChildren(card);
    }
    const posts = data.linkedinPosts || [];
    if (linkedin && posts.length) {
      const heading = linkedin.querySelector("#linkedin-featured-title");
      if (heading) heading.textContent = "Featured LinkedIn Posts";
      const card = linkedin.querySelector(".linkedin-featured-card");
      const holder = document.createElement("div");
      holder.className = "linkedin-posts-list";
      posts.forEach(post => {
        const article = document.createElement("article"); article.className = "linkedin-post-preview";
        const h = document.createElement("h3"); h.textContent = post.title || "Featured LinkedIn Post";
        const copy = document.createElement("p"); copy.className = "linkedin-post-copy"; copy.textContent = post.post_text || "";
        article.append(h, copy);
        if (post.image_url) { const img = document.createElement("img"); img.src = post.image_url; img.alt = post.title || "LinkedIn post image"; img.loading = "lazy"; img.className = "linkedin-post-image"; article.append(img); }
        const footer = document.createElement("div"); footer.className = "linkedin-post-footer";
        const stats = document.createElement("span"); stats.textContent = [post.likes && `${post.likes} likes`, post.comments && `${post.comments} comments`, post.reposts && `${post.reposts} reposts`].filter(Boolean).join(" · ");
        const link = document.createElement("a"); link.className = "button-link"; link.href = post.post_url || "https://www.linkedin.com/"; link.target = "_blank"; link.rel = "noopener noreferrer"; link.textContent = "View on LinkedIn ↗";
        footer.append(stats, link); article.append(footer); holder.append(article);
      });
      if (card) { const old = card.querySelector(".linkedin-post-preview"); if (old) old.replaceWith(holder); else card.append(holder); }
    }
  }).catch(() => {});
})();
