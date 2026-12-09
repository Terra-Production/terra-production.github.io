/* ==========================================================================
   TERRA PRODUCTION — SITE CONFIGURATION & CINEMATIC ENGINE
   ========================================================================== */

const SITE_CONFIG = {
  email: "mrtir.media@gmail.com",
  discordTag: "terra_production", // <- Вставь сюда свой точный Discord тег
  youtubeUrl: "https://www.youtube.com/@Terra_Production"
};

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
    youtubeId: "", // <- ВСТАВЬ ID РОЛИКА ПРО NULL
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
   INITIALIZATION
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  gsap.registerPlugin(ScrollTrigger);

  applySiteConfig();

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

  buildIntroWaveforms();
  renderPortfolio("all");
  initFilters();
  initCinemaModal(lenis);
  initNavigation(lenis);
  initCustomCursor();
  initParallaxCamera();
  initDustParticles();
  initScrollAnimations();

  const introController = createIntroTimeline(lenis);
  introController.play();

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
   CONFIG & UTILS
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
   INTRO SEQUENCE: "THE TIMELINE SCRUB" (~4.9s DELIBERATE PACING)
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
  const clip1 = document.getElementById("clip-1");
  const clip2 = document.getElementById("clip-2");
  const targetClip = document.getElementById("target-clip");
  const tcDisplay = document.getElementById("intro-tc");
  const statusEl = document.getElementById("intro-status");
  const scrubFlash = document.getElementById("intro-scrub-flash");
  const scrubLabel = document.getElementById("intro-scrub-label");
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

    // Highlight active clip under playhead
    clip1.classList.toggle("is-scanning", clamped >= 0.02 && clamped < 0.24);
    clip2.classList.toggle("is-scanning", clamped >= 0.25 && clamped < 0.57);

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
      duration: 0.4,
      ease: "power2.out",
      onComplete: finishIntro
    });
  };

  if (skipBtn) skipBtn.addEventListener("click", skipIntro);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !isFinished) skipIntro();
  });

  const buildAndRun = () => {
    isFinished = false;
    document.body.classList.add("is-intro-active");
    lenis.stop();

    overlay.style.display = "flex";
    gsap.set(overlay, { opacity: 1 });
    gsap.set(monitor, { scale: 1, opacity: 1, borderColor: "rgba(238,242,246,0.12)" });
    gsap.set(timelineWrap, { y: 0, opacity: 1 });
    gsap.set(ruler, { scaleX: 0, opacity: 0 });
    gsap.set(playhead, { x: 0, opacity: 0 });
    gsap.set(lockedPreview, { opacity: 0, scale: 0.96 });
    gsap.set(scrubFlash, { opacity: 0, xPercent: -30 });
    gsap.set(scrubLabel, { opacity: 0 });
    clip1.classList.remove("is-scanning");
    clip2.classList.remove("is-scanning");
    targetClip.classList.remove("is-locked");
    statusEl.textContent = "INITIALIZING TIMELINE...";
    updatePlayheadVisuals(0);

    const laneW = getTrackWidth();
    const scrubState = { p: 0 };

    const rect = monitor.getBoundingClientRect();
    const expandScale =
      Math.max(window.innerWidth / Math.max(rect.width, 1), window.innerHeight / Math.max(rect.height, 1)) * 1.15;

    masterTl = gsap.timeline({ onComplete: finishIntro });

    // Beat 1 (0.0s - 0.8s): Clean Timeline Draw
    masterTl
      .to(ruler, { scaleX: 1, opacity: 1, duration: 0.65, ease: "power3.out" })
      .to(playhead, { opacity: 1, duration: 0.35 }, "<0.25")
      .add(() => {
        statusEl.textContent = "SCRUBBING SEQUENCE...";
      })

      // Beat 2A: Scrub into 01_COLD_OPEN & 02_ESCALATION (0.8s - 1.75s)
      .to(scrubState, {
        p: 0.36,
        duration: 0.85,
        ease: "power2.inOut",
        onUpdate: () => {
          gsap.set(playhead, { x: scrubState.p * laneW });
          updatePlayheadVisuals(scrubState.p);
        }
      })
      .add(() => {
        scrubLabel.textContent = "PREVIEW // 02_ESCALATION_CUT";
      }, "<0.35")
      .to(scrubLabel, { opacity: 0.75, duration: 0.25 }, "<")
      .to(scrubFlash, { opacity: 0.45, xPercent: 25, duration: 0.35, ease: "power1.out" }, "<")
      .to([scrubFlash, scrubLabel], { opacity: 0, duration: 0.25 })

      // Beat 2B: Fast Scrub Overshoot past target marker (to 84%)
      .to(scrubState, {
        p: 0.84,
        duration: 0.72,
        delay: 0.15,
        ease: "power3.inOut",
        onUpdate: () => {
          gsap.set(playhead, { x: scrubState.p * laneW });
          updatePlayheadVisuals(scrubState.p);
        }
      })
      .add(() => {
        scrubLabel.textContent = "SEEKING MASTER CUE...";
      }, "<0.15")
      .to(scrubLabel, { opacity: 0.75, duration: 0.2 }, "<")
      .to(scrubFlash, { opacity: 0.55, xPercent: 60, duration: 0.28 }, "<")
      .to([scrubFlash, scrubLabel], { opacity: 0, duration: 0.2 })

      // Beat 2C: Human hesitation, then smooth pullback to 68.5%
      .to(scrubState, {
        p: 0.685,
        duration: 0.58,
        delay: 0.24,
        ease: "power3.out",
        onUpdate: () => {
          gsap.set(playhead, { x: scrubState.p * laneW });
          updatePlayheadVisuals(scrubState.p);
        }
      })

      // Beat 3: Frame Lock (0.85s hold)
      .add(() => {
        clip1.classList.remove("is-scanning");
        clip2.classList.remove("is-scanning");
        targetClip.classList.add("is-locked");
        statusEl.textContent = "FRAME LOCKED // MASTER READY";
      })
      .to(monitor, { borderColor: "rgba(56, 189, 248, 0.65)", duration: 0.35 })
      .to(lockedPreview, { opacity: 1, scale: 1, duration: 0.55, ease: "power3.out" }, "<")

      // Beat 4: Silky Expansion into Hero (1.2s)
      .to(timelineWrap, { y: 55, opacity: 0, duration: 0.65, ease: "power2.in" }, "+=0.55")
      .to(
        monitor,
        {
          scale: expandScale,
          duration: 1.1,
          ease: "power3.inOut"
        },
        "<0.05"
      )
      .to(
        overlay,
        {
          opacity: 0,
          duration: 0.6,
          ease: "power2.out"
        },
        "-=0.5"
      );
  };

  return {
    play: buildAndRun,
    replay: buildAndRun
  };
}

