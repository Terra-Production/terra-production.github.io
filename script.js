/* ==========================================================================
   TERRA PRODUCTION — SITE CONFIGURATION & CINEMATIC ENGINE
   ========================================================================== */

/**
 * 1) EASY CONFIG — Редактируй контакты и проекты здесь
 */
const SITE_CONFIG = {
  email: "mrtir.media@gmail.com",
  discordTag: "terra_production", // <- Вставь сюда свой точный Discord тег
  youtubeUrl: "https://www.youtube.com/@Terra_Production"
};

/**
 * Избранные работы для шоукейса.
 * categories: 'cinematic', 'teaser', 'production'
 * youtubeId: ID ролика после v= или youtu.be/ (оставь пустым "", если видео в производстве)
 */
const PORTFOLIO_REELS = [
  {
    id: "end-vs-nether",
    featured: true,
    category: "cinematic",
    title: "If End VS Nether Was a Movie | Unstable SMP",
    genre: "DARK ACTION THRILLER",
    duration: "01:35",
    aspect: "2.39:1",
    status: "RELEASED",
    youtubeId: "A9oA2TuVNFM",
    objective:
      "Transform a multi-faction Minecraft SMP clash into a theatrical dark action trailer. Built around escalating dread, stark lighting contrast, and percussive pacing designed to hook viewers from frame one.",
    craft: ["3-Act Structure", "Pacing & Rhythm", "Sound Design & SFX", "Color Grading"]
  },
  {
    id: "rise-of-null",
    featured: false,
    category: "teaser",
    title: "The RISE OF NULL | Unstable SMP",
    genre: "CINEMATIC TEASER",
    duration: "01:22",
    aspect: "16:9",
    status: "RELEASED",
    youtubeId: "", // <- ВСТАВЬ ID РОЛИКА ПРО NULL (например: "dQw4w9WgXcQ")
    objective:
      "Establish an ominous antagonist reveal without giving away the full plot. Uses eerie ambient silence, layered vocal/riser tension, and rapid micro-cuts leading into the final title reveal.",
    craft: ["Antagonist Reveal", "Cold Open Hook", "Riser Audio Mix", "Visual Storytelling"]
  },
  {
    id: "the-forge",
    featured: false,
    category: "production",
    title: "If The Forge Was a Movie | Wemmbu",
    genre: "MYSTIC DARK FANTASY",
    duration: "TBA",
    aspect: "2.39:1",
    status: "IN PRODUCTION",
    youtubeId: "",
    objective:
      "Currently in post-production. Designing a heavy orchestral and industrial foley soundscape paired with slow-burn architectural framing to build mythic scale.",
    craft: ["In Production", "Story Structure", "Orchestral Pacing", "Atmospheric Grade"]
  },
  {
    id: "gameplay-sound-showcase",
    featured: false,
    category: "teaser",
    title: "Gameplay Trailer // No-Dialogue Showcase",
    genre: "INDIE GAME / AUDIO DESIGN",
    duration: "01:00",
    aspect: "16:9",
    status: "COMING SOON",
    youtubeId: "",
    objective:
      "A pure gameplay and sound-design cut crafted for Steam store pages—proving that crisp foley, combat rhythm, and visual clarity sell a game better than heavy exposition.",
    craft: ["Coming Soon", "Steam Conversion Cut", "Pure Foley SFX", "High Retention"]
  }
];

