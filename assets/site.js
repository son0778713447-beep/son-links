import { profile } from './profile.js';

const PENDING_LABEL = 'Đang cập nhật';
const PENDING_MESSAGE = 'đang cập nhật';
const PLAY_LABEL = 'Phát nhạc';
const PAUSE_LABEL = 'Tạm dừng nhạc';
const SEEK_MAX = 1000;
const SKIP_SECONDS = 10;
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
  setText(root, '[data-audio-title]', profile.audio?.title);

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
  const rewindButton = player.querySelector('[data-rewind]');
  const forwardButton = player.querySelector('[data-forward]');
  const soundButton = document.querySelector('[data-audio-toggle]');
  const playIcon = playButton?.querySelector('[data-icon-play]');
  const pauseIcon = playButton?.querySelector('[data-icon-pause]');
  const toggleButtons = [soundButton, playButton].filter(Boolean);

  audio.src = profile.audio.src;
  audio.loop = profile.audio.loop === true;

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

  function syncPlayState() {
    const playing = !audio.paused;
    const label = playing ? PAUSE_LABEL : PLAY_LABEL;

    for (const button of toggleButtons) {
      button.setAttribute('aria-label', label);
      button.setAttribute('aria-pressed', String(playing));
      button.setAttribute('title', label);
    }

    if (playIcon) playIcon.toggleAttribute('hidden', playing);
    if (pauseIcon) pauseIcon.toggleAttribute('hidden', !playing);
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

  function seekTo(seconds) {
    const duration = knownDuration();
    if (duration <= 0) return;
    audio.currentTime = Math.min(duration, Math.max(0, seconds));
    syncTime();
  }

  for (const button of toggleButtons) {
    button.addEventListener('click', togglePlayback);
  }

  if (seek) {
    seek.addEventListener('input', () => {
      const duration = knownDuration();
      if (duration <= 0) return;
      audio.currentTime = (Number(seek.value) / SEEK_MAX) * duration;
      syncTime();
    });
  }

  if (rewindButton) {
    rewindButton.addEventListener('click', () => seekTo(audio.currentTime - SKIP_SECONDS));
  }

  if (forwardButton) {
    forwardButton.addEventListener('click', () => seekTo(audio.currentTime + SKIP_SECONDS));
  }

  audio.addEventListener('loadedmetadata', syncTime);
  audio.addEventListener('durationchange', syncTime);
  audio.addEventListener('timeupdate', syncTime);
  audio.addEventListener('play', syncPlayState);
  audio.addEventListener('pause', syncPlayState);
  audio.addEventListener('ended', syncPlayState);

  syncTime();
  syncPlayState();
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

function boot() {
  initProfile();
  initAudio();
  initMotionPreference();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
