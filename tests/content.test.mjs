import test from 'node:test';
import assert from 'node:assert/strict';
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
  assert.match(profile.bio, /ĐH Nha Trang/);
  assert.match(profile.bio, /Sweetsoft/);
  assert.equal(profile.avatar, 'assets/avatar.webp');
  assert.equal(profile.cover.src, 'assets/cover.mp4');
  assert.equal(profile.cover.poster, 'assets/cover-poster.webp');
  assert.equal(profile.audio.loop, true);

  assert.deepEqual(profile.socials.map((s) => s.id), [
    'facebook', 'telegram', 'zalo', 'steam', 'github', 'email',
  ]);
  const byId = Object.fromEntries(profile.socials.map((s) => [s.id, s]));
  assert.match(byId.github.url, /^https:\/\/github\.com\//);
  assert.match(byId.email.url, /^mailto:/);
  for (const id of ['facebook', 'telegram', 'zalo', 'steam']) {
    assert.equal(byId[id].url, '');
  }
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
    'assets/fonts/be-vietnam-pro-400.woff2',
    'assets/fonts/be-vietnam-pro-500.woff2',
    'assets/fonts/be-vietnam-pro-600.woff2',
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
    'media/ambient-loop.wav',
    'tools/make-ambient.mjs',
  ]) {
    assert.equal(existsSync(localFile(old)), false, `old placeholder still exists: ${old}`);
  }
});

test('index.html clones the reference shell without the entry gate', async () => {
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
  assert.match(html, /Chúc cậu một ngày vui vẻ/i);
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
  assert.match(html, /class="name"[^>]*data-profile-name/i);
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

test('six social controls keep the reference row and pending states', async () => {
  const html = await readFile(localFile('index.html'), 'utf8');

  assert.equal((html.match(/\bdata-social="/g) ?? []).length, profile.socials.length);
  assert.doesNotMatch(html, /\shref="#"/i);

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

test('styles.css reproduces the reference measurements and motion', async () => {
  const css = await readFile(localFile('assets/styles.css'), 'utf8');

  assert.match(css, /@font-face[\s\S]*?font-family:\s*"Satoshi"/i);
  assert.match(css, /url\("fonts\/satoshi\.woff2"\)/i);
  assert.match(css, /font-weight:\s*300 900/i);

  assert.match(css, /@font-face[\s\S]*?font-family:\s*"Satoshi VN"/i);
  assert.match(css, /url\("fonts\/be-vietnam-pro-400\.woff2"\)/i);
  assert.match(css, /unicode-range:\s*U\+0102-0103/i);
  assert.match(css, /font-family:\s*"Satoshi",\s*"Satoshi VN"/i);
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

  assert.match(css, /@media\s*\(pointer:\s*fine\)/i);
  assert.match(css, /cursor:\s*url\("cursor\.png"\)/i);
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/i);
  assert.match(css, /\.backdrop-video\s*\{[^}]*display:\s*none/i);
  assert.match(css, /:focus-visible/i);
  assert.match(css, /@media\s*\(max-width:\s*640px\)/i);
  assert.match(css, /@media\s*\(max-width:\s*370px\)/i);

  assert.doesNotMatch(css, /Be Vietnam Pro/i);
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
  assert.match(readme, /chưa được deploy|chưa deploy/i);
});
