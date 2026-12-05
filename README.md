# LUMIÈRE Dental Studio

A cinematic, single-page portfolio demonstration for a fictional premium dental clinic. Built with semantic HTML, CSS, vanilla JavaScript, GSAP/ScrollTrigger, and a supplied architectural walkthrough video used as a scroll-scrubbed hero.

> **This is not a real dental practice.** It is a design and front-end portfolio study. There is no booking system, diagnosis, clinical advice, patient data handling, or real patient outcome. Names, credentials, contact details, testimonials, treatment descriptions, and the before/after comparison are placeholders or illustrative simulations.

---

## What is included

- **Scroll-scrubbed video hero** — desktop `currentTime` is driven by scroll through a pinned section, with seek coalescing and frame updates.
- **Mobile hero fallback** — a muted, looping portrait crop plays only while the hero is visible.
- **Static fallbacks** — reduced-motion and Save-Data visitors receive the poster instead of video; a missing-GSAP fallback reveals all content.
- **Editorial sections** — philosophy, interactive treatments, dentist profile, technology, before/after comparison, sample testimonials, demo appointment form, footer.
- **Interactive 3D tooth study** — studio-lit 3D molar render (`assets/images/tooth-3d.webp`) with pointer-reactive perspective tilt, soft sheen tracking, and treatment-tab focus transitions.
- **Accessible interactions** — keyboard-operable tabs, mobile menu with focus trapping, skip link, visible focus states, labelled form fields, `aria-live` feedback, and reduced-motion handling.
- **Responsive layout** — checked at 1920, 1440, 1366, 768, 390, and 360 CSS pixels.
- **No build step** — open the folder through any static server, or deploy directly to GitHub Pages.

---

## Project structure

```text
dental-clinic-demo/
├─ index.html
├─ README.md
├─ .nojekyll
└─ assets/
   ├─ css/
   │  ├─ style.css
   │  └─ responsive.css
   ├─ js/
   │  ├─ main.js
   │  ├─ hero-video.js
   │  ├─ animations.js
   │  ├─ interactions.js
   │  └─ 3d-scenes.js
   ├─ videos/
   │  ├─ dental-clinic-hero.mp4
   │  └─ dental-clinic-mobile.mp4
   ├─ images/
   │  ├─ dental-clinic-poster.webp
   │  ├─ dental-clinic-poster-mobile.webp
   │  ├─ philosophy-reception.webp
   │  ├─ philosophy-lounge.webp
   │  ├─ technology-scan.webp
   │  ├─ technology-imaging.webp
   │  ├─ technology-diagnostics.webp
   │  ├─ technology-treatment.webp
   │  ├─ dentist-portrait.webp
   │  ├─ smile-demo-before.webp
   │  ├─ smile-demo-after.webp
   │  ├─ appointment-interior.webp
   │  ├─ clinic-detail.webp
   │  ├─ care-moment.webp
   │  ├─ tooth-3d.webp
   │  └─ grain.png
   ├─ fonts/
   │  ├─ instrument-serif-regular.woff2
   │  ├─ instrument-serif-italic.woff2
   │  ├─ manrope-variable.woff2
   │  ├─ OFL-InstrumentSerif.txt
   │  └─ OFL-Manrope.txt
   ├─ icons/
   │  └─ favicon.svg
   └─ models/
      └─ README.md   (the tooth is generated procedurally; no model file required)
```

---

## Run locally

The page uses relative asset paths and CDN module imports. A local HTTP server is recommended so the video, module scripts, and fonts behave exactly as they will on GitHub Pages.

### Option A — Python

```bash
cd dental-clinic-demo
python -m http.server 8000
```

Open <http://localhost:8000>.

### Option B — Node

```bash
cd dental-clinic-demo
npx serve .
```

Open the URL printed by the tool.

> Opening `index.html` directly with `file://` may work for the layout, but some browsers restrict video seeking and ES module imports over `file://`. Use a local server for an accurate preview.

---

## Deploy to GitHub Pages

1. Create a GitHub repository and push the **contents of `dental-clinic-demo/`** to the repository root. Keep `index.html`, `.nojekyll`, and `assets/` together.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select the branch (usually `main`) and the folder `/ (root)`, then save.
5. Wait for the Pages build to finish and open the published URL.

The `.nojekyll` file prevents GitHub Pages from ignoring files or folders that begin with an underscore. All local asset references are relative, so the page also works from a project subpath such as:

```text
https://username.github.io/repository-name/
```

### CDN requirement

GSAP is loaded from jsDelivr for scroll choreography. If the CDN is blocked:

- the hero falls back to a static poster because ScrollTrigger is unavailable;
- scroll reveals fall back to visible content via `.no-gsap`.

To make the project fully offline, download `gsap.min.js` and `ScrollTrigger.min.js` into `assets/vendor/`, then update the script tags in `index.html`.

---

## Customizing for a real clinic

Before using this design for a real practice, replace or verify every placeholder:

