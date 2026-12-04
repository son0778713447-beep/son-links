# Name Sparkles, Tilde Alignment and Cursor Trail Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add five more twinkling stars to the name, centre the tilde in “Nguyễn”, and add a short star trail behind the custom cursor.

**Architecture:** The three Inter Vietnamese subset files are replaced with the official Inter v20 Vietnamese variable subset, fixing the tilde without changing the font alias. A static `.name-wrap`/`.name-stars` overlay adds 20 stars outside the hydrated h1. `initCursorTrail()` creates a fixed, pointer-events-none layer and spawns capped, self-removing star particles on fine-pointer movement.

**Tech Stack:** Static HTML/CSS/JS, Node's built-in test runner, Playwright audit.

**Spec:** `docs/superpowers/specs/2026-12-04-name-sparkles-cursor-design.md`

## Global Constraints

- No new npm dependencies.
- Keep the existing `"Satoshi VN", "Satoshi", "Segoe UI", system-ui, sans-serif` stack.
- Official Inter v20 Vietnamese subset SHA-256: `5C66F9E07E90C6D4AC4922CC68D60DE26C17B1858E677FB5E603FCE3952B3FF2`.
- Name stars: exactly 20, `aria-hidden="true"`, 5.1–6.4s staggered twinkle.
- Cursor trail: fine pointer only, 45ms throttle, maximum 24 particles, `z-index: 9000`, `pointer-events: none`.
- `prefers-reduced-motion: reduce` disables the star twinkle and the cursor trail.
- Keep 320/390/1440 free of horizontal overflow and layout shift.
- Do not reset the view counter.

## Review Focus

- The tilde is visually centred over `ễ` at the real name size, not just at large sizes. Canvas audit in Task 1.
- The stars survive `setText()` hydration and do not shift the name/card. Markup and Playwright check in Task 2.
- 20 stars do not cause horizontal overflow or overlap the avatar/bio at 320. Playwright check in Task 2.
- The cursor trail never blocks clicks and never exceeds 24 particles. Playwright check in Task 3.
- Reduced motion produces no twinkles and no trail particles. Playwright check in Task 3.

---

### Task 1: Replace the Vietnamese subset with the corrected official Inter font

**Files:**
- Modify: `assets/fonts/inter-vietnamese-400.woff2`
- Modify: `assets/fonts/inter-vietnamese-500.woff2`
- Modify: `assets/fonts/inter-vietnamese-600.woff2`
- Create: `assets/fonts/README.md`
- Test: `tests/content.test.mjs`

**Interfaces:**
- Produces: all three `inter-vietnamese-*.woff2` files are byte-identical to the official Inter v20 Vietnamese variable subset.
- Produces: `assets/fonts/README.md` documents the source, date and OFL license.

- [ ] **Step 1: Write the failing font hash test**

Add `createHash` to the Node imports in `tests/content.test.mjs`:

```js
import { createHash } from 'node:crypto';
```

Add this test near the other asset tests:

```js
test('Vietnamese fallback fonts use the corrected official Inter subset', async () => {
  const expected = '5c66f9e07e90c6d4ac4922cc68d60de26c17b1858e677fb5e603fce3952b3ff2';
  for (const weight of ['400', '500', '600']) {
    const bytes = await readFile(localFile(`assets/fonts/inter-vietnamese-${weight}.woff2`));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), expected);
  }
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test`
Expected: FAIL on the new font hash test because the current subset hashes differ.

- [ ] **Step 3: Replace the three files and document the source**

Copy the downloaded official Inter v20 Vietnamese subset over all three filenames (the file is a variable font and serves 400/500/600). Create `assets/fonts/README.md` with:

