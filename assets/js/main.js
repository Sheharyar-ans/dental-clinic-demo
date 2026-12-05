/* ============================================================
   LUMIÈRE DENTAL STUDIO
   main.js — page shell, navigation, demo form, utilities
   ============================================================ */
(function () {
  "use strict";

  var $ = function (selector, context) {
    return (context || document).querySelector(selector);
  };
  var $$ = function (selector, context) {
    return Array.prototype.slice.call((context || document).querySelectorAll(selector));
  };

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Preloader ---------- */
  function initPreloader() {
    var preloader = $("#preloader");
    if (!preloader) return;

    var poster = $("#hero-poster");
    var posterReady = new Promise(function (resolve) {
      if (!poster || poster.complete) {
        resolve();
        return;
      }
      poster.addEventListener("load", resolve, { once: true });
      poster.addEventListener("error", resolve, { once: true });
    });

    var fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    var maxWait = new Promise(function (resolve) {
      window.setTimeout(resolve, 2200);
    });

    var finished = false;
    function hide() {
      if (finished) return;
      finished = true;
      preloader.classList.add("is-hidden");
      window.setTimeout(function () {
        if (preloader.parentNode) preloader.parentNode.removeChild(preloader);
      }, 900);
      window.__lumiereReady = true;
      document.dispatchEvent(new CustomEvent("lumiere:ready"));
    }

    Promise.race([Promise.all([fontsReady, posterReady]), maxWait]).then(hide);

    window.addEventListener("load", function () {
      window.setTimeout(hide, 350);
    }, { once: true });
  }

  /* ---------- Header ---------- */
  function initHeader() {
    var header = $("#site-header");
    if (!header) return;

    var ticking = false;
    function update() {
      header.classList.toggle("is-scrolled", window.scrollY > 28);
      ticking = false;
    }
    function onScroll() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    update();
  }

  /* ---------- Active navigation ---------- */
  function initActiveNav() {
    var links = $$(".nav__link");
    if (!links.length || !("IntersectionObserver" in window)) return;

    var map = {};
    links.forEach(function (link) {
      map[link.getAttribute("data-section")] = link;
    });

    function setActive(id) {
      links.forEach(function (link) {
        var active = link.getAttribute("data-section") === id;
        link.classList.toggle("is-active", active);
        if (active) {
          link.setAttribute("aria-current", "page");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          setActive(entry.target.id);
        }
      });
    }, {
      rootMargin: "-42% 0px -52% 0px",
      threshold: 0
    });

    Object.keys(map).forEach(function (id) {
      var section = document.getElementById(id);
      if (section) observer.observe(section);
    });

    var hero = document.getElementById("top");
    if (hero) {
      var topObserver = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) setActive("");
      }, { rootMargin: "-20% 0px -70% 0px" });
      topObserver.observe(hero);
    }
  }

  /* ---------- Smooth in-page navigation ---------- */
  function initAnchorLinks() {
    $$('a[href^="#"]').forEach(function (link) {
      link.addEventListener("click", function (event) {
        var href = link.getAttribute("href");
        if (!href || href === "#") return;

        var target = document.querySelector(href);
        if (!target) return;

        event.preventDefault();
        var menuOpen = document.body.classList.contains("menu-open");

        if (menuOpen) {
          closeMobileMenu(false);
        }

        window.setTimeout(function () {
          if (href === "#top") {
            window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
          } else {
            target.scrollIntoView({
              behavior: reduceMotion ? "auto" : "smooth",
              block: "start"
            });
          }
          if (history.replaceState) {
            history.replaceState(null, "", href);
          }
        }, menuOpen ? 120 : 0);
      });
    });
  }

  /* ---------- Mobile menu ---------- */
  var menuState = { lastFocused: null };

  function getMenuElements() {
    return {
      menu: $("#mobile-menu"),
      toggle: $("#menu-toggle"),
      close: $("#menu-close")
    };
  }

  function trapFocus(event, menu) {
    var focusable = $$('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])', menu)
      .filter(function (el) {
        return el.offsetParent !== null;
      });
    if (!focusable.length) return;

    var first = focusable[0];
    var last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function openMobileMenu() {
    var els = getMenuElements();
    if (!els.menu || !els.toggle) return;

    menuState.lastFocused = document.activeElement;
    els.menu.classList.add("is-open");
    els.menu.setAttribute("aria-hidden", "false");
    els.toggle.setAttribute("aria-expanded", "true");
    els.toggle.setAttribute("aria-label", "Close menu");
    document.body.classList.add("menu-open");

    window.setTimeout(function () {
      if (els.close) els.close.focus();
    }, 80);
  }

  function closeMobileMenu(restoreFocus) {
    var els = getMenuElements();
    if (!els.menu || !els.toggle) return;

    els.menu.classList.remove("is-open");
    els.menu.setAttribute("aria-hidden", "true");
    els.toggle.setAttribute("aria-expanded", "false");
    els.toggle.setAttribute("aria-label", "Open menu");
    document.body.classList.remove("menu-open");

    if (restoreFocus !== false && menuState.lastFocused) {
      menuState.lastFocused.focus();
    }
  }

  function initMobileMenu() {
    var els = getMenuElements();
    if (!els.menu || !els.toggle) return;

    els.toggle.addEventListener("click", function () {
      if (els.menu.classList.contains("is-open")) {
        closeMobileMenu();
      } else {
        openMobileMenu();
      }
    });

    if (els.close) {
      els.close.addEventListener("click", function () {
        closeMobileMenu();
      });
    }

    $$("a", els.menu).forEach(function (link) {
      link.addEventListener("click", function () {
        closeMobileMenu(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (!els.menu.classList.contains("is-open")) return;
      if (event.key === "Escape") {
        event.preventDefault();
        closeMobileMenu();
      } else if (event.key === "Tab") {
        trapFocus(event, els.menu);
      }
    });

    var desktopQuery = window.matchMedia("(min-width: 1025px)");
    var handleChange = function (event) {
      if (event.matches && els.menu.classList.contains("is-open")) {
        closeMobileMenu(false);
      }
    };
    if (desktopQuery.addEventListener) {
      desktopQuery.addEventListener("change", handleChange);
    } else if (desktopQuery.addListener) {
      desktopQuery.addListener(handleChange);
    }
  }

  /* ---------- Toast ---------- */
  var toastTimer = null;

  function showToast(message) {
    var toast = $("#toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 3600);
  }
  window.showLumiereToast = showToast;

  function initPlaceholderLinks() {
    $$("[data-demo-link]").forEach(function (link) {
      link.addEventListener("click", function (event) {
        event.preventDefault();
        showToast(link.getAttribute("data-demo-link") + " is a placeholder link. Add the clinic's real profile before launch.");
      });
    });
  }

  /* ---------- Appointment demo form ---------- */
  function initDemoForm() {
    var form = $("#appointment-form");
    var card = $("#appointment-card");
    var submit = $("#demo-submit");
    var success = $("#form-success");
    var reset = $("#form-reset");
    if (!form || !card || !submit || !success) return;

    var dateField = $("#patient-date");
    if (dateField) {
      var today = new Date();
      var iso = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 10);
      dateField.min = iso;
    }

    function showSuccess() {
      card.classList.add("is-complete");
      success.setAttribute("aria-hidden", "false");
      form.setAttribute("inert", "");
      if (reset) {
        window.setTimeout(function () {
          reset.focus();
        }, 120);
      }
    }

    function returnToForm() {
      card.classList.remove("is-complete");
      success.setAttribute("aria-hidden", "true");
      form.removeAttribute("inert");
      var name = $("#patient-name");
      if (name) name.focus();
    }

    submit.addEventListener("click", function () {
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      showSuccess();
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      showSuccess();
    });

    if (reset) {
      reset.addEventListener("click", returnToForm);
    }
  }

  /* ---------- Direct hash landing ----------
     The pinned hero adds spacing after the browser's initial hash jump,
     so re-align deep links once the layout has settled. */
  function initHashLanding() {
    if (!window.location.hash || window.location.hash === "#top") return;
    var target;
    try {
      target = document.querySelector(window.location.hash);
    } catch (error) {
      return;
    }
    if (!target) return;

    var align = function () {
      target.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "start"
      });
    };

    if (document.readyState === "complete") {
      window.setTimeout(align, 260);
    } else {
      window.addEventListener("load", function () {
        window.setTimeout(align, 260);
      }, { once: true });
    }
  }

  /* ---------- Misc ---------- */
  function initMisc() {
    var year = $("#year");
    if (year) year.textContent = String(new Date().getFullYear());

    if (!window.gsap) {
      document.documentElement.classList.add("no-gsap");
    }
  }

  /* ---------- Boot ---------- */
  function boot() {
    initPreloader();
    initHeader();
    initActiveNav();
    initMobileMenu();
    initPlaceholderLinks();
    initDemoForm();
    initAnchorLinks();
    initHashLanding();
    initMisc();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
