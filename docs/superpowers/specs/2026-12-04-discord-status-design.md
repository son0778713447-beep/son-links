# Discord presence status dot on the avatar

## Intent

Show Sơn's live Discord presence as a small status indicator on the profile avatar, visually matching Discord's own status icons. The dot updates automatically and never shows a fake status.

## Goals

- Show `online`, `idle`, `dnd`, `offline`/invisible and `streaming`.
- Match Discord's icon shapes and colors; sit at the bottom-right of the 118px avatar.
- Update from Lanyard without a backend; poll every 30s, refresh when the tab becomes visible.
- Hide the dot on 404/network/invalid data instead of showing a wrong status.
- Accessible Vietnamese label and tooltip.
- Keep the layout at 320/390/1440 unchanged.

## Non-goals

- No Spotify song text, custom status text or mobile phone glyph.
- No bot, OAuth, backend or new npm dependency.
- No changes to the view counter, audio, playlist, socials or intro.

## Constraints

- Static site on GitHub Pages; Lanyard REST is the only presence source.
- Lanyard monitors Discord ID `1124362061523193906` (verified online, username `sunsunn4924`).
- The old Discord social link points to `656866942581473280` (`nhan_neee`), not Sơn's current account. Update it to the current ID in this change.
- Lanyard presence is public by design.

## Approaches

1. **REST polling every 30s (chosen).** Simple, no reconnect logic, two requests per minute; the dot can be up to 30s stale.
2. **Lanyard WebSocket.** Instant updates, but heartbeat/reconnect/fallback complexity is not justified for one dot.
3. **Discord widget or custom bot/backend.** Needs a guild, bot token and hosting; ruled out by the static site.

## Design

### Markup and position

Inside `.avatar`, after `.avatar-decoration`:

```html
<span class="avatar-status" data-avatar-status hidden role="img" aria-label="Đang cập nhật trạng thái Discord">
  <span class="avatar-status-dot" aria-hidden="true"></span>
</span>
```

- Absolute `right: 1px; bottom: 1px`; outer 24px ring, inner 18px icon. User confirmed the position is the bottom-right corner, matching the reference screenshot (roughly 4–5 o'clock, overlapping the avatar edge).
- Outer ring uses a `--status-ring` color sampled from the card background; `z-index` above the decoration's `9999`.
- `.avatar-status[hidden] { display: none; }` so the `hidden` attribute wins over `display: grid`.

### Statuses

| State | Color | Shape |
| --- | --- | --- |
| online | `#45a366` | solid circle |
| idle | `#ffc04e` | crescent (ring-color cutout at top-right) |
| dnd | `#da3e44` | circle with a horizontal ring-color bar |
| streaming | `#9147ff` | purple circle with a white play triangle |
| offline / invisible | `#84858d` | hollow ring |

Labels: `Đang hoạt động`, `Đang chờ`, `Không làm phiền`, `Đang phát trực tiếp`, `Ngoại tuyến`.

### Data and lifecycle

- `profile.discordId = '1124362061523193906'`; the Discord social URL is built from it.
- `GET https://api.lanyard.rest/v1/users/${profile.discordId}` every 30s with `cache: 'no-store'`, `Accept: application/json`, and a 5s `AbortController` timeout.
- Skip the request while `document.visibilityState === 'hidden'`; refresh immediately on `visibilitychange` to visible.
- No overlapping requests.
- Mapping: `streaming` if `activities` contains `type === 1`; otherwise `discord_status` must be one of `online`, `idle`, `dnd`, `offline`. Any HTTP error, network error, timeout or invalid payload hides the dot.
- On success, remove `hidden`, set the status class, `aria-label` and `title`.

### Files

- `index.html`: status markup.
- `assets/styles.css`: dot, ring, five variants, hidden rule.
- `assets/profile.js`: `discordId`, corrected Discord URL.
- `assets/site.js`: `initDiscordStatus()`, mapping, polling, labels.
- `tests/content.test.mjs`: markup/CSS/JS/profile assertions.
- `README.md`, `DESIGN.md`: data source, statuses, fallback, privacy note.

### Verification

- `npm test` green.
- Playwright with mocked Lanyard responses: all five states render with the right class/label/geometry; 404/network failure hides the dot; a mocked status change updates after one poll; the real Lanyard ID renders a visible valid state.
- Screenshots at 320/390/1440; no avatar/layout shift, no overlap with the decoration or title.
- Reduced motion unaffected.
- Deploy to `main`, wait for the Pages build, run the live audit. Do not reset the view counter.

## Open decisions settled

- Use current Discord web colors (`#45a366`, `#ffc04e`, `#da3e44`, `#9147ff`, `#84858d`).
- Skip the mobile phone glyph; the dot shows the normal status icon on mobile.
- Correct the Discord social link to the current account.
