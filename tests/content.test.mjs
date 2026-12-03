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
