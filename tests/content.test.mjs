import test from 'node:test';
import assert from 'node:assert/strict';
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

test('avatar and favicon placeholders use the S. monogram', async () => {
  const avatar = await readFile(new URL('../assets/avatar-placeholder.svg', import.meta.url), 'utf8');
  const favicon = await readFile(new URL('../assets/favicon.svg', import.meta.url), 'utf8');

  assert.match(avatar, /viewBox="0 0 512 512"/i);
  assert.match(avatar, />S<tspan[^>]*>\.<\/tspan>/i);
  assert.match(favicon, /<rect[^>]*\brx=/i);
  assert.match(favicon, />S<tspan[^>]*>\.<\/tspan>/i);
});
