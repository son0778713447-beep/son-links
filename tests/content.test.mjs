import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';

import { profile } from '../assets/profile.js';

test('profile exposes the approved identity and links', () => {
  assert.equal(profile.name, 'Nguyễn Trường Sơn');
  assert.match(profile.role, /Backend Developer Intern/);
  assert.match(profile.bio, /ĐH Nha Trang/);
  assert.match(profile.bio, /Sweetsoft/);
  assert.deepEqual(profile.socials.map((s) => s.id), [
    'facebook', 'telegram', 'zalo', 'steam', 'github', 'email',
  ]);
  const byId = Object.fromEntries(profile.socials.map((s) => [s.id, s]));
  assert.match(byId.github.url, /^https:\/\/github\.com\//);
  assert.match(byId.email.url, /^mailto:/);
  for (const social of profile.socials) assert.equal(typeof social.url, 'string');
});

test('index.html is a Vietnamese document with approved metadata', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');

  assert.match(html, /<html[^>]*\blang="vi"/i);
  assert.match(html, /<title>[^<]*Nguyễn Trường Sơn[^<]*<\/title>/i);
  assert.match(html, /<meta[^>]*\bname="description"[^>]*>/i);
  assert.match(html, /<meta[^>]*\bname="theme-color"[^>]*\bcontent="#040713"[^>]*>/i);
  assert.match(html, /<main[^>]*\bid="main"[^>]*>/i);
  assert.match(html, /<h1[^>]*>[^<]*Nguyễn Trường Sơn[^<]*<\/h1>/i);
  assert.doesNotMatch(html, /click to enter/i);
});

function socialControl(html, id) {
  return html.match(new RegExp(`<a\\b[^>]*data-social="${id}"[^>]*>[\\s\\S]*?</a>`, 'i'))?.[0] ?? '';
}

