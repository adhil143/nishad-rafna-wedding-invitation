/**
 * Nishad & Rafna — Digital Wedding Invitation
 * Handles the cinematic envelope opening transition, one-shot staggered
 * IntersectionObserver scroll reveals, passive scroll parallax, user-initiated
 * background music control, and printable keepsake card action.
 */

document.addEventListener("DOMContentLoaded", () => {
  const openingStage = document.getElementById("opening-stage");
  const envelopeCard = document.getElementById("envelope-card");
  const openBtn = document.getElementById("open-invitation-btn");
  const mainInvitation = document.getElementById("main-invitation");
  const printCardBtn = document.getElementById("print-card-btn");

  const bgMusic = document.getElementById("bg-music");
  const musicToggle = document.getElementById("music-toggle");
  const musicStatus = document.getElementById("music-status");

  const countdownGrid = document.getElementById("countdown-grid");
  const countdownEnded = document.getElementById("countdown-ended");
  const cdDays = document.getElementById("cd-days");
  const cdHours = document.getElementById("cd-hours");
  const cdMinutes = document.getElementById("cd-minutes");
  const cdSeconds = document.getElementById("cd-seconds");

  // Thursday, 7 January 2027, 11:00 AM Asia/Kolkata (IST, UTC+05:30)
  const WEDDING_TARGET_MS = Date.parse("2027-01-07T11:00:00+05:30");

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let isOpened = false;
  let userPausedMusic = false;
  let statusTimeoutId = null;
  let scrollObserver = null;
  let parallaxInitialized = false;
  let countdownIntervalId = null;
  let ambientController = null;

  function showMusicStatus(message) {
    if (!musicStatus) return;
    musicStatus.textContent = message;
    musicStatus.classList.add("is-visible");

    window.clearTimeout(statusTimeoutId);
    statusTimeoutId = window.setTimeout(() => {
      musicStatus.classList.remove("is-visible");
    }, 3200);
  }

  function updateMusicButtonState(playing) {
    if (!musicToggle) return;
    musicToggle.classList.toggle("is-playing", playing);
    musicToggle.setAttribute("aria-pressed", String(playing));
    musicToggle.setAttribute(
      "aria-label",
      playing ? "Pause background music" : "Play background music"
    );
  }

  async function tryPlayMusic({ silentOnMissing = false } = {}) {
    if (!bgMusic) return false;

    try {
      await bgMusic.play();
      updateMusicButtonState(true);
      return true;
    } catch (error) {
      updateMusicButtonState(false);
      if (!silentOnMissing) {
        const message =
          error && error.name === "NotSupportedError"
            ? "Music track will be added soon."
            : "Tap again to play music.";
        showMusicStatus(message);
      }
      return false;
    }
  }

  function initScrollReveal() {
    const revealEls = document.querySelectorAll(
      ".sr:not(.is-visible), .sr-fade:not(.is-visible), .sr-scale:not(.is-visible)"
    );
    if (!revealEls.length) return;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    if (!scrollObserver) {
      scrollObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              scrollObserver.unobserve(entry.target);
            }
          });
        },
        {
          threshold: 0.12,
          rootMargin: "0px 0px -30px 0px",
        }
      );
    }

    revealEls.forEach((el) => scrollObserver.observe(el));
  }

  function initParallax() {
    if (parallaxInitialized || prefersReducedMotion) return;

    const layers = Array.from(document.querySelectorAll(".parallax-layer[data-parallax]"));
    if (!layers.length) return;

    parallaxInitialized = true;
    let ticking = false;

    function updateParallax() {
      ticking = false;
      const viewportH = window.innerHeight || 800;

      layers.forEach((layer) => {
        const parent = layer.parentElement;
        if (!parent) return;

        const rect = parent.getBoundingClientRect();
        if (rect.bottom < -120 || rect.top > viewportH + 120) return;

        const speed = Number.parseFloat(layer.dataset.parallax) || 0;
        const offsetFromCenter = rect.top + rect.height * 0.5 - viewportH * 0.5;
        const shift = Math.max(-36, Math.min(36, offsetFromCenter * speed));
        layer.style.setProperty("--parallax-y", `${shift.toFixed(1)}px`);
      });
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateParallax);
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    updateParallax();
  }

  function revealMainInvitation() {
    if (!mainInvitation || !openingStage) return;

    mainInvitation.hidden = false;
    window.scrollTo({ top: 0, behavior: "auto" });

    // Allow layout paint before triggering staggered hero entrance & scroll observers
    window.requestAnimationFrame(() => {
      mainInvitation.classList.add("is-visible");
      initScrollReveal();
      initParallax();
      if (ambientController) ambientController.start();
    });

    openingStage.classList.add("is-dismissed");

    const hideDelay = prefersReducedMotion ? 0 : 780;
    window.setTimeout(() => {
      openingStage.hidden = true;
      mainInvitation.focus({ preventScroll: true });
    }, hideDelay);
  }

  function handleOpenInvitation() {
    if (isOpened) return;
    isOpened = true;

    if (openBtn) {
      openBtn.disabled = true;
    }

    // Start background music after direct user interaction unless the visitor paused it
    if (!userPausedMusic && bgMusic && bgMusic.paused) {
      tryPlayMusic({ silentOnMissing: true });
    }

    if (prefersReducedMotion || !envelopeCard || !openingStage) {
      revealMainInvitation();
      return;
    }

    openingStage.classList.add("is-opening");
    envelopeCard.classList.add("is-opening");
    window.setTimeout(revealMainInvitation, 860);
  }

  if (openBtn) {
    openBtn.addEventListener("click", handleOpenInvitation);
  }

  if (musicToggle && bgMusic) {
    musicToggle.addEventListener("click", () => {
      if (bgMusic.paused) {
        userPausedMusic = false;
        tryPlayMusic({ silentOnMissing: false });
      } else {
        userPausedMusic = true;
        bgMusic.pause();
        updateMusicButtonState(false);
      }
    });

    bgMusic.addEventListener("ended", () => {
      updateMusicButtonState(false);
    });

    bgMusic.addEventListener("error", () => {
      updateMusicButtonState(false);
    });
  }

  if (printCardBtn) {
    printCardBtn.addEventListener("click", () => {
      window.print();
    });
  }

  function setCountdownUnit(el, value, animateChange) {
    if (!el) return;
    const formatted = String(value).padStart(2, "0");
    if (el.textContent === formatted) return;

    el.textContent = formatted;
    if (!animateChange || prefersReducedMotion) return;

    el.classList.remove("is-ticking");
    window.requestAnimationFrame(() => {
      el.classList.add("is-ticking");
    });
  }

  function initCountdown() {
    if (!cdDays || !cdHours || !cdMinutes || !cdSeconds || Number.isNaN(WEDDING_TARGET_MS)) {
      return;
    }

    let hasPaintedOnce = false;

    function updateCountdown() {
      const diff = WEDDING_TARGET_MS - Date.now();

      if (diff <= 0) {
        if (countdownGrid) countdownGrid.hidden = true;
        if (countdownEnded) countdownEnded.hidden = false;
        if (countdownIntervalId !== null) {
          window.clearInterval(countdownIntervalId);
          countdownIntervalId = null;
        }
        return;
      }

      const totalSeconds = Math.floor(diff / 1000);
      const days = Math.floor(totalSeconds / 86400);
      const hours = Math.floor((totalSeconds % 86400) / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      const shouldAnimate = hasPaintedOnce && mainInvitation && !mainInvitation.hidden;
      setCountdownUnit(cdDays, days, shouldAnimate);
      setCountdownUnit(cdHours, hours, shouldAnimate);
      setCountdownUnit(cdMinutes, minutes, shouldAnimate);
      setCountdownUnit(cdSeconds, seconds, shouldAnimate);

      hasPaintedOnce = true;
    }

    updateCountdown();
    if (WEDDING_TARGET_MS > Date.now()) {
      countdownIntervalId = window.setInterval(updateCountdown, 1000);
    }
  }

  initCountdown();

  /* =========================================================
     REUSABLE AMBIENT ATMOSPHERE (PETALS, GOLD DUST & SPARKLES)
     Single optimized canvas behind content, paused when hidden
     and static/disabled under prefers-reduced-motion.
     ========================================================= */
  function createAmbientController() {
    const canvas = document.getElementById("ambient-canvas");
    if (!canvas || !canvas.getContext) return null;

    const ctx = canvas.getContext("2d");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const PROFILES = {
      welcome: { petals: 0.52, dust: 0.72, sparkles: 0.85, darkBg: 1, edgeOnly: true },
      hero: { petals: 0.45, dust: 0.25, sparkles: 0.2, darkBg: 0, edgeOnly: true },
      verse: { petals: 0.0, dust: 0.35, sparkles: 0.25, darkBg: 1, edgeOnly: true },
      countdown: { petals: 0.1, dust: 0.75, sparkles: 0.35, darkBg: 0, edgeOnly: false },
      blessing: { petals: 0.25, dust: 0.6, sparkles: 0.35, darkBg: 1, edgeOnly: true },
      details: { petals: 0.15, dust: 0.6, sparkles: 0.25, darkBg: 0, edgeOnly: true },
      venue: { petals: 0.0, dust: 0.18, sparkles: 0.08, darkBg: 1, edgeOnly: true },
      footer: { petals: 0.45, dust: 0.65, sparkles: 0.45, darkBg: 1, edgeOnly: true },
    };

    const PETAL_TONES = [
      { fill: "#fbf8f1", stroke: "rgba(176, 140, 68, 0.24)" },
      { fill: "#f2e7d2", stroke: "rgba(176, 140, 68, 0.22)" },
      { fill: "#ead6bc", stroke: "rgba(166, 126, 62, 0.24)" },
    ];

    function buildDustSprite(r, g, b) {
      const sprite = document.createElement("canvas");
      sprite.width = 24;
      sprite.height = 24;
      const sctx = sprite.getContext("2d");
      const grad = sctx.createRadialGradient(12, 12, 0, 12, 12, 12);
      grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.95)`);
      grad.addColorStop(0.38, `rgba(${r}, ${g}, ${b}, 0.42)`);
      grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
      sctx.fillStyle = grad;
      sctx.fillRect(0, 0, 24, 24);
      return sprite;
    }

    const dustSpriteLight = buildDustSprite(232, 206, 146);
    const dustSpriteDark = buildDustSprite(174, 134, 54);

    let width = 0;
    let height = 0;
    let isMobile = false;
    let started = false;
    let animId = null;
    let lastTime = 0;
    let lastDrawTime = 0;
    let elapsed = 0;

    let petals = [];
    let dust = [];
    let sparkles = [];

    let targetProfile = { ...PROFILES.welcome };
    const currentState = {
      petals: PROFILES.welcome.petals,
      dust: PROFILES.welcome.dust,
      sparkles: PROFILES.welcome.sparkles,
      darkBg: PROFILES.welcome.darkBg,
    };

    function pickEdgeX() {
      const band = isMobile ? 0.1 : 0.16;
      const onLeft = Math.random() < 0.5;
      return onLeft
        ? (0.01 + Math.random() * band) * width
        : (1 - 0.01 - Math.random() * band) * width;
    }

    function createPetal(randomY) {
      const tone = PETAL_TONES[Math.floor(Math.random() * PETAL_TONES.length)];
      return {
        x: pickEdgeX(),
        y: randomY ? Math.random() * height : -18 - Math.random() * 40,
        size: (isMobile ? 4.2 : 5.2) + Math.random() * 4.5,
        vy: 14 + Math.random() * 14,
        swayAmp: 10 + Math.random() * 16,
        swaySpeed: 0.45 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.7,
        tilt: Math.random() * Math.PI * 2,
        tiltSpeed: 0.8 + Math.random() * 0.9,
        alpha: 0.38 + Math.random() * 0.34,
        tone,
      };
    }

    function createDust() {
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        radius: (isMobile ? 4.5 : 5.5) + Math.random() * 5.5,
        vx: (Math.random() - 0.5) * 8,
        vy: -4 - Math.random() * 7,
        phase: Math.random() * Math.PI * 2,
        pulseSpeed: 0.55 + Math.random() * 0.65,
        alpha: 0.28 + Math.random() * 0.45,
      };
    }

    function createSparkle(randomPhase) {
      return {
        x: pickEdgeX(),
        y: (0.08 + Math.random() * 0.84) * height,
        size: (isMobile ? 3.5 : 4.5) + Math.random() * 3.5,
        phase: randomPhase ? Math.random() * Math.PI : 0,
        speed: 0.65 + Math.random() * 0.55,
        rot: Math.random() * Math.PI,
        rotSpeed: (Math.random() - 0.5) * 0.22,
        alpha: 0.32 + Math.random() * 0.42,
      };
    }

    function populateParticles() {
      const petalCount = isMobile ? 7 : 12;
      const dustCount = isMobile ? 12 : 22;
      const sparkleCount = isMobile ? 4 : 8;

      petals = Array.from({ length: petalCount }, () => createPetal(true));
      dust = Array.from({ length: dustCount }, () => createDust());
      sparkles = Array.from({ length: sparkleCount }, () => createSparkle(true));
    }

    function resize() {
      width = window.innerWidth || 360;
      height = window.innerHeight || 640;
      isMobile = width < 768;
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetPetals = isMobile ? 7 : 12;
      if (petals.length !== targetPetals) {
        populateParticles();
      }
    }

    function drawPetal(p, globalAlpha) {
      const x = p.x + Math.sin(elapsed * p.swaySpeed + p.phase) * p.swayAmp;
      const scaleY = 0.52 + Math.abs(Math.cos(p.tilt)) * 0.48;
      const a = p.alpha * globalAlpha;
      if (a <= 0.015) return;

      ctx.save();
      ctx.translate(x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(1, scaleY);
      ctx.globalAlpha = a;

      const s = p.size;
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.bezierCurveTo(s * 0.9, -s * 0.65, s * 0.95, s * 0.55, 0, s);
      ctx.bezierCurveTo(-s * 0.95, s * 0.55, -s * 0.9, -s * 0.65, 0, -s);
      ctx.closePath();

      ctx.fillStyle = p.tone.fill;
      ctx.fill();

      if (currentState.darkBg < 0.65) {
        ctx.strokeStyle = p.tone.stroke;
        ctx.lineWidth = 0.65;
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawStarSparkle(s, globalAlpha) {
      const pulse = Math.pow(Math.max(0, Math.sin(s.phase)), 2.5);
      const a = s.alpha * pulse * globalAlpha;
      if (a <= 0.015) return;

      const r = s.size * (0.75 + 0.25 * pulse);
      const inner = r * 0.22;

      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot);
      ctx.globalAlpha = a;
      ctx.fillStyle = currentState.darkBg > 0.5 ? "#ead39c" : "#b89242";

      ctx.beginPath();
      for (let i = 0; i < 8; i += 1) {
        const angle = (i * Math.PI) / 4;
        const dist = i % 2 === 0 ? r : inner;
        const px = Math.cos(angle) * dist;
        const py = Math.sin(angle) * dist;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function observeSections() {
      const sections = Array.from(document.querySelectorAll("[data-ambient]"));
      if (!sections.length || !("IntersectionObserver" in window)) return;

      const ratios = new Map();
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            ratios.set(entry.target, entry.isIntersecting ? entry.intersectionRatio : 0);
          });

          let bestEl = null;
          let bestRatio = 0;
          ratios.forEach((ratio, el) => {
            if (ratio > bestRatio) {
              bestRatio = ratio;
              bestEl = el;
            }
          });

          if (bestEl) {
            const key = bestEl.getAttribute("data-ambient");
            if (key && PROFILES[key]) {
              targetProfile = { ...PROFILES[key] };
            }
          }
        },
        { threshold: [0.1, 0.35, 0.65] }
      );

      sections.forEach((sec) => observer.observe(sec));
    }

    function renderStaticReducedMotion() {
      ctx.clearRect(0, 0, width, height);
      if (!dust.length) populateParticles();
      dust.slice(0, 8).forEach((d) => {
        ctx.globalAlpha = 0.28;
        ctx.drawImage(dustSpriteLight, d.x - d.radius, d.y - d.radius, d.radius * 2, d.radius * 2);
      });
      ctx.globalAlpha = 1;
    }

    function tick(now) {
      if (!started || document.hidden || motionQuery.matches) {
        animId = null;
        return;
      }

      const minInterval = isMobile ? 28 : 16;
      if (now - lastDrawTime < minInterval) {
        animId = window.requestAnimationFrame(tick);
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      lastDrawTime = now;
      elapsed += dt;

      const lerpFactor = Math.min(1, dt * 2.4);
      currentState.petals += (targetProfile.petals - currentState.petals) * lerpFactor;
      currentState.dust += (targetProfile.dust - currentState.dust) * lerpFactor;
      currentState.sparkles += (targetProfile.sparkles - currentState.sparkles) * lerpFactor;
      currentState.darkBg += (targetProfile.darkBg - currentState.darkBg) * lerpFactor;

      ctx.clearRect(0, 0, width, height);

      // 1. Golden Dust Particles
      if (currentState.dust > 0.02) {
        const sprite = currentState.darkBg >= 0.5 ? dustSpriteLight : dustSpriteDark;
        const centerBandLeft = width * 0.16;
        const centerBandRight = width * 0.84;

        for (let i = 0; i < dust.length; i += 1) {
          const d = dust[i];
          d.x += d.vx * dt;
          d.y += d.vy * dt;

          if (d.y < -16) {
            d.y = height + 16;
            d.x = Math.random() * width;
          }
          if (d.x < -16) d.x = width + 16;
          if (d.x > width + 16) d.x = -16;

          const inCenter = d.x > centerBandLeft && d.x < centerBandRight;
          const edgeMute = targetProfile.edgeOnly && inCenter ? 0.22 : 1;
          const breath = 0.55 + 0.45 * Math.sin(elapsed * d.pulseSpeed + d.phase);
          const alpha = d.alpha * breath * currentState.dust * edgeMute;

          if (alpha > 0.015) {
            ctx.globalAlpha = alpha;
            ctx.drawImage(sprite, d.x - d.radius, d.y - d.radius, d.radius * 2, d.radius * 2);
          }
        }
        ctx.globalAlpha = 1;
      }

      // 2. Floating Edge Petals
      if (currentState.petals > 0.02) {
        for (let i = 0; i < petals.length; i += 1) {
          const p = petals[i];
          p.y += p.vy * dt;
          p.rot += p.rotSpeed * dt;
          p.tilt += p.tiltSpeed * dt;

          if (p.y > height + 24) {
            petals[i] = createPetal(false);
          }
          drawPetal(p, currentState.petals);
        }
      }

      // 3. Islamic Star Sparkles (edges only)
      if (currentState.sparkles > 0.02) {
        for (let i = 0; i < sparkles.length; i += 1) {
          const s = sparkles[i];
          s.phase += s.speed * dt;
          s.rot += s.rotSpeed * dt;

          if (s.phase >= Math.PI) {
            sparkles[i] = createSparkle(false);
          } else {
            drawStarSparkle(s, currentState.sparkles);
          }
        }
      }

      animId = window.requestAnimationFrame(tick);
    }

    function resumeLoop() {
      if (!started || animId !== null || document.hidden || motionQuery.matches) return;
      lastTime = performance.now();
      lastDrawTime = lastTime;
      animId = window.requestAnimationFrame(tick);
    }

    function pauseLoop() {
      if (animId !== null) {
        window.cancelAnimationFrame(animId);
        animId = null;
      }
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) pauseLoop();
      else resumeLoop();
    });

    const handleMotionChange = () => {
      if (motionQuery.matches) {
        pauseLoop();
        renderStaticReducedMotion();
      } else {
        resumeLoop();
      }
    };

    if (typeof motionQuery.addEventListener === "function") {
      motionQuery.addEventListener("change", handleMotionChange);
    }

    window.addEventListener("resize", resize, { passive: true });

    return {
      start() {
        if (started) return;
        started = true;
        resize();
        observeSections();
        if (motionQuery.matches) {
          renderStaticReducedMotion();
        } else {
          resumeLoop();
        }
      },
    };
  }

  ambientController = createAmbientController();
});
