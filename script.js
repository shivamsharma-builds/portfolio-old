const COMPONENTS = [
  "Navbar",
  "Hero",
  "About",
  "Skills",
  "Projects",
  "Experience",
  "Certificates",
  "Education",
  "Contact",
];

/* =========================================================
   EMAILJS CONFIGURATION
   ========================================================= */

const EMAILJS_CONFIG = {
  publicKey: "7LHUexjxYOBtWV0th",

  serviceId: "service_dozgr4f",

  // Email notification sent to you
  ownerTemplateId: "template_h8wfyfw",

  // Confirmation email sent to the visitor
  clientTemplateId: "template_6vir1h8",

  ownerEmail: "shivamsharma123jmt@gmail.com",
};

/* =========================================================
   EMAILJS CHECK
   ========================================================= */

function emailServiceConfigured() {
  return Boolean(
    window.emailjs &&
    EMAILJS_CONFIG.publicKey &&
    !EMAILJS_CONFIG.publicKey.startsWith("YOUR_") &&
    EMAILJS_CONFIG.serviceId &&
    !EMAILJS_CONFIG.serviceId.startsWith("YOUR_") &&
    EMAILJS_CONFIG.ownerTemplateId &&
    !EMAILJS_CONFIG.ownerTemplateId.startsWith("YOUR_") &&
    EMAILJS_CONFIG.clientTemplateId &&
    !EMAILJS_CONFIG.clientTemplateId.startsWith("YOUR_"),
  );
}

/* =========================================================
   LOAD COMPONENTS
   ========================================================= */

async function loadComponents() {
  await Promise.all(
    COMPONENTS.map(async (name) => {
      const mount = document.querySelector(`[data-component="${name}"]`);

      if (!mount) {
        console.warn(`Component mount not found: ${name}`);
        return;
      }

      // Preserve crawlable HTML fallback content; fetch only empty legacy mounts.
      if (mount.children.length > 0) return;

      try {
        const response = await fetch(`./src/components/${name}.html`, {
          cache: "no-cache",
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        mount.innerHTML = await response.text();
      } catch (error) {
        console.error(`Failed to load ${name}:`, error);

        mount.innerHTML = `
          <p class="component-error">
            Unable to load this section.
          </p>
        `;
      }
    }),
  );

  initializeInteractions();
}

/* =========================================================
   INITIALIZE ALL INTERACTIONS
   ========================================================= */

function initializeInteractions() {
  /* -------------------------------------------------------
     TYPED TEXT
     ------------------------------------------------------- */

  if (window.Typed && document.querySelector("#element")) {
    new Typed("#element", {
      strings: window.__PORTFOLIO_TYPED || [
        "&amp; Efficient C++ Programmer",
        "Python Developer",
        "Web Enthusiast",
      ],

      typeSpeed: 70,

      backSpeed: 40,

      backDelay: 1200,

      loop: true,
    });
  }

  /* -------------------------------------------------------
     NAVBAR SCROLL EFFECT
     ------------------------------------------------------- */

  const nav = document.querySelector(".vertical-nav");

  const updateNav = () => {
    if (!nav) return;

    nav.classList.toggle("scrolled", window.scrollY > 30);
  };

  updateNav();

  window.addEventListener("scroll", updateNav, {
    passive: true,
  });

  /* -------------------------------------------------------
     SCROLL TO TOP BUTTON
     ------------------------------------------------------- */

  const scrollTopButton = document.querySelector(".box-down");

  scrollTopButton?.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  });

  /* -------------------------------------------------------
     MOBILE MENU
     ------------------------------------------------------- */

  const menuToggle = document.querySelector(".menu-toggle");

  const menu = document.querySelector("#site-menu");

  menuToggle?.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";

    menuToggle.setAttribute("aria-expanded", String(!isOpen));

    menu?.classList.toggle("open", !isOpen);
  });

  /* -------------------------------------------------------
     CLOSE MOBILE MENU AFTER CLICKING LINK
     ------------------------------------------------------- */

  document.querySelectorAll(".vertical-nav a").forEach((link) => {
    link.addEventListener("click", () => {
      menuToggle?.setAttribute("aria-expanded", "false");

      menu?.classList.remove("open");
    });
  });

  /* CLEAN URL NAVIGATION */

  const routeMap = {
    "/": "home",
    "/about": "about",
    "/skills": "skills",
    "/projects": "projects",
    "/experience": "experience",
    "/certificates": "certificates",
    "/education": "education",
    "/social-links": "social-links",
    "/featured-linkedin": "featured-linkedin",
    "/contact": "contact",
  };

  function navigateToRoute(path, updateHistory = true) {
    const sectionId = routeMap[path];

    if (!sectionId) return;

    if (updateHistory) {
      history.pushState({}, "", path);
    }

    const section = document.getElementById(sectionId);

    if (section) {
      section.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }

  document.querySelectorAll(".vertical-nav a").forEach((link) => {
    link.addEventListener("click", (event) => {
      const url = new URL(link.href);

      if (url.origin !== location.origin) return;
      if (!routeMap[url.pathname]) return;

      event.preventDefault();
      navigateToRoute(url.pathname);
    });
  });

  // Support browser back and forward buttons
  window.addEventListener("popstate", () => {
    navigateToRoute(location.pathname, false);
  });

  // Support opening a route directly
  if (routeMap[location.pathname]) {
    window.addEventListener("load", () => {
      navigateToRoute(location.pathname, false);
    });
  }

  /* -------------------------------------------------------
     CONTACT FORM
     ------------------------------------------------------- */

  setupContactForm();
}

