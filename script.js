/* ==========================================================================
   TERRA PRODUCTION — MAIN ENGINE (V14)
   ========================================================================== */

if ("scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}
window.scrollTo(0, 0);

window.addEventListener("beforeunload", () => {
  window.scrollTo(0, 0);
});

window.addEventListener("pageshow", () => {
  window.scrollTo(0, 0);
});

const SITE_CONFIG = window.SITE_CONFIG || {
  email: "mrtir.media@gmail.com",
  discordTag: "terra_production",
  youtubeUrl: "https://www.youtube.com/@Terra_Production",
  assets: {
    sky: "bg-sky.png",
    citadel: "bg-citadel.png",
    foreground: "bg-foreground.png"
  }
};

const PORTFOLIO_REELS = window.PORTFOLIO_REELS || [];

let isHeroInView = true;

/* ==========================================================================
   SMART YOUTUBE URL / ID EXTRACTOR
   ========================================================================== */
function extractYouTubeId(input) {
  if (!input || typeof input !== "string") return "";
  const trimmed = input.trim();
  if (!trimmed) return "";

  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  try {
    const url = new URL(trimmed);
    if (url.hostname.includes("youtu.be")) {
      const id = url.pathname.replace("/", "").slice(0, 11);
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : "";
    }
    if (url.searchParams.has("v")) {
      const id = url.searchParams.get("v").slice(0, 11);
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : "";
    }
    const pathMatch = url.pathname.match(/\/(?:shorts|embed|live|v)\/([a-zA-Z0-9_-]{11})/);
    if (pathMatch && pathMatch[1]) {
      return pathMatch[1];
    }
  } catch {
    const regexMatch = trimmed.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([a-zA-Z0-9_-]{11})/);
    if (regexMatch && regexMatch[1]) {
      return regexMatch[1];
    }
  }

  return "";
}

function hasActiveReview(item) {
  return Boolean(
    item &&
    item.review &&
    item.review.enabled !== false &&
    typeof item.review.quote === "string" &&
    item.review.quote.trim() !== ""
  );
}

/* ==========================================================================
   INITIALIZATION
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  window.scrollTo(0, 0);
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;

  gsap.registerPlugin(ScrollTrigger);

  applySiteConfig();
  initSceneAssets();

  const isMobileOrTouch =
    window.matchMedia("(max-width: 900px)").matches ||
    window.matchMedia("(hover: none) and (pointer: coarse)").matches;

  let lenis = null;
  if (!isMobileOrTouch) {
    lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
      wheelMultiplier: 0.95
    });
    lenis.stop();
    lenis.scrollTo(0, { immediate: true });

    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
  } else {
    lockMobileHeroStage();
  }

  renderPortfolio("all");
  initFilters();
  initCinemaModal(lenis);
  initNavigation(lenis);
  initScrollAnimations();

  if (!isMobileOrTouch) {
    initHeroVisibilityWatcher();
    initParallaxCamera();
    initDustParticles();

    buildIntroWaveforms();
    const introController = createIntroTimeline(lenis);
    introController.play();

    const replayBtn = document.getElementById("replay-intro-btn");
    if (replayBtn) {
      replayBtn.addEventListener("click", () => {
        closeMobileDrawer();
        window.scrollTo(0, 0);
        if (lenis) lenis.scrollTo(0, { immediate: true });
        introController.replay();
      });
    }
  } else {
    const overlay = document.getElementById("intro-overlay");
    if (overlay) overlay.style.display = "none";
    document.body.classList.remove("is-intro-active");
    window.scrollTo(0, 0);
    ScrollTrigger.refresh();
  }
});

window.addEventListener("load", () => {
  window.scrollTo(0, 0);
});

/* ==========================================================================
   MOBILE STATIC STAGE PIXEL-LOCK
   ========================================================================== */