```markdown
# Fonts

- `satoshi.woff2` — Satoshi variable font, used for Latin.
- `inter-vietnamese-400.woff2`, `inter-vietnamese-500.woff2`,
  `inter-vietnamese-600.woff2` — official Inter v20 Vietnamese subset,
  downloaded from Google Fonts on 2026-12-04. Inter is licensed under the
  SIL Open Font License 1.1. The three files are identical because the
  subset is a variable font covering weights 100–900.
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test`
Expected: PASS, including the new hash test.

- [ ] **Step 5: Run the canvas tilde audit**

In a temporary Playwright script, render `ễ` at 220px with `font: 600 220px "Satoshi VN"` on a canvas. Scan the non-background pixel rows, group them into the tilde, circumflex and body bands, and compare the horizontal centre of the tilde band with the circumflex band. Expected: difference below 0.05em (11px at 220px). Also screenshot `Nguyễn` at 32.76px and confirm the tilde is centred.

- [ ] **Step 6: Commit**

```bash
git add assets/fonts/inter-vietnamese-400.woff2 assets/fonts/inter-vietnamese-500.woff2 assets/fonts/inter-vietnamese-600.woff2 assets/fonts/README.md tests/content.test.mjs
git commit -m "fix: centre the Vietnamese tilde with the official Inter subset"
```

---

### Task 2: Add 20 name stars in a static overlay

**Files:**
- Modify: `index.html:157-162`
- Modify: `assets/styles.css:570-590`
- Modify: `tests/content.test.mjs`
- Delete: `assets/sparkle.gif`

**Interfaces:**
- Produces: `.name-wrap` containing the existing `h1.name[data-profile-name]` and `.name-stars[aria-hidden="true"]`.
- Produces: exactly 20 `.name-star` spans; 4-point stars and `.dot` variants.
- Produces: `@keyframes name-twinkle` and `.name-star` positioning classes `n1`–`n20`.
- Removes: the `.name` `sparkle.gif` background and the unused asset.

- [ ] **Step 1: Write the failing assertions**

In `tests/content.test.mjs` update the intro/profile test and the CSS test to assert:

- `index.html` contains `class="name-wrap"`, `class="name-stars" aria-hidden="true"`, and exactly 20 occurrences of `class="name-star`.
- `styles.css` contains `.name-wrap`, `.name-stars`, `.name-star`, `@keyframes name-twinkle`, and a reduced-motion rule that hides `.name-star`.
- `styles.css` does not contain `sparkle.gif`, and `assets/sparkle.gif` no longer exists.

Run: `npm test`
Expected: FAIL on the new name-star assertions.

- [ ] **Step 2: Implement the markup**

Remove `background-image: url("sparkle.gif")` and `background-repeat: repeat` from `.name`, and delete `assets/sparkle.gif`.

Wrap the h1:

```html
<div class="name-wrap">
  <h1 class="name" id="profile-name" data-profile-name>Nguyễn Trường Sơn</h1>
  <span class="name-stars" aria-hidden="true">
    <!-- 20 spans: class="name-star n1" ... class="name-star dot n20" -->
  </span>
</div>
```

- [ ] **Step 3: Implement the CSS**

Add `.name-wrap { position: relative; width: fit-content; max-width: 100%; margin: 0 auto; }`, remove the h1's auto margins, and add `.name-stars { position: absolute; inset: 0; pointer-events: none; }`. Add `.name-star` base styles, `.name-star.dot::before { content: "·"; }`, `.name-star::before { content: "✦"; }`, the 20 position/delay classes, and `@keyframes name-twinkle` with a 5.1–6.4s cycle and roughly 26% visible time. Add `.name-star { animation: none; opacity: 0; }` to the reduced-motion block.

- [ ] **Step 4: Run the tests**

Run: `npm test`
Expected: PASS.

- [ ] **Step 5: Run the Playwright name audit**

At 320/390/1440, assert 20 stars, no horizontal overflow, no layout shift, the name remains one line, and stars stay inside the card/stage. Screenshot close-ups and inspect the tilde and star density. If a star clips, adjust its position class rather than the name size.