/* ==========================================================================
   2) INITIALIZATION & CORE SYSTEMS
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  gsap.registerPlugin(ScrollTrigger);

  // Sync contact config to DOM
  applySiteConfig();

  // Initialize Lenis Smooth Scroll (paused until intro finishes)
  const lenis = new Lenis({
    duration: 1.15,
    smoothWheel: true,
    wheelMultiplier: 0.95
  });
  lenis.stop();

  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);

  // Build dynamic elements
  buildIntroWaveforms();
  renderPortfolio("all");
  initFilters();
  initCinemaModal(lenis);
  initNavigation(lenis);
  initCustomCursor();
  initParallaxCamera();
  initDustParticles();
  initScrollAnimations();

  // Launch Intro Sequence ("The Timeline Scrub")
  const introController = createIntroTimeline(lenis);
  introController.play();

  // Replay Intro Triggers
  const replayBtn = document.getElementById("replay-intro-btn");
  const mobileReplayBtn = document.getElementById("mobile-replay-btn");
  const replayHandler = () => {
    closeMobileDrawer();
    lenis.scrollTo(0, { immediate: true });
    introController.replay();
  };
  if (replayBtn) replayBtn.addEventListener("click", replayHandler);
  if (mobileReplayBtn) mobileReplayBtn.addEventListener("click", replayHandler);
});

/* ==========================================================================
   3) APPLY CONFIG & UTILITIES
   ========================================================================== */
function applySiteConfig() {
  const emailLink = document.getElementById("contact-email-link");
  const discordText = document.getElementById("discord-handle-text");
  const ytLink = document.getElementById("contact-yt-link");
  const yearEl = document.getElementById("current-year");

  if (emailLink) {
    emailLink.href = `mailto:${SITE_CONFIG.email}`;
    emailLink.textContent = SITE_CONFIG.email;
  }
  if (discordText) {
    discordText.textContent = SITE_CONFIG.discordTag;
  }
  if (ytLink) {
    ytLink.href = SITE_CONFIG.youtubeUrl;
  }
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Discord 1-click copy
  const copyBtn = document.getElementById("copy-discord-btn");
  const copyBadge = document.getElementById("discord-copy-badge");
  if (copyBtn && copyBadge) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(SITE_CONFIG.discordTag);
        copyBadge.textContent = "COPIED";
        setTimeout(() => {
          copyBadge.textContent = "COPY";
        }, 2000);
      } catch {
        copyBadge.textContent = SITE_CONFIG.discordTag;
      }
    });
  }
}

function formatTimecode(progressNormalized, maxSeconds = 95) {
  const totalFrames = Math.floor(progressNormalized * maxSeconds * 24);
  const ff = totalFrames % 24;
  const totalSec = Math.floor(totalFrames / 24);
  const ss = totalSec % 60;
  const mm = Math.floor(totalSec / 60);
  const pad = (n) => String(n).padStart(2, "0");
  return `00:${pad(mm)}:${pad(ss)}:${pad(ff)}`;
}

/* ==========================================================================
   4) INTRO SEQUENCE: "THE TIMELINE SCRUB"
   ========================================================================== */
function buildIntroWaveforms() {
  const a1 = document.getElementById("waveform-a1");
  const a2 = document.getElementById("waveform-a2");
  if (!a1 || !a2) return;

  const barCount = 72;
  const createBars = (container, isSub) => {
    container.innerHTML = "";
    for (let i = 0; i < barCount; i++) {
      const bar = document.createElement("span");
      bar.className = "wave-bar";
      // Create rhythmic climax near 58% - 85%
      const climaxBoost = i > 40 && i < 64 ? 1.55 : 0.75;
      const base = isSub ? 25 + Math.sin(i * 0.4) * 20 : 18 + Math.abs(Math.sin(i * 0.65) * 65);
      const heightPct = Math.min(100, Math.max(12, base * climaxBoost));
      bar.style.height = `${heightPct}%`;
      container.appendChild(bar);
    }
  };

  createBars(a1, false);
  createBars(a2, true);
}

