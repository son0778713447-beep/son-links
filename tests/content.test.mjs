import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { readFile } from 'node:fs/promises';

import { profile } from '../assets/profile.js';

const ROOT = new URL('../', import.meta.url);

function localFile(path) {
  return new URL(path, ROOT);
}

function assertLocalAsset(path) {
  const file = localFile(path);
  assert.ok(existsSync(file), `missing local asset: ${path}`);
  assert.ok(statSync(file).size > 0, `empty local asset: ${path}`);
}

function socialControl(html, id) {
  return html.match(new RegExp(`<a\\b[^>]*data-social="${id}"[^>]*>[\\s\\S]*?</a>`, 'i'))?.[0] ?? '';
}

test('profile uses Sơn identity, the personal avatar and the animated cover', () => {
  assert.equal(profile.name, 'Nguyễn Trường Sơn');
  assert.equal(profile.discordId, '1124362061523193906');
  assert.match(profile.bio, /ĐH Nha Trang/);
  assert.match(profile.bio, /Sweetsoft/);
  assert.equal(profile.avatar, 'assets/avatar.webp');
  assert.equal(profile.cover.src, 'assets/cover.mp4');
  assert.equal(profile.cover.poster, 'assets/cover-poster.webp');
  assert.equal(profile.audio.loop, true);
});

test('socials list seven live links in order', () => {
  assert.deepEqual(profile.socials.map((s) => s.id), [
    'facebook', 'discord', 'tiktok', 'zalo', 'steam', 'github', 'email',
  ]);

  const byId = Object.fromEntries(profile.socials.map((s) => [s.id, s]));
  assert.equal(byId.facebook.url, 'https://www.facebook.com/nguyen.truong.son.33058?locale=vi_VN');
  assert.equal(byId.discord.url, `https://discord.com/users/${profile.discordId}`);
  assert.equal(byId.tiktok.url, 'https://www.tiktok.com/@son290620050');
  assert.equal(byId.zalo.url, 'https://zalo.me/0389078582');
  assert.equal(byId.steam.url, 'https://steamcommunity.com/profiles/76561199576549086');
  assert.equal(byId.github.url, 'https://github.com/son0778713447-beep');
  assert.equal(byId.email.url, 'mailto:son.nt.65cntt@ntu.edu.vn');

  for (const social of profile.socials) {
    assert.equal(typeof social.url, 'string');
    assert.ok(social.url.trim().length > 0, `empty url for ${social.id}`);
  }

  assert.ok(!profile.socials.some((s) => s.id === 'telegram' || s.label.toLowerCase() === 'telegram'));
  assert.ok(!JSON.stringify(profile.socials).toLowerCase().includes('telegram'));
});

test('audio is a six-track playlist; first remote Chinese track, five local MP3s', () => {
  const tracks = profile.audio.tracks;

  assert.ok(Array.isArray(tracks), 'profile.audio.tracks must be an array');
  assert.equal(tracks.length, 6, 'playlist must have exactly six tracks');

  for (const track of tracks) {
    assert.equal(typeof track.title, 'string', `missing title: ${track.src}`);
    assert.ok(track.title.trim().length > 0, `empty title: ${track.src}`);
    assert.equal(typeof track.artist, 'string', `missing artist: ${track.src}`);
    assert.ok(track.artist.trim().length > 0, `empty artist: ${track.src}`);
    assert.equal(typeof track.lang, 'string', `missing lang: ${track.src}`);
    assert.ok(track.lang.trim().length > 0, `empty lang: ${track.src}`);
  }

  // first track: remote Chinese song from the reference
  assert.equal(
    tracks[0].src,
    'https://r2.guns.lol/16d93932-6949-4337-bbba-bd0bbf94b5e0.mp3',
  );
  assert.equal(tracks[0].title, '一点点（为什么晚上总是有星星）');
  assert.equal(tracks[0].artist, '董唧唧');
  assert.equal(tracks[0].lang, 'zh-CN');
  assert.match(tracks[0].title + tracks[0].artist, /董唧唧/);

  // the other five are local MP3s with the exact names
  const localSrcs = tracks.slice(1).map((track) => track.src);
  assert.deepEqual(localSrcs, [
    'assets/music/love-is-a-beautiful-pain.mp3',
    'assets/music/co-chut-ngot-ngao.mp3',
    'assets/music/bien-dao-va-em.mp3',
    'assets/music/despacito.mp3',
    'assets/music/kawaiikute-gomen.mp3',
  ]);
  for (const src of localSrcs) {
    assert.ok(src.startsWith('assets/music/'), `not a local music asset: ${src}`);
    assert.ok(src.endsWith('.mp3'), `not an MP3: ${src}`);
    assertLocalAsset(src);
  }
});