/* =========================================================
   CONTACT FORM
   ========================================================= */

function setupContactForm() {
  const contactForm = document.querySelector("#contact-form");

  const formStatus = document.querySelector("#form-status");

  if (!contactForm || !formStatus) {
    console.warn("Contact form was not found.");

    return;
  }

  /* -------------------------------------------------------
     INITIALIZE EMAILJS
     ------------------------------------------------------- */

  if (window.emailjs && EMAILJS_CONFIG.publicKey) {
    window.emailjs.init({
      publicKey: EMAILJS_CONFIG.publicKey,
    });
  } else {
    console.error("EmailJS library was not loaded.");
  }

  /* -------------------------------------------------------
     FORM SUBMISSION
     ------------------------------------------------------- */

  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    /* -----------------------------------------------
         HTML VALIDATION
         ----------------------------------------------- */

    if (!contactForm.checkValidity()) {
      contactForm.reportValidity();

      return;
    }

    /* -----------------------------------------------
         GET FORM ELEMENTS
         ----------------------------------------------- */

    const submitButton = contactForm.querySelector(".submit-btn");

    const name = contactForm.elements.name.value.trim();

    const email = contactForm.elements.email.value.trim();

    const message = contactForm.elements.message.value.trim();

    /* -----------------------------------------------
         EXTRA VALIDATION
         ----------------------------------------------- */

    if (!name || !email || !message) {
      formStatus.textContent = "Please fill in all fields.";

      return;
    }

    /* -----------------------------------------------
         EMAIL VALIDATION
         ----------------------------------------------- */

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
      formStatus.textContent = "Please enter a valid email address.";

      return;
    }

    /* -----------------------------------------------
         CHECK EMAILJS
         ----------------------------------------------- */

    if (!emailServiceConfigured()) {
      formStatus.textContent =
        "The email service is not configured yet. Please email me directly.";

      return;
    }

    /* -----------------------------------------------
         DISABLE BUTTON
         ----------------------------------------------- */

    if (submitButton) {
      submitButton.disabled = true;

      submitButton.textContent = "Sending...";
    }

    formStatus.textContent = "Sending your message...";

    /* =================================================
         OWNER EMAIL PARAMETERS
         ================================================= */

    const ownerParams = {
      visitor_name: name,

      visitor_email: email,

      visitor_message: message,

      to_email: EMAILJS_CONFIG.ownerEmail,
    };

    /* =================================================
         CLIENT CONFIRMATION PARAMETERS
         ================================================= */

    const clientParams = {
      visitor_name: name,

      visitor_email: email,

      visitor_message: message,

      to_email: email,
    };

    /* =================================================
         SEND EMAILS
         ================================================= */

    try {
      /* ---------------------------------------------
           1. SEND NOTIFICATION TO SHIVAM
           --------------------------------------------- */

      await window.emailjs.send(
        EMAILJS_CONFIG.serviceId,

        EMAILJS_CONFIG.ownerTemplateId,

        ownerParams,
      );

      /* ---------------------------------------------
           2. SEND CONFIRMATION TO VISITOR
           --------------------------------------------- */

      await window.emailjs.send(
        EMAILJS_CONFIG.serviceId,

        EMAILJS_CONFIG.clientTemplateId,

        clientParams,
      );

      /* ---------------------------------------------
           SUCCESS
           --------------------------------------------- */

      formStatus.textContent =
        "Message sent successfully! A confirmation email has been sent to you.";

      formStatus.setAttribute("data-status", "success");

      /* Clear form */

      contactForm.reset();
    } catch (error) {
      console.error("EmailJS error:", error);

      formStatus.textContent =
        "We couldn't send the message right now. Please try again or email me directly.";

      formStatus.setAttribute("data-status", "error");
    } finally {
      /* ---------------------------------------------
           ENABLE BUTTON AGAIN
           --------------------------------------------- */

      if (submitButton) {
        submitButton.disabled = false;

        submitButton.textContent = "Send Message";
      }
    }
  });
}

