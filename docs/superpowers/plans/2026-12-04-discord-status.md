# Discord Presence Status Dot Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a live Discord presence dot to the profile avatar, with Discord's five status icons, using Lanyard.

**Architecture:** `profile.js` owns the Discord ID and social URL. `index.html` contains a hidden status span inside `.avatar`. `styles.css` draws the 24px ring and five 18px icons. `site.js` polls Lanyard every 30s, maps the presence to a status, and toggles the dot; any failure hides it.

**Tech Stack:** Static HTML/CSS/JS, Node's built-in test runner, Playwright audit, Lanyard REST.

**Spec:** `docs/superpowers/specs/2026-12-04-discord-status-design.md`

## Global Constraints

- No new npm dependencies.
- Discord ID: `1124362061523193906` (username `sunsunn4924`).
- Poll every 30s; hide the dot on any failure.
- Colors: online `#45a366`, idle `#ffc04e`, dnd `#da3e44`, streaming `#9147ff`, offline `#84858d`.
- Do not reset the view counter.
- Keep the 320/390/1440 layout unchanged.

## Review Focus

- Lanyard 404/network/timeout/invalid JSON: dot hidden, never a fake status. Test in Task 3.
- Unknown `discord_status`: hidden. Test in Task 3.
- Streaming activity (`type === 1`) overrides the base status. Test in Task 3.
- Tab hidden: no request; visible again: immediate refresh. Test in Task 3.
- Dot does not overlap the decoration/title or cause overflow at 320/390/1440. Test in Task 3.

---

### Task 1: Profile source of truth + avatar markup + status CSS

**Files:**
- Modify: `assets/profile.js:54-62`
- Modify: `index.html:129-146`
- Modify: `assets/styles.css:473-496`
- Test: `tests/content.test.mjs`

**Interfaces:**
- Produces: `profile.discordId: string` = `'1124362061523193906'`.
- Produces: `.avatar-status[data-avatar-status]` with child `.avatar-status-dot`.
- Produces: classes `is-online`, `is-idle`, `is-dnd`, `is-streaming`, `is-offline`.

- [ ] **Step 1: Write the failing assertions**

In `tests/content.test.mjs` add assertions for:
- `profile.discordId === '1124362061523193906'`.
- The Discord social URL is `https://discord.com/users/1124362061523193906`.
- `.avatar` contains `[data-avatar-status]`, initially `hidden`, with `role="img"` and an `aria-label`.
- CSS defines `.avatar-status`, `.avatar-status-dot`, all five `is-*` classes, the five color values, a 24px outer size, an 18px inner size, and `.avatar-status[hidden] { display: none; }`.

Run: `npm test`
Expected: FAIL on the new assertions.

- [ ] **Step 2: Implement the profile, markup and CSS**

- In `profile.js`, add `const discordId = '1124362061523193906';`, export it as `discordId`, and build the Discord social URL from it.
- In `index.html`, add the status span after `.avatar-decoration`:

```html
<span class="avatar-status" data-avatar-status hidden role="img" aria-label="Đang cập nhật trạng thái Discord">
  <span class="avatar-status-dot" aria-hidden="true"></span>
</span>
```

- In `styles.css`, add the dot styles: outer 24px grid centered, `right: 1px; bottom: 1px; z-index: 10000; background: var(--status-ring);`, inner 18px circle; the five variants; idle crescent, dnd bar, streaming play triangle, offline hollow ring; and `.avatar-status[hidden] { display: none; }`.
- Sample the card background at the dot position for `--status-ring`; start with `#0b1020` and verify visually in Task 3.

- [ ] **Step 3: Run the tests**

Run: `npm test`
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add assets/profile.js index.html assets/styles.css tests/content.test.mjs
git commit -m "feat: add the avatar status dot shell"
```

---

### Task 2: Lanyard polling, mapping and accessibility

**Files:**
- Modify: `assets/site.js` (add `initDiscordStatus`, call it from `boot`)
- Test: `tests/content.test.mjs`

**Interfaces:**
- Consumes: `profile.discordId`, `[data-avatar-status]`.
- Produces: `initDiscordStatus(): void`.
- Produces: `const DISCORD_POLL_MS = 30000`.

- [ ] **Step 1: Write the failing assertions**

In `tests/content.test.mjs` add assertions for:
- `site.js` exports `initDiscordStatus` and calls it from `boot()`.
- The Lanyard URL uses `profile.discordId`.
- The poll interval is `30000`.
- The code handles `visibilitychange`, `hidden`, `AbortController`, and `activities` with `type === 1`.
- The labels are `Đang hoạt động`, `Đang chờ`, `Không làm phiền`, `Đang phát trực tiếp`, `Ngoại tuyến`.

Run: `npm test`
Expected: FAIL on the new assertions.

- [ ] **Step 2: Implement `initDiscordStatus`**

- Fetch `https://api.lanyard.rest/v1/users/${profile.discordId}` with `cache: 'no-store'`, `Accept: application/json`, and a 5s `AbortController`.
- Skip while `document.visibilityState === 'hidden'`; refresh immediately on visible; avoid overlapping requests.
- Map `streaming` first when `activities` contains `type === 1`, then `online` / `idle` / `dnd` / `offline`. Any HTTP error, network error, timeout or invalid payload hides the dot.
- On success, remove `hidden`, set the status class, `aria-label` and `title`; on failure, set `hidden`.
- Call `initDiscordStatus()` from `boot()`.

- [ ] **Step 3: Run the tests**

Run: `npm test`
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add assets/site.js tests/content.test.mjs
git commit -m "feat: show live Discord presence on the avatar"
```

---

### Task 3: Browser audit, docs and deploy

**Files:**
- Test: `C:/Users/ADMIN/AppData/Local/Temp/opencode/pw/discord-status-audit.mjs` (not committed)
- Modify: `README.md`, `DESIGN.md`
- No product code expected unless the audit finds a visual bug.

- [ ] **Step 1: Write the Playwright audit**

Mock Lanyard responses for all five statuses; assert class, label, 24/18px geometry, `hidden` on 404/network/invalid/unknown, a poll update after 30s, the real Lanyard ID visible, and no overlap/overflow at 320/390/1440. Save close-up screenshots and inspect them.

- [ ] **Step 2: Run the audit**

Run: `node discord-status-audit.mjs`
Expected: all checks pass, screenshots show the dot at the bottom-right with no layout shift. Fix any issue and rerun `npm test`.

- [ ] **Step 3: Update the docs**

Add the ID, Lanyard source, polling, colors/shapes, fallback and privacy note to `README.md` and `DESIGN.md`.

- [ ] **Step 4: Commit, deploy and verify live**

```bash
git add README.md DESIGN.md
git commit -m "docs: describe the Discord presence dot"
git push origin fix/audio-volume-name:main
```

Wait for the GitHub Pages build, run the live audit, and do **not** reset the view counter.