test('local personal assets exist and old placeholders are gone', () => {
  for (const asset of [
    'assets/avatar.webp',
    'assets/avatar-decoration.png',
    'assets/cover.mp4',
    'assets/cover-poster.webp',
    'assets/dot.png',
    'assets/sparkle.gif',
    'assets/cursor.png',
    'assets/fonts/satoshi.woff2',
    'assets/fonts/inter-vietnamese-400.woff2',
    'assets/fonts/inter-vietnamese-500.woff2',
    'assets/fonts/inter-vietnamese-600.woff2',
    'assets/music/love-is-a-beautiful-pain.mp3',
    'assets/music/co-chut-ngot-ngao.mp3',
    'assets/music/bien-dao-va-em.mp3',
    'assets/music/despacito.mp3',
    'assets/music/kawaiikute-gomen.mp3',
  ]) {
    assertLocalAsset(asset);
  }

  for (const old of [
    'assets/avatar-placeholder.svg',
    'assets/favicon.svg',
    'assets/cover.webp',
    'assets/fonts/be-vietnam-pro-normal-400-f7ac1d.woff2',
    'assets/fonts/be-vietnam-pro-normal-500-707f65.woff2',
    'assets/fonts/be-vietnam-pro-normal-600-60f605.woff2',
    'assets/fonts/be-vietnam-pro-400.woff2',
    'assets/fonts/be-vietnam-pro-500.woff2',
    'assets/fonts/be-vietnam-pro-600.woff2',
    'media/ambient-loop.wav',
    'tools/make-ambient.mjs',
  ]) {
    assert.equal(existsSync(localFile(old)), false, `old placeholder still exists: ${old}`);
  }
});

test('Vietnamese fallback fonts use the corrected official Inter subset', async () => {
  const expected = '5c66f9e07e90c6d4ac4922cc68d60de26c17b1858e677fb5e603fce3952b3ff2';

  for (const weight of ['400', '500', '600']) {
    const bytes = await readFile(localFile(`assets/fonts/inter-vietnamese-${weight}.woff2`));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), expected);
  }
});

