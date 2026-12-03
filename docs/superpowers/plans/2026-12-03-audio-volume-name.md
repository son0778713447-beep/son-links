# Audio Autoplay, Volume Control and Vietnamese Font Fallback Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the music autoplay, turn the top-left sound button into a volume control, and fix the misplaced tilde in “Nguyễn”.

**Architecture:** Keep the static HTML/CSS/JS site and its existing audio/player code. Add a Vietnamese-only font fallback so Satoshi still renders Latin text, then extend `initAudio()` with autoplay, volume state and a disclosure panel. No framework, build step or dependency.

**Tech Stack:** HTML, CSS, ES modules, Node 24 content tests, Playwright for the manual browser audit.

**Spec:** `docs/superpowers/specs/2026-12-03-audio-volume-name-design.md`

## Global Constraints

- Project root: `E:\son-links`; branch `fix/audio-volume-name`; no deploy or push.
- Satoshi remains the primary font; Be Vietnam Pro is used only through the Vietnamese `unicode-range`.
- Audio must attempt autoplay on load, with a one-time `pointerdown`/`keydown` fallback when the browser blocks it.
- The top-left `.sound` button controls volume, not play/pause; the player play/pause button keeps its behavior.
- Volume range is `0–100`; default `80`; persisted in `localStorage` under `son-links-volume`.
- Volume `0` mutes; any value above `0` unmutes. Icons reflect muted/low/high.
- Keep pending social states, reduced-motion behavior, skip link, focus rings and the six-icon row.
- No fake statistics, no new dependencies, no deployment.

## Review Focus

- A browser may block autoplay with sound; the first pointer/key interaction (except the player play button) must start playback exactly once.
- The volume panel must fit at 320px, be keyboard operable, close on Escape and outside click, and not steal focus unexpectedly.
- The name and bio must not fall back to Segoe UI for `ễ`, `ờ`, `ơ`, `ư`; the tilde must sit correctly at 1440 and 390.
- Volume `0` must actually mute and show the muted icon; `50` and `100` must update audio volume and the label.
- Reduced motion must still stop the background and player cover without affecting audio volume/autoplay.

---

### Task 1: Vietnamese font fallback

**Files:**
- Create: `assets/fonts/be-vietnam-pro-400.woff2`
- Create: `assets/fonts/be-vietnam-pro-500.woff2`
- Create: `assets/fonts/be-vietnam-pro-600.woff2`
- Modify: `assets/styles.css`
- Modify: `tests/content.test.mjs`
- Modify: `README.md`
- Modify: `DESIGN.md`

**Interfaces:**
- Consumes: existing Satoshi `@font-face` and `body` font stack.
- Produces: `"Satoshi VN"` font family with the Vietnamese `unicode-range`; `body` stack `"Satoshi", "Satoshi VN", "Segoe UI", system-ui, sans-serif`.

- [ ] **Step 1: Add the failing font test**

In `tests/content.test.mjs`, add the three font files to the local-asset list and assert:

```js
assert.match(css, /@font-face[\s\S]*?font-family:\s*"Satoshi VN"/i);
assert.match(css, /url\("fonts\/be-vietnam-pro-400\.woff2"\)/i);
assert.match(css, /unicode-range:\s*U\+0102-0103/i);
assert.match(css, /font-family:\s*"Satoshi",\s*"Satoshi VN"/i);
```

Run: `npm test`

Expected: failure because the fonts and CSS do not exist yet.

- [ ] **Step 2: Restore the Vietnamese font files**

The old Be Vietnam Pro files are in commit `e1c1252`:

```powershell
cmd /c "git show e1c1252:assets/fonts/be-vietnam-pro-normal-400-f7ac1d.woff2 > assets\fonts\be-vietnam-pro-400.woff2"
cmd /c "git show e1c1252:assets/fonts/be-vietnam-pro-normal-500-707f65.woff2 > assets\fonts\be-vietnam-pro-500.woff2"
cmd /c "git show e1c1252:assets/fonts/be-vietnam-pro-normal-600-60f605.woff2 > assets\fonts\be-vietnam-pro-600.woff2"
```

Expected: three non-empty WOFF2 files, about 25–27 KB each.

- [ ] **Step 3: Add the `Satoshi VN` faces**

At the top of `assets/styles.css`, after the Satoshi face, add three `@font-face`
blocks for weights 400, 500 and 600. Each uses the matching file and:

```css
font-family: "Satoshi VN";
font-weight: 400; /* 500, 600 for the other two */
font-style: normal;
font-display: swap;
unicode-range: U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169,
  U+01A0-01B1, U+01AF-01B0, U+1EA0-1EF9, U+20AB;
```

Change the `body` stack to:

```css
font-family: "Satoshi", "Satoshi VN", "Segoe UI", system-ui, sans-serif;
```

- [ ] **Step 4: Run tests**

Run: `npm test`

Expected: pass.

- [ ] **Step 5: Verify the glyph fallback**

Open the page at 1440 and 390 and capture a close-up of `.name`. Confirm the `~`
over `ễ` is centered and that Chrome’s `CSS.getPlatformFontsForNode` reports Satoshi
for the Latin glyphs and Satoshi VN/Be Vietnam Pro for the Vietnamese glyphs, with
no Segoe UI glyphs in the name.

- [ ] **Step 6: Commit**

```powershell
git add assets/fonts/be-vietnam-pro-400.woff2 assets/fonts/be-vietnam-pro-500.woff2 assets/fonts/be-vietnam-pro-600.woff2 assets/styles.css tests/content.test.mjs README.md DESIGN.md
git commit -m "fix: add Vietnamese font fallback for diacritics"
```

