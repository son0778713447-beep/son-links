import { profile } from './profile.js';

const PENDING_LABEL = 'Đang cập nhật';
const PENDING_MESSAGE = 'đang cập nhật';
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

function applySocialState(control, social) {
  const url = typeof social.url === 'string' ? social.url.trim() : '';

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
  setText(root, '[data-profile-role]', profile.role);
  setText(root, '[data-profile-bio]', profile.bio);
  setText(root, '[data-profile-location]', profile.location);
  setText(root, '[data-audio-title]', profile.audio?.title);
  setText(root, '[data-audio-artist]', profile.audio?.artist);

  const avatar = root.querySelector('[data-profile-avatar]');
  if (avatar) {
    avatar.src = profile.avatar;
    avatar.alt = `Ảnh đại diện tạm của ${profile.name}`;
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

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initProfile, { once: true });
} else {
  initProfile();
}