test('index.html builds the profile shell and the intro gate', async () => {
  const html = await readFile(localFile('index.html'), 'utf8');

  assert.match(html, /<html[^>]*\blang="vi"/i);
  assert.match(html, /<title>[^<]*Nguyễn Trường Sơn[^<]*<\/title>/i);
  assert.match(html, /<meta[^>]*\bname="description"[^>]*>/i);
  assert.match(html, /<meta[^>]*\bname="theme-color"[^>]*\bcontent="#0a0a0a"[^>]*>/i);
  assert.doesNotMatch(html, /click to enter/i);

  assert.match(html, /<video[^>]*class="backdrop-video"[^>]*>/i);
  assert.match(html, /<video[^>]*\bautoplay\b/i);
  assert.match(html, /<video[^>]*\bmuted\b/i);
  assert.match(html, /<video[^>]*\bloop\b/i);
  assert.match(html, /<video[^>]*\bplaysinline\b/i);
  assert.match(html, /<video[^>]*\baria-hidden="true"/i);
  assert.match(html, /https:\/\/r2\.guns\.lol\/10fc444a-76ee-44b7-8a87-8e20af33635c\.mov/);
  assert.match(html, /class="backdrop-dots"/i);

  const volumeButton = html.match(/<button\b[^>]*class="sound"[^>]*data-volume-toggle[^>]*>/i)?.[0] ?? '';
  assert.ok(volumeButton, 'missing top-left volume toggle');
  assert.match(volumeButton, /aria-expanded="false"/i);
  assert.match(volumeButton, /aria-controls="volume-panel"/i);
  assert.match(html, /\bdata-volume-panel\b/i);
  assert.match(html, /data-volume[\s>=]/i);
  assert.match(html, /\bdata-volume-value\b/i);

  // full-screen intro gate (native dialog; also unlocks autoplay)
  assert.match(html, /<dialog\b[^>]*class="intro"[^>]*data-intro\b/i);
  assert.match(html, /\bdata-intro-dismiss\b/i);
  assert.match(html, /\baria-labelledby="intro-title"/i);
  assert.match(html, /\baria-describedby="intro-sub"/i);
  assert.match(html, /Hello cậu/i);
  assert.match(html, /Chúc cậu một ngày vui vẻ\s*<span class="intro-smile"[^>]*aria-hidden="true"[^>]*>😊<\/span>/i);
  assert.match(html, /class="intro-smile"/i);
  assert.match(html, /Chạm vào bất kì để tận hưởng nhạc nhé/i);
  assert.match(html, /\bintro-wave\b/i);
  assert.match(html, /👋/);
  assert.match(html, /♪/);

  assert.match(html, /<main[^>]*\bid="main"[^>]*\bdata-profile\b/i);
  assert.match(html, /<div class="shell"/i);
  assert.match(html, /class="card"/i);
  assert.match(html, /class="avatar"/i);
  assert.match(html, /class="avatar-photo"[^>]*src="assets\/avatar\.webp"/i);
  assert.match(html, /class="avatar-photo"[^>]*alt="Ảnh đại diện của Nguyễn Trường Sơn"/i);
  assert.match(html, /class="avatar-decoration"[^>]*src="assets\/avatar-decoration\.png"/i);
  assert.match(html, /class="identity"/i);
  assert.match(html, /class="name-wrap"/i);
  assert.match(html, /class="name"[^>]*data-profile-name/i);
  assert.match(html, /class="name-stars"\s+aria-hidden="true"/i);
  assert.equal((html.match(/class="name-star\b/g) ?? []).length, 20);
  assert.match(html, /class="bio"[^>]*data-profile-bio/i);
  assert.doesNotMatch(html, /class="role"/i);
  assert.match(html, /class="socials"[^>]*aria-label="[^"]+"/i);
  assert.match(html, /class="meta"/i);
  assert.match(html, /data-profile-location/i);
  assert.match(html, /data-profile-portfolio/i);

  assert.match(html, /class="player"[^>]*data-player/i);
  const cover = html.match(/<video[^>]*class="player-art"[^>]*>/i)?.[0] ?? '';
  assert.ok(cover, 'missing animated player cover');
  assert.match(cover, /data-player-cover/i);
  assert.match(cover, /poster="assets\/cover-poster\.webp"/i);
  assert.match(cover, /src="assets\/cover\.mp4"/i);
  assert.match(cover, /\bautoplay\b/i);
  assert.match(cover, /\bmuted\b/i);
  assert.match(cover, /\bloop\b/i);
  assert.match(cover, /\bplaysinline\b/i);
  assert.match(cover, /aria-hidden="true"/i);
  assert.match(html, /class="player-title"[^>]*data-audio-title/i);
  assert.match(html, /class="player-timeline"/i);
  assert.match(html, /class="player-controls"/i);
  // previous / next track buttons (no more ±10s skip)
  assert.match(html, /data-prev-track/);
  assert.match(html, /aria-label="Bài trước"/);
  assert.match(html, /title="Bài trước"/);
  assert.match(html, /data-play/);
  assert.match(html, /data-next-track/);
  assert.match(html, /aria-label="Bài tiếp theo"/);
  assert.match(html, /title="Bài tiếp theo"/);
  assert.doesNotMatch(html, /data-rewind/);
  assert.doesNotMatch(html, /data-forward/);
  // no ±10s skip labels remain
  assert.doesNotMatch(html, /Tua lại 10 giây/);
  assert.doesNotMatch(html, /Tua tới 10 giây/);
  // <audio>: JS owns looping; keep autoplay + preload; no static src; no loop attr
  assert.match(html, /<audio[^>]+preload="metadata"/);
  assert.doesNotMatch(html, /<audio\b[^>]*\bloop\b/i);
  assert.match(html, /<audio[^>]+data-audio/);
  assert.match(html, /<audio[^>]+\bautoplay\b/);
  assert.doesNotMatch(html, /<audio[^>]+\bsrc=/);

  const seek = html.match(/<input[^>]*data-seek[^>]*>/i)?.[0] ?? '';
  assert.match(seek, /type="range"/);
  assert.match(seek, /min="0"/);
  assert.match(seek, /max="1000"/);
  assert.match(seek, /value="0"/);
  assert.match(seek, /aria-label="Tua nhạc"/);
  assert.match(seek, /\bdisabled\b/i);
});

test('avatar carries a hidden Discord status dot shell', async () => {
  const html = await readFile(localFile('index.html'), 'utf8');
  const css = await readFile(localFile('assets/styles.css'), 'utf8');

  const avatar = html.match(/<div class="avatar">[\s\S]*?<\/div>/i)?.[0] ?? '';
  assert.ok(avatar, 'missing avatar block');

  const status = avatar.match(/<span\b[^>]*data-avatar-status[^>]*>[\s\S]*?<\/span>\s*<\/span>/i)?.[0] ?? '';
  assert.ok(status, 'missing avatar status element');
  assert.match(status, /\bclass="avatar-status"/i);
  assert.match(status, /\bhidden\b/i);
  assert.match(status, /\brole="img"/i);
  assert.match(status, /\baria-label="[^"]+"/i);
  assert.match(status, /class="avatar-status-dot"/i);
  assert.match(status, /aria-hidden="true"/i);
  assert.ok(
    avatar.indexOf('avatar-decoration') < avatar.indexOf('data-avatar-status'),
    'status dot comes after the decoration',
  );

  assert.match(css, /\.avatar-status\s*\{[^}]*position:\s*absolute/i);
  assert.match(css, /\.avatar-status\s*\{[^}]*right:\s*1px/i);
  assert.match(css, /\.avatar-status\s*\{[^}]*bottom:\s*1px/i);
  assert.match(css, /\.avatar-status\s*\{[^}]*width:\s*24px/i);
  assert.match(css, /\.avatar-status\s*\{[^}]*height:\s*24px/i);
  assert.match(css, /\.avatar-status\s*\{[^}]*background:\s*var\(--status-ring\)/i);
  assert.match(css, /\.avatar-status\[hidden\]\s*\{[^}]*display:\s*none/i);
  assert.doesNotMatch(css, /\.avatar-status\s*\{[^}]*pointer-events:\s*none/i);
  assert.match(css, /\.avatar-status-dot\s*\{[^}]*width:\s*18px/i);
  assert.match(css, /\.avatar-status-dot\s*\{[^}]*height:\s*18px/i);
  assert.match(css, /\.avatar-status-dot\s*\{[^}]*border-radius:\s*50%/i);

  assert.match(css, /\.avatar-status\.is-online\s+\.avatar-status-dot\s*\{[^}]*#45a366/i);
  assert.match(css, /\.avatar-status\.is-idle\s+\.avatar-status-dot\s*\{[^}]*#ffc04e/i);
  assert.match(css, /\.avatar-status\.is-dnd\s+\.avatar-status-dot\s*\{[^}]*#da3e44/i);
  assert.match(css, /\.avatar-status\.is-streaming\s+\.avatar-status-dot\s*\{[^}]*#9147ff/i);
  assert.match(css, /\.avatar-status\.is-offline\s+\.avatar-status-dot\s*\{[^}]*#84858d/i);

  // idle crescent, dnd bar, streaming play triangle, offline hollow ring
  assert.match(css, /\.avatar-status\.is-idle\s+\.avatar-status-dot\s*\{[^}]*circle at 28% 28%/i);
  assert.match(css, /\.avatar-status\.is-idle\s+\.avatar-status-dot\s*\{[^}]*var\(--status-ring\)/i);
  assert.match(css, /\.avatar-status\.is-dnd\s+\.avatar-status-dot\s*\{[^}]*var\(--status-ring\)/i);
  assert.match(css, /\.avatar-status\.is-streaming\s+\.avatar-status-dot::after/i);
  assert.match(css, /\.avatar-status\.is-offline\s+\.avatar-status-dot\s*\{[^}]*var\(--status-ring\)/i);
});

test('seven social controls are live links with no pending markers', async () => {
  const html = await readFile(localFile('index.html'), 'utf8');

  assert.equal((html.match(/\bdata-social="/g) ?? []).length, profile.socials.length);
  assert.doesNotMatch(html, /\shref="#"/i);
  assert.ok(!html.toLowerCase().includes('telegram'), 'telegram remnant in HTML');

  for (const social of profile.socials) {
    const control = socialControl(html, social.id);
    assert.ok(control, `missing social control for ${social.id}`);
    assert.match(control, new RegExp(`aria-label="${social.label}"`, 'i'));
    assert.match(control, /<svg[^>]*\baria-hidden="true"/i);
    assert.match(control, /<svg[^>]*\bfocusable="false"/i);
    assert.match(control, /\shref="[^"]+"/i, `social ${social.id} missing href`);

    // no pending markers remain on any of the seven
    assert.doesNotMatch(control, /is-pending/i);
    assert.doesNotMatch(control, /aria-disabled/i);
    assert.doesNotMatch(control, /\brole="link"/i);
    assert.doesNotMatch(control, /\btabindex/i);
    assert.doesNotMatch(control, /title="Đang cập nhật"/i);
  }

  // the five external links open in a new tab safely
  for (const id of ['facebook', 'discord', 'tiktok', 'zalo', 'steam']) {
    const control = socialControl(html, id);
    assert.match(control, /target="_blank"/i, `${id} target`);
    assert.match(control, /rel="noopener noreferrer"/i, `${id} rel`);
  }

  // exact URLs on the seven controls
  assert.match(socialControl(html, 'facebook'), /href="https:\/\/www\.facebook\.com\/nguyen\.truong\.son\.33058\?locale=vi_VN"/i);
  assert.match(socialControl(html, 'discord'), /href="https:\/\/discord\.com\/users\/1124362061523193906"/i);
  assert.match(socialControl(html, 'tiktok'), /href="https:\/\/www\.tiktok\.com\/@son290620050"/i);
  assert.match(socialControl(html, 'zalo'), /href="https:\/\/zalo\.me\/0389078582"/i);
  assert.match(socialControl(html, 'steam'), /href="https:\/\/steamcommunity\.com\/profiles\/76561199576549086"/i);
  assert.match(socialControl(html, 'github'), /href="https:\/\/github\.com\/son0778713447-beep"/i);
  assert.match(socialControl(html, 'email'), /href="mailto:son\.nt\.65cntt@ntu\.edu\.vn"/i);

  // correct Simple Icons logos, not the old gamepad
  const discordPath = socialControl(html, 'discord').match(/<path[^>]*\bd="([^"]+)"/i)?.[1] ?? '';
  assert.ok(discordPath.startsWith('M20.317 4.3698'), 'Discord logo path');
  const steamPath = socialControl(html, 'steam').match(/<path[^>]*\bd="([^"]+)"/i)?.[1] ?? '';
  assert.ok(steamPath.startsWith('M11.979 0C5.678'), 'Steam logo path');

  const zaloPath = socialControl(html, 'zalo').match(/<path[^>]*\bd="([^"]+)"/i)?.[1] ?? '';
  assert.ok(zaloPath.startsWith('M12.49 10.2722'), 'Zalo wordmark path');
  assert.match(socialControl(html, 'zalo'), /<circle[^>]*\bfill="currentColor"/i, 'Zalo badge circle');
  assert.match(socialControl(html, 'zalo'), /<mask[^>]*\bid="zalo-badge-mask"/i, 'Zalo badge mask');
  const tiktokPath = socialControl(html, 'tiktok').match(/<path[^>]*\bd="([^"]+)"/i)?.[1] ?? '';
  assert.ok(tiktokPath.startsWith('M12.525.02'), 'TikTok logo path');
});

test('meta portfolio link is labelled Hồ sơ ↗', async () => {
  const html = await readFile(localFile('index.html'), 'utf8');

  assert.ok(html.includes('Hồ sơ ↗'), 'missing Hồ sơ ↗');
  assert.ok(!html.includes('Portfolio ↗'), 'Portfolio ↗ remnant');
  assert.match(html, /data-profile-portfolio/i);
});

test('view counter wires Abacus with graceful hidden fallback', async () => {
  const html = await readFile(localFile('index.html'), 'utf8');
  const js = await readFile(localFile('assets/site.js'), 'utf8');
  const css = await readFile(localFile('assets/styles.css'), 'utf8');

  // markup: inside .meta between location and portfolio link
  assert.match(html, /<span class="views" data-views hidden aria-label="Lượt xem trang" title="Lượt xem trang">/);
  assert.match(html, /data-view-count>—</);
  assert.match(html, /aria-hidden="true" focusable="false"/);

  const meta = html.match(/<div class="meta">[\s\S]*?<\/div>/i)?.[0] ?? '';
  const locIdx = meta.indexOf('data-profile-location');
  const viewsIdx = meta.indexOf('data-views');
  const portIdx = meta.indexOf('data-profile-portfolio');
  assert.ok(locIdx >= 0 && viewsIdx > locIdx && portIdx > viewsIdx, 'views sits between location and portfolio');
  assert.match(
    meta,
    /<span class="meta-left">[\s\S]*?data-profile-location[\s\S]*?data-views[\s\S]*?<\/span>\s*<a\b[^>]*data-profile-portfolio/i,
    'location and views share a left group',
  );

  // site.js wiring
  assert.match(js, /export\s+(?:async\s+)?function\s+initViews\s*\(/);
  assert.match(js, /\binitViews\(\)/);
  assert.match(js, /function boot\(\)[\s\S]*?\binitViews\(\)/);
  assert.match(js, /\[data-views\]/);
  assert.match(js, /\[data-view-count\]/);
  assert.match(js, /https:\/\/abacus\.jasoncameron\.dev\/hit\/son-links-nts\/visits-2026/);
  assert.match(js, /Intl\.NumberFormat\(['"]vi-VN['"]\)/);
  assert.match(js, /\bAbortController\b/);
  assert.match(js, /cache:\s*['"]no-store['"]/);
  assert.match(js, /Accept:\s*['"]application\/json['"]/);
  assert.match(js, /Lượt xem: \$\{formatted\}/);
  assert.match(js, /Number\.isFinite/);

  // CSS
  assert.match(css, /\.views\s*\{[^}]*display:\s*inline-flex/i);
  assert.match(css, /\.views\s*\{[^}]*gap:\s*5px/i);
  assert.match(css, /\.views\s*\{[^}]*white-space:\s*nowrap/i);
  assert.match(css, /\.views\s*\{[^}]*font-variant-numeric:\s*tabular-nums/i);
  assert.match(css, /\.views\s*\{[^}]*color:\s*var\(--accent-soft\)/i);
  assert.match(css, /\.views\[hidden\]\s*\{[^}]*display:\s*none/i);

  // CSS: left group
  assert.match(css, /\.meta-left\s*\{[^}]*display:\s*inline-flex/i);
  assert.match(css, /\.meta-left\s*\{[^}]*align-items:\s*center/i);
  assert.match(css, /\.meta-left\s*\{[^}]*gap:\s*7px/i);
});

test('site.js polls Lanyard for live Discord presence', async () => {
  const js = await readFile(localFile('assets/site.js'), 'utf8');

  assert.match(js, /export\s+(?:async\s+)?function\s+initDiscordStatus\s*\(/);
  assert.match(js, /function boot\(\)[\s\S]*?\binitDiscordStatus\(\)/);
  assert.match(js, /https:\/\/api\.lanyard\.rest\/v1\/users\/\$\{profile\.discordId\}/);
  assert.match(js, /DISCORD_POLL_MS\s*=\s*30000/);
  assert.match(js, /setInterval\(/);
  assert.match(js, /visibilitychange/);
  assert.match(js, /visibilityState\s*===\s*['"]hidden['"]/);
  assert.match(js, /\[data-avatar-status\]/);
  assert.match(js, /AbortController/);
  assert.match(js, /activities[\s\S]*?type\s*===\s*1/);

  for (const status of ['online', 'idle', 'dnd', 'offline']) {
    assert.match(js, new RegExp(`['"]${status}['"]`));
  }
  for (const label of [
    'Đang hoạt động',
    'Đang chờ',
    'Không làm phiền',
    'Đang phát trực tiếp',
    'Ngoại tuyến',
  ]) {
    assert.ok(js.includes(label), `missing status label: ${label}`);
  }
});

test('resolveDiscordStatus maps presence and rejects unknown bases', async () => {
  const { resolveDiscordStatus } = await import('../assets/site.js');

  assert.equal(resolveDiscordStatus({ discord_status: 'online', activities: [] }).className, 'is-online');
  assert.equal(resolveDiscordStatus({ discord_status: 'idle', activities: [] }).className, 'is-idle');
  assert.equal(resolveDiscordStatus({ discord_status: 'dnd', activities: [] }).className, 'is-dnd');
  assert.equal(resolveDiscordStatus({ discord_status: 'offline', activities: [] }).className, 'is-offline');
  assert.equal(
    resolveDiscordStatus({ discord_status: 'dnd', activities: [{ type: 1 }] }).className,
    'is-streaming',
  );
  assert.equal(
    resolveDiscordStatus({ discord_status: 'dnd', activities: [{ type: 1 }] }).label,
    'Đang phát trực tiếp',
  );
  assert.equal(resolveDiscordStatus({ discord_status: 'constructor', activities: [] }), null);
  assert.equal(resolveDiscordStatus({ discord_status: 'streaming', activities: [] }), null);
  assert.equal(
    resolveDiscordStatus({ discord_status: 'weird', activities: [{ type: 1 }] }).className,
    'is-streaming',
  );
  assert.equal(resolveDiscordStatus(null), null);
});

test('styles.css reproduces the reference measurements and motion', async () => {
  const css = await readFile(localFile('assets/styles.css'), 'utf8');

  assert.match(css, /@font-face[\s\S]*?font-family:\s*"Satoshi"/i);
  assert.match(css, /url\("fonts\/satoshi\.woff2"\)/i);
  assert.match(css, /font-weight:\s*300 900/i);

  assert.match(css, /@font-face[\s\S]*?font-family:\s*"Satoshi VN"/i);
  assert.match(css, /url\("fonts\/inter-vietnamese-400\.woff2"\)/i);
  assert.match(css, /url\("fonts\/inter-vietnamese-500\.woff2"\)/i);
  assert.match(css, /url\("fonts\/inter-vietnamese-600\.woff2"\)/i);
  assert.match(css, /unicode-range:\s*U\+0102-0103/i);
  assert.match(css, /font-family:\s*"Satoshi VN",\s*"Satoshi"/i);
  assert.match(css, /background(?:-color)?:\s*#0a0a0a/i);

  assert.match(css, /\.backdrop-video\s*\{[^}]*position:\s*fixed/i);
  assert.match(css, /\.backdrop-video\s*\{[^}]*object-fit:\s*cover/i);
  assert.match(css, /\.backdrop-video\s*\{[^}]*scale\(1\.12\)/i);
  assert.match(css, /\.backdrop-video\s*\{[^}]*z-index:\s*-1/i);
  assert.match(css, /\.backdrop-dots\s*\{[^}]*url\("dot\.png"\)/i);
  assert.match(css, /\.backdrop-dots\s*\{[^}]*position:\s*fixed/i);

  assert.match(css, /\.shell\s*\{[^}]*max-width:\s*640px/i);
  assert.match(css, /\.shell\s*\{[^}]*gap:\s*15px/i);
  assert.match(css, /main\s*\{[^}]*min-height:\s*100svh/i);
  assert.match(css, /main\s*\{[^}]*padding:\s*50px 15px/i);

  assert.match(css, /\.card\s*\{[^}]*padding:\s*35px 15px/i);
  assert.match(css, /\.card\s*\{[^}]*min-height:\s*406px/i);
  assert.match(css, /\.card\s*\{[^}]*border-radius:\s*20px/i);
  assert.match(css, /\.card\s*\{[^}]*linear-gradient\(25deg,\s*rgba\(255,\s*255,\s*255,\s*\.1\),\s*rgba\(0,\s*208,\s*255,\s*\.1\)\)/i);
  assert.doesNotMatch(css, /\.card\s*\{[^}]*\bborder:/i);
  assert.doesNotMatch(css, /\.card\s*\{[^}]*box-shadow/i);
  assert.doesNotMatch(css, /\.card\s*\{[^}]*backdrop-filter/i);

  assert.match(css, /\.avatar\s*\{[^}]*width:\s*118px/i);
  assert.match(css, /\.avatar\s*\{[^}]*height:\s*118px/i);
  assert.match(css, /\.avatar-decoration\s*\{[^}]*width:\s*137px/i);
  assert.match(css, /\.avatar-decoration\s*\{[^}]*height:\s*137px/i);
  assert.match(css, /\.avatar-decoration\s*\{[^}]*top:\s*-9\.5px/i);
  assert.match(css, /\.identity\s*\{[^}]*margin-top:\s*7px/i);

  assert.match(css, /\.name\s*\{[^}]*font-size:\s*clamp\(27px,\s*8\.4vw,\s*39\.5px\)/i);
  assert.match(css, /\.name\s*\{[^}]*line-height:\s*55px/i);
  assert.match(css, /\.name\s*\{[^}]*font-weight:\s*600/i);
  assert.match(css, /\.name\s*\{[^}]*font-family:\s*"Satoshi VN",\s*"Satoshi"/i);
  assert.match(css, /\.name\s*\{[^}]*letter-spacing:\s*-0\.01em/i);
  assert.match(css, /\.name\s*\{[^}]*color:\s*#00c8ff/i);
  assert.match(css, /\.name\s*\{[^}]*0 0 16\.5px/i);
  assert.match(css, /\.name\s*\{[^}]*url\("sparkle\.gif"\)/i);

  assert.match(css, /\.name-wrap\s*\{[^}]*position:\s*relative/i);
  assert.match(css, /\.name-wrap\s*\{[^}]*margin:\s*0 auto/i);
  assert.match(css, /\.name-stars\s*\{[^}]*position:\s*absolute/i);
  assert.match(css, /\.name-stars\s*\{[^}]*pointer-events:\s*none/i);
  assert.match(css, /\.name-star\s*\{[^}]*position:\s*absolute/i);
  assert.match(css, /\.name-star::before\s*\{[^}]*content:\s*"✦"/i);
  assert.match(css, /\.name-star\.dot::before\s*\{[^}]*content:\s*"·"/i);
  assert.match(css, /@keyframes\s+name-twinkle/i);

  assert.match(css, /\.bio\s*\{[^}]*font-size:\s*19px/i);
  assert.match(css, /\.bio\s*\{[^}]*font-weight:\s*570/i);
  assert.match(css, /\.bio\s*\{[^}]*line-height:\s*26px/i);
  assert.match(css, /\.bio\s*\{[^}]*max-width:\s*432px/i);
  assert.match(css, /\.bio\s*\{[^}]*margin-top:\s*5px/i);

  assert.match(css, /\.socials\s*\{[^}]*margin-top:\s*30px/i);
  assert.match(css, /\.socials\s*\{[^}]*gap:\s*9px/i);
  assert.match(css, /\.social\s*\{[^}]*width:\s*36px/i);
  assert.match(css, /\.social\s*\{[^}]*height:\s*36px/i);
  assert.match(css, /\.social\s*\{[^}]*color:\s*#7b7bff/i);

  assert.match(css, /\.meta\s*\{[^}]*position:\s*absolute/i);
  assert.match(css, /\.meta\s*\{[^}]*bottom:\s*12px/i);
  assert.match(css, /\.meta\s*\{[^}]*left:\s*15px/i);

  assert.match(css, /\.player\s*\{[^}]*padding:\s*12px/i);
  assert.match(css, /\.player\s*\{[^}]*border-radius:\s*20px/i);
  assert.match(css, /\.player\s*\{[^}]*gap:\s*15px/i);
  assert.match(css, /\.player-art\s*\{[^}]*width:\s*65px/i);
  assert.match(css, /\.player-art\s*\{[^}]*height:\s*65px/i);
  assert.match(css, /\.player-art\s*\{[^}]*border-radius:\s*10px/i);
  assert.match(css, /\.player-art\s*\{[^}]*display:\s*block/i);
  assert.match(css, /\.player-title\s*\{[^}]*font-size:\s*17px/i);
  assert.match(css, /\.player-title\s*\{[^}]*font-weight:\s*500/i);
  assert.match(css, /\.player-time\s*\{[^}]*font-size:\s*16\.5px/i);
  assert.match(css, /\.player-seek\s*\{[^}]*height:\s*44px/i);
  assert.match(css, /\.player-seek\s*\{[^}]*margin:\s*-13px\s+0/i);
  assert.match(css, /\.player-controls\s*\{[^}]*gap:\s*2px/i);
  assert.doesNotMatch(css, /\.player-controls\s*\{[^}]*background/i);

  assert.match(css, /\.sound\s*\{[^}]*width:\s*60px/i);
  assert.match(css, /\.sound\s*\{[^}]*height:\s*60px/i);
  assert.match(css, /\.sound\s*\{[^}]*top:\s*15px/i);
  assert.match(css, /\.sound\s*\{[^}]*left:\s*15px/i);
  assert.match(css, /\.sound\s*\{[^}]*border-radius:\s*15px/i);
  assert.match(css, /\.sound\s*\{[^}]*2px solid rgba\(25,\s*0,\s*255,\s*\.09\)/i);

  assert.match(css, /\.volume-panel\s*\{/i);
  assert.match(css, /\.volume-range\s*\{/i);
  assert.match(css, /\.sound\[aria-expanded="true"\]/i);
  assert.doesNotMatch(css, /\.sound\[aria-pressed="true"\]/i);

  assert.match(css, /\.intro\s*\{/i);
  assert.match(css, /\.intro-sub\s*\{[^}]*font-size:\s*clamp\(16px,\s*4\.2vw,\s*18px\)/i);
  assert.match(css, /\.intro-sub\s*\{[^}]*font-weight:\s*600/i);
  assert.match(css, /\.intro-smile\s*\{[^}]*margin-left:\s*0\.18em/i);

  assert.match(css, /@media\s*\(pointer:\s*fine\)/i);
  assert.match(css, /cursor:\s*url\("cursor\.png"\)/i);
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/i);
  const reducedStart = css.indexOf('@media (prefers-reduced-motion: reduce)');
  const reduced = css.slice(reducedStart);
  assert.match(reduced, /\.name-star\s*\{[^}]*animation:\s*none/i);
  assert.match(reduced, /\.name-star\s*\{[^}]*opacity:\s*0/i);
  assert.match(css, /\.backdrop-video\s*\{[^}]*display:\s*none/i);
  assert.match(css, /:focus-visible/i);
  assert.match(css, /@media\s*\(max-width:\s*640px\)/i);
  assert.match(css, /@media\s*\(max-width:\s*370px\)/i);

  const compactStart = css.indexOf('@media (max-width: 359px)');
  assert.ok(compactStart >= 0, 'missing max-width: 359px block');
  const compactEnd = css.indexOf('@media (pointer: fine)', compactStart);
  const compact = css.slice(compactStart, compactEnd > compactStart ? compactEnd : undefined);
  assert.match(compact, /\.socials\s*\{[^}]*gap:\s*6px/i);
  assert.match(compact, /\.social,\s*\.social svg\s*\{[^}]*width:\s*32px;\s*height:\s*32px/i);

  assert.doesNotMatch(css, /be-vietnam-pro-/i);
  assert.doesNotMatch(css, /aurora/i);
  assert.doesNotMatch(css, /avatar__/i);
  assert.doesNotMatch(css, /background-night/i);
  assert.doesNotMatch(css, /avatar-frame/i);
});

test('site.js hydrates content, pauses video for reduced motion and controls audio', async () => {
  const js = await readFile(localFile('assets/site.js'), 'utf8');

  assert.match(js, /import\s+\{\s*profile\s*\}\s+from\s+['"]\.\/profile\.js['"]/i);
  assert.match(js, /export\s+function\s+initProfile\s*\(/i);
  for (const key of ['name', 'bio', 'location', 'avatar']) {
    assert.match(js, new RegExp(`profile\\.${key}\\b`));
  }
  assert.match(js, /is-pending/i);
  assert.match(js, /preventDefault\(\)/i);
  assert.match(js, /safeHref/);
  assert.match(js, /mailto:/);
  assert.match(js, /initProfile\(\)/i);
  assert.match(js, /Ảnh đại diện của \$\{profile\.name\}/);
  assert.match(js, /profile\.cover\b/);
  assert.match(js, /\[data-player-cover\]/);
  assert.match(js, /matchMedia\(['"]\(prefers-reduced-motion: reduce\)['"]\)/i);
  assert.match(js, /video\.pause\(\)/i);
  assert.match(js, /removeAttribute\(['"]src['"]\)/i);
  assert.match(js, /addEventListener\(['"]canplay['"]/i);

  assert.match(js, /export\s+function\s+initAudio\s*\(/);
  assert.match(js, /profile\.audio\?\.src/);
  assert.match(js, /profile\.audio\?\.loop/);
  // playlist logic
  assert.match(js, /\btracks\b/);
  assert.match(js, /\btrackIndex\b/);
  assert.match(js, /loadTrack/);
  assert.match(js, /ended/);
  assert.match(js, /data-prev-track/);
  assert.match(js, /data-next-track/);
  assert.match(js, /audio\.play\(\)/);
  assert.match(js, /audio\.volume/);
  assert.match(js, /volumechange/);
  assert.match(js, /localStorage/);
  assert.match(js, /aria-expanded/);
  assert.match(js, /pointerdown/);
  assert.match(js, /son-links-volume/);
  assert.match(js, /\bintro\b/);
  assert.match(js, /showModal/);
  assert.match(js, /initAudio\(\)/);
  assert.match(js, /seek\.disabled\s*=\s*duration\s*<=\s*0/);

  // media-error recovery and hardening
  assert.match(js, /addEventListener\(['"]error['"]/);
  assert.match(js, /NotAllowedError/);
  assert.match(js, /profile\.audio\?\.tracks\?\.\[0\]\?\.title/);
  assert.match(js, /prevButton\?\.addEventListener/);
  assert.match(js, /nextButton\?\.addEventListener/);
  assert.match(js, /consecutiveTrackErrors/);
});

test('audio media errors skip the broken track with a bounded pass', async () => {
  const js = await readFile(localFile('assets/site.js'), 'utf8');

  assert.match(js, /audio\.addEventListener\(['"]error['"]/);
  assert.match(js, /consecutiveTrackErrors\s*\+=\s*1/);
  assert.match(js, /consecutiveTrackErrors\s*>=\s*tracks\.length/);
  assert.match(js, /loadTrack\(trackIndex\s*\+\s*1,\s*\{\s*play:/);
  assert.match(js, /if\s*\(audio\.error\)\s*\{[\s\S]*?disarmAutoplayUnlock\(\)/);
  assert.match(js, /if\s*\(isAutoplayBlocked\(error\)\)\s*armAutoplayUnlock\(\)/);
});

test('site.js adds a fine-pointer star trail behind the cursor', async () => {
  const js = await readFile(localFile('assets/site.js'), 'utf8');
  const css = await readFile(localFile('assets/styles.css'), 'utf8');

  assert.match(js, /export\s+function\s+initCursorTrail\s*\(/);
  const bootBody = js.match(/function boot\(\)\s*\{([\s\S]*?)\n\}/)?.[1] ?? '';
  assert.match(bootBody, /initCursorTrail\(\)/);
  assert.match(js, /pointerType\s*!==\s*['"]mouse['"]/);
  assert.match(js, /matchMedia\(['"]\(prefers-reduced-motion: reduce\)['"]\)/i);
  assert.match(js, /TRAIL_INTERVAL\s*=\s*45/);
  assert.match(js, /TRAIL_MAX\s*=\s*24/);
  assert.match(js, /cursor-trail-star/);
  assert.match(js, /animationend/);
  assert.match(js, /setAttribute\(['"]aria-hidden['"],\s*['"]true['"]\)/);

  assert.match(css, /\.cursor-trail\s*\{[^}]*position:\s*fixed/i);
  assert.match(css, /\.cursor-trail\s*\{[^}]*inset:\s*0/i);
  assert.match(css, /\.cursor-trail\s*\{[^}]*z-index:\s*9000/i);
  assert.match(css, /\.cursor-trail\s*\{[^}]*pointer-events:\s*none/i);
  assert.match(css, /\.cursor-trail\s*\{[^}]*overflow:\s*hidden/i);
  assert.match(css, /\.cursor-trail-star\s*\{[^}]*animation:\s*cursor-trail-fade\s+750ms/i);
  assert.match(css, /@keyframes\s+cursor-trail-fade/i);

  const reduced = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'));
  assert.match(reduced, /\.cursor-trail\s*\{[^}]*display:\s*none/i);
});

test('server and package support the clone assets', async () => {
  const server = await readFile(localFile('tools/serve.mjs'), 'utf8');
  assert.match(server, /\.webp['"]?\s*,\s*['"]image\/webp/i);
  assert.match(server, /\.gif['"]?\s*,\s*['"]image\/gif/i);
  assert.match(server, /\.mp4['"]?\s*,\s*['"]video\/mp4/i);
  assert.match(server, /\.jpg['"]?\s*,\s*['"]image\/jpeg/i);
  assert.match(server, /\.mp3['"]?\s*,\s*['"]audio\/mpeg/i);
  assert.match(server, /\.mov['"]?\s*,\s*['"]video\/quicktime/i);

  const pkg = JSON.parse(await readFile(localFile('package.json'), 'utf8'));
  assert.equal(typeof pkg.scripts.start, 'string');
  assert.equal(typeof pkg.scripts.test, 'string');
  assert.equal(pkg.scripts.audio, undefined);

  const readme = await readFile(localFile('README.md'), 'utf8');
  assert.match(readme, /Satoshi/i);
  assert.match(readme, /r2\.guns\.lol\/10fc444a/i);
  assert.match(readme, /r2\.guns\.lol\/16d93932/i);
  assert.match(readme, /cover\.mp4/i);
  assert.match(readme, /https:\/\/son0778713447-beep\.github\.io\/son-links\//);
});