---

### Task 2: Autoplay and top-left volume control

**Files:**
- Modify: `index.html`
- Modify: `assets/site.js`
- Modify: `assets/styles.css`
- Modify: `tests/content.test.mjs`
- Modify: `README.md`
- Modify: `DESIGN.md`

**Interfaces:**
- Consumes: `initAudio()`, `[data-audio]`, `[data-play]` and the existing `.sound` button.
- Produces: `[data-volume-toggle]`, `[data-volume-panel]`, `[data-volume]`, `[data-volume-value]`, `[data-icon-volume-muted|low|high]`; `audio.volume`/`audio.muted`; `localStorage['son-links-volume']`.

- [ ] **Step 1: Add the failing audio/volume test**

Update `tests/content.test.mjs`:

- Replace the `data-audio-toggle` assertion with `data-volume-toggle`, `data-volume-panel`, `data-volume` and `data-volume-value`.
- Replace `assert.doesNotMatch(html, /<audio[^>]+autoplay/)` with
  `assert.match(html, /<audio[^>]+\bautoplay\b/)`.
- Assert `aria-expanded="false"` and `aria-controls="volume-panel"` on the volume button.
- Assert the CSS contains `.volume-panel`, `.volume-range` and `.sound[aria-expanded="true"]`.
- Assert `site.js` contains `audio.volume`, `volumechange`, `localStorage`, `aria-expanded`, `pointerdown` and `audio.play()`.

Run: `npm test`

Expected: failure on the new assertions.

- [ ] **Step 2: Replace the topbar markup**

Wrap the sound button in a `.volume` control and add the panel:

```html
<div class="volume" data-volume-control>
  <button class="sound" type="button" data-volume-toggle
    aria-label="Điều chỉnh âm lượng" aria-expanded="false"
    aria-controls="volume-panel" title="Âm lượng: 80%">
    …three SVGs with data-icon-volume-high / low / muted…
  </button>
  <div class="volume-panel" id="volume-panel" data-volume-panel hidden>
    <label class="sr-only" for="volume-range">Âm lượng</label>
    <input class="volume-range" id="volume-range" type="range"
      data-volume min="0" max="100" step="1" value="80"
      aria-label="Âm lượng" aria-valuetext="80%" />
    <span class="volume-value" data-volume-value>80%</span>
  </div>
</div>
```

Add `autoplay` to `<audio data-audio preload="metadata" loop>`.

- [ ] **Step 3: Style the panel**

Add `.volume-panel` fixed below the button (`top: 85px; left: 15px`), same gradient,
border and radius as `.sound`; a 190px-wide flex row with a 2px range track and a
visible thumb; `.volume-value` at 13px. Replace `.sound[aria-pressed="true"]` with
`.sound[aria-expanded="true"]`. Keep the existing `.sound` 60×60 geometry.

- [ ] **Step 4: Implement volume and autoplay in `initAudio()`**

- Read stored volume from `localStorage['son-links-volume']`; default `0.8`; clamp
  to `0–1`; set `audio.volume` and `audio.muted = volume === 0`.
- `syncVolume()` updates the range value/progress/`aria-valuetext`, the percentage
  label, the button `title`, and the muted/low/high icon.
- Range `input` sets `audio.volume = value / 100`, `audio.muted = value === 0`,
  stores the value and calls `syncVolume()`.
- `volumechange` calls `syncVolume()`.
- Button click toggles `[data-volume-panel]`, sets `aria-expanded`, focuses the range
  on open; Escape closes and restores focus; outside pointerdown closes.
- Remove `soundButton` from the play/pause sync list; the player button remains the
  only play/pause toggle.
- Call `audio.play()` after setup. On rejection, arm one-time `pointerdown`/`keydown`
  listeners that retry playback, ignoring events on `[data-play]` so the player
  button still toggles correctly; disarm on success.
- Never call `play()` after the user has paused.

- [ ] **Step 5: Run tests**

Run: `npm test`

Expected: pass.

- [ ] **Step 6: Browser audit**

Start a fresh server and verify:

- With permissive autoplay, audio is playing on load and the player shows pause.
- With normal Chrome policy, the first click/keypress starts audio; clicking the
  player play button does not start-then-immediately-pause.
- Volume 0/50/100 changes `audio.volume`, the label and the icon; `0` mutes.
- Panel opens/closes by mouse, Enter/Space, Escape and outside click; range is
  keyboard operable.
- Player play/pause, seek, rewind/forward still work.
- 320/390/1440 have no horizontal overflow and no console errors.
- Reduced motion still stops the background and cover.

- [ ] **Step 7: Update docs and commit**

Update README/DESIGN for autoplay, the volume panel and the Vietnamese fallback.

```powershell
git add index.html assets/site.js assets/styles.css tests/content.test.mjs README.md DESIGN.md
git commit -m "feat: autoplay music and add volume control"
```

---

## Verification Checklist

- [ ] `npm test` passes.
- [ ] Name/bio use Satoshi VN fallback for Vietnamese glyphs; no Segoe UI in the name.
- [ ] Audio autoplays when allowed; first gesture starts it when blocked.
- [ ] Top-left button opens the volume panel; volume 0/50/100 works and persists.
- [ ] Player play/pause, seek and skip still work.
- [ ] 320/390/1440 no overflow; console clean.
- [ ] Reduced motion unchanged.
- [ ] No deploy or push.