function createIntroTimeline(lenis) {
  const overlay = document.getElementById("intro-overlay");
  const monitor = document.getElementById("intro-monitor");
  const timelineWrap = document.getElementById("intro-timeline");
  const ruler = document.getElementById("timeline-ruler");
  const playhead = document.getElementById("intro-playhead");
  const targetClip = document.getElementById("target-clip");
  const tcDisplay = document.getElementById("intro-tc");
  const statusEl = document.getElementById("intro-status");
  const scrubFlash = document.getElementById("intro-scrub-flash");
  const lockedPreview = document.getElementById("intro-locked-preview");
  const skipBtn = document.getElementById("skip-intro");
  const waveBars = Array.from(document.querySelectorAll("#waveform-a1 .wave-bar, #waveform-a2 .wave-bar"));

  let masterTl = null;
  let isFinished = false;

  const getTrackWidth = () => {
    const lane = document.querySelector(".track-lane");
    return lane ? lane.clientWidth : 600;
  };

  const updatePlayheadVisuals = (normProgress) => {
    const clamped = Math.max(0, Math.min(1, normProgress));
    if (tcDisplay) tcDisplay.textContent = formatTimecode(clamped);

    // Light up waveform bars near playhead
    const barPerTrack = 72;
    const activeIndex = Math.floor(clamped * barPerTrack);
    waveBars.forEach((bar, idx) => {
      const localIdx = idx % barPerTrack;
      if (Math.abs(localIdx - activeIndex) <= 3) {
        bar.classList.add("is-lit");
      } else {
        bar.classList.remove("is-lit");
      }
    });
  };

  const finishIntro = () => {
    if (isFinished) return;
    isFinished = true;
    document.body.classList.remove("is-intro-active");
    overlay.style.display = "none";
    lenis.start();
    ScrollTrigger.refresh();
  };

  const skipIntro = () => {
    if (isFinished) return;
    if (masterTl) masterTl.kill();
    gsap.to(overlay, {
      opacity: 0,
      duration: 0.35,
      ease: "power2.out",
      onComplete: finishIntro
    });
  };

  if (skipBtn) {
    skipBtn.addEventListener("click", skipIntro);
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !isFinished) {
      skipIntro();
    }
  });

  const buildAndRun = () => {
    isFinished = false;
    document.body.classList.add("is-intro-active");
    lenis.stop();

    // Reset all intro states cleanly
    overlay.style.display = "flex";
    gsap.set(overlay, { opacity: 1 });
    gsap.set(monitor, { scale: 1, opacity: 1, borderColor: "rgba(238,242,246,0.11)" });
    gsap.set(timelineWrap, { y: 0, opacity: 1 });
    gsap.set(ruler, { scaleX: 0, opacity: 0 });
    gsap.set(playhead, { x: 0, opacity: 0 });
    gsap.set(lockedPreview, { opacity: 0, scale: 0.96 });
    gsap.set(scrubFlash, { opacity: 0, xPercent: -30 });
    targetClip.classList.remove("is-locked");
    statusEl.textContent = "SCRUBBING TIMELINE...";
    updatePlayheadVisuals(0);

    const laneW = getTrackWidth();
    const scrubState = { p: 0 };

    // Calculate scale needed for monitor to fill viewport seamlessly
    const rect = monitor.getBoundingClientRect();
    const expandScale = Math.max(window.innerWidth / Math.max(rect.width, 1), window.innerHeight / Math.max(rect.height, 1)) * 1.12;

    masterTl = gsap.timeline({
      onComplete: finishIntro
    });

    // Phase 1: Initialize Timeline & Monitor
    masterTl
      .to(ruler, { scaleX: 1, opacity: 1, duration: 0.38, ease: "power3.out" })
      .to(playhead, { opacity: 1, duration: 0.2 }, "<0.1")

      // Phase 2: Human Scrubbing Simulation (Rapid scrub -> micro pause -> overshoot -> snap back)
      .to(scrubState, {
        p: 0.38,
        duration: 0.42,
        ease: "power2.out",
        onUpdate: () => {
          gsap.set(playhead, { x: scrubState.p * laneW });
          updatePlayheadVisuals(scrubState.p);
        }
      })
      .to(scrubFlash, { opacity: 0.5, xPercent: 25, duration: 0.16, ease: "power1.out" }, "<0.12")
      .to(scrubFlash, { opacity: 0, duration: 0.18 })

      // Overshoot past the hero marker (up to 82%)
      .to(scrubState, {
        p: 0.82,
        duration: 0.48,
        ease: "power3.inOut",
        onUpdate: () => {
          gsap.set(playhead, { x: scrubState.p * laneW });
          updatePlayheadVisuals(scrubState.p);
        }
      }, "-=0.12")
      .to(scrubFlash, { opacity: 0.65, xPercent: 60, duration: 0.14 }, "<0.15")
      .to(scrubFlash, { opacity: 0, duration: 0.15 })

      // Micro-hesitation, then pull back smoothly to exact hero marker (68.5%)
      .to(scrubState, {
        p: 0.685,
        duration: 0.36,
        delay: 0.11,
        ease: "back.out(1.4)",
        onUpdate: () => {
          gsap.set(playhead, { x: scrubState.p * laneW });
          updatePlayheadVisuals(scrubState.p);
        }
      })

      // Phase 3: Frame Lock
      .add(() => {
        targetClip.classList.add("is-locked");
        statusEl.textContent = "FRAME LOCKED // READY";
      })
      .to(monitor, { borderColor: "rgba(56, 189, 248, 0.55)", duration: 0.25 })
      .to(lockedPreview, { opacity: 1, scale: 1, duration: 0.35, ease: "power3.out" }, "<")

      // Phase 4: Seamless Zoom Expansion into Hero
      .to(timelineWrap, { y: 45, opacity: 0, duration: 0.45, ease: "power2.in" }, "+=0.28")
      .to(monitor, {
        scale: expandScale,
        duration: 0.82,
        ease: "power3.inOut"
      }, "<")
      .to(overlay, {
        opacity: 0,
        duration: 0.48,
        ease: "power2.out"
      }, "-=0.35");
  };

  return {
    play: buildAndRun,
    replay: buildAndRun
  };
}

