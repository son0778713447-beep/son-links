# Name sparkles, tilde alignment and cursor trail

## Intent

Finish the gentle sparkle effect on the profile name, fix the offset tilde in “Nguyễn”, and add a subtle star trail behind the custom cursor. The result should feel calm and match the existing cyan/sparkle language, not become a busy animation.

## Goals

- Name: 20 stars (up from 15), staggered twinkles around “Nguyễn Trường Sơn”, cyan/white, no shaking.
- Remove the old tiled `sparkle.gif` background so the 20 stars are the only sparkle around the name; the name keeps its glow and glow pulse.
- Tilde: the `~` over `ễ` sits centred over the circumflex at every size; Satoshi still draws the Latin letters.
- Cursor: a short trail of tiny stars follows the custom cursor on fine pointers, fades in under a second, and never blocks clicks.
- Keep the 320/390/1440 layouts unchanged; no horizontal overflow.
- Respect `prefers-reduced-motion: reduce` by disabling the star twinkle and the cursor trail.
- Keep the existing tests green and add regression coverage for the font fix, the 20 stars and the trail.

## Non-goals

- No new npm dependencies, canvas, backend or font CDN at runtime.
- No change to the cursor image (`assets/cursor.png`), audio, intro gate, socials, Discord status or view counter.
- No cursor trail on touch devices.
- No changes to other text effects or the overall card layout.

## Constraints

- Static HTML/CSS/JS on GitHub Pages.
- The name is hydrated with `setText()`; the stars must survive that hydration.
- The view counter must never be reset.
- The custom cursor is already applied under `@media (pointer: fine)`.

## Approaches

1. **Tilde fix**
   - Switch the whole name to Segoe UI: correct marks, but loses Satoshi’s geometry and is Windows-specific. Rejected.
   - Wrap only `ễ` in a Segoe UI span: correct marks, but brittle because `setText()` replaces the h1 content. Rejected.
   - Replace the three Inter Vietnamese subset files with the official Inter v20 Vietnamese variable subset, keeping the same filenames and `"Satoshi VN"` alias. **Chosen:** fixes the root cause, keeps Satoshi for Latin, and needs no markup or CSS changes.
2. **Name stars**
   - Keep 15 stars and rely on timing: not enough density; the user asked for more. Rejected.
   - Generate stars with JS/canvas: less markup, but no-JS loss and extra lifecycle code. Rejected.
   - Add a static `.name-stars` overlay with 20 spans next to the h1. **Chosen:** survives hydration, works without JS, and is easy to test.
3. **Cursor trail**
   - Glow dust: very subtle, but easy to miss. Rejected.
   - Comet ribbon: a continuous bright streak, heavier than the rest of the page. Rejected.
   - Tiny star particles that twinkle and fade. **Chosen:** matches the name stars and stays light.

## Design

### Name sparkles

- Wrap the existing h1 in `.name-wrap`; add a sibling `.name-stars[aria-hidden="true"]` containing 20 `.name-star` spans.
- Mix `✦` (4-point) and `·` (dot) stars, 7–17px, positioned around the name. Each star twinkles on a 5.1–6.4s cycle with a different delay; it is visible for roughly 26% of the cycle, so a few stars are always awake.
- `.name-wrap` is `position: relative; width: fit-content; margin: 0 auto;` and the h1 loses its auto margins. The stars are absolutely positioned and `pointer-events: none`.
- The old `background-image: url("sparkle.gif")` and its `background-repeat` are removed from `.name`; `assets/sparkle.gif` is deleted. The stars are the only sparkle around the name.
- Under reduced motion, `.name-star` gets `animation: none` and stays invisible.

### Tilde

- Replace `assets/fonts/inter-vietnamese-400.woff2`, `-500.woff2` and `-600.woff2` with the official Inter v20 Vietnamese subset (variable font, SHA-256 `5C66F9E07E90C6D4AC4922CC68D60DE26C17B1858E677FB5E603FCE3952B3FF2`).
- Source: `https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap`, Vietnamese subset URL. Add `assets/fonts/README.md` with the source, date and OFL note.
- Keep the existing three `@font-face` blocks and `unicode-range`; the same file can serve all three weights because it is variable.
- Verify with a canvas pixel audit: at 220px, the horizontal centre of the tilde band and the circumflex band must differ by less than 0.05em; inspect the name at 32.76px.

### Cursor trail

- Add `initCursorTrail()` to `assets/site.js`, called from `boot()`.
- It creates a fixed `.cursor-trail[aria-hidden="true"]` layer appended to `<body>`: `position: fixed; inset: 0; pointer-events: none; z-index: 9000; overflow: hidden`.
- On `pointermove` with `pointerType === 'mouse'`, when reduced motion is not requested, throttle to one particle per 45ms and cap the layer at 24 particles.
- Each particle is a `.cursor-trail-star` at `clientX/clientY` with ±9px jitter, a random 6–13px `✦`/`✧`, cyan/white text-shadow, and a 750ms CSS animation that fades, lifts and shrinks it. Remove it on `animationend`.
- The layer must not change `cursor.png` or intercept clicks.
- Under reduced motion, no particles are created and the CSS animation is disabled.

## Files

- `index.html`: `.name-wrap` and 20 `.name-star` spans.
- `assets/styles.css`: `.name-wrap`, `.name-stars`, `.name-star` positions/twinkle, reduced-motion rules, `.cursor-trail` and `.cursor-trail-star`; remove the old `sparkle.gif` background from `.name`.
- `assets/sparkle.gif`: deleted.
- `assets/site.js`: `initCursorTrail()` and the `boot()` call.
- `assets/fonts/inter-vietnamese-*.woff2`: official Inter v20 Vietnamese subset.
- `assets/fonts/README.md`: font source and license.
- `tests/content.test.mjs`: font hash, 20-star markup/CSS, cursor-trail JS/CSS assertions.
- `README.md`, `DESIGN.md`: describe the 20 stars, corrected tilde and cursor trail.

## Verification

- `npm test` green.
- Canvas tilde audit passes after the font replacement.
- Playwright at 320/390/1440: 20 stars, no overflow, no layout shift, tilde visually centred, no `sparkle.gif` background, and 4–12 stars visible at any moment.
- Playwright cursor audit: moving the mouse creates particles, the count never exceeds 24, particles disappear, reduced-motion creates none, touch does not create any.
- Deploy to `main`, wait for the Pages build, run the live audit with Abacus mocked. Do not reset the view counter.
