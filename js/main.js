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
     CINEMATIC PHOTO GALLERY & LIGHTBOX
     Add personal photographs into assets/images/ and set `src`
     on each entry below (e.g. "assets/images/photo-1.jpg").
     ========================================================= */
  const GALLERY_ITEMS = [
    {
      slotClass: "gallery-item--lead sr-d1",
      slotTag: "Photo 01",
      title: "Featured Portrait",
      caption: "Nishad & Rafna — Featured Portrait",
      src: "",
      suggestedFile: "assets/images/photo-1.jpg",
    },
    {
      slotClass: "gallery-item--slot-2 sr-d2",
      slotTag: "Photo 02",
      title: "Together in Grace",
      caption: "A cherished moment together",
      src: "",
      suggestedFile: "assets/images/photo-2.jpg",
    },
    {
      slotClass: "gallery-item--slot-3 sr-d3",
      slotTag: "Photo 03",
      title: "Quiet Smiles",
      caption: "Quiet smiles & warm memories",
      src: "",
      suggestedFile: "assets/images/photo-3.jpg",
    },
    {
      slotClass: "gallery-item--slot-4 sr-d4",
      slotTag: "Photo 04",
      title: "Golden Hour",
      caption: "A timeless frame",
      src: "",
      suggestedFile: "assets/images/photo-4.jpg",
    },
    {
      slotClass: "gallery-item--slot-5 sr-d5",
      slotTag: "Photo 05",
      title: "The Journey Ahead",
      caption: "Looking forward to forever",
      src: "",
      suggestedFile: "assets/images/photo-5.jpg",
    },
  ];

  function createSlotMarkup(item) {
    const slot = document.createElement("div");
    slot.className = "gallery-slot";
    slot.innerHTML = `
      <svg class="gallery-slot-icon" viewBox="0 0 48 48" aria-hidden="true">
        <polygon points="24,4 29,19 44,24 29,29 24,44 19,29 4,24 19,19" fill="none" stroke="currentColor" stroke-width="1.2"/>
        <circle cx="24" cy="24" r="5" fill="none" stroke="currentColor" stroke-width="1.2"/>
      </svg>
      <span class="gallery-slot-tag">${item.slotTag}</span>
      <p class="gallery-slot-title">${item.title}</p>
      <p class="gallery-slot-file">${item.suggestedFile}</p>
    `;
    return slot;
  }

  function initGallery() {
    const grid = document.getElementById("gallery-grid");
    const lightbox = document.getElementById("lightbox");
    const lightboxStage = document.getElementById("lightbox-stage");
    const lightboxImg = document.getElementById("lightbox-img");
    const lightboxSlotPreview = document.getElementById("lightbox-slot-preview");
    const lightboxSlotLabel = document.getElementById("lightbox-slot-label");
    const lightboxSlotHint = document.getElementById("lightbox-slot-hint");
    const lightboxCaption = document.getElementById("lightbox-caption");
    const lightboxCounter = document.getElementById("lightbox-counter");
    const closeBtn = document.getElementById("lightbox-close");
    const prevBtn = document.getElementById("lightbox-prev");
    const nextBtn = document.getElementById("lightbox-next");

    if (!grid) return;

    let currentIndex = 0;
    let lastFocusedEl = null;
    let touchStartX = 0;
    let switchTimeoutId = null;

    GALLERY_ITEMS.forEach((item, index) => {
      const card = document.createElement("div");
      card.className = `gallery-item sr-scale ${item.slotClass}`;
      card.setAttribute("role", "button");
      card.setAttribute("tabindex", "0");
      card.setAttribute("data-index", String(index));
      card.setAttribute("aria-label", `Open ${item.title} (${index + 1} of ${GALLERY_ITEMS.length})`);

      if (item.src) {
        const img = document.createElement("img");
        img.src = item.src;
        img.alt = item.caption || item.title;
        img.loading = "lazy";
        img.decoding = "async";
        img.addEventListener("error", () => {
          card.innerHTML = "";
          card.appendChild(createSlotMarkup(item));
        });
        card.appendChild(img);

        const overlay = document.createElement("div");
        overlay.className = "gallery-item-overlay";
        const cap = document.createElement("p");
        cap.className = "gallery-item-caption";
        cap.textContent = item.caption || item.title;
        overlay.appendChild(cap);
        card.appendChild(overlay);
      } else {
        card.appendChild(createSlotMarkup(item));
      }

      grid.appendChild(card);
    });

    function renderLightboxItem(animate) {
      const item = GALLERY_ITEMS[currentIndex];
      if (!item) return;

      const applyContent = () => {
        if (item.src && lightboxImg && lightboxSlotPreview) {
          lightboxSlotPreview.hidden = true;
          lightboxImg.hidden = false;
          lightboxImg.src = item.src;
          lightboxImg.alt = item.caption || item.title;
        } else if (lightboxImg && lightboxSlotPreview) {
          lightboxImg.hidden = true;
          lightboxImg.removeAttribute("src");
          lightboxSlotPreview.hidden = false;
          if (lightboxSlotLabel) lightboxSlotLabel.textContent = `${item.slotTag} — ${item.title}`;
          if (lightboxSlotHint) {
            lightboxSlotHint.textContent = `Place your photo at ${item.suggestedFile} and update GALLERY_ITEMS in js/main.js.`;
          }
        }

        if (lightboxCaption) lightboxCaption.textContent = item.caption || item.title;
        if (lightboxCounter) lightboxCounter.textContent = `${currentIndex + 1} / ${GALLERY_ITEMS.length}`;
      };

      if (!animate || prefersReducedMotion || !lightboxStage) {
        applyContent();
        return;
      }

      window.clearTimeout(switchTimeoutId);
      lightboxStage.classList.add("is-switching");
      switchTimeoutId = window.setTimeout(() => {
        applyContent();
        lightboxStage.classList.remove("is-switching");
      }, 150);
    }

    function openLightbox(index) {
      if (!lightbox) return;
      lastFocusedEl = document.activeElement;
      currentIndex = index;
      renderLightboxItem(false);
      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      if (closeBtn) closeBtn.focus();
    }

    function closeLightbox() {
      if (!lightbox || !lightbox.classList.contains("is-open")) return;
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
        lastFocusedEl.focus();
      }
    }

    function showPrev() {
      currentIndex = (currentIndex - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length;
      renderLightboxItem(true);
    }

    function showNext() {
      currentIndex = (currentIndex + 1) % GALLERY_ITEMS.length;
      renderLightboxItem(true);
    }

    grid.addEventListener("click", (event) => {
      const target = event.target.closest(".gallery-item");
      if (!target) return;
      const index = Number.parseInt(target.getAttribute("data-index"), 10);
      if (!Number.isNaN(index)) openLightbox(index);
    });

    grid.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      const target = event.target.closest(".gallery-item");
      if (!target) return;
      event.preventDefault();
      const index = Number.parseInt(target.getAttribute("data-index"), 10);
      if (!Number.isNaN(index)) openLightbox(index);
    });

    if (closeBtn) closeBtn.addEventListener("click", closeLightbox);
    if (prevBtn) prevBtn.addEventListener("click", showPrev);
    if (nextBtn) nextBtn.addEventListener("click", showNext);

    if (lightbox) {
      lightbox.addEventListener("click", (event) => {
        if (event.target === lightbox) closeLightbox();
      });

      lightbox.addEventListener(
        "touchstart",
        (event) => {
          if (event.changedTouches && event.changedTouches[0]) {
            touchStartX = event.changedTouches[0].screenX;
          }
        },
        { passive: true }
      );

      lightbox.addEventListener(
        "touchend",
        (event) => {
          if (!event.changedTouches || !event.changedTouches[0]) return;
          const deltaX = event.changedTouches[0].screenX - touchStartX;
          if (Math.abs(deltaX) > 45) {
            if (deltaX > 0) showPrev();
            else showNext();
          }
        },
        { passive: true }
      );
    }

    document.addEventListener("keydown", (event) => {
      if (!lightbox || !lightbox.classList.contains("is-open")) return;
      if (event.key === "Escape") closeLightbox();
      else if (event.key === "ArrowLeft") showPrev();
      else if (event.key === "ArrowRight") showNext();
    });
  }

  initGallery();
});