/* ==========================================================================
   5) MULTI-LAYERED 2.5D PARALLAX CAMERA RIG
   ========================================================================== */
function initParallaxCamera() {
  const layers = document.querySelectorAll("[data-depth]");
  if (!layers.length) return;

  const isTouch = window.matchMedia("(hover: none)").matches;
  const controllers = Array.from(layers).map((el) => ({
    el,
    depth: parseFloat(el.getAttribute("data-depth")) || 0.1,
    xTo: gsap.quickTo(el, "x", { duration: 1.4, ease: "power3.out" }),
    yTo: gsap.quickTo(el, "y", { duration: 1.4, ease: "power3.out" })
  }));

  let targetX = 0;
  let targetY = 0;

  if (!isTouch) {
    window.addEventListener("mousemove", (e) => {
      // Normalized -1 to 1 from viewport center
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;

      controllers.forEach(({ depth, xTo, yTo }) => {
        // Move opposite to cursor for genuine optical camera pan
        xTo(-targetX * depth * 75);
        yTo(-targetY * depth * 48);
      });
    });
  } else {
    // Gentle autonomous crane drift on mobile/touch
    gsap.ticker.add((time) => {
      const driftX = Math.sin(time * 0.35) * 0.45;
      const driftY = Math.cos(time * 0.25) * 0.3;
      controllers.forEach(({ depth, xTo, yTo }) => {
        xTo(driftX * depth * 45);
        yTo(driftY * depth * 30);
      });
    });
  }
}

/* ==========================================================================
   6) CANVAS ATMOSPHERIC DUST & ASH MOTES (3 DEPTH PLANES)
   ========================================================================== */
