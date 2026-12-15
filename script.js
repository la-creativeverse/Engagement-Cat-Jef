/* =========================================================
   CATHERIN & JEFFIN — BETROTHAL INVITATION INTERACTIONS
   ========================================================= */

(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // DOM References
  const body = document.body;
  const envelopeOverlay = document.getElementById("envelopeOverlay");
  const mainContent = document.getElementById("mainContent");
  const openInviteBtn = document.getElementById("openInviteBtn");
  const replayIntroBtn = document.getElementById("replayIntroBtn");
  const audioToggleBtn = document.getElementById("audioToggleBtn");
  const audioLabel = document.getElementById("audioLabel");
  const scrollProgressBar = document.getElementById("scrollProgressBar");

  // Countdown DOM
  const cdDays = document.getElementById("cdDays");
  const cdHours = document.getElementById("cdHours");
  const cdMinutes = document.getElementById("cdMinutes");
  const cdSeconds = document.getElementById("cdSeconds");
  const countdownStatusText = document.getElementById("countdownStatusText");

  // =======================================================
  // 1. BACKGROUND MUSIC CONTROLLER (assets/A_Quiet_Vow.mp3)
  // =======================================================
  const bgAudio = new Audio("assets/A_Quiet_Vow.mp3");
  bgAudio.loop = true;
  bgAudio.preload = "auto";
  bgAudio.volume = 0;

  const TARGET_VOLUME = 0.45;
  let fadeRaf = null;

  function fadeVolume(target, onComplete) {
    if (fadeRaf) window.cancelAnimationFrame(fadeRaf);
    const start = bgAudio.volume;
    const startTime = performance.now();
    const duration = 550;

    function step(now) {
      const progress = Math.min(1, (now - startTime) / duration);
      bgAudio.volume = Math.max(0, Math.min(1, start + (target - start) * progress));
      if (progress < 1) {
        fadeRaf = window.requestAnimationFrame(step);
      } else {
        fadeRaf = null;
        if (onComplete) onComplete();
      }
    }
    fadeRaf = window.requestAnimationFrame(step);
  }

  const audioEngine = {
    isPlaying: false,
    userMuted: false,

    async start() {
      if (this.isPlaying) return;
      try {
        await bgAudio.play();
        this.isPlaying = true;
        this.userMuted = false;
        fadeVolume(TARGET_VOLUME);
        updateAudioUI(true);
      } catch {
        this.isPlaying = false;
        updateAudioUI(false);
      }
    },

    stop(byUser = true) {
      if (byUser) this.userMuted = true;
      this.isPlaying = false;
      updateAudioUI(false);
      fadeVolume(0, () => {
        if (!this.isPlaying) bgAudio.pause();
      });
    },

    toggle() {
      if (this.isPlaying) {
        this.stop(true);
      } else {
        this.start();
      }
    },
  };

  function updateAudioUI(playing) {
    if (!audioToggleBtn || !audioLabel) return;
    audioToggleBtn.setAttribute("aria-pressed", String(playing));
    audioLabel.textContent = playing ? "Music On" : "Music Off";
  }

  if (audioToggleBtn) {
    audioToggleBtn.addEventListener("click", () => {
      audioEngine.toggle();
    });
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && audioEngine.isPlaying) {
      audioEngine.stop(false);
    }
  });

  // =======================================================
  // 2. FLOATING BOTANICAL PETALS & GOLD FLECKS CANVAS
  // =======================================================
  const petalCanvas = document.getElementById("petalCanvas");
  const petalController = (() => {
    if (!petalCanvas || prefersReducedMotion) {
      return { burst: () => {}, spawnTrail: () => {} };
    }
    const ctx = petalCanvas.getContext("2d");
    if (!ctx) return { burst: () => {}, spawnTrail: () => {} };

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = null;

    const palette = [
      "rgba(182, 116, 69, 0.34)",  // terracotta
      "rgba(212, 188, 159, 0.42)", // warm gold
      "rgba(108, 121, 102, 0.28)", // sage leaf
      "rgba(235, 221, 204, 0.55)", // ivory petal
    ];

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      petalCanvas.width = Math.floor(width * dpr);
      petalCanvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function createPetal(fromTop = false) {
      return {
        x: Math.random() * width,
        y: fromTop ? -20 - Math.random() * 60 : Math.random() * height,
        rx: 3 + Math.random() * 4.5,
        ry: 1.8 + Math.random() * 2.8,
        vx: (Math.random() - 0.5) * 0.35,
        vy: 0.35 + Math.random() * 0.55,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.02,
        swayPhase: Math.random() * Math.PI * 2,
        color: palette[Math.floor(Math.random() * palette.length)],
        isBurst: false,
      };
    }

    const baseCount = window.innerWidth < 640 ? 16 : 26;
    resize();
    const petals = Array.from({ length: baseCount }, () => createPetal(false));

    function burst(count = 24) {
      const cx = width / 2;
      const cy = height / 2;
      for (let i = 0; i < count; i++) {
        const theta = Math.random() * Math.PI * 2;
        const speed = 1.6 + Math.random() * 3.8;
        petals.push({
          x: cx,
          y: cy,
          rx: 4 + Math.random() * 4.5,
          ry: 2.2 + Math.random() * 2.5,
          vx: Math.cos(theta) * speed,
          vy: Math.sin(theta) * speed - 0.8,
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.08,
          swayPhase: Math.random() * Math.PI * 2,
          color: palette[Math.floor(Math.random() * palette.length)],
          isBurst: true,
          life: 120 + Math.random() * 50,
        });
      }
    }

    function spawnTrail(x, y) {
      if (petals.length > 72) return;
      petals.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y + (Math.random() - 0.5) * 14,
        rx: 2.6 + Math.random() * 3.4,
        ry: 1.5 + Math.random() * 2.0,
        vx: (Math.random() - 0.5) * 0.9,
        vy: -0.3 + Math.random() * 0.9,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.06,
        swayPhase: Math.random() * Math.PI * 2,
        color: palette[Math.floor(Math.random() * palette.length)],
        isBurst: true,
        life: 55 + Math.random() * 30,
      });
    }

    function tick() {
      ctx.clearRect(0, 0, width, height);

      for (let i = petals.length - 1; i >= 0; i--) {
        const p = petals[i];
        p.swayPhase += 0.018;
        p.angle += p.spin;

        if (p.isBurst) {
          p.vx *= 0.98;
          p.vy = p.vy * 0.98 + 0.04;
          p.x += p.vx;
          p.y += p.vy;
          p.life -= 1;
          if (p.life <= 0 || p.y > height + 30) {
            petals.splice(i, 1);
            continue;
          }
        } else {
          p.x += p.vx + Math.sin(p.swayPhase) * 0.35;
          p.y += p.vy;
          if (p.y > height + 24) {
            petals[i] = createPetal(true);
          }
          if (p.x < -30) p.x = width + 20;
          if (p.x > width + 30) p.x = -20;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.rx, p.ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(tick);
    }

    function startLoop() {
      if (!rafId && !document.hidden) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    function stopLoop() {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopLoop();
      else startLoop();
    });

    startLoop();
    return { burst, spawnTrail };
  })();

  // =======================================================
  // 4. ENVELOPE INTRO OPEN / REPLAY
  // =======================================================
  let isOpening = false;

  function openInvitation() {
    if (isOpening || !envelopeOverlay) return;
    isOpening = true;

    envelopeOverlay.classList.add("is-opening");
    body.classList.remove("intro-locked");
    petalController.burst(28);

    // Start gentle ambient instrumental chime if user hasn't explicitly muted
    if (!audioEngine.userMuted) {
      audioEngine.start();
    }

    const delay = prefersReducedMotion ? 50 : 880;
    window.setTimeout(() => {
      if (document.activeElement && envelopeOverlay.contains(document.activeElement)) {
        document.activeElement.blur();
      }
      if (mainContent) {
        mainContent.focus({ preventScroll: true });
      }
      envelopeOverlay.inert = true;
      envelopeOverlay.classList.add("is-hidden");
      envelopeOverlay.setAttribute("aria-hidden", "true");
      triggerHeroReveals();
      isOpening = false;
    }, delay);
  }

  function replayInvitation() {
    if (!envelopeOverlay) return;
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    envelopeOverlay.inert = false;
    envelopeOverlay.classList.remove("is-hidden", "is-opening");
    envelopeOverlay.removeAttribute("aria-hidden");
    body.classList.add("intro-locked");
    if (openInviteBtn) openInviteBtn.focus();
  }

  if (openInviteBtn) {
    openInviteBtn.addEventListener("click", openInvitation);
  }

  if (replayIntroBtn) {
    replayIntroBtn.addEventListener("click", replayInvitation);
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && envelopeOverlay && !envelopeOverlay.classList.contains("is-hidden")) {
      openInvitation();
    }
  });

  // =======================================================
  // 5. LIVE COUNTDOWN TIMER (IST: 30 Dec 2026, 11:30 AM)
  // =======================================================
  const TARGET_TIMESTAMP = new Date("2026-12-30T11:30:00+05:30").getTime();
  const CEREMONY_END_TIMESTAMP = new Date("2026-12-30T16:00:00+05:30").getTime();
  const prevValues = { d: "", h: "", m: "", s: "" };

  function setTileValue(el, key, value) {
    if (!el) return;
    const formatted = String(value).padStart(2, "0");
    if (prevValues[key] !== formatted) {
      el.textContent = formatted;
      if (prevValues[key] !== "" && !prefersReducedMotion) {
        el.classList.remove("is-ticking");
        void el.offsetWidth;
        el.classList.add("is-ticking");
      }
      prevValues[key] = formatted;
    }
  }

  function updateCountdown() {
    const now = Date.now();
    const diff = TARGET_TIMESTAMP - now;

    if (diff > 0) {
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      setTileValue(cdDays, "d", days);
      setTileValue(cdHours, "h", hours);
      setTileValue(cdMinutes, "m", minutes);
      setTileValue(cdSeconds, "s", seconds);
      return;
    }

    setTileValue(cdDays, "d", 0);
    setTileValue(cdHours, "h", 0);
    setTileValue(cdMinutes, "m", 0);
    setTileValue(cdSeconds, "s", 0);

    if (countdownStatusText) {
      if (now <= CEREMONY_END_TIMESTAMP) {
        countdownStatusText.textContent =
          "Today is the Betrothal! See you at Mount Carmel Church, Mundur & D & D Grand.";
      } else {
        countdownStatusText.textContent =
          "Happily Betrothed on 30 December 2026 • Join us for the Marriage on 3 January 2027!";
      }
    }
  }

  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  // =======================================================
  // 6. SCROLL REVEAL, PARALLAX & ACTIVE DOCK HIGHLIGHT
  // =======================================================
  const revealEls = document.querySelectorAll("[data-reveal]");

  function triggerHeroReveals() {
    document.querySelectorAll("#hero [data-reveal]").forEach((el, idx) => {
      window.setTimeout(() => el.classList.add("is-visible"), idx * 90);
    });
  }

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -30px 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  // Active Section Tracking for Mobile Quick-Dock
  const dockLinks = document.querySelectorAll(".dock-link");
  const trackedSections = ["countdown", "details", "locations"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if ("IntersectionObserver" in window && dockLinks.length && trackedSections.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            dockLinks.forEach((link) => {
              link.classList.toggle("is-active", link.dataset.section === id);
            });
          }
        });
      },
      { threshold: 0.35 }
    );
    trackedSections.forEach((sec) => sectionObserver.observe(sec));
  }

  // Scroll Progress + Combined Scroll & Cursor Parallax in Hero
  const heroEl = document.getElementById("hero");
  const parallaxLayers = document.querySelectorAll("[data-parallax]");
  const cursorDepthEls = document.querySelectorAll("[data-cursor-depth]");
  const isFinePointer = window.matchMedia("(pointer: fine)").matches;

  let scrollTopCached = window.scrollY;
  let scrollTicking = false;
  let targetNx = 0;
  let targetNy = 0;
  let currentNx = 0;
  let currentNy = 0;
  let cursorRaf = null;
  let lastTrailAt = 0;

  function applyLayerTransforms() {
    const allowScroll = !prefersReducedMotion && scrollTopCached < window.innerHeight * 1.4;
    cursorDepthEls.forEach((el) => {
      const depth = parseFloat(el.dataset.cursorDepth || "0");
      const scrollFactor = parseFloat(el.dataset.parallax || "0");
      const sx = currentNx * depth;
      const sy = currentNy * depth + (allowScroll ? scrollTopCached * scrollFactor : 0);

      if (el.classList.contains("couple-amp-bg")) {
        el.style.transform = `translate3d(calc(-50% + ${sx.toFixed(1)}px), calc(-50% + ${sy.toFixed(1)}px), 0)`;
      } else if (el.dataset.tilt === "true") {
        const rotY = (currentNx * 5.5).toFixed(2);
        const rotX = (-currentNy * 4.5).toFixed(2);
        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
      } else {
        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
      }
    });
  }

  function animateCursorLayers() {
    currentNx += (targetNx - currentNx) * 0.1;
    currentNy += (targetNy - currentNy) * 0.1;
    applyLayerTransforms();

    if (Math.abs(targetNx - currentNx) > 0.002 || Math.abs(targetNy - currentNy) > 0.002) {
      cursorRaf = window.requestAnimationFrame(animateCursorLayers);
    } else {
      cursorRaf = null;
    }
  }

  if (heroEl && isFinePointer && !prefersReducedMotion) {
    heroEl.addEventListener("pointermove", (e) => {
      const rect = heroEl.getBoundingClientRect();
      const relX = e.clientX - rect.left;
      const relY = e.clientY - rect.top;

      heroEl.style.setProperty("--hero-mx", `${relX.toFixed(0)}px`);
      heroEl.style.setProperty("--hero-my", `${relY.toFixed(0)}px`);

      targetNx = (relX / rect.width - 0.5) * 2;
      targetNy = (relY / rect.height - 0.5) * 2;

      if (!cursorRaf) {
        cursorRaf = window.requestAnimationFrame(animateCursorLayers);
      }

      const now = performance.now();
      if (now - lastTrailAt > 75) {
        petalController.spawnTrail(e.clientX, e.clientY);
        lastTrailAt = now;
      }
    }, { passive: true });

    heroEl.addEventListener("pointerleave", () => {
      targetNx = 0;
      targetNy = 0;
      if (!cursorRaf) {
        cursorRaf = window.requestAnimationFrame(animateCursorLayers);
      }
    });

    // Smooth botanical halo follower + subtle page-wide petal trail
    const floralCursor = document.getElementById("floralCursor");
    let haloX = window.innerWidth / 2;
    let haloY = window.innerHeight / 2;
    let targetHaloX = haloX;
    let targetHaloY = haloY;
    let haloRaf = null;

    function tickHalo() {
      haloX += (targetHaloX - haloX) * 0.18;
      haloY += (targetHaloY - haloY) * 0.18;
      if (floralCursor) {
        floralCursor.style.transform = `translate3d(${haloX.toFixed(1)}px, ${haloY.toFixed(1)}px, 0)`;
      }
      if (Math.abs(targetHaloX - haloX) > 0.3 || Math.abs(targetHaloY - haloY) > 0.3) {
        haloRaf = window.requestAnimationFrame(tickHalo);
      } else {
        haloRaf = null;
      }
    }

    document.addEventListener("pointermove", (e) => {
      targetHaloX = e.clientX;
      targetHaloY = e.clientY;
      if (floralCursor) {
        floralCursor.classList.add("is-visible");
        const interactive = e.target && e.target.closest("a, button, [role='button'], .wax-seal-btn");
        floralCursor.classList.toggle("is-hovering", Boolean(interactive));
      }
      if (!haloRaf) {
        haloRaf = window.requestAnimationFrame(tickHalo);
      }

      const now = performance.now();
      if (now - lastTrailAt > 95) {
        petalController.spawnTrail(e.clientX, e.clientY);
        lastTrailAt = now;
      }
    }, { passive: true });

    document.addEventListener("pointerdown", () => {
      if (floralCursor) floralCursor.classList.add("is-clicking");
    }, { passive: true });

    document.addEventListener("pointerup", () => {
      if (floralCursor) floralCursor.classList.remove("is-clicking");
    }, { passive: true });

    document.addEventListener("pointerleave", () => {
      if (floralCursor) floralCursor.classList.remove("is-visible");
    });

    // Subtle magnetic hover on hero buttons
    document.querySelectorAll("[data-magnetic]").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 9;
        const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 7;
        btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });
  }

  function onScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(() => {
      scrollTopCached = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTopCached / docHeight) * 100)) : 0;
      if (scrollProgressBar) {
        scrollProgressBar.style.width = `${pct.toFixed(1)}%`;
      }

      if (!prefersReducedMotion && scrollTopCached < window.innerHeight * 1.4) {
        if (cursorDepthEls.length) {
          applyLayerTransforms();
        } else {
          parallaxLayers.forEach((layer) => {
            const factor = parseFloat(layer.dataset.parallax || "0");
            layer.style.transform = `translate3d(0, ${(scrollTopCached * factor).toFixed(1)}px, 0)`;
          });
        }
      }
      scrollTicking = false;
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();
