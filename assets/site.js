import { profile } from './profile.js';

const PENDING_LABEL = 'Đang cập nhật';
const PENDING_MESSAGE = 'đang cập nhật';
const PLAY_LABEL = 'Phát nhạc';
const PAUSE_LABEL = 'Tạm dừng nhạc';
const SEEK_MAX = 1000;
const VOLUME_KEY = 'son-links-volume';
const DEFAULT_VOLUME = 0.8;
const guardedControls = new WeakSet();

function setText(root, selector, value) {
  const element = root.querySelector(selector);
  if (element && typeof value === 'string') element.textContent = value;
}

function announce(message) {
  const status = document.querySelector('[data-social-status]');
  if (!status) return;
  status.textContent = '';
  requestAnimationFrame(() => {
    status.textContent = message;
  });
}

function guardPendingControl(control) {
  if (guardedControls.has(control)) return;
  guardedControls.add(control);

  const block = (event) => {
    if (!control.classList.contains('is-pending')) return;
    event.preventDefault();
    const label = control.getAttribute('aria-label') ?? 'Liên kết';
    announce(`${label} ${PENDING_MESSAGE}`);
  };

  control.addEventListener('click', block);
  control.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    block(event);
  });
}

function safeHref(value) {
  if (typeof value !== 'string') return '';
  const url = value.trim();
  if (!url) return '';
  if (/^(https?:|mailto:|tel:)/i.test(url)) return url;
  if (/^(\/|\.\/|\.\.\/|#)/.test(url)) return url;
  return '';
}

function applySocialState(control, social) {
  const url = safeHref(social.url);

  control.setAttribute('aria-label', social.label);
  guardPendingControl(control);

  if (url) {
    control.setAttribute('href', url);
    if (/^https?:\/\//i.test(url)) {
      control.setAttribute('target', '_blank');
      control.setAttribute('rel', 'noopener noreferrer');
    } else {
      control.removeAttribute('target');
      control.removeAttribute('rel');
    }
    control.removeAttribute('aria-disabled');
    control.removeAttribute('aria-description');
    control.removeAttribute('role');
    control.removeAttribute('tabindex');
    control.removeAttribute('title');
    control.classList.remove('is-pending');
    return;
  }

  control.removeAttribute('href');
  control.setAttribute('role', 'link');
  control.setAttribute('tabindex', '0');
  control.setAttribute('aria-disabled', 'true');
  control.setAttribute('aria-description', PENDING_LABEL);
  control.setAttribute('title', PENDING_LABEL);
  control.classList.add('is-pending');
}

export function initProfile() {
  const root = document.querySelector('[data-profile]');
  if (!root) return;

  setText(root, '[data-profile-name]', profile.name);
  setText(root, '[data-profile-bio]', profile.bio);
  setText(root, '[data-profile-location]', profile.location);
  setText(root, '[data-audio-title]', profile.audio?.tracks?.[0]?.title ?? '');

  const avatar = root.querySelector('[data-profile-avatar]');
  if (avatar) {
    avatar.src = profile.avatar;
    avatar.alt = `Ảnh đại diện của ${profile.name}`;
  }

  const cover = root.querySelector('[data-player-cover]');
  if (cover && profile.cover) {
    if (profile.cover.poster) cover.poster = profile.cover.poster;
    if (profile.cover.src && cover.getAttribute('src') !== profile.cover.src) {
      cover.src = profile.cover.src;
    }
  }

  const portfolio = root.querySelector('[data-profile-portfolio]');
  if (portfolio && profile.portfolioUrl) portfolio.href = profile.portfolioUrl;

  const socials = new Map(profile.socials.map((social) => [social.id, social]));
  for (const control of root.querySelectorAll('[data-social]')) {
    const social = socials.get(control.dataset.social);
    if (!social) continue;
    applySocialState(control, social);
  }

  const year = document.querySelector('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());
}

function readStoredVolume() {
  try {
    const stored = localStorage.getItem(VOLUME_KEY);
    if (stored === null || stored.trim() === '') return DEFAULT_VOLUME;
    const value = Number(stored);
    if (!Number.isFinite(value) || value < 0 || value > 1) return DEFAULT_VOLUME;
    return value;
  } catch {
    return DEFAULT_VOLUME;
  }
}

function storeVolume(value) {
  try {
    localStorage.setItem(VOLUME_KEY, String(value));
  } catch {
    // Storage can be unavailable; volume still applies for this session.
  }
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '--:--';
  const wholeSeconds = Math.floor(seconds);
  const minutes = Math.floor(wholeSeconds / 60);
  const remainder = wholeSeconds % 60;
  return `${minutes}:${String(remainder).padStart(2, '0')}`;
}

export function initAudio() {
  const audio = document.querySelector('[data-audio]');
  if (!audio) return;

  const player = audio.closest('[data-player]') ?? document;
  const seek = player.querySelector('[data-seek]');
  const currentTimeLabel = player.querySelector('[data-current-time]');
  const durationLabel = player.querySelector('[data-duration]');
  const playButton = player.querySelector('[data-play]');
  const prevButton = player.querySelector('[data-prev-track]');
  const nextButton = player.querySelector('[data-next-track]');
  const titleElement = player.querySelector('[data-audio-title]');
  const playIcon = playButton?.querySelector('[data-icon-play]');
  const pauseIcon = playButton?.querySelector('[data-icon-pause]');
  const volumeControl = document.querySelector('[data-volume-control]');
  const volumeToggle = document.querySelector('[data-volume-toggle]');
  const volumePanel = document.querySelector('[data-volume-panel]');
  const volumeRange = document.querySelector('[data-volume]');
  const volumeValueLabel = document.querySelector('[data-volume-value]');
  const mutedVolumeIcon = document.querySelector('[data-icon-volume-muted]');
  const lowVolumeIcon = document.querySelector('[data-icon-volume-low]');
  const highVolumeIcon = document.querySelector('[data-icon-volume-high]');

  // ---- Playlist ----
  const tracks = Array.isArray(profile.audio?.tracks) && profile.audio.tracks.length
    ? profile.audio.tracks
    : [{ src: profile.audio?.src, title: profile.audio?.title, artist: profile.audio?.artist, lang: profile.audio?.lang }].filter((track) => track.src);
  let trackIndex = 0;

  // JS owns looping: a single-track playlist loops; a multi-track playlist wraps via `ended`.
  audio.loop = tracks.length === 1 && profile.audio?.loop !== false;

  // Restore volume before any playback attempt; 0 means muted.
  audio.volume = readStoredVolume();
  audio.muted = audio.volume === 0;

  function knownDuration() {
    return Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;
  }

  function syncTime() {
    const duration = knownDuration();
    const ratio = duration > 0 ? Math.min(1, Math.max(0, audio.currentTime / duration)) : 0;
    const currentText = formatTime(audio.currentTime);
    const durationText = duration > 0 ? formatTime(duration) : '--:--';

    if (currentTimeLabel) currentTimeLabel.textContent = currentText;
    if (durationLabel) durationLabel.textContent = durationText;

    if (seek) {
      seek.value = String(Math.round(ratio * SEEK_MAX));
      seek.style.setProperty('--seek-progress', `${(ratio * 100).toFixed(2)}%`);
      seek.setAttribute('aria-valuetext', `${currentText} / ${durationText}`);
      seek.disabled = duration <= 0;
    }
  }

  function syncVolume() {
    const volume = audio.muted ? 0 : audio.volume;
    const percent = Math.round(Math.min(1, Math.max(0, volume)) * 100);
    const muted = percent === 0;
    const low = !muted && percent < 50;

    if (volumeRange) {
      volumeRange.value = String(percent);
      volumeRange.style.setProperty('--volume-progress', `${percent}%`);
      volumeRange.setAttribute('aria-valuetext', `${percent}%`);
    }

    if (volumeValueLabel) volumeValueLabel.textContent = `${percent}%`;
    if (volumeToggle) volumeToggle.setAttribute('title', `Âm lượng: ${percent}%`);
    if (mutedVolumeIcon) mutedVolumeIcon.toggleAttribute('hidden', !muted);
    if (lowVolumeIcon) lowVolumeIcon.toggleAttribute('hidden', !low);
    if (highVolumeIcon) highVolumeIcon.toggleAttribute('hidden', muted || low);
  }

  function setVolumePanelOpen(open) {
    if (!volumePanel || !volumeToggle) return;
    volumePanel.hidden = !open;
    volumeToggle.setAttribute('aria-expanded', String(open));
  }

  function syncPlayState() {
    const playing = !audio.paused;
    const label = playing ? PAUSE_LABEL : PLAY_LABEL;

    if (playButton) {
      playButton.setAttribute('aria-label', label);
      playButton.setAttribute('aria-pressed', String(playing));
      playButton.setAttribute('title', label);
    }

    if (playIcon) playIcon.toggleAttribute('hidden', playing);
    if (pauseIcon) pauseIcon.toggleAttribute('hidden', !playing);
    if (playing) disarmAutoplayUnlock();
  }

  function trackLabel(track) {
    return track.artist ? `${track.title} · ${track.artist}` : track.title;
  }

  function loadTrack(index, { play = false } = {}) {
    if (!tracks.length) return;

    // wrap index into 0..tracks.length - 1
    const length = tracks.length;
    trackIndex = ((index % length) + length) % length;

    const track = tracks[trackIndex];

    audio.src = track.src;
    audio.load();

    if (titleElement) {
      titleElement.textContent = trackLabel(track);
      titleElement.lang = track.lang ?? '';
    }

    // reset timeline for the fresh track
    if (seek) {
      seek.value = 0;
      seek.disabled = true;
    }
    if (currentTimeLabel) currentTimeLabel.textContent = '0:00';
    if (durationLabel) durationLabel.textContent = '--:--';

    syncTime();
    syncPlayState();

    if (play) audio.play().catch(() => {});
  }

  // ---- Media error recovery: skip a broken track, but never loop forever ----
  let gateOpen = false;
  let consecutiveTrackErrors = 0;

  audio.addEventListener('error', () => {
    if (!audio.error || !tracks.length) return;

    disarmAutoplayUnlock();
    syncPlayState();

    consecutiveTrackErrors += 1;
    if (consecutiveTrackErrors >= tracks.length) {
      // Every track failed in one pass; stop and leave the player paused.
      consecutiveTrackErrors = 0;
      return;
    }

    // Do not start playback behind the intro gate; after it closes, play.
    loadTrack(trackIndex + 1, { play: !gateOpen });
  });

  // ---- Autoplay with one-time gesture fallback ----
  let autoplayArmed = false;

  function armAutoplayUnlock() {
    if (autoplayArmed) return;
    autoplayArmed = true;
    document.addEventListener('pointerdown', unlockAutoplay, { capture: true });
    document.addEventListener('keydown', unlockAutoplay, { capture: true });
  }

  function disarmAutoplayUnlock() {
    if (!autoplayArmed) return;
    autoplayArmed = false;
    document.removeEventListener('pointerdown', unlockAutoplay, { capture: true });
    document.removeEventListener('keydown', unlockAutoplay, { capture: true });
  }

  function unlockAutoplay(event) {
    const target = event.target;
    if (target instanceof Element && target.closest('[data-play]')) {
      // The player button toggles play/pause itself; don't fight it.
      disarmAutoplayUnlock();
      return;
    }

    if (audio.error) {
      disarmAutoplayUnlock();
      return;
    }

    let playback;
    try {
      playback = audio.play();
    } catch {
      return; // Keep the listeners armed for the next gesture.
    }

    if (playback && typeof playback.then === 'function') {
      playback.then(() => disarmAutoplayUnlock()).catch(() => {});
    } else {
      disarmAutoplayUnlock();
    }
  }

  function isAutoplayBlocked(error) {
    return error?.name === 'NotAllowedError';
  }

  function attemptAutoplay() {
    let playback;
    try {
      playback = audio.play();
    } catch (error) {
      if (isAutoplayBlocked(error)) armAutoplayUnlock();
      return;
    }

    if (playback && typeof playback.catch === 'function') {
      playback.catch((error) => {
        if (isAutoplayBlocked(error)) armAutoplayUnlock();
      });
    }
  }

  async function togglePlayback() {
    if (audio.paused) {
      try {
        await audio.play();
      } catch {
        // A blocked play() leaves the controls in the paused state below.
      }
    } else {
      audio.pause();
    }
    syncPlayState();
  }

  if (playButton) {
    playButton.addEventListener('click', togglePlayback);
  }

  if (volumeRange) {
    volumeRange.addEventListener('input', () => {
      const value = Math.min(100, Math.max(0, Number(volumeRange.value)));
      audio.volume = value / 100;
      audio.muted = value === 0;
      storeVolume(audio.volume);
      syncVolume();
    });
  }

  if (volumeToggle && volumePanel) {
    volumeToggle.addEventListener('click', () => {
      const willOpen = volumePanel.hidden;
      setVolumePanelOpen(willOpen);
      if (willOpen && volumeRange) volumeRange.focus();
    });
  }

  if (volumeControl) {
    volumeControl.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || !volumePanel || volumePanel.hidden) return;
      event.preventDefault();
      event.stopPropagation();
      setVolumePanelOpen(false);
      if (volumeToggle) volumeToggle.focus();
    });

    volumeControl.addEventListener('focusout', (event) => {
      const next = event.relatedTarget;
      if (next instanceof Node && volumeControl.contains(next)) return;
      setVolumePanelOpen(false);
    });
  }

  document.addEventListener('pointerdown', (event) => {
    if (!volumePanel || volumePanel.hidden) return;
    const target = event.target;
    if (target instanceof Node && volumeControl && volumeControl.contains(target)) return;
    setVolumePanelOpen(false);
  });

  if (seek) {
    seek.addEventListener('input', () => {
      const duration = knownDuration();
      if (duration <= 0) return;
      audio.currentTime = (Number(seek.value) / SEEK_MAX) * duration;
      syncTime();
    });
  }

  // previous / next track (wrap around); no ±10s skip
  prevButton?.addEventListener('click', () => loadTrack(trackIndex - 1, { play: true }));
  nextButton?.addEventListener('click', () => loadTrack(trackIndex + 1, { play: true }));

  audio.addEventListener('loadedmetadata', () => {
    consecutiveTrackErrors = 0;
    syncTime();
  });
  audio.addEventListener('durationchange', syncTime);
  audio.addEventListener('timeupdate', syncTime);
  audio.addEventListener('play', syncPlayState);
  audio.addEventListener('pause', syncPlayState);
  audio.addEventListener('ended', syncPlayState);
  audio.addEventListener('volumechange', syncVolume);

  // auto-advance to the next track when one finishes (wraps last -> first)
  audio.addEventListener('ended', () => {
    if (tracks.length > 1) loadTrack(trackIndex + 1, { play: true });
  });

  // initial track; must have a source before the intro gate / autoplay runs
  loadTrack(0);

  setVolumePanelOpen(false);
  syncTime();
  syncVolume();
  syncPlayState();

  // ---- Cute full-screen intro gate (also unlocks autoplay) ----
  const intro = document.querySelector('[data-intro]');
  let introDismissed = false;

  function focusMain() {
    const main = document.querySelector('main');
    if (!main) return;
    try { main.focus({ preventScroll: true }); } catch { main.focus(); }
  }

  function dismissIntro() {
    if (!intro || introDismissed) return;
    introDismissed = true;
    gateOpen = false;

    // `audio.play()` inside the real user gesture.
    attemptAutoplay();

    intro.classList.add('is-leaving');
    window.setTimeout(() => {
      try { intro.close(); } catch { intro.removeAttribute('open'); }
      focusMain();
    }, 220);
  }

  let introShown = false;
  if (intro) {
    try {
      intro.showModal();
      introShown = true;
    } catch {
      introShown = false;
    }
  }

  if (introShown) {
    gateOpen = true;
    intro.addEventListener('click', dismissIntro);
    intro.addEventListener('cancel', (event) => {
      event.preventDefault();
      dismissIntro();
    });
    intro.addEventListener('keydown', (event) => {
      // Escape safety net (native `cancel` also fires; dismissal is guarded).
      if (event.key === 'Escape') {
        event.preventDefault();
        dismissIntro();
      }
    });
    // Gate is the user gesture; don't autoplay behind it.
  } else {
    // No gate (or `showModal` unavailable): keep existing autoplay behavior.
    attemptAutoplay();
  }
}