/* ==========================================================================
   MULTI-LAYERED 2.5D PARALLAX CAMERA RIG (CURSOR + CONTINUOUS DRIFT)
   ========================================================================== */
function initParallaxCamera() {
  const layers = document.querySelectorAll("[data-depth]");
  if (!layers.length) return;

  const isTouch = window.matchMedia("(hover: none)").matches;

  const controllers = Array.from(layers).map((el) => ({
    depth: parseFloat(el.getAttribute("data-depth")) || 0.1,
    xTo: gsap.quickTo(el, "x", { duration: 1.15, ease: "power3.out" }),
    yTo: gsap.quickTo(el, "y", { duration: 1.15, ease: "power3.out" })
  }));

  let mouseX = 0;
  let mouseY = 0;

  if (!isTouch) {
    window.addEventListener("mousemove", (e) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    });
  }

  // Combine cursor pan + constant subtle floating crane drift every frame
  gsap.ticker.add((time) => {
    const driftX = Math.sin(time * 0.45) * 0.32;
    const driftY = Math.cos(time * 0.32) * 0.22;

    const combinedX = mouseX + driftX;
    const combinedY = mouseY + driftY;

    controllers.forEach(({ depth, xTo, yTo }) => {
      xTo(-combinedX * depth * 125);
      yTo(-combinedY * depth * 72);
    });
  });
}

/* ==========================================================================
   CANVAS ATMOSPHERIC DUST & EMBERS (VISIBLE 3-DEPTH PARTICLES)
   ========================================================================== */
function initDustParticles() {
  const canvas = document.getElementById("dust-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  let width = 0;
  let height = 0;
  let particles = [];
  const particleCount = window.innerWidth < 768 ? 60 : 125;

  const resize = () => {
    width = canvas.width = canvas.offsetWidth;
    height = canvas.height = canvas.offsetHeight;
  };

  const createParticles = () => {
    particles = Array.from({ length: particleCount }, () => {
      const z = Math.random() * 0.85 + 0.15;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        z,
        radius: z * 2.1 + 0.45,
        vx: (Math.random() - 0.3) * 0.48 * z,
        vy: -(Math.random() * 0.52 + 0.12) * z,
        alpha: z * 0.55 + 0.18,
        isCyan: Math.random() > 0.55
      };
    });
  };

  const render = () => {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;

      if (p.y < -12) {
        p.y = height + 12;
        p.x = Math.random() * width;
      }
      if (p.x < -12) p.x = width + 12;
      if (p.x > width + 12) p.x = -12;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = p.isCyan
        ? `rgba(56, 189, 248, ${p.alpha})`
        : `rgba(238, 242, 246, ${p.alpha * 0.85})`;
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
   PORTFOLIO RENDERING & CATEGORY FILTERING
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

  gsap.fromTo(
    grid.children,
    { opacity: 0, y: 24 },
    { opacity: 1, y: 0, duration: 0.6, stagger: 0.08, ease: "power3.out" }
  );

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
   CINEMA PLAYER MODAL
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
  const shell = modal.querySelector(".cinema-modal-shell");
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
        <span class="modal-dossier-sub">PRE-RELEASE PRODUCTION BRIEF · MASTERING IN PROGRESS</span>
      </div>
    `;
  }

  if (modalLenisRef) modalLenisRef.stop();
  document.body.classList.add("is-modal-open");
  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  if (shell) shell.scrollTop = 0;
}

/* ==========================================================================
   NAVIGATION & SCROLL ANIMATIONS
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
   CUSTOM PRECISION TRIANGLE CURSOR (ZERO-LAG)
   ========================================================================== */
function initCustomCursor() {
  const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const cursor = document.getElementById("cinema-cursor");
  if (!isFinePointer || !cursor) return;

  document.body.classList.add("has-custom-cursor");

  window.addEventListener("mousemove", (e) => {
    // Direct GPU transform: crisp, instant response without floaty lag
    cursor.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
  });

  bindCursorHoverTargets();
}

function bindCursorHoverTargets() {
  const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const cursor = document.getElementById("cinema-cursor");
  if (!isFinePointer || !cursor) return;

  const targets = document.querySelectorAll("a, button, .reel-card");

  targets.forEach((el) => {
    if (el.dataset.cursorBound) return;
    el.dataset.cursorBound = "true";

    el.addEventListener("mouseenter", () => {
      cursor.classList.add("is-hovering");
    });

    el.addEventListener("mouseleave", () => {
      cursor.classList.remove("is-hovering");
    });
  });
}