function lockMobileHeroStage() {
  const stage = document.getElementById("parallax-stage");
  const hero = document.getElementById("hero");
  if (!stage || !hero) return;

  let lastWidth = window.innerWidth;

  const applyLock = () => {
    const heroHeight = hero.offsetHeight || window.innerHeight;
    stage.style.height = `${heroHeight}px`;
    hero.style.minHeight = `${heroHeight}px`;
  };

  applyLock();

  window.addEventListener("resize", () => {
    if (window.innerWidth !== lastWidth) {
      lastWidth = window.innerWidth;
      hero.style.minHeight = "";
      applyLock();
    }
  });
}

/* ==========================================================================
   HERO VISIBILITY WATCHER
   ========================================================================== */
function initHeroVisibilityWatcher() {
  const hero = document.getElementById("hero");
  if (!hero) return;

  ScrollTrigger.create({
    trigger: hero,
    start: "top top",
    end: "bottom top",
    onEnter: () => { isHeroInView = true; },
    onEnterBack: () => { isHeroInView = true; },
    onLeave: () => { isHeroInView = false; }
  });
}

/* ==========================================================================
   SCENE ART ASSETS
   ========================================================================== */
function initSceneAssets() {
  const skyEls = document.querySelectorAll('[data-asset="sky"]');
  const citadelEls = document.querySelectorAll('[data-asset="citadel"]');
  const fgEls = document.querySelectorAll('[data-asset="foreground"]');
  const introFrame1 = document.getElementById("intro-frame-1");

  const loadSky = (src, fallbackSrc) => {
    const tester = new Image();
    tester.onload = () => {
      skyEls.forEach((el) => (el.src = src));
      if (introFrame1) introFrame1.style.backgroundImage = `url('${src}')`;
    };
    tester.onerror = () => {
      if (fallbackSrc) loadSky(fallbackSrc, null);
    };
    tester.src = src;
  };
  const skyFallback = SITE_CONFIG.assets.sky.endsWith(".png")
    ? SITE_CONFIG.assets.sky.replace(/\.png$/i, ".jpg")
    : SITE_CONFIG.assets.sky.replace(/\.jpg$/i, ".png");
  loadSky(SITE_CONFIG.assets.sky, skyFallback);

  const loadCutoutLayer = (src, targetEls) => {
    const img = new Image();
    img.onload = () => {
      try {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        ctx.drawImage(img, 0, 0);

        const corner = ctx.getImageData(2, 2, 1, 1).data;
        const isOpaqueWhite =
          corner[3] > 235 && corner[0] > 235 && corner[1] > 235 && corner[2] > 235;

        if (!isOpaqueWhite) {
          targetEls.forEach((el) => (el.src = src));
          return;
        }

        const imgData = ctx.getImageData(0, 0, w, h);
        const data = imgData.data;
        const visited = new Uint8Array(w * h);
        const queue = new Int32Array(w * h);
        let head = 0;
        let tail = 0;

        const isNearWhite = (idx4) =>
          data[idx4] > 224 && data[idx4 + 1] > 224 && data[idx4 + 2] > 224;

        for (let x = 0; x < w; x++) {
          if (isNearWhite(x * 4)) {
            visited[x] = 1;
            queue[tail++] = x;
          }
        }
        for (let y = 0; y < h; y++) {
          const left = y * w;
          const right = y * w + (w - 1);
          if (!visited[left] && isNearWhite(left * 4)) {
            visited[left] = 1;
            queue[tail++] = left;
          }
          if (!visited[right] && isNearWhite(right * 4)) {
            visited[right] = 1;
            queue[tail++] = right;
          }
        }

        while (head < tail) {
          const p = queue[head++];
          const p4 = p * 4;
          data[p4 + 3] = 0;

          const x = p % w;
          const y = (p - x) / w;

          if (x > 0) {
            const np = p - 1;
            if (!visited[np] && isNearWhite(np * 4)) {
              visited[np] = 1;
              queue[tail++] = np;
            }
          }
          if (x < w - 1) {
            const np = p + 1;
            if (!visited[np] && isNearWhite(np * 4)) {
              visited[np] = 1;
              queue[tail++] = np;
            }
          }
          if (y > 0) {
            const np = p - w;
            if (!visited[np] && isNearWhite(np * 4)) {
              visited[np] = 1;
              queue[tail++] = np;
            }
          }
          if (y < h - 1) {
            const np = p + w;
            if (!visited[np] && isNearWhite(np * 4)) {
              visited[np] = 1;
              queue[tail++] = np;
            }
          }
        }

        ctx.putImageData(imgData, 0, 0);
        canvas.toBlob((blob) => {
          if (blob) {
            const blobUrl = URL.createObjectURL(blob);
            targetEls.forEach((el) => (el.src = blobUrl));
          } else {
            targetEls.forEach((el) => (el.src = src));
          }
        }, "image/png");
      } catch {
        targetEls.forEach((el) => (el.src = src));
      }
    };
    img.src = src;
  };

  loadCutoutLayer(SITE_CONFIG.assets.citadel, citadelEls);
  loadCutoutLayer(SITE_CONFIG.assets.foreground, fgEls);
}