export function initMotionPreference() {
  const videos = [
    document.querySelector('.backdrop-video'),
    document.querySelector('[data-player-cover]'),
  ].filter(Boolean);
  if (!videos.length) return;

  const media = matchMedia('(prefers-reduced-motion: reduce)');

  for (const video of videos) {
    const source = video.getAttribute('src');

    function playVideo() {
      if (media.matches) return;
      const playback = video.play();
      if (playback && typeof playback.catch === 'function') playback.catch(() => {});
    }

    function syncVideo() {
      if (media.matches) {
        video.pause();
        video.removeAttribute('src');
        video.load();
        return;
      }

      if (source && !video.getAttribute('src')) {
        video.setAttribute('src', source);
        video.load();
      }

      playVideo();
    }

    video.addEventListener('canplay', playVideo);
    media.addEventListener('change', syncVideo);
    syncVideo();
  }
}

const TRAIL_INTERVAL = 45;
const TRAIL_MAX = 24;
const TRAIL_JITTER = 9;
const TRAIL_MIN_SIZE = 6;
const TRAIL_MAX_SIZE = 13;

export function initCursorTrail() {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches) return;

  let layer = document.querySelector('.cursor-trail');
  if (!layer) {
    layer = document.createElement('div');
    layer.className = 'cursor-trail';
    layer.setAttribute('aria-hidden', 'true');
    document.body.append(layer);
  }

  let last = 0;

  document.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType !== 'mouse') return;
      if (motion.matches) return;

      const now = performance.now();
      if (now - last < TRAIL_INTERVAL) return;
      last = now;

      if (layer.childElementCount >= TRAIL_MAX) layer.firstElementChild?.remove();

      const star = document.createElement('span');
      star.className = 'cursor-trail-star';
      star.textContent = Math.random() > 0.4 ? '✦' : '✧';
      star.style.left = `${event.clientX + (Math.random() * TRAIL_JITTER * 2 - TRAIL_JITTER)}px`;
      star.style.top = `${event.clientY + (Math.random() * TRAIL_JITTER * 2 - TRAIL_JITTER)}px`;
      star.style.fontSize = `${TRAIL_MIN_SIZE + Math.random() * (TRAIL_MAX_SIZE - TRAIL_MIN_SIZE)}px`;
      layer.append(star);
      star.addEventListener('animationend', () => star.remove(), { once: true });
    },
    { passive: true },
  );
}

