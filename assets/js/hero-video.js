/* ============================================================
   LUMIÈRE DENTAL STUDIO
   hero-video.js — scroll-scrubbed cinematic hero
   ============================================================ */
(function () {
  "use strict";

  var hero = document.getElementById("top");
  var video = document.getElementById("hero-video");
  var pin = document.getElementById("hero-pin");
  var progressEl = document.getElementById("hero-progress");
  var content = document.querySelector(".hero__content");
  var interlude = document.querySelector(".hero__interlude");
  var chapterName = document.querySelector(".hero__chapter-name");
  var chapterNum = document.querySelector(".hero__chapter-num");
  if (!hero || !video || !pin) return;

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var mobileQuery = window.matchMedia("(max-width: 820px)");
  var connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  var saveData = !!(connection && (connection.saveData || /(^|-)2g$/.test(connection.effectiveType || "")));
  var isMobile = mobileQuery.matches;
  var isStatic = reduceMotion || saveData;
  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;

  var chapters = [
    ["01", "Arrival"],
    ["02", "The studio"],
    ["03", "The chair"]
  ];

  var duration = 15.04;
  var videoReady = false;
  var frameReady = false;
  var scrollTrigger = null;
  var ambientObserver = null;
  var rafId = 0;
  var targetTime = 0;
  var dampedTime = 0;
  var active = true;
  var chapterIndex = 0;
  var chapterTimer = 0;
  var revealTimer = 0;
  var progress = 0;
  var destroyed = false;
  var seekCheckTimer = 0;
  var fetchController = null;
  var blobUrl = "";
  var blobFallbackPending = false;
  var blobFallbackActive = false;
  var seekDisabled = false;

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function smoothstep(edge0, edge1, value) {
    var x = clamp((value - edge0) / (edge1 - edge0), 0, 1);
    return x * x * (3 - 2 * x);
  }

  function setProgress(value) {
    progress = clamp(value, 0, 1);
    if (progressEl) {
      progressEl.style.transform = "scaleY(" + progress.toFixed(4) + ")";
    }
    updateChapter(progress);
  }

  function updateChapter(value) {
    var next = value < 0.34 ? 0 : value < 0.67 ? 1 : 2;
    if (next === chapterIndex) return;

    chapterIndex = next;
    if (!chapterName || !chapterNum) return;

    chapterName.style.opacity = "0";
    chapterNum.style.opacity = "0";
    window.clearTimeout(chapterTimer);
    chapterTimer = window.setTimeout(function () {
      chapterName.textContent = chapters[next][1];
      chapterNum.textContent = chapters[next][0];
      chapterName.style.opacity = "";
      chapterNum.style.opacity = "";
    }, 130);
  }

  function updateText(value) {
    if (!content) return;

    var fade = smoothstep(0.035, 0.24, value);
    content.style.opacity = String(1 - fade);
    content.style.transform = "translate3d(0," + (-56 * fade).toFixed(2) + "px,0)";
    content.style.pointerEvents = fade > 0.65 ? "none" : "";

    if (interlude) {
      var inAmount = smoothstep(0.3, 0.43, value);
      var outAmount = 1 - smoothstep(0.63, 0.78, value);
      var amount = inAmount * outAmount;
      interlude.style.opacity = amount.toFixed(3);
      interlude.style.transform = "translate3d(0, calc(-42% + " + ((1 - amount) * 18).toFixed(1) + "px), 0)";
    }
  }

  /* ---------- Seeking engine ---------- */
  function requestSeek(seconds) {
    if (!videoReady || seekDisabled) return;
    targetTime = clamp(seconds, 0, Math.max(0, duration - 0.04));
    if (!rafId && active && !document.hidden) {
      rafId = window.requestAnimationFrame(tick);
    }
  }

  function tick() {
    rafId = 0;
    if (destroyed || !videoReady || !active || document.hidden) return;

    dampedTime += (targetTime - dampedTime) * 0.24;
    if (Math.abs(targetTime - dampedTime) < 0.008) {
      dampedTime = targetTime;
    }

    if (!video.seeking) {
      var diff = dampedTime - video.currentTime;
      if (Math.abs(diff) > 0.045) {
        try {
          video.currentTime = dampedTime;
        } catch (error) {
          /* Ignore seek errors while metadata settles. */
        }
      }
    }

    if (Math.abs(targetTime - dampedTime) > 0.004) {
      rafId = window.requestAnimationFrame(tick);
    }
  }

  function kick() {
    if (!videoReady) return;
    dampedTime = video.currentTime;
    if (!rafId && active && !document.hidden) {
      rafId = window.requestAnimationFrame(tick);
    }
  }

  /* ---------- Video loading ---------- */
  function revealVideo() {
    if (frameReady || !videoReady) return;
    frameReady = true;
    hero.classList.add("is-video-ready");
  }

  function canSeek() {
    try {
      var ranges = video.seekable;
      return !!(ranges && ranges.length && ranges.end(ranges.length - 1) > 0.5);
    } catch (error) {
      return false;
    }
  }

  function onMetadata() {
    if (isFinite(video.duration) && video.duration > 0.1) {
      duration = video.duration;
    }
    if (!isMobile) {
      try {
        video.currentTime = 0.001;
      } catch (error) {
        /* noop */
      }
    }

    if (!isMobile && !blobFallbackActive && !seekDisabled) {
      window.clearTimeout(seekCheckTimer);
      seekCheckTimer = window.setTimeout(function () {
        if (!destroyed && !videoReady && !blobFallbackActive && !blobFallbackPending && !canSeek()) {
          startBlobFallback();
        }
      }, 180);
    }
  }

  function onData() {
    if (videoReady) return;

    if (!isMobile && !blobFallbackActive && !seekDisabled && !blobFallbackPending && !canSeek()) {
      startBlobFallback();
      return;
    }
    if (blobFallbackPending) return;

    videoReady = true;
    hero.classList.add("has-video-data");

    if (isMobile) {
      playAmbient();
      if ("requestVideoFrameCallback" in video) {
        video.requestVideoFrameCallback(revealVideo);
      }
      revealTimer = window.setTimeout(revealVideo, 900);
    } else {
      // Nudge the decoder so the first frame is painted, then hold.
      var promise = video.play();
      if (promise && typeof promise.then === "function") {
        promise.then(function () {
          video.pause();
          try {
            video.currentTime = 0.001;
          } catch (error) {
            /* noop */
          }
        }).catch(function () {
          try {
            video.currentTime = 0.001;
          } catch (error) {
            /* noop */
          }
        });
      }
      if ("requestVideoFrameCallback" in video) {
        video.requestVideoFrameCallback(revealVideo);
      }
      revealTimer = window.setTimeout(revealVideo, 1100);
      requestSeek(progress * duration);
    }
  }

  /* ---------- Seek fallback ----------
     Some static servers (including Python's http.server) do not support
     byte-range requests, so video.currentTime cannot seek. Fetch the file
     once as a Blob in that case; Blob URLs are always seekable. */
  function startBlobFallback() {
    if (destroyed || blobFallbackPending || blobFallbackActive || seekDisabled) return;

    if (!/^https?:$/.test(window.location.protocol) || typeof window.fetch !== "function") {
      startAmbientFallback();
      return;
    }

    var source = video.currentSrc || video.src;
    if (!source || source.indexOf("blob:") === 0) {
      startAmbientFallback();
      return;
    }

    blobFallbackPending = true;
    var controller = typeof window.AbortController === "function" ? new window.AbortController() : null;
    fetchController = controller;
    var timeout = controller ? window.setTimeout(function () {
      controller.abort();
    }, 20000) : 0;
    var options = { credentials: "same-origin" };
    if (controller) options.signal = controller.signal;

    window.fetch(source, options).then(function (response) {
      if (!response.ok) throw new Error("Video fetch failed: " + response.status);
      return response.blob();
    }).then(function (blob) {
      if (timeout) window.clearTimeout(timeout);
      if (destroyed) return;

      blobUrl = URL.createObjectURL(blob);
      blobFallbackActive = true;
      blobFallbackPending = false;
      videoReady = false;
      frameReady = false;
      hero.classList.remove("has-video-data", "is-video-ready");
      video.loop = false;
      video.src = blobUrl;
      video.dataset.stream = "blob";
      video.load();
    }).catch(function () {
      if (timeout) window.clearTimeout(timeout);
      if (destroyed) return;
      blobFallbackPending = false;
      startAmbientFallback();
    });
  }

  function startAmbientFallback() {
    if (destroyed || seekDisabled) return;
    seekDisabled = true;
    blobFallbackPending = false;
    hero.classList.add("hero--ambient");
    video.loop = true;
    video.muted = true;
    video.dataset.stream = "ambient";

    if (!videoReady) {
      videoReady = true;
      hero.classList.add("has-video-data");
    }

    if ("requestVideoFrameCallback" in video) {
      video.requestVideoFrameCallback(revealVideo);
    }
    revealTimer = window.setTimeout(revealVideo, 800);

    var promise = video.play();
    if (promise && typeof promise.catch === "function") {
      promise.catch(function () {
        /* Poster remains if playback is blocked. */
      });
    }
  }

  function onVideoError() {
    hero.classList.add("is-static");
    hero.classList.remove("is-video-ready", "has-video-data");
    videoReady = false;
    if (scrollTrigger) {
      scrollTrigger.kill();
      scrollTrigger = null;
    }
    if (content) {
      content.style.opacity = "";
      content.style.transform = "";
      content.style.pointerEvents = "";
    }
    if (interlude) interlude.style.opacity = "0";
    if (progressEl) progressEl.style.transform = "scaleY(0)";
  }

  function loadVideo(source) {
    video.preload = "auto";
    video.src = source;
    video.load();
  }

  /* ---------- Mobile ambient playback ---------- */
  function playAmbient() {
    if (!isMobile || isStatic || document.hidden) return;
    var promise = video.play();
    if (promise && typeof promise.catch === "function") {
      promise.catch(function () {
        /* Autoplay may be blocked; poster remains. */
      });
    }
  }

  function setupAmbient() {
    hero.classList.add("hero--ambient");
    video.loop = true;
    loadVideo("assets/videos/dental-clinic-mobile.mp4");

    if ("IntersectionObserver" in window) {
      ambientObserver = new IntersectionObserver(function (entries) {
        var entry = entries[0];
        if (entry.isIntersecting) {
          playAmbient();
        } else {
          video.pause();
        }
      }, { threshold: 0.08 });
      ambientObserver.observe(hero);
    }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        video.pause();
      } else if (ambientObserver) {
        playAmbient();
      }
    });
  }

  /* ---------- Desktop scroll scrub ---------- */
  function setupScrub() {
    if (!gsap || !ScrollTrigger) {
      isStatic = true;
      hero.classList.add("is-static");
      return;
    }

    hero.classList.add("hero--scrub");
    loadVideo("assets/videos/dental-clinic-hero.mp4");

    scrollTrigger = ScrollTrigger.create({
      trigger: hero,
      start: "top top",
      end: function () {
        return "+=" + Math.round(window.innerHeight * 2.75);
      },
      pin: pin,
      pinSpacing: true,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: function (self) {
        setProgress(self.progress);
        updateText(self.progress);
        if (videoReady) {
          requestSeek(self.progress * duration);
        }
      },
      onToggle: function (self) {
        active = self.isActive;
        if (active) kick();
      }
    });

    setProgress(0);
    updateText(0);

    video.addEventListener("seeked", function () {
      if (!destroyed && active && videoReady) {
        if (Math.abs(targetTime - video.currentTime) > 0.06 && !rafId) {
          rafId = window.requestAnimationFrame(tick);
        }
      }
    });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (active) {
        kick();
      }
    });
  }

  /* ---------- Static poster fallback ---------- */
  function setupStatic() {
    hero.classList.add("is-static");
    if (progressEl) progressEl.style.transform = "scaleY(0)";
    if (interlude) interlude.style.opacity = "0";
  }

  /* ---------- Boot ---------- */
  function boot() {
    if (isStatic) {
      setupStatic();
      return;
    }

    video.addEventListener("loadedmetadata", onMetadata);
    video.addEventListener("loadeddata", onData);
    video.addEventListener("error", onVideoError);

    if (isMobile) {
      setupAmbient();
    } else {
      setupScrub();
    }

    // Reload if the device crosses the scrub / ambient breakpoint.
    var handleBreakpoint = function (event) {
      if (event.matches !== isMobile) {
        window.location.reload();
      }
    };
    if (mobileQuery.addEventListener) {
      mobileQuery.addEventListener("change", handleBreakpoint);
    } else if (mobileQuery.addListener) {
      mobileQuery.addListener(handleBreakpoint);
    }
  }

  function cleanup() {
    destroyed = true;
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    window.clearTimeout(chapterTimer);
    window.clearTimeout(revealTimer);
    window.clearTimeout(seekCheckTimer);
    if (fetchController) {
      fetchController.abort();
      fetchController = null;
    }
    if (blobUrl) {
      URL.revokeObjectURL(blobUrl);
      blobUrl = "";
    }
    if (scrollTrigger) {
      scrollTrigger.kill();
      scrollTrigger = null;
    }
    if (ambientObserver) {
      ambientObserver.disconnect();
      ambientObserver = null;
    }
    video.pause();
  }

  window.addEventListener("pagehide", cleanup, { once: true });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
