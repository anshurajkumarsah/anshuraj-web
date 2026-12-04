(function () {
  "use strict";

  // 1. Split letter-word elements for staggered blur-up typography reveal
  document.querySelectorAll("[data-split]").forEach((el) => {
    const text = el.getAttribute("data-split") || el.textContent || "";
    el.setAttribute("aria-label", text);
    el.innerHTML = "";
    Array.from(text).forEach((ch, idx) => {
      const span = document.createElement("span");
      span.setAttribute("aria-hidden", "true");
      span.style.setProperty("--letter-delay", (idx * 0.032).toFixed(3) + "s");
      span.innerHTML = ch === " " ? "&nbsp;" : ch;
      el.appendChild(span);
    });
  });

  // 2. Hero Carousel State
  const slides = ["titanix", "explainer", "youtube", "community"];
  const slideNames = [
    "Titanix Media",
    "Short-Form & Explainer Suite",
    "YouTube Channel Lab",
    "Gaming & Pop-Culture Community",
  ];
  let currentSlide = 0;
  let autoTimer = null;

  const backdrops = document.querySelectorAll(".bess-hero-backdrop");
  const cardImages = document.querySelectorAll(".bess-featured-slide-img");
  const captions = document.querySelectorAll(".bess-featured-caption");
  const thumbBtns = document.querySelectorAll("[data-select-slide]");
  const liveStatus = document.getElementById("carousel-live");

  function setSlide(index) {
    currentSlide = (index + slides.length) % slides.length;
    backdrops.forEach((el) => el.setAttribute("data-active", el.dataset.slide == currentSlide ? "true" : "false"));
    cardImages.forEach((el) => el.setAttribute("data-active", el.dataset.slide == currentSlide ? "true" : "false"));
    captions.forEach((el) => {
      const active = el.dataset.slide == currentSlide;
      el.setAttribute("data-active", active ? "true" : "false");
      el.setAttribute("aria-hidden", active ? "false" : "true");
    });
    thumbBtns.forEach((btn) => {
      const active = btn.dataset.selectSlide == currentSlide;
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    if (liveStatus) liveStatus.textContent = slideNames[currentSlide];
  }

  function resetAutoAdvance() {
    clearInterval(autoTimer);
    autoTimer = setInterval(() => setSlide(currentSlide + 1), 6500);
  }

  document.getElementById("prev-slide-btn")?.addEventListener("click", () => {
    setSlide(currentSlide - 1);
    resetAutoAdvance();
  });

  document.getElementById("next-slide-btn")?.addEventListener("click", () => {
    setSlide(currentSlide + 1);
    resetAutoAdvance();
  });

  thumbBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      setSlide(Number(btn.dataset.selectSlide));
      resetAutoAdvance();
    });
  });

  // Touch swipe on hero card
  const swipeArea = document.getElementById("hero-swipe-area");
  let touchStartX = null;
  swipeArea?.addEventListener("touchstart", (e) => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });
  swipeArea?.addEventListener("touchend", (e) => {
    if (touchStartX === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 45) {
      setSlide(dx < 0 ? currentSlide + 1 : currentSlide - 1);
      resetAutoAdvance();
    }
    touchStartX = null;
  });

  // Hero card image click opens active project dossier
  const heroCardOpen = document.getElementById("hero-card-open");
  heroCardOpen?.addEventListener("click", () => openProjectDossier(slides[currentSlide]));
  heroCardOpen?.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openProjectDossier(slides[currentSlide]);
    }
  });

  resetAutoAdvance();

  // 3. Subtle atmospheric grain & red light pulse on Hero Canvas
  const canvas = document.getElementById("hero-grain-canvas");
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    let frame = 0;
    function resizeCanvas() {
      canvas.width = Math.min(window.innerWidth, 960);
      canvas.height = Math.min(window.innerHeight, 600);
    }
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    function drawAtmosphere() {
      frame += 0.015;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const gx = w * (0.5 + Math.sin(frame * 0.7) * 0.14);
      const gy = h * (0.42 + Math.cos(frame * 0.5) * 0.1);
      const grad = ctx.createRadialGradient(gx, gy, 10, gx, gy, w * 0.55);
      grad.addColorStop(0, "rgba(255, 0, 0, 0.24)");
      grad.addColorStop(0.55, "rgba(120, 0, 15, 0.08)");
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      requestAnimationFrame(drawAtmosphere);
    }
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      requestAnimationFrame(drawAtmosphere);
    }
  }

  // 4. Sticky Scroll-Scrubbed About Section + Sticky Right MENU Tab
  const aboutSection = document.getElementById("about");
  const aboutScene = document.getElementById("about-scene");
  const aboutPhoto = document.getElementById("about-photo");
  const scrubDot = document.getElementById("about-scrub-dot");
  const stickyMenuBtn = document.getElementById("sticky-menu-btn");

  function updateScrollEffects() {
    const scrollY = window.scrollY;
    if (stickyMenuBtn) {
      stickyMenuBtn.setAttribute("data-visible", scrollY > window.innerHeight * 0.65 ? "true" : "false");
    }

    if (aboutSection && aboutScene) {
      const rect = aboutSection.getBoundingClientRect();
      const totalTravel = Math.max(aboutSection.offsetHeight - window.innerHeight, 1);
      const progress = Math.min(Math.max(-rect.top / totalTravel, 0), 1);

      // Reveal as soon as About approaches the viewport
      if (rect.top < window.innerHeight * 0.72) {
        aboutScene.classList.add("is-active");
      }

      if (aboutPhoto) {
        aboutPhoto.style.setProperty("--about-zoom", (1.02 + progress * 0.1).toFixed(4));
      }
      if (scrubDot && scrubDot.parentElement) {
        const lineW = Math.max(scrubDot.parentElement.clientWidth - scrubDot.offsetWidth, 0);
        scrubDot.style.setProperty("--line-progress", (lineW * progress).toFixed(1) + "px");
      }
    }
  }

  window.addEventListener("scroll", updateScrollEffects, { passive: true });
  window.addEventListener("resize", updateScrollEffects);
  updateScrollEffects();

  // 5. Menu Dialog Controls
  const menuDialog = document.getElementById("site-menu-dialog");
  const openMenuBtns = [
    document.getElementById("header-menu-btn"),
    document.getElementById("sticky-menu-btn"),
  ];
  const closeMenuBtn = document.getElementById("close-menu-btn");

  openMenuBtns.forEach((btn) => {
    btn?.addEventListener("click", () => {
      if (menuDialog && !menuDialog.open) {
        menuDialog.showModal();
        document.getElementById("header-menu-btn")?.setAttribute("aria-expanded", "true");
      }
    });
  });

  function closeMenu() {
    if (menuDialog?.open) {
      menuDialog.close();
      document.getElementById("header-menu-btn")?.setAttribute("aria-expanded", "false");
    }
  }

  closeMenuBtn?.addEventListener("click", closeMenu);
  menuDialog?.addEventListener("click", (e) => {
    if (e.target === menuDialog) closeMenu();
  });
  document.querySelectorAll("[data-menu-close]").forEach((el) => {
    el.addEventListener("click", closeMenu);
  });

  // 6. Project & Resume Dossier Data (100% from Anshuraj Sah's Resume & Uploaded Photos)
  const PROJECTS = {
    titanix: {
      kicker: "EXPERIENCE 01 // AGENCY VENTURE",
      title: "TITANIX MEDIA",
      subtitle: "Founder & Creative Producer — End-to-end digital media production agency for brands, built around AI-assisted workflows and kinetic motion.",
      image: "assets/ansh-teal.jpg",
      quote: "Turning raw assets and creative briefs into polished, high-retention deliverables.",
      bullets: [
        {
          head: "End-to-End Media Production",
          text: "Manage complete digital media pipelines for brands—overseeing ideation, AI-assisted scripting, motion design, and final social media delivery.",
        },
        {
          head: "Kinetic Motion & Pacing",
          text: "Develop dynamic visual graphics, kinetic typography, and narrative pacing tailored to retain audience attention across YouTube and short-form vertical feeds.",
        },
        {
          head: "Multi-Project Coordination",
          text: "Coordinate tight multi-project deadlines in fast-paced environments, translating raw footage and briefs into platform-ready deliverables.",
        },
      ],
      tools: ["Generative AI Workflows", "Kinetic Typography", "Motion Graphics", "YouTube & Reels", "Client Briefs"],
      meta: [
        "Role: Founder & Creative Producer",
        "Category: Digital Media Agency",
        "Location: Uttam Nagar, West Delhi — 110059",
      ],
    },
    explainer: {
      kicker: "SHOWCASE 02 // PORTFOLIO SUITE",
      title: "EXPLAINER SUITE",
      subtitle: "Short-Form & Explainer Production Suite — High-retention Reels and visual stories built for news-and-culture audiences.",
      image: "assets/ansh-teal.jpg",
      quote: "Complex topics distilled into tight, entertaining visual stories with zero wasted seconds.",
      bullets: [
        {
          head: "Visual Layering & Motion Callouts",
          text: "Produced high-retention Reels and explainer pieces combining multi-layer compositing, custom motion callouts, sound design, and clean narrative pacing.",
        },
        {
          head: "News & Culture Storytelling",
          text: "Experienced in transforming dense or informational subjects into accessible, entertaining visual narratives suited for modern creator studios (e.g. Sarthak Goswami's team).",
        },
        {
          head: "3-Second Hook Architecture",
          text: "Engineered opening pattern interrupts, tracked captions, and sub-bass audio cues to hold attention across the critical opening window.",
        },
      ],
      tools: ["Premiere Pro", "After Effects", "CapCut Pro", "Sound Design", "AI Research Synthesis"],
      meta: [
        "Role: Creative Intern & Motion Producer",
        "Format: 60s Vertical Reels & 10m Explainers",
        "Focus: Retention & Narrative Clarity",
      ],
    },
    youtube: {
      kicker: "EXPERIENCE 03 // INDEPENDENT PROJECT",
      title: "YT CHANNEL LAB",
      subtitle: "Digital Producer & Channel Manager — Independent long-form and short-form YouTube production pipeline.",
      image: "assets/ansh-portrait.jpg",
      quote: "From trend synthesis and viral hook scripting to custom CTR thumbnails and final master.",
      bullets: [
        {
          head: "Solo Full-Stack Production",
          text: "Conceptualize, script, record, and produce original long-form and short-form media, managing the complete production pipeline independently.",
        },
        {
          head: "AI-Accelerated Trend Research",
          text: "Conduct AI-assisted trend and topic research to spot breakout formats, viral hooks, and audience engagement patterns early.",
        },
        {
          head: "CTR & Retention Optimization",
          text: "Craft custom thumbnails, visual storytelling beats, and tight audio pacing to lift click-through rates and average view duration.",
        },
      ],
      tools: ["YouTube Studio", "Photoshop", "Prompt Engineering", "Script & Hook Ideation", "Audio Pacing"],
      meta: [
        "Role: Digital Producer & Channel Manager",
        "Scope: Long-Form & YouTube Shorts",
        "Focus: CTR, Retention & Trend Velocity",
      ],
    },
    community: {
      kicker: "EXPERIENCE 04 // INSTAGRAM COMMUNITY",
      title: "CULTURE & GAMING",
      subtitle: "Social Media Manager & Curator — Fast-turnaround Reels, memes, and audience-native curation.",
      image: "assets/ansh-origin.jpg",
      quote: "Fluency in internet lore, audio trends, and organic community momentum.",
      bullets: [
        {
          head: "Niche Community Building",
          text: "Built and managed a niche gaming and pop-culture community page, coordinating rapid-turnaround Reels, memes, and trend-driven posts.",
        },
        {
          head: "Algorithm & Trend Execution",
          text: "Monitored platform analytics, emerging audio trends, and creator formats to optimize posting cadences and maximize organic reach.",
        },
      ],
      tools: ["Instagram Reels", "Trend-Jacking", "Meme Pacing", "Analytics", "Fast-Turnaround Delivery"],
      meta: [
        "Role: Social Media Manager & Curator",
        "Platform: Instagram Community",
        "Focus: Organic Reach & Pop-Culture Lore",
      ],
    },
  };

  const dossierDialog = document.getElementById("dossier-dialog");
  const dossierContent = document.getElementById("dossier-content");
  const dossierBarLabel = document.getElementById("dossier-bar-label");

  function openProjectDossier(id) {
    const p = PROJECTS[id];
    if (!p || !dossierDialog || !dossierContent) return;
    if (dossierBarLabel) dossierBarLabel.textContent = "ANSHURAJ SAH // " + p.title;

    dossierContent.innerHTML = `
      <div class="bess-dossier-hero">
        <div class="bess-dossier-hero-bg"><img src="${p.image}" alt="${p.title}"></div>
        <div class="bess-dossier-kicker">${p.kicker}</div>
        <h1 class="bess-dossier-title">${p.title}</h1>
        <p class="bess-dossier-sub">${p.subtitle}</p>
      </div>
      <div class="bess-dossier-body">
        <div>
          <blockquote class="bess-dossier-quote">"${p.quote}"</blockquote>
          <div class="bess-dossier-section-title">KEY CONTRIBUTIONS</div>
          <ul class="bess-dossier-list">
            ${p.bullets.map((b) => `<li><strong>${b.head}</strong>${b.text}</li>`).join("")}
          </ul>
        </div>
        <div>
          <div class="bess-dossier-card">
            <div class="bess-dossier-section-title" style="margin-top:0">PROJECT METADATA</div>
            <ul class="bess-dossier-list">
              ${p.meta.map((m) => `<li>${m}</li>`).join("")}
            </ul>
            <div class="bess-dossier-section-title">TOOLS &amp; CAPABILITIES</div>
            <div class="bess-dossier-pills">
              ${p.tools.map((t) => `<span class="bess-dossier-pill">${t}</span>`).join("")}
            </div>
          </div>
          <div class="bess-dossier-actions">
            <a class="bess-btn-red" href="mailto:anshurajkumarsah@gmail.com?subject=${encodeURIComponent("Inquiry: " + p.title)}">EMAIL ANSHURAJ ↗</a>
            <button type="button" class="bess-btn-outline" id="dossier-switch-resume">VIEW FULL RESUME</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById("dossier-switch-resume")?.addEventListener("click", () => openResumeDossier("all"));
    if (!dossierDialog.open) dossierDialog.showModal();
  }

  function openResumeDossier(focusSection) {
    if (!dossierDialog || !dossierContent) return;
    if (dossierBarLabel) dossierBarLabel.textContent = "ANSHURAJ SAH // CURRICULUM VITAE & ORIGIN";

    dossierContent.innerHTML = `
      <div class="bess-dossier-hero">
        <div class="bess-dossier-hero-bg"><img src="assets/ansh-teal.jpg" alt="Anshuraj Sah"></div>
        <div class="bess-dossier-kicker">CREATIVE INTERN &amp; PRODUCER // CONTENT, SOCIAL MEDIA &amp; DIGITAL PRODUCTION</div>
        <h1 class="bess-dossier-title">ANSHURAJ SAH</h1>
        <p class="bess-dossier-sub">
          Uttam Nagar, West Delhi — 110059 • anshurajkumarsah@gmail.com • +91 8448343896 • Founder, Titanix Media.
          Ready to support BTS shoots, creative brainstorming, and multi-platform workflows.
        </p>
      </div>
      <div class="bess-dossier-body">
        <div>
          <div class="bess-dossier-section-title" style="margin-top:0">01 // CREATIVE &amp; PRODUCTION EXPERIENCE</div>
          <ul class="bess-dossier-list">
            <li>
              <strong>Founder &amp; Creative Producer — Titanix Media (Digital Media Agency)</strong>
              Manage end-to-end digital media production for brands (ideation, AI-assisted scripting, kinetic typography, motion design, and fast-turnaround platform delivery).
            </li>
            <li>
              <strong>Digital Producer &amp; Channel Manager — YouTube Channel (Independent)</strong>
              Conceptualize, script, record, and produce original long-form &amp; short-form media; run AI-accelerated trend research, custom CTR thumbnails, and audio pacing.
            </li>
            <li>
              <strong>Social Media Manager &amp; Curator — Gaming &amp; Pop-Culture Community</strong>
              Built and managed a niche Instagram gaming page with fast-turnaround Reels, memes, audio-trend tracking, and organic reach optimization.
            </li>
            <li>
              <strong>Short-Form &amp; Explainer Production Suite — Portfolio Showcase</strong>
              High-retention Reels and explainer stories combining visual layering, custom motion callouts, sound design, and clean narrative pacing for news-and-culture audiences.
            </li>
          </ul>

          <div class="bess-dossier-section-title" id="dossier-skills">02 // CORE SKILLS &amp; PRODUCTION ARSENAL</div>
          <ul class="bess-dossier-list">
            <li><strong>AI &amp; Creative Tech</strong>Generative AI Workflows, Prompt Engineering, AI-Assisted Research &amp; Scripting, AI Visual &amp; Audio Generation, Workflow Automation.</li>
            <li><strong>Visual &amp; Motion</strong>Post-Production, Motion Graphics, Kinetic Typography, Sound Design, Color Grading, Short-Form &amp; Long-Form Pacing.</li>
            <li><strong>Content &amp; Social</strong>Trend &amp; Topic Research, Script &amp; Hook Ideation, Social Media Coordination (YouTube, Instagram), Thumbnail Design.</li>
            <li><strong>Production &amp; Workflow</strong>BTS Shoot Assistance, Creative Brainstorming, Asset &amp; Footage Organization, Fast-Turnaround Delivery.</li>
          </ul>
        </div>

        <div>
          <div class="bess-dossier-card" id="dossier-education">
            <div class="bess-dossier-section-title" style="margin-top:0">03 // EDUCATION</div>
            <ul class="bess-dossier-list">
              <li><strong>Undergraduate Program (B.Com)</strong>School of Open Learning, University of Delhi • 2026 – Present</li>
              <li><strong>Senior Secondary (Class XII — CBSE, Commerce)</strong>Sarvodaya Boys S.S.S., Matiala, New Delhi • 2026</li>
              <li><strong>Secondary School (Class X — CBSE)</strong>Sarvodaya Boys S.S.S., Matiala, New Delhi • 2024</li>
            </ul>
          </div>

          <div class="bess-dossier-card" id="dossier-origin">
            <div class="bess-dossier-section-title" style="margin-top:0">04 // VISUAL ARCHIVE &amp; ORIGIN</div>
            <p style="font-size:15px;line-height:1.45;color:rgba(242,240,235,0.85);">
              From holding up handwritten frames in childhood ("My name is 'I' / My problem is 'LOVE' &amp; My solution is 'You'") to producing 60fps kinetic stories today.
            </p>
            <div class="bess-gallery-grid">
              <div class="bess-gallery-item">
                <img src="assets/ansh-teal.jpg" alt="Anshuraj Sah — Studio / Gym Aesthetic">
                <span>Creator // 2026</span>
              </div>
              <div class="bess-gallery-item">
                <img src="assets/ansh-portrait.jpg" alt="Anshuraj Sah — Formal Portrait">
                <span>Portrait // ID</span>
              </div>
              <div class="bess-gallery-item">
                <img src="assets/ansh-origin.jpg" alt="Anshuraj Sah — Childhood Origin Frame">
                <span>Origin // Frame 01</span>
              </div>
            </div>
          </div>

          <div class="bess-dossier-actions">
            <a class="bess-btn-red" href="mailto:anshurajkumarsah@gmail.com">EMAIL ANSHURAJ ↗</a>
            <button type="button" class="bess-btn-outline" onclick="window.print()">PRINT / SAVE PDF</button>
          </div>
        </div>
      </div>
    `;

    if (!dossierDialog.open) dossierDialog.showModal();
    if (focusSection && focusSection !== "all") {
      setTimeout(() => {
        document.getElementById("dossier-" + focusSection)?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    }
  }

  document.querySelectorAll("[data-open-project]").forEach((btn) => {
    btn.addEventListener("click", () => openProjectDossier(btn.dataset.openProject));
  });

  document.getElementById("open-resume-btn")?.addEventListener("click", () => openResumeDossier("all"));
  document.getElementById("open-resume-from-about")?.addEventListener("click", () => openResumeDossier("all"));
  document.querySelectorAll("[data-open-resume]").forEach((btn) => {
    btn.addEventListener("click", () => openResumeDossier(btn.dataset.openResume));
  });

  document.getElementById("close-dossier-btn")?.addEventListener("click", () => dossierDialog?.close());
  dossierDialog?.addEventListener("click", (e) => {
    if (e.target === dossierDialog) dossierDialog.close();
  });

  // 7. Copy email helper + toast
  const toast = document.getElementById("toast");
  let toastTimer = null;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2600);
  }

  document.getElementById("copy-email-link")?.addEventListener("click", () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText("anshurajkumarsah@gmail.com").catch(() => {});
      showToast("COPIED ANSHURAJKUMARSAH@GMAIL.COM");
    }
  });

  // 8. Keyboard navigation for carousel
  document.addEventListener("keydown", (e) => {
    if (menuDialog?.open || dossierDialog?.open) return;
    if (e.key === "ArrowLeft") {
      setSlide(currentSlide - 1);
      resetAutoAdvance();
    } else if (e.key === "ArrowRight") {
      setSlide(currentSlide + 1);
      resetAutoAdvance();
    }
  });
})();