const DISCORD_POLL_MS = 30000;
const DISCORD_TIMEOUT_MS = 5000;
const DISCORD_URL = `https://api.lanyard.rest/v1/users/${profile.discordId}`;

const DISCORD_STATUSES = {
  'online': { className: 'is-online', label: 'Đang hoạt động' },
  'idle': { className: 'is-idle', label: 'Đang chờ' },
  'dnd': { className: 'is-dnd', label: 'Không làm phiền' },
  'offline': { className: 'is-offline', label: 'Ngoại tuyến' },
  'streaming': { className: 'is-streaming', label: 'Đang phát trực tiếp' },
};

const DISCORD_BASE_STATUSES = new Set(['online', 'idle', 'dnd', 'offline']);

export function resolveDiscordStatus(data) {
  if (!data || typeof data !== 'object') return null;

  const activities = Array.isArray(data.activities) ? data.activities : [];
  if (activities.some((activity) => activity?.type === 1)) return DISCORD_STATUSES.streaming;

  const baseStatus = data.discord_status;
  return DISCORD_BASE_STATUSES.has(baseStatus) ? DISCORD_STATUSES[baseStatus] : null;
}

export function initDiscordStatus() {
  const status = document.querySelector('[data-avatar-status]');
  if (!status) return;

  const classNames = Object.values(DISCORD_STATUSES).map((value) => value.className);
  let inFlight = false;

  function apply(state) {
    for (const className of classNames) {
      status.classList.toggle(className, state ? state.className === className : false);
    }

    if (!state) {
      status.hidden = true;
      status.removeAttribute('title');
      status.setAttribute('aria-label', 'Đang cập nhật trạng thái Discord');
      return;
    }

    status.hidden = false;
    const label = `Discord: ${state.label}`;
    status.setAttribute('aria-label', label);
    status.setAttribute('title', label);
  }

  async function refresh() {
    if (inFlight || document.visibilityState === 'hidden') return;
    inFlight = true;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), DISCORD_TIMEOUT_MS);

    try {
      const response = await fetch(DISCORD_URL, {
        cache: 'no-store',
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });
      if (!response.ok) throw new Error(`Lanyard responded ${response.status}`);

      const payload = await response.json();
      const data = payload && payload.success === true ? payload.data : null;
      const definition = resolveDiscordStatus(data);
      if (!definition) throw new Error('Lanyard returned an invalid presence');

      apply(definition);
    } catch {
      // Leave the dot hidden; never show a fake presence.
      apply(null);
    } finally {
      clearTimeout(timeout);
      inFlight = false;
    }
  }

  apply(null);
  refresh();
  setInterval(refresh, DISCORD_POLL_MS);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') refresh();
  });
}

const VIEWS_URL = 'https://abacus.jasoncameron.dev/hit/son-links-nts/visits-2026';
const VIEWS_TIMEOUT_MS = 5000;

export async function initViews() {
  const container = document.querySelector('[data-views]');
  const countElement = document.querySelector('[data-view-count]');
  if (!container || !countElement) return;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), VIEWS_TIMEOUT_MS);

  try {
    const response = await fetch(VIEWS_URL, {
      cache: 'no-store',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`Abacus responded ${response.status}`);

    const data = await response.json();
    const value = data && typeof data === 'object' ? data.value : undefined;
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
      throw new Error('Abacus returned an invalid value');
    }

    const formatted = new Intl.NumberFormat('vi-VN').format(value);
    countElement.textContent = formatted;
    container.removeAttribute('hidden');
    container.setAttribute('aria-label', `Lượt xem: ${formatted}`);
    container.setAttribute('title', `Lượt xem: ${formatted}`);
  } catch {
    // Leave the counter hidden; never show a fake number.
  } finally {
    clearTimeout(timeout);
  }
}

function boot() {
  initProfile();
  initAudio();
  initMotionPreference();
  initCursorTrail();
  initDiscordStatus();
  initViews();
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
}