function initDustParticles() {
  const canvas = document.getElementById("dust-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  let width = 0;
  let height = 0;
  let particles = [];
  const particleCount = window.innerWidth < 768 ? 48 : 95;

  const resize = () => {
    width = canvas.width = canvas.offsetWidth;
    height = canvas.height = canvas.offsetHeight;
  };

  const createParticles = () => {
    particles = Array.from({ length: particleCount }, () => {
      const z = Math.random() * 0.85 + 0.15; // 0.15 far -> 1.0 close
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        z,
        radius: z * 1.75 + 0.35,
        vx: (Math.random() - 0.35) * 0.24 * z,
        vy: -(Math.random() * 0.28 + 0.06) * z,
        alpha: z * 0.42 + 0.08,
        isCyan: Math.random() > 0.72
      };
    });
  };

  const render = () => {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;

      if (p.y < -10) {
        p.y = height + 10;
        p.x = Math.random() * width;
      }
      if (p.x < -10) p.x = width + 10;
      if (p.x > width + 10) p.x = -10;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = p.isCyan
        ? `rgba(56, 189, 248, ${p.alpha})`
        : `rgba(238, 242, 246, ${p.alpha * 0.8})`;
      ctx.fill();
    }

    requestAnimationFrame(render);
  };

  resize();
  createParticles();
  render();
  window.addEventListener("resize", () => {
    resize();
    createParticles();
  });
}

/* ==========================================================================
   7) PORTFOLIO RENDERING & CATEGORY FILTERING
   ========================================================================== */
function renderPortfolio(filter = "all") {
  const grid = document.getElementById("reels-grid");
  if (!grid) return;

  const filtered =
    filter === "all"
      ? PORTFOLIO_REELS
      : PORTFOLIO_REELS.filter((item) => item.category === filter);

  grid.innerHTML = "";

  filtered.forEach((item, index) => {
    const isFeatured = filter === "all" && item.featured;
    const card = document.createElement("article");
    card.className = `reel-card ${isFeatured ? "is-featured" : ""}`;
    card.setAttribute("data-id", item.id);
    card.setAttribute("data-cursor", item.youtubeId ? "PLAY" : "BRIEF");
    card.tabIndex = 0;

    const hasVideo = Boolean(item.youtubeId && item.youtubeId.trim() !== "");
    const mediaHtml = hasVideo
      ? `<img
           class="reel-thumb"
           src="https://img.youtube.com/vi/${item.youtubeId}/maxresdefault.jpg"
           onerror="this.onerror=null; this.src='https://img.youtube.com/vi/${item.youtubeId}/hqdefault.jpg';"
           alt="${item.title}"
           loading="lazy"
         />`
      : `<div class="reel-poster-fallback">
           <div class="poster-grid-lines"></div>
           <span class="poster-status-badge mono-meta">${item.status}</span>
           <div class="poster-title-ghost">${item.title.split("|")[0].trim()}</div>
         </div>`;

    card.innerHTML = `
      <div class="reel-media">
        ${mediaHtml}
        <div class="reel-overlay">
          <span class="crop-mark tl"></span>
          <span class="crop-mark tr"></span>
          <span class="crop-mark bl"></span>
          <span class="crop-mark br"></span>

          <div class="reel-top-badges">
            <span class="reel-badge ${hasVideo ? "is-live" : ""} mono-meta">${item.status}</span>
            <span class="reel-badge mono-meta">${item.duration} · ${item.aspect}</span>
          </div>

          <div class="reel-play-pill">
            <span>${hasVideo ? "WATCH REEL" : "VIEW PRODUCTION BRIEF"}</span>
          </div>

          <div></div>
        </div>
      </div>

      <div class="reel-info">
        <div>
          <span class="reel-genre mono-meta">0${index + 1} // ${item.genre}</span>
          <h3 class="reel-title">${item.title}</h3>
          <p class="reel-craft-line">${item.craft.join(" · ")}</p>
        </div>
        <span class="reel-cta-text mono-meta">${hasVideo ? "OPEN PLAYER ↗" : "INSPECT ↗"}</span>
      </div>
    `;

    card.addEventListener("click", () => openCinemaModal(item));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openCinemaModal(item);
      }
    });

    grid.appendChild(card);
  });

  // Stagger cards in
  gsap.fromTo(
    grid.children,
    { opacity: 0, y: 24 },
    { opacity: 1, y: 0, duration: 0.6, stagger: 0.08, ease: "power3.out" }
  );

  // Rebind cursor listeners for newly created cards
  bindCursorHoverTargets();
}