test('index.html exposes the profile card, social controls and pending states', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');

  assert.match(html, /<main[^>]*\bdata-profile\b/i);
  assert.match(html, /<main[^>]*\btabindex="-1"/i);
  assert.match(html, /class="card"/i);
  assert.match(html, /class="socials"/i);
  assert.doesNotMatch(html, /\shref="#"/i);
  assert.equal((html.match(/\bdata-social="/g) ?? []).length, profile.socials.length);

  for (const social of profile.socials) {
    const control = socialControl(html, social.id);
    assert.ok(control, `missing social control for ${social.id}`);
    assert.match(control, new RegExp(`aria-label="${social.label}"`, 'i'));
    assert.match(control, /<svg[^>]*\baria-hidden="true"/i);
  }

  for (const id of ['facebook', 'telegram', 'zalo', 'steam']) {
    const control = socialControl(html, id);
    assert.doesNotMatch(control, /\shref=/i);
    assert.match(control, /aria-disabled="true"/i);
    assert.match(control, /title="Đang cập nhật"/i);
  }

  assert.match(socialControl(html, 'github'), /href="https:\/\/github\.com\/son0778713447-beep"/i);
  assert.match(socialControl(html, 'email'), /href="mailto:son\.nt\.65cntt@ntu\.edu\.vn"/i);
});

test('styles.css uses local Be Vietnam Pro fonts and no remote font hosts', async () => {
  const css = await readFile(new URL('../assets/styles.css', import.meta.url), 'utf8');

  for (const weight of [400, 500, 600]) {
    assert.match(css, new RegExp(`@font-face[\\s\\S]*?font-weight:\\s*${weight}`, 'i'));
  }
  assert.match(css, /url\("fonts\/be-vietnam-pro-normal-400-f7ac1d\.woff2"\)/i);
  assert.match(css, /url\("fonts\/be-vietnam-pro-normal-500-707f65\.woff2"\)/i);
  assert.match(css, /url\("fonts\/be-vietnam-pro-normal-600-60f605\.woff2"\)/i);
  assert.doesNotMatch(css, /fonts\.googleapis\.com|fonts\.gstatic\.com/i);
});

test('site.js hydrates profile content and pending social states', async () => {
  const js = await readFile(new URL('../assets/site.js', import.meta.url), 'utf8');

  assert.match(js, /import\s+\{\s*profile\s*\}\s+from\s+['"]\.\/profile\.js['"]/i);
  assert.match(js, /export\s+function\s+initProfile\s*\(/i);
  for (const key of ['name', 'role', 'bio', 'location', 'avatar']) {
    assert.match(js, new RegExp(`profile\\.${key}\\b`));
  }
  assert.match(js, /is-pending/i);
  assert.match(js, /preventDefault\(\)/i);
  assert.match(js, /initProfile\(\)/i);
});

test('audio config, player controls and generated WAV are wired', () => {
  assert.equal(profile.audio.src, 'media/ambient-loop.wav');
  assert.equal(profile.audio.loop, true);

  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /<audio[^>]+preload="metadata"/);
  assert.match(html, /<audio[^>]+\bloop\b/);
  assert.doesNotMatch(html, /<audio[^>]+autoplay/);
  assert.match(html, /<audio[^>]+data-audio/);
  assert.doesNotMatch(html, /<audio[^>]+\bsrc=/);
  assert.match(html, /data-seek/);
  assert.match(html, /data-play/);
  assert.match(html, /data-rewind/);
  assert.match(html, /data-forward/);
  assert.match(html, /data-current-time/);
  assert.match(html, /data-duration/);

  const seek = html.match(/<input[^>]*data-seek[^>]*>/i)?.[0] ?? '';
  assert.match(seek, /type="range"/);
  assert.match(seek, /min="0"/);
  assert.match(seek, /max="1000"/);
  assert.match(seek, /value="0"/);
  assert.match(seek, /aria-label="Tua nhạc"/);
  assert.doesNotMatch(html, /<div class="player-controls"[^>]*aria-hidden/);
  assert.doesNotMatch(html, /<div class="player-timeline"[^>]*aria-hidden/);

  const js = readFileSync(new URL('../assets/site.js', import.meta.url), 'utf8');
  assert.match(js, /export\s+function\s+initAudio\s*\(/);
  assert.match(js, /profile\.audio\.src/);
  assert.match(js, /profile\.audio\.loop/);
  assert.match(js, /audio\.play\(\)/);
  assert.match(js, /initAudio\(\)/);

  const wav = readFileSync(new URL('../media/ambient-loop.wav', import.meta.url));
  assert.equal(wav.toString('ascii', 0, 4), 'RIFF');
  assert.equal(wav.toString('ascii', 8, 12), 'WAVE');
  assert.equal(wav.readUInt16LE(20), 1);
  assert.equal(wav.readUInt16LE(22), 1);
  assert.equal(wav.readUInt32LE(24), 22_050);
  assert.equal(wav.readUInt16LE(34), 16);
  assert.ok(wav.length > 500_000);
  assert.ok(wav.length < 3_000_000);
  assert.ok(wav.length < 2_000_000);
  const seconds = wav.readUInt32LE(40) / (22_050 * 2);
  assert.ok(Math.abs(seconds - 28) < 0.01, `expected ~28s of audio, got ${seconds}s`);
});

test('avatar and favicon placeholders use the S. monogram', async () => {
  const avatar = await readFile(new URL('../assets/avatar-placeholder.svg', import.meta.url), 'utf8');
  const favicon = await readFile(new URL('../assets/favicon.svg', import.meta.url), 'utf8');

  assert.match(avatar, /viewBox="0 0 512 512"/i);
  assert.match(avatar, />S<tspan[^>]*>\.<\/tspan>/i);
  assert.match(favicon, /<rect[^>]*\brx=/i);
  assert.match(favicon, />S<tspan[^>]*>\.<\/tspan>/i);
});

test('styles.css ships final motion, responsive and accessibility polish', async () => {
  const css = await readFile(new URL('../assets/styles.css', import.meta.url), 'utf8');

  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/i);
  assert.match(css, /overflow-x:\s*(clip|hidden)/i);
  assert.match(css, /@media\s*\(max-width:\s*430px\)/i);
  assert.match(css, /:focus-visible/i);
  assert.doesNotMatch(css, /cursor:\s*url\(/i);

  assert.match(css, /@keyframes\s+[a-z-]*aurora[a-z-]*/i);
  assert.match(css, /@keyframes\s+[a-z-]*twinkle[a-z-]*/i);
  assert.match(css, /@keyframes\s+[a-z-]*(rise|enter)[a-z-]*/i);
  assert.match(css, /animation-duration:\s*0\.01ms/i);
  assert.match(css, /\.player-btn\s*\{[^}]*\bwidth:\s*44px/i);
  assert.match(css, /\.player-btn\s*\{[^}]*\bheight:\s*44px/i);
});

test('index.html includes skip navigation, labeled socials and an initially locked seek', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');

  assert.match(html, /<a[^>]*class="skip"[^>]*href="#main"/i);
  assert.match(html, /<nav[^>]*class="socials"[^>]*aria-label="[^"]+"/i);
  assert.match(html, /<main[^>]*id="main"[^>]*tabindex="-1"/i);

  const seek = html.match(/<input[^>]*data-seek[^>]*>/i)?.[0] ?? '';
  assert.match(seek, /\bdisabled\b/i);
  assert.match(seek, /aria-valuetext="0:00 \/ --:--"/i);
});

test('player seek unlocks with duration-aware aria text and Vietnamese artist copy', async () => {
  const js = await readFile(new URL('../assets/site.js', import.meta.url), 'utf8');
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');

  assert.match(js, /seek\.disabled\s*=\s*duration\s*<=\s*0/);
  assert.match(js, /\$\{currentText\}\s*\/\s*\$\{durationText\}/);

  const artist = html.match(/<p[^>]*class="player-artist"[^>]*>([^<]*)<\/p>/i)?.[1]?.trim();
  assert.ok(artist, 'missing player artist fallback');
  assert.doesNotMatch(artist, /ambient placeholder/i);
  assert.doesNotMatch(profile.audio.artist, /ambient placeholder/i);
  assert.match(profile.audio.artist, /tạm/i);
});
