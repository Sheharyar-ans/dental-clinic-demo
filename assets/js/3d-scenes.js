/* ============================================================
   LUMIÈRE DENTAL STUDIO
   3d-scenes.js — interactive 3D tooth studio stage
   ============================================================ */
(function () {
  "use strict";

  var stage = document.getElementById("tooth-stage");
  var figure = document.getElementById("tooth-figure");
  if (!stage || !figure) return;

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var captionText = stage.querySelector(".tooth-caption-text");

  if (captionText && reduceMotion) {
    captionText.textContent = "3D study — static preview";
  }

  // Subtle resting perspective shifts per treatment item (0..5)
  var focusPresets = [
    { rx: 0, ry: -4, scale: 1.0 },
    { rx: -2.5, ry: 5, scale: 1.03 },
    { rx: 2, ry: -6, scale: 1.02 },
    { rx: -1.5, ry: 3.5, scale: 1.01 },
    { rx: 1.5, ry: -2, scale: 0.99 },
    { rx: -3, ry: 6, scale: 1.03 }
  ];

  var target = { rx: 0, ry: -4, scale: 1, sx: 50, sy: 44 };
  var current = { rx: 0, ry: -4, scale: 1, sx: 50, sy: 44 };
  var activeFocus = 0;
  var pointerOffset = { rx: 0, ry: 0 };
  var rafId = 0;

  function applyVars() {
    figure.style.setProperty("--tilt-x", current.rx.toFixed(2) + "deg");
    figure.style.setProperty("--tilt-y", current.ry.toFixed(2) + "deg");
    figure.style.setProperty("--tooth-scale", current.scale.toFixed(4));
    stage.style.setProperty("--sheen-x", current.sx.toFixed(1) + "%");
    stage.style.setProperty("--sheen-y", current.sy.toFixed(1) + "%");
  }

  function tick() {
    rafId = 0;
    var desiredRx = target.rx + pointerOffset.rx;
    var desiredRy = target.ry + pointerOffset.ry;

    current.rx += (desiredRx - current.rx) * 0.12;
    current.ry += (desiredRy - current.ry) * 0.12;
    current.scale += (target.scale - current.scale) * 0.12;
    current.sx += (target.sx - current.sx) * 0.14;
    current.sy += (target.sy - current.sy) * 0.14;

    applyVars();

    var settled =
      Math.abs(desiredRx - current.rx) < 0.02 &&
      Math.abs(desiredRy - current.ry) < 0.02 &&
      Math.abs(target.scale - current.scale) < 0.0005 &&
      Math.abs(target.sx - current.sx) < 0.1 &&
      Math.abs(target.sy - current.sy) < 0.1;

    if (!settled) {
      rafId = window.requestAnimationFrame(tick);
    }
  }

  function schedule() {
    if (!rafId && !reduceMotion) {
      rafId = window.requestAnimationFrame(tick);
    }
  }

  function setFocus(index) {
    var idx = Math.max(0, Math.min(focusPresets.length - 1, Number(index) || 0));
    activeFocus = idx;
    stage.setAttribute("data-focus", String(idx));

    if (reduceMotion) return;
    var preset = focusPresets[idx];
    target.rx = preset.rx;
    target.ry = preset.ry;
    target.scale = preset.scale;
    schedule();
  }

  if (finePointer && !reduceMotion) {
    stage.addEventListener("pointermove", function (event) {
      var rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var nx = (event.clientX - rect.left) / rect.width - 0.5;
      var ny = (event.clientY - rect.top) / rect.height - 0.5;

      pointerOffset.ry = nx * 14;
      pointerOffset.rx = -ny * 10;
      target.sx = 50 + nx * 36;
      target.sy = 44 + ny * 36;
      schedule();
    }, { passive: true });

    stage.addEventListener("pointerleave", function () {
      pointerOffset.rx = 0;
      pointerOffset.ry = 0;
      target.sx = 50;
      target.sy = 44;
      schedule();
    });
  }

  stage.setAttribute("data-focus", String(activeFocus));
  stage.classList.add("is-ready");
  applyVars();

  window.LumiereTooth = {
    setFocus: setFocus,
    ready: true
  };
})();