/* =========================================================
   PAGE INITIALIZATION
   ========================================================= */

window.addEventListener("DOMContentLoaded", async () => {
  try {
    await loadComponents();
    await loadPortfolioData();
  } catch (error) {
    console.error("Portfolio initialization failed:", error);
  } finally {
    /*
     * Remove loading screen even if
     * one component fails.
     */

    document.querySelector(".loading-screen")?.remove();

    /*
     * Show actual website.
     */

    document.querySelector(".site-content")?.removeAttribute("hidden");
  }
});
async function loadPortfolioData() {
  const emptyData = {
    site: {},
    skills: [],
    projects: [],
    experiences: [],
    certificates: [],
    education: [],
  };

  let data = emptyData;

  try {
    const response = await fetch("/api/public", {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });

    const contentType = response.headers.get("content-type") || "";
    if (!response.ok) {
      const message = contentType.includes("application/json")
        ? (await response.json()).error || `HTTP ${response.status}`
        : `HTTP ${response.status}`;
      throw new Error(message);
    }

    data = await response.json();

    if (!data || typeof data !== "object") {
      throw new Error("Invalid portfolio API response.");
    }
  } catch (error) {
    console.error("Unable to load portfolio data from /api/public:", error);
    showPortfolioLoadError(error);
    return;
  }

  const s = data.site && typeof data.site === "object" ? data.site : {};

  const set = (id, value) => {
    const el = document.getElementById(id);
    if (el && value !== undefined && value !== null) el.textContent = value;
  };

  set("hero-name", s.name);
  set("hero-headline", s.headline);
  set("intro-title", `Hi, I'm ${s.name || "there"}`);
  window.__PORTFOLIO_TYPED = String(s.hero_typed || "")
    .split(/\r?\n/)
    .map((x) => x.trim())
    .filter(Boolean);

  const intro = document.querySelector(".intro p");
  if (intro && s.intro) intro.textContent = s.intro;

  const resume = document.querySelector('.intro a[href*="resume"]');
  if (resume && s.resume_file) resume.href = s.resume_file;

  const heroVisual = document.querySelector("#hero-visual-image");
  if (heroVisual && s.hero_image) heroVisual.src = s.hero_image;

  const profile = document.querySelector("#profile-image");
  if (profile && s.profile_image) profile.src = s.profile_image;

  set("about-title", s.about_title);
  set("about-text", s.about_text);
  set("what-i-do", s.what_i_do);
  set("goals", s.goals);

  const contactEmail = document.getElementById("contact-email");
  if (contactEmail) {
    contactEmail.textContent = s.email || "";
    if (s.email) {
      contactEmail.href = `mailto:${s.email}`;
      contactEmail.classList.add("button-link");
    }
  }

  const contactGithub = document.getElementById("contact-github");
  if (contactGithub) {
    contactGithub.textContent = s.github || "";
    if (s.github) {
      contactGithub.href = s.github;
      contactGithub.target = "_blank";
      contactGithub.rel = "noopener noreferrer";
      contactGithub.classList.add("button-link");
    }
  }

  set("contact-location", s.location);
  set("footer-name", s.name);

  const footer = document.querySelector(".footer-description");
  if (footer && s.footer_description) footer.textContent = s.footer_description;

  const skills = document.getElementById("skills-list");
  if (skills) {
    const items = Array.isArray(data.skills) ? data.skills : [];
    if (!items.length) {
      skills.innerHTML =
        '<p class="data-empty">No skills have been added yet.</p>';
    } else {
      const groups = items.reduce((map, skill) => {
        const category = String(skill.category || "Other").trim() || "Other";
        (map[category] ||= []).push(skill);
        return map;
      }, {});

      const categoryOrder = [
        "Languages",
        "Web Development",
        "Frameworks",
        "Libraries",
        "Databases",
        "AI & ML",
        "Tools",
        "Cloud & DevOps",
        "Testing",
        "Mobile Development",
        "Modules",
        "IDEs & Editors",
        "Operating Systems",
        "Other",
      ];

      const orderedGroups = Object.entries(groups).sort(([a], [b]) => {
        const ai = categoryOrder.indexOf(a);
        const bi = categoryOrder.indexOf(b);
        return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
      });

      skills.innerHTML = orderedGroups
        .map(
          ([category, groupItems]) => `
        <section class="skill-category" aria-labelledby="skill-category-${escapeHtml(category).replace(/[^a-z0-9]+/gi, "-")}">
          <h2 class="skill-category-title" id="skill-category-${escapeHtml(category).replace(/[^a-z0-9]+/gi, "-")}">${escapeHtml(category)}</h2>
          <div class="skill-category-grid">
            ${groupItems
              .map(
                (x) => `
              <article class="vertical">
                <img src="${escapeHtml(x.icon_file || "public/icons/html.png")}" class="image-top" alt="${escapeHtml(x.title || "Skill")}">
                <h3 class="vertical-text-title">${escapeHtml(x.title || "")}</h3>
              </article>
            `,
              )
              .join("")}
          </div>
        </section>
      `,
        )
        .join("");
    }
  }

  //project section
  /*
    const projects = document.getElementById('projects-list');
    if (projects) {
      const items = Array.isArray(data.projects) ? data.projects : [];
      projects.innerHTML = items.length
        ? items.map(x => `
            <article class="project-box">
              <img src="${escapeHtml(x.icon_file || 'public/icons/js.png')}" alt="${escapeHtml(x.title || 'Project')}">
              <div class="project-text">
                <h2>${escapeHtml(x.title || '')}</h2>
                <p>${escapeHtml(x.description || '')}</p>
                ${(x.github_url || x.project_url) ? `<a class="button-link" href="${escapeHtml(x.github_url || x.project_url)}" target="_blank" rel="noopener noreferrer">View Project</a>` : ''}
              </div>
            </article>
          `).join('')
        : '<p class="data-empty">No projects have been added yet.</p>';
    }
  */

  const projects = document.getElementById("projects-list");
  if (projects) {
    const items = Array.isArray(data.projects) ? data.projects : [];
    projects.innerHTML = items.length
      ? items
          .map(
            (x) => `
        <article class="project-box">
          <img src="${escapeHtml(x.icon_file || "public/icons/js.png")}" alt="${escapeHtml(x.title || "Project")}">
          <div class="project-text">
            <h2>${escapeHtml(x.title || "")}</h2>
            <p>${escapeHtml(x.description || "")}</p>

            <div class="project-actions">
              ${x.project_url ? `<a class="button-link" href="${escapeHtml(x.project_url)}" target="_blank" rel="noopener noreferrer">View Project</a>` : ""}
              ${x.github_url ? `<a class="button-link github-button" href="${escapeHtml(x.github_url)}" target="_blank" rel="noopener noreferrer">GitHub</a>` : ""}
            </div>

          </div>
        </article>
      `,
          )
          .join("")
      : '<p class="data-empty">No projects have been added yet.</p>';
  }

  const experience = document.getElementById("experience-list");
  if (experience) {
    const items = Array.isArray(data.experiences) ? data.experiences : [];
    experience.innerHTML = items.length
      ? items
          .map(
            (x) => `
          <article class="project-box">
            ${x.logo_image ? `<img src="${escapeHtml(x.logo_image)}" alt="${escapeHtml(x.company || "Company")} logo">` : ""}
            <div class="project-text">
              <h2>${escapeHtml(x.title || x.role || "")}</h2>
              <p><strong>${escapeHtml(x.company || "")}</strong>${x.location ? " · " + escapeHtml(x.location) : ""}</p>
              <p>${escapeHtml(x.duration || "")}${!x.duration && x.start_date ? escapeHtml(x.start_date) + " " + (x.end_date ? "— " + escapeHtml(x.end_date) : "") : ""}</p>
              <p>${escapeHtml(x.description || "")}</p>
              <div class="buttons">
                ${x.url ? `<a class="button-link" href="${escapeHtml(x.url)}" target="_blank" rel="noopener noreferrer">View Experience</a>` : ""}
                ${x.offer_letter_file || x.offer_letter_url ? `<a class="button-link" href="${escapeHtml(x.offer_letter_file || x.offer_letter_url)}" target="_blank" rel="noopener noreferrer">View Offer Letter</a>` : ""}
              </div>
            </div>
          </article>
        `,
          )
          .join("")
      : '<p class="data-empty">No experience has been added yet.</p>';
  }

  const certificates = document.getElementById("certificates-list");
  if (certificates) {
    const items = Array.isArray(data.certificates) ? data.certificates : [];
    certificates.innerHTML = items.length
      ? items
          .map(
            (x) => `
          <article class="project-box">
            ${x.certificate_image ? `<img src="${escapeHtml(x.certificate_image)}" alt="${escapeHtml(x.title || "Certificate")}">` : ""}
            <div class="project-text">
              <h2>${escapeHtml(x.title || "")}</h2>
              <p><strong>${escapeHtml(x.issuer || "")}</strong>${x.issue_date ? " · " + escapeHtml(x.issue_date) : ""}</p>
              <p>${escapeHtml(x.description || "")}</p>
              ${x.credential_id ? `<p><strong>Credential ID:</strong> ${escapeHtml(x.credential_id)}</p>` : ""}
              ${x.credential_url ? `<a class="button-link" href="${escapeHtml(x.credential_url)}" target="_blank" rel="noopener noreferrer">Verify Certificate</a>` : ""}
            </div>
          </article>
        `,
          )
          .join("")
      : '<p class="data-empty">No certificates have been added yet.</p>';
  }

  const education = document.getElementById("education-list");
  if (education) {
    const items = Array.isArray(data.education) ? data.education : [];
    education.innerHTML = items.length
      ? items
          .map(
            (x) => `
          <article class="project-box">
            ${x.logo_image ? `<img src="${escapeHtml(x.logo_image)}" alt="${escapeHtml(x.institution || "Institution")} logo">` : ""}
            <div class="project-text">
              <h2>${escapeHtml(x.institution || "")}</h2>
              <p>${escapeHtml(x.discipline || "")}${x.domain_name ? " · " + escapeHtml(x.domain_name) : ""}</p>
              <p>${x.branch ? `Branch: ${escapeHtml(x.branch)}` : ""}${x.stream ? `${x.branch ? " · " : ""}Stream: ${escapeHtml(x.stream)}` : ""}</p>
              <p>${escapeHtml(x.duration || "")}${!x.duration && x.start_date ? " · " + escapeHtml(x.start_date) + " " + (x.end_date ? "— " + escapeHtml(x.end_date) : "") : ""}</p>
              ${x.description ? `<p>${escapeHtml(x.description)}</p>` : ""}
              ${x.url ? `<a class="button-link" href="${escapeHtml(x.url)}" target="_blank" rel="noopener noreferrer">Institution Website</a>` : ""}
            </div>
          </article>
        `,
          )
          .join("")
      : '<p class="data-empty">No education records have been added yet.</p>';
  }
}

function showPortfolioLoadError(error) {
  const message = document.createElement("div");
  message.className = "portfolio-data-error";
  message.setAttribute("role", "alert");
  message.textContent = `Portfolio data could not be loaded: ${error?.message || "Unknown error"}`;
  document.querySelector("main")?.prepend(message);
}

function escapeHtml(value = "") {
  return String(value).replace(
    /[&<>"']/g,
    (m) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
      })[m],
  );
}
