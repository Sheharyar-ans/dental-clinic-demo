/* ============================================================
   LUMIÈRE DENTAL STUDIO
   interactions.js — treatments, comparison, testimonials, tilt
   ============================================================ */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var $ = function (selector, context) {
    return (context || document).querySelector(selector);
  };
  var $$ = function (selector, context) {
    return Array.prototype.slice.call((context || document).querySelectorAll(selector));
  };

  /* ============================================================
     TREATMENTS — inline accordion + 3D focus hook
     ============================================================ */
  function initTreatments() {
    var items = $$(".service-item");
    if (!items.length) return;

    function setOpen(item, open) {
      var tab = $(".service-tab", item);
      var panel = $(".service-panel", item);
      if (!tab || !panel) return;

      item.classList.toggle("is-open", open);
      tab.classList.toggle("is-active", open);
      tab.setAttribute("aria-expanded", open ? "true" : "false");

      if (open) {
        panel.removeAttribute("inert");
      } else {
        panel.setAttribute("inert", "");
      }
    }

    function openItem(item, focusTab) {
      items.forEach(function (other) {
        setOpen(other, other === item);
      });

      var tab = $(".service-tab", item);
      var panel = $(".service-panel", item);
      if (focusTab && tab) tab.focus();

      if (window.LumiereTooth && typeof window.LumiereTooth.setFocus === "function") {
        window.LumiereTooth.setFocus(items.indexOf(item));
      }

      if (window.innerWidth <= 1024 && panel) {
        window.setTimeout(function () {
          if (panel.getBoundingClientRect().bottom > window.innerHeight - 16) {
            panel.scrollIntoView({
              behavior: reduceMotion ? "auto" : "smooth",
              block: "nearest"
            });
          }
        }, 220);
      }
    }

    items.forEach(function (item, i) {
      var tab = $(".service-tab", item);
      if (!tab) return;

      tab.addEventListener("click", function () {
        if (item.classList.contains("is-open")) {
          setOpen(item, false);
        } else {
          openItem(item, false);
        }
      });

      tab.addEventListener("keydown", function (event) {
        var next = null;
        if (event.key === "ArrowDown" || event.key === "ArrowRight") {
          next = items[(i + 1) % items.length];
        } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
          next = items[(i - 1 + items.length) % items.length];
        } else if (event.key === "Home") {
          next = items[0];
        } else if (event.key === "End") {
          next = items[items.length - 1];
        }

        if (next) {
          event.preventDefault();
          openItem(next, true);
        }
      });
    });

    // Normalise the initial state from the markup.
    items.forEach(function (item) {
      setOpen(item, item.classList.contains("is-open"));
    });
  }

  /* ============================================================
     BEFORE / AFTER COMPARISON
     ============================================================ */
  function initCompare() {
    var compare = $("#compare");
    var range = $("#compare-range");
    if (!compare || !range) return;

    function update() {
      var value = parseFloat(range.value);
      compare.style.setProperty("--pos", value + "%");
      range.setAttribute("aria-valuetext", Math.round(value) + "% before, " + Math.round(100 - value) + "% after visible");
    }

    range.addEventListener("input", update);
    update();
  }

  /* ============================================================
     SAMPLE TESTIMONIALS
     ============================================================ */
  function initTestimonials() {
    var items = $$(".testimonial");
    var prev = $("#testimonial-prev");
    var next = $("#testimonial-next");
    var current = $("#testimonial-current");
    var dots = $$(".testimonial-dot");
    var section = $("#testimonials");
    if (items.length < 2 || !prev || !next) return;

    var index = 0;

    function render(nextIndex) {
      if (nextIndex === index) return;

      var outgoing = items[index];
      var incoming = items[nextIndex];
      outgoing.hidden = true;
      incoming.hidden = false;
      index = nextIndex;

      if (window.gsap && !reduceMotion) {
        window.gsap.fromTo(incoming, {
          autoAlpha: 0,
          y: 14
        }, {
          autoAlpha: 1,
          y: 0,
          duration: 0.6,
          ease: "power2.out",
          overwrite: true
        });
      }

      if (current) current.textContent = String(index + 1).padStart(2, "0");

      dots.forEach(function (dot, dotIndex) {
        var active = dotIndex === index;
        dot.classList.toggle("is-active", active);
        if (active) {
          dot.setAttribute("aria-current", "true");
        } else {
          dot.removeAttribute("aria-current");
        }
      });
    }

    prev.addEventListener("click", function () {
      render((index - 1 + items.length) % items.length);
    });

    next.addEventListener("click", function () {
      render((index + 1) % items.length);
    });

    dots.forEach(function (dot) {
      dot.addEventListener("click", function () {
        var target = parseInt(dot.getAttribute("data-slide"), 10);
        if (!isNaN(target)) render(target);
      });
    });

    if (section) {
      section.addEventListener("keydown", function (event) {
        var tag = (event.target && event.target.tagName) || "";
        if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag)) return;
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          prev.click();
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          next.click();
        }
      });
    }
  }

  /* ============================================================
     SUBTLE CARD TILT
     ============================================================ */
  function initTilt() {
    if (!finePointer || reduceMotion) return;

    $$("[data-tilt]").forEach(function (card) {
      var frame = null;

      card.addEventListener("pointermove", function (event) {
        if (!frame) {
          frame = window.requestAnimationFrame(function () {
            frame = null;
          });
        }
        var rect = card.getBoundingClientRect();
        var x = (event.clientX - rect.left) / rect.width - 0.5;
        var y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.setProperty("--ry", (x * 4).toFixed(2) + "deg");
        card.style.setProperty("--rx", (y * -4).toFixed(2) + "deg");
      });

      card.addEventListener("pointerleave", function () {
        card.style.setProperty("--ry", "0deg");
        card.style.setProperty("--rx", "0deg");
      });
    });
  }

  /* ============================================================
     MAGNETIC BUTTONS (desktop only)
     ============================================================ */
  function initMagnetic() {
    if (!finePointer || reduceMotion || !window.gsap) return;

    $$(".btn").forEach(function (button) {
      var xTo = window.gsap.quickTo(button, "x", { duration: 0.5, ease: "power3.out" });
      var yTo = window.gsap.quickTo(button, "y", { duration: 0.5, ease: "power3.out" });

      button.addEventListener("pointermove", function (event) {
        var rect = button.getBoundingClientRect();
        var x = window.gsap.utils.clamp(-5, 5, (event.clientX - rect.left - rect.width / 2) * 0.12);
        var y = window.gsap.utils.clamp(-4, 4, (event.clientY - rect.top - rect.height / 2) * 0.16);
        xTo(x);
        yTo(y);
      });

      button.addEventListener("pointerleave", function () {
        xTo(0);
        yTo(0);
      });
    });
  }

  /* ============================================================
     BOOT
     ============================================================ */
  function boot() {
    initTreatments();
    initCompare();
    initTestimonials();
    initTilt();
    initMagnetic();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