- **Brand and contact details** — name, address, phone, email, hours, social URLs.
- **Dentist profile** — portrait, real name, qualifications, registration details, experience, and biography. The current portrait is a stock placeholder and is labelled as such.
- **Testimonials** — remove the sample copy or replace it with verified, permissioned reviews. Keep the disclosure if reviews are illustrative.
- **Before/after** — use consented, real clinical photography only with the appropriate permissions and regulatory review. The current comparison is an edited single stock photograph.
- **Treatment copy** — have a qualified clinician review all treatment descriptions, claims, and suitability statements.
- **Appointment form** — this demo intentionally does not submit or store data. Connect a real form only after adding a secure backend, privacy notice, consent, spam protection, and the required legal/regulatory disclosures.
- **Video and stills** — confirm you have the rights to use the supplied walkthrough footage and any extracted frames publicly.
- **Licensing and regulation** — dental advertising, health claims, patient privacy, and before/after imagery are regulated in many jurisdictions. Obtain professional review before launch.

---

## Asset credits

### Video and extracted stills

- Hero video and the stills extracted from it were supplied by the project owner for this demonstration. Confirm rights before public deployment.
- Poster, mobile poster, philosophy images, technology-treatment image, appointment background, and the optional `clinic-detail.webp` / `care-moment.webp` stills are frames extracted from that video.

### Stock photography

The following images were downloaded from Pexels and Unsplash, then cropped, colour-graded, and converted to WebP for this demo. Pexels and Unsplash licenses permit free use; attribution is appreciated.

- **Technology — digital scanning:** Pavel Danilyuk / Pexels — <https://www.pexels.com/photo/6812432/>
- **Technology — digital imaging:** Pexels photo 4687288 — <https://www.pexels.com/photo/4687288/>
- **Technology — modern diagnostics:** Pexels photo 6502041 — <https://www.pexels.com/photo/6502041/>
- **Smile comparison:** Pexels photo 3762453 — <https://www.pexels.com/photo/3762453/>
- **Dentist portrait (placeholder):** Unsplash photo `1651008376811-b90baee60c1f` — <https://images.unsplash.com/photo-1651008376811-b90baee60c1f>

The portrait is deliberately labelled **“Stock portrait — placeholder”** in the interface. It does not represent a real clinician associated with this fictional studio.

### Fonts

- **Instrument Serif** — SIL Open Font License 1.1. License: `assets/fonts/OFL-InstrumentSerif.txt`.
- **Manrope** — SIL Open Font License 1.1. License: `assets/fonts/OFL-Manrope.txt`.

### Libraries

- **GSAP 3.12.5 + ScrollTrigger** — loaded from jsDelivr under the standard no-charge license. No Club GreenSock plugins are used.

---

## Demo disclaimers

The interface labels the key limitations:

- “Portfolio demonstration — not a real dental practice.”
- “Stock portrait — placeholder.”
- “Sample testimonial — not a verified review.”
- “Illustrative simulation” on the before/after comparison.
- “3D illustration — not clinical imagery.”
- “Demonstration form. No information is transmitted, collected, or stored.”

The form has no `action`, no network request, no storage, and no backend. Clicking **Preview appointment request** only validates the fields in the browser and shows a local confirmation panel.

---

## Accessibility and performance notes

- Semantic landmarks, one `h1`, labelled sections, and a skip link.
- Mobile menu closes on Escape, traps focus while open, and restores focus to the trigger.
- Treatment tabs support click, arrow keys, Home, and End.
- The before/after slider is a native range input with a text description of the split.
- The 3D canvas is keyboard-focusable after initialization and supports left/right arrow rotation.
- `prefers-reduced-motion` disables the video scrub, ambient loop, GSAP reveals, CSS marquees, and idle 3D motion.
- `navigator.connection.saveData` and slow-2G connections receive the static poster.
- Video sources are loaded by JavaScript only when the appropriate mode is active; the hero starts with a poster and `preload="none"`.
- The 3D renderer is initialized lazily when the stage approaches the viewport, pauses when off-screen or when the tab is hidden, and is disposed on `pagehide`.
- Scroll seeking is coalesced through `requestAnimationFrame`; new targets replace old ones while a seek is in flight.
- Local fonts are preloaded; images are lazy-loaded below the fold; all images are WebP.

---

## Testing checklist

Tested in a Chromium-based desktop browser with local HTTP serving.

| Area | Result |
| --- | --- |
| Desktop 1920 / 1440 / 1366 | Layout, hero pin/scrub, nav, 3D, tabs, slider, carousel, form |
| Tablet 768 | Stacked layouts, mobile menu, touch interactions |
| Mobile 390 / 360 | Portrait hero fallback, single-column cards, form fields, overflow |
| Reduced motion | Poster hero, no scroll scrub, visible content, static 3D preview |
| No WebGL | SVG tooth fallback remains visible |
| CDN failure | `.no-gsap` content fallback; static hero poster |
| Keyboard | Skip link, menu focus trap, tabs, slider, 3D arrows, form |
| Console | No uncaught errors in the tested paths |

Known limitations:

- The page depends on the jsDelivr CDN for Three.js and GSAP.
- The hero scrub is intentionally desktop-only; mobile uses ambient playback and reduced-motion users receive a poster.
- The 3D tooth is a stylised illustration, not an anatomical or clinical model.
- The before/after image is a colour-graded simulation of one stock photograph, not a treatment outcome.
- The form is a front-end preview only and cannot book appointments.
- Safari/iOS video seeking behaviour varies by device and power state; the poster remains the fallback.

---

## License

The code and design are provided as a portfolio demonstration. Stock photography, fonts, libraries, and the supplied video retain their respective licenses and rights. Do not present the fictional clinic, credentials, testimonials, or clinical imagery as real.
