/* ============================================================
   LUMIÈRE DENTAL STUDIO
   animations.js — GSAP reveal choreography
   ============================================================ */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ready = false;
  var started = false;

  function boot() {
    if (started) return;
    started = true;

    var gsap = window.gsap;
    var ScrollTrigger = window.ScrollTrigger;

    if (!gsap || !ScrollTrigger || reduceMotion) {
      document.documentElement.classList.add("no-gsap");
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    gsap.defaults({ ease: "power3.out", duration: 1 });

    /* ---------- Hero entrance ---------- */
    var heroLines = gsap.utils.toArray(".hero__title .line-mask > span");
    var heroFades = gsap.utils.toArray(".hero__eyebrow, .hero__desc, .hero__actions, .hero__scroll, .hero__foot");

    gsap.set(heroLines, { yPercent: 112 });
    gsap.set(heroFades, { autoAlpha: 0, y: 18 });

    var heroPlayed = false;
    function playHero() {
      if (heroPlayed) return;
      heroPlayed = true;

      var tl = gsap.timeline({ delay: 0.08 });
      tl.to(heroLines, {
        yPercent: 0,
        duration: 1.45,
        ease: "power4.out",
        stagger: 0.1
      })
      .to(heroFades, {
        autoAlpha: 1,
        y: 0,
        duration: 1.1,
        stagger: 0.08,
        ease: "power3.out"
      }, "-=1.05");
    }

    if (window.__lumiereReady) {
      playHero();
    } else {
      document.addEventListener("lumiere:ready", playHero, { once: true });
      window.setTimeout(playHero, 3200);
    }

    /* ---------- Scroll reveals ---------- */
    gsap.set("[data-reveal]", { autoAlpha: 0, y: 26 });

    ScrollTrigger.batch("[data-reveal]", {
      start: "top 88%",
      once: true,
      onEnter: function (batch) {
        gsap.to(batch, {
          autoAlpha: 1,
          y: 0,
          duration: 1.05,
          ease: "power3.out",
          stagger: 0.08,
          overwrite: true
        });
      }
    });

    /* ---------- Masked headings ---------- */
    gsap.utils.toArray(".section .line-mask").forEach(function (mask) {
      var inner = mask.querySelector("span");
      if (!inner) return;

      gsap.set(inner, { yPercent: 112 });
      gsap.to(inner, {
        yPercent: 0,
        duration: 1.25,
        ease: "power4.out",
        scrollTrigger: {
          trigger: mask,
          start: "top 90%",
          once: true
        }
      });
    });

    /* ---------- Image parallax ---------- */
    gsap.utils.toArray("[data-parallax]").forEach(function (wrap) {
      var image = wrap.querySelector("img");
      if (!image) return;

      var speed = parseFloat(wrap.getAttribute("data-speed")) || 1;
      gsap.fromTo(image, {
        yPercent: -4 * speed,
        scale: 1.12
      }, {
        yPercent: 4 * speed,
        scale: 1.12,
        ease: "none",
        scrollTrigger: {
          trigger: wrap,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.9
        }
      });
    });

    /* ---------- Appointment image depth ---------- */
    var appointmentImage = document.querySelector(".appointment__bg img");
    if (appointmentImage) {
      gsap.fromTo(appointmentImage, {
        yPercent: -3,
        scale: 1.12
      }, {
        yPercent: 3,
        scale: 1.12,
        ease: "none",
        scrollTrigger: {
          trigger: ".appointment",
          start: "top bottom",
          end: "bottom top",
          scrub: 1
        }
      });
    }

    /* ---------- Footer wordmark ---------- */
    var wordmark = document.querySelector(".footer__wordmark");
    if (wordmark) {
      gsap.from(wordmark, {
        yPercent: 18,
        autoAlpha: 0,
        duration: 1.6,
        ease: "power3.out",
        scrollTrigger: {
          trigger: wordmark,
          start: "top 96%",
          once: true
        }
      });
    }

    /* ---------- Refresh after assets / fonts ---------- */
    function refresh() {
      ScrollTrigger.refresh();
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(refresh);
    }
    window.addEventListener("load", refresh, { once: true });

    var refreshTimer;
    window.addEventListener("resize", function () {
      window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(refresh, 250);
    }, { passive: true });

    /* ---------- Cleanup ---------- */
    window.addEventListener("pagehide", function () {
      ScrollTrigger.getAll().forEach(function (trigger) {
        trigger.kill();
      });
    }, { once: true });

    ready = true;
  }

  document.addEventListener("lumiere:ready", function () {
    ready = true;
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