- [ ] **Step 6: Commit**

```bash
git add index.html assets/styles.css tests/content.test.mjs
git rm assets/sparkle.gif
git commit -m "feat: replace the name sparkle GIF with twenty twinkling stars"
```

---

### Task 3: Add the star cursor trail

**Files:**
- Modify: `assets/site.js` (add `initCursorTrail`, call it from `boot()`)
- Modify: `assets/styles.css` (trail layer and particle animation)
- Modify: `tests/content.test.mjs`

**Interfaces:**
- Produces: `initCursorTrail(): void`.
- Produces: `.cursor-trail[aria-hidden="true"]` fixed layer with `z-index: 9000`.
- Produces: `.cursor-trail-star` particles with a 750ms fade/lift/shrink animation.

- [ ] **Step 1: Write the failing assertions**

In `tests/content.test.mjs` assert:

- `site.js` exports `initCursorTrail` and calls it from `boot()`.
- The code uses `pointerType === 'mouse'`, `matchMedia('(prefers-reduced-motion: reduce)')`, a 45ms throttle and a maximum of 24 particles.
- `styles.css` defines `.cursor-trail`, `.cursor-trail-star`, `@keyframes cursor-trail-fade`, `z-index: 9000`, and `pointer-events: none`.

Run: `npm test`
Expected: FAIL on the new cursor-trail assertions.

- [ ] **Step 2: Implement `initCursorTrail`**

Create the fixed layer on first call, append it to `<body>`, and add a `pointermove` listener. Ignore non-mouse pointers and reduced motion. Throttle to one particle per 45ms; when the layer has 24 children, remove the oldest. Spawn a `span.cursor-trail-star` at the pointer with ±9px jitter, random 6–13px size, and `✦`/`✧`; remove it on `animationend`.

- [ ] **Step 3: Implement the CSS**

Add `.cursor-trail { position: fixed; inset: 0; z-index: 9000; overflow: hidden; pointer-events: none; }`, `.cursor-trail-star` with cyan/white text-shadow and `animation: cursor-trail-fade 750ms ease-out forwards`, and the keyframes fading opacity to 0 while lifting 10px and shrinking to 0.25. Add the trail to the reduced-motion rule.

- [ ] **Step 4: Run the tests**

Run: `npm test`
Expected: PASS.

- [ ] **Step 5: Run the Playwright cursor audit**

Move the mouse across the page; assert particles appear, the count never exceeds 24, all particles disappear after the animation, and clicks still work. With `reducedMotion: 'reduce'`, assert no particles. With a touch context, assert no particles. Check no horizontal overflow.

- [ ] **Step 6: Commit**

```bash
git add assets/site.js assets/styles.css tests/content.test.mjs
git commit -m "feat: add a star trail behind the custom cursor"
```

---

### Task 4: Docs, deploy and live audit

**Files:**
- Modify: `README.md`, `DESIGN.md`
- Test: `C:/Users/ADMIN/AppData/Local/Temp/opencode/pw/name-sparkles-live-audit.mjs` (not committed)

- [ ] **Step 1: Update the docs**

Document the 20 stars, the official Inter v20 subset and the star cursor trail. Mention the reduced-motion and fine-pointer constraints.

- [ ] **Step 2: Run the full test suite**

Run: `npm test`
Expected: all tests pass.

- [ ] **Step 3: Commit the docs**

```bash
git add README.md DESIGN.md
git commit -m "docs: describe the name stars and cursor trail"
```

- [ ] **Step 4: Push and wait for Pages**

Push `fix/audio-volume-name:main`, then poll the live HTML until it contains `name-stars` and the live CSS until it contains `cursor-trail`.

- [ ] **Step 5: Run the live audit**

With Abacus mocked, check 320/390/1440: 20 stars, centred tilde, no overflow, cursor particles on mouse move, none under reduced motion. Do not touch the real view counter.