/* ==========================================================================
   CONFIG, COPY HELPERS (EMAIL + DISCORD) & UTILS
   ========================================================================== */
function bindCopyAction(btnId, badgeId, valueToCopy) {
  const btn = document.getElementById(btnId);
  const badge = document.getElementById(badgeId);
  if (!btn || !badge) return;

  btn.addEventListener("click", async () => {
    let copied = false;
    try {
      await navigator.clipboard.writeText(valueToCopy);
      copied = true;
    } catch {
      try {
        const temp = document.createElement("textarea");
        temp.value = valueToCopy;
        temp.style.position = "fixed";
        temp.style.opacity = "0";
        document.body.appendChild(temp);
        temp.select();
        copied = document.execCommand("copy");
        document.body.removeChild(temp);
      } catch {
        copied = false;
      }
    }

    badge.textContent = copied ? "COPIED" : valueToCopy;
    setTimeout(() => {
      badge.textContent = "COPY";
    }, 2000);
  });
}

function applySiteConfig() {
  const emailText = document.getElementById("email-address-text");
  const discordText = document.getElementById("discord-handle-text");
  const ytLink = document.getElementById("contact-yt-link");
  const yearEl = document.getElementById("current-year");

  if (emailText) {
    emailText.textContent = SITE_CONFIG.email;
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

  bindCopyAction("copy-email-btn", "email-copy-badge", SITE_CONFIG.email);
  bindCopyAction("copy-discord-btn", "discord-copy-badge", SITE_CONFIG.discordTag);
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
   INTRO SEQUENCE: 6.0s FLUID JOG-WHEEL SCRUB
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
  const frame1 = document.getElementById("intro-frame-1");
  const frame2 = document.getElementById("intro-frame-2");
  const scrubLabel = document.getElementById("intro-scrub-label");
  const heroMirror = document.getElementById("intro-hero-mirror");
  const skipBtn = document.getElementById("skip-intro");
  const waveBars = Array.from(document.querySelectorAll("#waveform-a1 .wave-bar, #waveform-a2 .wave-bar"));

  let masterTl = null;
  let isFinished = false;

  const getTrackWidth = () => {
    const lane = document.querySelector(".track-lane");
    return lane ? lane.clientWidth : 600;
  };

  const getJogWheelPosition = (u) => {
    const smooth = u * u * (3 - 2 * u);
    return 0.685 * smooth + 0.38 * Math.pow(u, 1.3) * Math.sin(Math.PI * u);
  };

  const updateScrubVisuals = (pos) => {
    const clamped = Math.max(0, Math.min(1, pos));
    if (tcDisplay) tcDisplay.textContent = formatTimecode(clamped);

    clip1.classList.toggle("is-scanning", clamped >= 0.02 && clamped < 0.27);
    clip2.classList.toggle("is-scanning", clamped >= 0.27 && clamped < 0.56);

    if (clamped < 0.28) {
      frame1.style.opacity = String(Math.min(0.96, clamped * 4.5));
      frame1.style.transform = `scale(${1.01 + clamped * 0.06})`;
      frame2.style.opacity = "0";
      heroMirror.style.opacity = "0";
      scrubLabel.textContent = "CLIP 01 // COLD_OPEN_SCENE";
      scrubLabel.style.opacity = "0.85";
    } else if (clamped < 0.55) {
      const local = (clamped - 0.28) / 0.27;
      frame1.style.opacity = String(Math.max(0, 0.96 - local * 1.4));
      frame2.style.opacity = String(Math.min(0.96, local * 1.6));
      frame2.style.transform = `scale(${1.01 + local * 0.05})`;
      heroMirror.style.opacity = "0";
      scrubLabel.textContent = "CLIP 02 // ESCALATION_PACE";
      scrubLabel.style.opacity = "0.85";
    } else if (clamped < 0.64) {
      const local = (clamped - 0.55) / 0.09;
      frame1.style.opacity = "0";
      frame2.style.opacity = String(Math.max(0, 0.96 * (1 - local)));
      heroMirror.style.opacity = String(local);
      scrubLabel.textContent = "CLIP 03 // TERRA_MASTER";
      scrubLabel.style.opacity = String(Math.max(0, 0.8 * (1 - local)));
    } else {
      frame1.style.opacity = "0";
      frame2.style.opacity = "0";
      heroMirror.style.opacity = "1";
      scrubLabel.style.opacity = "0";
    }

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
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    if (lenis) lenis.scrollTo(0, { immediate: true });
    document.body.classList.remove("is-intro-active");
    window.scrollTo(0, 0);
    overlay.style.display = "none";
    if (lenis) lenis.start();
    ScrollTrigger.refresh();
  };

  const skipIntro = () => {
    if (isFinished) return;
    if (masterTl) masterTl.kill();
    window.scrollTo(0, 0);
    gsap.to(overlay, {
      opacity: 0,
      duration: 0.35,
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
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.classList.add("is-intro-active");
    if (lenis) {
      lenis.stop();
      lenis.scrollTo(0, { immediate: true });
    }

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const maxW = Math.min(760, vw * 0.86);
    const maxH = vh * 0.54;
    const mirrorScale = Math.min(maxW / vw, maxH / vh);
    const expandScale = 1 / mirrorScale;

    monitor.style.width = `${vw * mirrorScale}px`;
    monitor.style.height = `${vh * mirrorScale}px`;

    overlay.style.display = "flex";
    gsap.set(overlay, { opacity: 1 });
    gsap.set(monitor, { scale: 1, opacity: 1, borderColor: "rgba(238,242,246,0.12)" });
    gsap.set(heroMirror, { scale: mirrorScale, opacity: 0 });
    gsap.set(timelineWrap, { y: 0, opacity: 1 });
    gsap.set(ruler, { scaleX: 0, opacity: 0 });
    gsap.set(playhead, { x: 0, opacity: 0 });
    gsap.set([frame1, frame2, scrubLabel], { opacity: 0 });

    clip1.classList.remove("is-scanning");
    clip2.classList.remove("is-scanning");
    targetClip.classList.remove("is-locked");
    statusEl.textContent = "INITIALIZING TIMELINE...";
    if (tcDisplay) tcDisplay.textContent = "00:00:00:00";

    const laneW = getTrackWidth();
    const jog = { u: 0 };

    masterTl = gsap.timeline({ onComplete: finishIntro });

    masterTl
      .to(ruler, { scaleX: 1, opacity: 1, duration: 0.75, ease: "power3.out" })
      .to(playhead, { opacity: 1, duration: 0.45 }, "<0.25")
      .add(() => {
        statusEl.textContent = "SCRUBBING SEQUENCE...";
      })
      .to(jog, {
        u: 1,
        duration: 3.2,
        ease: "sine.inOut",
        onUpdate: () => {
          const pos = getJogWheelPosition(jog.u);
          gsap.set(playhead, { x: pos * laneW });
          updateScrubVisuals(pos);
        }
      })
      .add(() => {
        clip1.classList.remove("is-scanning");
        clip2.classList.remove("is-scanning");
        targetClip.classList.add("is-locked");
        statusEl.textContent = "FRAME LOCKED // MASTER READY";
        if (tcDisplay) tcDisplay.textContent = "00:01:22:00";
      })
      .to(monitor, { borderColor: "rgba(56, 189, 248, 0.55)", duration: 0.35 })
      .to(timelineWrap, { y: 50, opacity: 0, duration: 0.65, ease: "power2.in" }, "+=0.35")
      .to(
        monitor,
        {
          scale: expandScale,
          borderColor: "rgba(56, 189, 248, 0)",
          duration: 1.05,
          ease: "power3.inOut"
        },
        "<0.05"
      )
      .to(
        overlay,
        {
          opacity: 0,
          duration: 0.55,
          ease: "power2.out"
        },
        "-=0.45"
      );
  };

  return {
    play: buildAndRun,
    replay: buildAndRun
  };
}

/* ==========================================================================
   MULTI-LAYERED 2.5D PARALLAX CAMERA RIG
   ========================================================================== */
function initParallaxCamera() {
  const layers = document.querySelectorAll("#parallax-stage [data-depth], #hero [data-depth]");
  if (!layers.length) return;

  const controllers = Array.from(layers).map((el) => ({
    depth: parseFloat(el.getAttribute("data-depth")) || 0.1,
    xTo: gsap.quickTo(el, "x", { duration: 1.2, ease: "power3.out" }),
    yTo: gsap.quickTo(el, "y", { duration: 1.2, ease: "power3.out" })
  }));

  let mouseX = 0;
  let mouseY = 0;

  window.addEventListener("mousemove", (e) => {
    if (!isHeroInView) return;
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  gsap.ticker.add((time) => {
    if (!isHeroInView) return;
    const driftX = Math.sin(time * 0.4) * 0.25;
    const driftY = Math.cos(time * 0.28) * 0.16;

    const combinedX = mouseX + driftX;
    const combinedY = mouseY + driftY;

    controllers.forEach(({ depth, xTo, yTo }) => {
      xTo(-combinedX * depth * 110);
      yTo(-combinedY * depth * 62);
    });
  });
}

/* ==========================================================================
   CANVAS ATMOSPHERIC DUST & ASH MOTES
   ========================================================================== */
function initDustParticles() {
  const canvas = document.getElementById("dust-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  let width = 0;
  let height = 0;
  let particles = [];
  const particleCount = 85;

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
        radius: z * 1.85 + 0.35,
        vx: (Math.random() - 0.3) * 0.4 * z,
        vy: -(Math.random() * 0.44 + 0.1) * z,
        alpha: z * 0.4 + 0.12,
        isCyan: Math.random() > 0.72
      };
    });
  };

  const render = () => {
    if (isHeroInView) {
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
          ? `rgba(120, 198, 240, ${p.alpha})`
          : `rgba(215, 224, 234, ${p.alpha * 0.8})`;
        ctx.fill();
      }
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
   MODULAR PORTFOLIO RENDERING (WITH VERIFIED CLIENT REVIEW BADGES)
   ========================================================================== */
function renderPortfolio(filter = "all") {
  const grid = document.getElementById("reels-grid");
  if (!grid) return;

  const visibleReels = PORTFOLIO_REELS.filter((item) => !item.hidden);
  const filtered =
    filter === "all"
      ? visibleReels
      : visibleReels.filter((item) => (item.categories || []).includes(filter));

  grid.innerHTML = "";

  filtered.forEach((item, index) => {
    const ytId = extractYouTubeId(item.youtube || item.youtubeId || "");
    const hasVideo = Boolean(ytId);
    const hasCustomThumb = Boolean(item.customThumb && item.customThumb.trim() !== "");
    const isClickable = item.clickable !== false;
    const reviewEnabled = hasActiveReview(item);

    let cardSize = (item.size || (item.featured ? "large" : "medium")).toLowerCase();
    if (!["large", "medium", "small"].includes(cardSize)) {
      cardSize = "medium";
    }
    if (filter !== "all" && filtered.length === 2 && cardSize === "small") {
      cardSize = "medium";
    }

    const card = document.createElement("article");
    card.className = `reel-card size-${cardSize} ${isClickable ? "is-clickable" : "is-locked-card"}`;
    card.setAttribute("data-id", item.id || `reel-${index}`);
    if (isClickable) card.tabIndex = 0;

    let mediaHtml = "";
    if (hasCustomThumb) {
      mediaHtml = `<img class="reel-thumb" src="${item.customThumb}" alt="${item.title}" decoding="async" />`;
    } else if (hasVideo) {
      mediaHtml = `<img
           class="reel-thumb"
           src="https://img.youtube.com/vi/${ytId}/maxresdefault.jpg"
           onerror="this.onerror=null; this.src='https://img.youtube.com/vi/${ytId}/hqdefault.jpg';"
           alt="${item.title}"
           decoding="async"
         />`;
    } else {
      mediaHtml = `<div class="reel-poster-fallback">
           <div class="poster-grid-lines"></div>
           <span class="poster-status-badge mono-meta">${item.status}</span>
           <div class="poster-title-ghost">${item.title.split("|")[0].trim()}</div>
         </div>`;
    }

    const playPillHtml = isClickable
      ? `<div class="reel-play-pill"><span>${hasVideo ? "WATCH REEL" : "LINK PENDING"}</span></div>`
      : `<div></div>`;

    const rightCtaHtml = isClickable
      ? `<span class="reel-cta-text mono-meta">${hasVideo ? "OPEN PLAYER ↗" : "DETAILS ↗"}</span>`
      : `<span class="reel-cta-locked mono-meta">${item.status}</span>`;

    const reviewBadgeHtml = reviewEnabled
      ? `<span class="reel-badge is-review mono-meta">CLIENT REVIEW</span>`
      : "";

    const craftText = Array.isArray(item.craft) ? item.craft.join(" · ") : "";
    const numLabel = String(index + 1).padStart(2, "0");

    card.innerHTML = `
      <div class="reel-media">
        ${mediaHtml}
        <div class="reel-overlay">
          <span class="crop-mark tl"></span>
          <span class="crop-mark tr"></span>
          <span class="crop-mark bl"></span>
          <span class="crop-mark br"></span>

          <div class="reel-top-badges">
            <div class="reel-badges-left">
              <span class="reel-badge ${hasVideo ? "is-live" : ""} mono-meta">${item.status}</span>
              ${reviewBadgeHtml}
            </div>
            <span class="reel-badge mono-meta">${item.duration} · ${item.aspect}</span>
          </div>

          ${playPillHtml}

          <div></div>
        </div>
      </div>

      <div class="reel-info">
        <div>
          <span class="reel-genre mono-meta">${numLabel} // ${item.genre}</span>
          <h3 class="reel-title">${item.title}</h3>
          <p class="reel-craft-line">${craftText}</p>
        </div>
        ${rightCtaHtml}
      </div>
    `;

    if (isClickable) {
      card.addEventListener("click", () => openCinemaModal(item, ytId));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openCinemaModal(item, ytId);
        }
      });
    }

    grid.appendChild(card);
  });

  gsap.fromTo(
    grid.children,
    { opacity: 0, y: 20 },
    { opacity: 1, y: 0, duration: 0.5, stagger: 0.06, ease: "power3.out" }
  );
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
   CINEMA PLAYER MODAL (WITH VERIFIED CLIENT REVIEW)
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

function openCinemaModal(item, resolvedYtId) {
  const modal = document.getElementById("cinema-modal");
  const shell = modal.querySelector(".cinema-modal-shell");
  const frameWrap = document.getElementById("modal-player-frame");
  const metaTop = document.getElementById("modal-meta-top");
  const genreEl = document.getElementById("modal-genre");
  const titleEl = document.getElementById("modal-title");
  const objEl = document.getElementById("modal-objective");
  const craftEl = document.getElementById("modal-craft-tags");
  const specsEl = document.getElementById("modal-side-specs");

  const reviewBlock = document.getElementById("modal-review-block");
  const reviewQuote = document.getElementById("modal-review-quote");
  const reviewAuthor = document.getElementById("modal-review-author");
  const reviewRole = document.getElementById("modal-review-role");
  const reviewLinks = document.getElementById("modal-review-links");

  if (!modal || !frameWrap) return;

  const ytId = resolvedYtId || extractYouTubeId(item.youtube || item.youtubeId || "");

  metaTop.textContent = `${item.status} // ${item.duration} · ${item.aspect}`;
  genreEl.textContent = item.genre;
  titleEl.textContent = item.title;
  objEl.textContent = item.objective;
  if (specsEl) specsEl.textContent = `FORMAT // ${item.aspect} · RUNTIME ${item.duration}`;

  craftEl.innerHTML = (item.craft || [])
    .map((tag) => `<span class="craft-tag">${tag}</span>`)
    .join("");

  // Populate Verified Client Review if enabled
  if (reviewBlock) {
    if (hasActiveReview(item)) {
      const r = item.review;
      reviewQuote.textContent = `“${r.quote.trim()}”`;
      reviewAuthor.textContent = r.author || "Verified Developer";
      reviewRole.textContent = r.role || "";
      reviewRole.style.display = r.role ? "block" : "none";

      reviewLinks.innerHTML = "";
      const addProofLink = (url, label) => {
        if (!url || !url.trim()) return;
        const a = document.createElement("a");
        a.className = "review-proof-link";
        a.href = url.trim();
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = `${(label || "VERIFY").trim()} ↗`;
        reviewLinks.appendChild(a);
      };

      addProofLink(r.proofUrl, r.proofLabel || "STEAM PAGE");
      addProofLink(r.secondaryUrl, r.secondaryLabel || "PROFILE");

      reviewBlock.hidden = false;
    } else {
      reviewBlock.hidden = true;
    }
  }

  if (ytId) {
    frameWrap.innerHTML = `
      <iframe
        src="https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1&rel=0&modestbranding=1"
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
        <span class="modal-dossier-sub">YOUTUBE LINK PENDING IN REELS.JS</span>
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
   NAVIGATION & GPU-ONLY SCROLL ANIMATIONS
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

  window.addEventListener(
    "scroll",
    () => {
      if (window.scrollY > 40) {
        header.classList.add("is-scrolled");
      } else {
        header.classList.remove("is-scrolled");
      }
    },
    { passive: true }
  );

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
        if (lenis) {
          lenis.scrollTo(targetEl, { offset: -20 });
        } else {
          targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }
    });
  });
}

function initScrollAnimations() {
  document.querySelectorAll(".reveal-text").forEach((heading) => {
    gsap.from(heading, {
      scrollTrigger: {
        trigger: heading,
        start: "top 88%",
        once: true
      },
      y: 24,
      opacity: 0,
      duration: 0.7,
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
      start: "top 75%",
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
      start: "top 85%",
      once: true
    },
    y: 20,
    opacity: 0,
    stagger: 0.1,
    duration: 0.65,
    ease: "power3.out"
  });
}