function initFilters() {
  const buttons = document.querySelectorAll(".filter-btn");
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      buttons.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      const filter = btn.getAttribute("data-filter");
      renderPortfolio(filter);
    });
  });
}

/* ==========================================================================
   8) CINEMA PLAYER MODAL
   ========================================================================== */
let modalLenisRef = null;

function initCinemaModal(lenis) {
  modalLenisRef = lenis;
  const modal = document.getElementById("cinema-modal");
  const backdrop = document.getElementById("modal-backdrop");
  const closeBtn = document.getElementById("modal-close-btn");

  const closeModal = () => {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("is-modal-open");
    // Destroy iframe cleanly to stop audio/playback immediately
    document.getElementById("modal-player-frame").innerHTML = "";
    if (modalLenisRef) modalLenisRef.start();
  };

  if (backdrop) backdrop.addEventListener("click", closeModal);
  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("is-open")) {
      closeModal();
    }
  });
}

function openCinemaModal(item) {
  const modal = document.getElementById("cinema-modal");
  const frameWrap = document.getElementById("modal-player-frame");
  const metaTop = document.getElementById("modal-meta-top");
  const genreEl = document.getElementById("modal-genre");
  const titleEl = document.getElementById("modal-title");
  const objEl = document.getElementById("modal-objective");
  const craftEl = document.getElementById("modal-craft-tags");

  if (!modal || !frameWrap) return;

  metaTop.textContent = `${item.status} // ${item.duration} · ${item.aspect}`;
  genreEl.textContent = item.genre;
  titleEl.textContent = item.title;
  objEl.textContent = item.objective;

  craftEl.innerHTML = item.craft
    .map((tag) => `<span class="craft-tag">${tag}</span>`)
    .join("");

  if (item.youtubeId && item.youtubeId.trim() !== "") {
    frameWrap.innerHTML = `
      <iframe
        src="https://www.youtube-nocookie.com/embed/${item.youtubeId}?autoplay=1&rel=0&modestbranding=1"
        title="${item.title}"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowfullscreen
      ></iframe>
    `;
  } else {
    frameWrap.innerHTML = `
      <div class="modal-dossier-placeholder">
        <span class="mono-meta" style="color: var(--accent-ice);">STATUS // ${item.status}</span>
        <h4>${item.title}</h4>
        <p>${item.objective}</p>
      </div>
    `;
  }

  if (modalLenisRef) modalLenisRef.stop();
  document.body.classList.add("is-modal-open");
  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
}

/* ==========================================================================
   9) NAVIGATION, MOBILE DRAWER & SCROLL ANIMATIONS
   ========================================================================== */
function closeMobileDrawer() {
  const drawer = document.getElementById("mobile-drawer");
  const toggle = document.getElementById("mobile-menu-toggle");
  if (drawer && drawer.classList.contains("is-open")) {
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    if (toggle) toggle.textContent = "MENU";
  }
}

function initNavigation(lenis) {
  const header = document.getElementById("site-header");
  const drawer = document.getElementById("mobile-drawer");
  const toggle = document.getElementById("mobile-menu-toggle");

  window.addEventListener("scroll", () => {
    if (window.scrollY > 40) {
      header.classList.add("is-scrolled");
    } else {
      header.classList.remove("is-scrolled");
    }
  });

  if (toggle && drawer) {
    toggle.addEventListener("click", () => {
      const open = drawer.classList.toggle("is-open");
      drawer.setAttribute("aria-hidden", String(!open));
      toggle.textContent = open ? "CLOSE" : "MENU";
    });
  }

  // Smooth anchor scrolling via Lenis
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const targetId = anchor.getAttribute("href");
      if (!targetId || targetId === "#") return;
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        closeMobileDrawer();
        lenis.scrollTo(targetEl, { offset: -20 });
      }
    });
  });
}

