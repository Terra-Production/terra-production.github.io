/* ==========================================================================
   TERRA PRODUCTION — SITE CONFIGURATION & CINEMATIC ENGINE (V4)
   ========================================================================== */

// Force browser to always start at the top on page refresh
if ("scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}
window.scrollTo(0, 0);

const SITE_CONFIG = {
  email: "mrtir.media@gmail.com",
  discordTag: "terra_production", // <- Вставь сюда свой точный Discord тег
  youtubeUrl: "https://www.youtube.com/@Terra_Production",
  customHeroBgUrl: "" // <- Если сгенерируешь картинку фона (например "bg.jpg"), впиши имя файла сюда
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
  window.scrollTo(0, 0);
  gsap.registerPlugin(ScrollTrigger);

  applySiteConfig();

  const lenis = new Lenis({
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

  buildIntroWaveforms();
  renderPortfolio("all");
  initFilters();
  initCinemaModal(lenis);
  initNavigation(lenis);
  initCustomCursor();
  initProceduralLandscape();
  initParallaxCamera();
  initDustParticles();
  initScrollAnimations();

  const introController = createIntroTimeline(lenis);
  introController.play();

  const replayBtn = document.getElementById("replay-intro-btn");
  const mobileReplayBtn = document.getElementById("mobile-replay-btn");
  const replayHandler = () => {
    closeMobileDrawer();
    window.scrollTo(0, 0);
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
  const customBg = document.getElementById("custom-hero-bg");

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
  if (customBg && SITE_CONFIG.customHeroBgUrl.trim() !== "") {
    customBg.style.backgroundImage = `url('${SITE_CONFIG.customHeroBgUrl}')`;
    customBg.style.opacity = "0.75";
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
   INTRO SEQUENCE: 6.0s FLUID JOG-WHEEL SCRUB + 1:1 HERO MIRROR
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

  // Smooth C1-continuous jog-wheel trajectory (zero stops, zero jerks)
  // Sweeps smoothly from 0 -> overshoots gently to ~0.78 -> glides back onto 0.685
  const getJogWheelPosition = (u) => {
    const smooth = u * u * (3 - 2 * u);
    return 0.685 * smooth + 0.38 * Math.pow(u, 1.3) * Math.sin(Math.PI * u);
  };

  const updateScrubVisuals = (pos, u) => {
    const clamped = Math.max(0, Math.min(1, pos));
    if (tcDisplay) tcDisplay.textContent = formatTimecode(clamped);

    clip1.classList.toggle("is-scanning", clamped >= 0.02 && clamped < 0.27);
    clip2.classList.toggle("is-scanning", clamped >= 0.27 && clamped < 0.57);

    // Real footage crossfades inside monitor based on playhead position
    if (clamped < 0.28) {
      frame1.style.opacity = String(Math.min(0.85, clamped * 4.5));
      frame1.style.transform = `scale(${1.05 + clamped * 0.25})`;
      frame2.style.opacity = "0";
      scrubLabel.textContent = "CLIP 01 // COLD_OPEN_SCENE";
      scrubLabel.style.opacity = "0.75";
    } else if (clamped < 0.58) {
      const local = (clamped - 0.28) / 0.3;
      frame1.style.opacity = String(Math.max(0, 0.85 - local * 1.1));
      frame2.style.opacity = String(Math.min(0.9, local * 1.4));
      frame2.style.transform = `scale(${1.22 + local * 0.14})`;
      scrubLabel.textContent = "CLIP 02 // ESCALATION_PACE";
      scrubLabel.style.opacity = "0.75";
    } else {
      const local = Math.min(1, (clamped - 0.58) / 0.18);
      frame1.style.opacity = "0";
      frame2.style.opacity = String(Math.max(0, 0.85 * (1 - local)));
      heroMirror.style.opacity = String(local * 0.95);
      scrubLabel.textContent = u > 0.88 ? "SEEKING HERO CUE..." : "CLIP 03 // TERRA_MASTER";
      scrubLabel.style.opacity = String(Math.max(0, 0.7 * (1 - local)));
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
    document.body.classList.remove("is-intro-active");
    overlay.style.display = "none";
    window.scrollTo(0, 0);
    lenis.scrollTo(0, { immediate: true });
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
    window.scrollTo(0, 0);
    lenis.stop();
    lenis.scrollTo(0, { immediate: true });

    const rect = monitor.getBoundingClientRect();
    const expandScale = Math.max(
      window.innerWidth / Math.max(rect.width, 1),
      window.innerHeight / Math.max(rect.height, 1)
    );

    overlay.style.display = "flex";
    gsap.set(overlay, { opacity: 1 });
    gsap.set(monitor, { scale: 1, opacity: 1, borderColor: "rgba(238,242,246,0.12)" });
    // Mirror starts scaled down proportionally so when monitor zooms by expandScale, it lands 1:1 with real Hero!
    gsap.set(heroMirror, { scale: 1 / expandScale, opacity: 0 });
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

    // Beat 1 (0.0s - 0.85s): Smooth Timeline & Monitor Init
    masterTl
      .to(ruler, { scaleX: 1, opacity: 1, duration: 0.75, ease: "power3.out" })
      .to(playhead, { opacity: 1, duration: 0.45 }, "<0.25")
      .add(() => {
        statusEl.textContent = "SCRUBBING SEQUENCE...";
      })

      // Beat 2 (0.85s - 4.05s): ONE Continuous Smooth Jog-Wheel Scrub (3.2s)
      .to(jog, {
        u: 1,
        duration: 3.2,
        ease: "sine.inOut",
        onUpdate: () => {
          const pos = getJogWheelPosition(jog.u);
          gsap.set(playhead, { x: pos * laneW });
          updateScrubVisuals(pos, jog.u);
        }
      })

      // Beat 3 (4.05s - 4.80s): Frame Lock & Crisp Focus (0.75s)
      .add(() => {
        clip1.classList.remove("is-scanning");
        clip2.classList.remove("is-scanning");
        targetClip.classList.add("is-locked");
        statusEl.textContent = "FRAME LOCKED // MASTER READY";
        if (tcDisplay) tcDisplay.textContent = "00:01:22:00";
      })
      .to(monitor, { borderColor: "rgba(56, 189, 248, 0.55)", duration: 0.35 })
      .to(heroMirror, { opacity: 1, duration: 0.45, ease: "power2.out" }, "<")

      // Beat 4 (4.80s - 6.00s): Seamless 1:1 Expansion Into Real Hero (1.2s)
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
   PROCEDURAL SMOKED OBSIDIAN FORTRESS & FRACTAL RIDGE CANVAS
   ========================================================================== */
function initProceduralLandscape() {
  const farCanvas = document.getElementById("canvas-far-ridge");
  const fortCanvas = document.getElementById("canvas-fortress");
  if (!farCanvas || !fortCanvas) return;

  // Deterministic pseudo-random so ridge shape is stable across resizes
  const seededNoise = (x, seed = 42) => {
    const n = Math.sin(x * 12.9898 + seed * 78.233) * 43758.5453;
    return n - Math.floor(n);
  };

  const fractalHeight = (normX, octaves = 5, seed = 10) => {
    let val = 0;
    let amp = 0.5;
    let freq = 2.2;
    for (let o = 0; o < octaves; o++) {
      const x = normX * freq;
      const i = Math.floor(x);
      const f = x - i;
      const smoothF = f * f * (3 - 2 * f);
      const a = seededNoise(i, seed + o * 17);
      const b = seededNoise(i + 1, seed + o * 17);
      val += (a + (b - a) * smoothF) * amp;
      amp *= 0.48;
      freq *= 2.15;
    }
    return val;
  };

  const drawFarRidge = () => {
    const w = (farCanvas.width = farCanvas.offsetWidth);
    const h = (farCanvas.height = farCanvas.offsetHeight);
    const ctx = farCanvas.getContext("2d");
    ctx.clearRect(0, 0, w, h);

    // Subtle cold smoked slate mountain ridge — zero harsh outlines
    const grad = ctx.createLinearGradient(0, h * 0.44, 0, h);
    grad.addColorStop(0, "rgba(24, 36, 50, 0.85)");
    grad.addColorStop(0.45, "rgba(10, 16, 24, 0.94)");
    grad.addColorStop(1, "rgba(3, 5, 8, 1)");

    ctx.beginPath();
    ctx.moveTo(0, h);
    const step = 4;
    for (let x = 0; x <= w; x += step) {
      const nx = x / w;
      const valleyDip = Math.sin(nx * Math.PI) * 0.08;
      const n = fractalHeight(nx, 6, 19);
      const y = h * (0.64 - n * 0.24 - valleyDip);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
  };

  const drawFortressAndCrag = () => {
    const w = (fortCanvas.width = fortCanvas.offsetWidth);
    const h = (fortCanvas.height = fortCanvas.offsetHeight);
    const ctx = fortCanvas.getContext("2d");
    ctx.clearRect(0, 0, w, h);

    const cx = w * 0.5;
    const baseCragY = h * 0.62;
    const scale = Math.min(w / 1440, 1.15);

    // 1) Central Brutalist Fortress Silhouette
    ctx.save();
    ctx.translate(cx, baseCragY);
    ctx.scale(scale, scale);

    const fortGrad = ctx.createLinearGradient(0, -230, 0, 180);
    fortGrad.addColorStop(0, "#121b26");
    fortGrad.addColorStop(0.55, "#080d14");
    fortGrad.addColorStop(1, "#030508");

    ctx.fillStyle = fortGrad;

    // Outer stepped bastion walls
    ctx.beginPath();
    ctx.moveTo(-210, 120);
    ctx.lineTo(-195, -20);
    ctx.lineTo(-165, -20);
    ctx.lineTo(-165, -45);
    ctx.lineTo(-140, -45);
    ctx.lineTo(-140, -25);
    // Left flanking watchtower
    ctx.lineTo(-115, -25);
    ctx.lineTo(-110, -115);
    ctx.lineTo(-96, -135);
    ctx.lineTo(-82, -115);
    ctx.lineTo(-76, -40);
    // Inner battlements & buttress bridge
    ctx.lineTo(-50, -40);
    ctx.lineTo(-46, -165);
    // Central towering Keep / Crowned Spire
    ctx.lineTo(-28, -165);
    ctx.lineTo(-28, -195);
    ctx.lineTo(-14, -195);
    ctx.lineTo(-14, -178);
    ctx.lineTo(0, -235);
    ctx.lineTo(14, -178);
    ctx.lineTo(14, -195);
    ctx.lineTo(28, -195);
    ctx.lineTo(28, -165);
    ctx.lineTo(46, -165);
    ctx.lineTo(50, -40);
    // Right flanking watchtower
    ctx.lineTo(76, -40);
    ctx.lineTo(82, -125);
    ctx.lineTo(98, -148);
    ctx.lineTo(114, -125);
    ctx.lineTo(120, -25);
    // Right stepped bastion
    ctx.lineTo(145, -25);
    ctx.lineTo(145, -48);
    ctx.lineTo(170, -48);
    ctx.lineTo(170, -20);
    ctx.lineTo(200, -20);
    ctx.lineTo(220, 120);
    ctx.closePath();
    ctx.fill();

    // Subtle dim slit windows (barely glowing through mist)
    ctx.fillStyle = "rgba(130, 185, 225, 0.24)";
    const slits = [
      [-98, -98, 3, 12],
      [-2, -145, 4, 18],
      [-2, -108, 4, 14],
      [96, -106, 3, 12],
      [-58, -15, 3, 9],
      [56, -15, 3, 9]
    ];
    slits.forEach(([sx, sy, sw, sh]) => {
      ctx.fillRect(sx, sy, sw, sh);
    });

    ctx.restore();

    // 2) Jagged Foreground Cliff & Promontory Crag grounding the Fortress
    const cragGrad = ctx.createLinearGradient(0, h * 0.56, 0, h);
    cragGrad.addColorStop(0, "#0b1119");
    cragGrad.addColorStop(0.5, "#05080d");
    cragGrad.addColorStop(1, "#020305");

    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 4) {
      const nx = x / w;
      const centerLift = Math.exp(-Math.pow((nx - 0.5) / 0.16, 2)) * 0.16;
      const sideCliff = (nx < 0.2 || nx > 0.8) ? 0.08 : 0;
      const n = fractalHeight(nx, 6, 83);
      const y = h * (0.83 - n * 0.12 - centerLift - sideCliff);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fillStyle = cragGrad;
    ctx.fill();
  };

  const renderAll = () => {
    drawFarRidge();
    drawFortressAndCrag();
  };

  renderAll();
  window.addEventListener("resize", renderAll);
}

/* ==========================================================================
   MULTI-LAYERED 2.5D PARALLAX CAMERA RIG
   ========================================================================== */
function initParallaxCamera() {
  const layers = document.querySelectorAll("[data-depth]");
  if (!layers.length) return;

  const isTouch = window.matchMedia("(hover: none)").matches;

  const controllers = Array.from(layers).map((el) => ({
    depth: parseFloat(el.getAttribute("data-depth")) || 0.1,
    xTo: gsap.quickTo(el, "x", { duration: 1.2, ease: "power3.out" }),
    yTo: gsap.quickTo(el, "y", { duration: 1.2, ease: "power3.out" })
  }));

  let mouseX = 0;
  let mouseY = 0;

  if (!isTouch) {
    window.addEventListener("mousemove", (e) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    });
  }

  gsap.ticker.add((time) => {
    const driftX = Math.sin(time * 0.4) * 0.28;
    const driftY = Math.cos(time * 0.28) * 0.18;

    const combinedX = mouseX + driftX;
    const combinedY = mouseY + driftY;

    controllers.forEach(({ depth, xTo, yTo }) => {
      xTo(-combinedX * depth * 115);
      yTo(-combinedY * depth * 65);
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
  const particleCount = window.innerWidth < 768 ? 55 : 110;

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
        radius: z * 1.9 + 0.4,
        vx: (Math.random() - 0.3) * 0.42 * z,
        vy: -(Math.random() * 0.45 + 0.1) * z,
        alpha: z * 0.42 + 0.12,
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

      if (p.y < -12) {
        p.y = height + 12;
        p.x = Math.random() * width;
      }
      if (p.x < -12) p.x = width + 12;
      if (p.x > width + 12) p.x = -12;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = p.isCyan
        ? `rgba(110, 195, 240, ${p.alpha})`
        : `rgba(215, 224, 234, ${p.alpha * 0.8})`;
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
  const specsEl = document.getElementById("modal-side-specs");

  if (!modal || !frameWrap) return;

  metaTop.textContent = `${item.status} // ${item.duration} · ${item.aspect}`;
  genreEl.textContent = item.genre;
  titleEl.textContent = item.title;
  objEl.textContent = item.objective;
  if (specsEl) specsEl.textContent = `FORMAT // ${item.aspect} · RUNTIME ${item.duration}`;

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
   CUSTOM PRECISION TRIANGLE CURSOR
   ========================================================================== */
function initCustomCursor() {
  const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const cursor = document.getElementById("cinema-cursor");
  if (!isFinePointer || !cursor) return;

  document.body.classList.add("has-custom-cursor");

  window.addEventListener("mousemove", (e) => {
    cursor.style.opacity = "1";
    cursor.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
  });

  document.addEventListener("mouseleave", () => {
    cursor.style.opacity = "0";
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