function initScrollAnimations() {
  // Subtle Rack-Focus Reveal on Section Headings
  document.querySelectorAll(".reveal-text").forEach((heading) => {
    gsap.from(heading, {
      scrollTrigger: {
        trigger: heading,
        start: "top 86%",
        once: true
      },
      y: 28,
      opacity: 0,
      filter: "blur(6px)",
      duration: 0.85,
      ease: "power3.out"
    });
  });

  // Scroll-Driven Playhead across 3-Act Anatomy Section
  const anatomyWrap = document.querySelector(".anatomy-timeline-wrap");
  const fill = document.getElementById("anatomy-progress-fill");
  const head = document.getElementById("anatomy-playhead");
  const acts = document.querySelectorAll(".anatomy-act");

  if (anatomyWrap && fill && head) {
    ScrollTrigger.create({
      trigger: anatomyWrap,
      start: "top 72%",
      end: "bottom 55%",
      scrub: true,
      onUpdate: (self) => {
        const pct = Math.min(100, Math.max(0, self.progress * 100));
        fill.style.width = `${pct}%`;
        head.style.left = `${pct}%`;

        acts.forEach((act, idx) => {
          const threshold = idx * 33;
          if (pct >= threshold) {
            act.classList.add("is-active");
          } else {
            act.classList.remove("is-active");
          }
        });
      }
    });
  }

  // Service rows staggered reveal
  gsap.from(".service-row", {
    scrollTrigger: {
      trigger: ".services-list",
      start: "top 82%",
      once: true
    },
    y: 24,
    opacity: 0,
    stagger: 0.12,
    duration: 0.75,
    ease: "power3.out"
  });
}

/* ==========================================================================
   10) CUSTOM MINIMALIST CINEMA CURSOR
   ========================================================================== */
let cursorHoverBound = false;

function initCustomCursor() {
  const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const cursor = document.getElementById("cinema-cursor");
  if (!isFinePointer || !cursor) return;

  document.body.classList.add("has-custom-cursor");

  const dot = cursor.querySelector(".cursor-dot");
  const ring = cursor.querySelector(".cursor-ring");

  const dotX = gsap.quickTo(dot, "x", { duration: 0.1, ease: "power3.out" });
  const dotY = gsap.quickTo(dot, "y", { duration: 0.1, ease: "power3.out" });
  const ringX = gsap.quickTo(ring, "x", { duration: 0.32, ease: "power3.out" });
  const ringY = gsap.quickTo(ring, "y", { duration: 0.32, ease: "power3.out" });

  window.addEventListener("mousemove", (e) => {
    dotX(e.clientX);
    dotY(e.clientY);
    ringX(e.clientX);
    ringY(e.clientY);
  });

  bindCursorHoverTargets();
}

function bindCursorHoverTargets() {
  const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const cursor = document.getElementById("cinema-cursor");
  if (!isFinePointer || !cursor) return;

  const labelEl = cursor.querySelector(".cursor-label");
  const targets = document.querySelectorAll("a, button, [data-cursor]");

  targets.forEach((el) => {
    if (el.dataset.cursorBound) return;
    el.dataset.cursorBound = "true";

    el.addEventListener("mouseenter", () => {
      const label = el.getAttribute("data-cursor") || "VIEW";
      if (labelEl) labelEl.textContent = label;
      cursor.classList.add("is-hovering");
    });

    el.addEventListener("mouseleave", () => {
      cursor.classList.remove("is-hovering");
    });
  });
}
