# Sơn Links — Design Doc

## 1. Mục tiêu

Một trang bio-link một trang cho **Nguyễn Trường Sơn**, clone sát giao diện và hiệu ứng của
`https://guns.lol/nhan_neee`: nền video rừng đêm, lớp chấm, card kính xanh, avatar kèm
decoration gốc, tên phát sáng có sparkle, hàng icon social và player nhạc. Avatar và bìa
player là asset cá nhân do người dùng cung cấp; bìa player là video ngắn lặp lại.

Khác reference:

- Không có màn hình “click to enter” kiểu corporate; thay vào đó là màn hình chào
  (intro gate) toàn màn hình dễ thương — xem mục 6.
- Dùng tên, bio, vị trí và portfolio của Sơn.
- Hàng icon có Facebook, Discord, TikTok, Zalo, Steam, GitHub, Email.
- Không hiển thị số lượt xem giả; góc dưới card là vị trí, số lượt xem **thật** từ
  Abacus, và link `Hồ sơ ↗`; bộ đếm ẩn khi không lấy được.
- Giữ skip link, focus ring và `prefers-reduced-motion` dù reference không có.

Người dùng xác nhận có quyền dùng asset gốc của reference (decoration, video nền, nhạc,
dot, sparkle, font Satoshi, cursor). Avatar và bìa player do người dùng cung cấp.
Fallback chữ tiếng Việt là **subset Inter (OFL)** (family alias nội bộ "Satoshi VN",
`inter-vietnamese-400/500/600.woff2`); Satoshi vẫn vẽ chữ Latin; không phải dependency mới.

## 2. Nội dung

- Tên: **Nguyễn Trường Sơn**
- Bio: **Sinh viên Công nghệ phần mềm ĐH Nha Trang. Đang thực tập .NET tại Sweetsoft.**
- Vị trí: **Nha Trang, Việt Nam**
- Portfolio: `https://son0778713447-beep.github.io/cv/`, nhãn **Hồ sơ ↗**
- Social (link live, thứ tự): Facebook `https://www.facebook.com/nguyen.truong.son.33058?locale=vi_VN`,
  Discord `https://discord.com/users/1124362061523193906`, TikTok
  `https://www.tiktok.com/@son290620050`, Zalo `https://zalo.me/0389078582`,
  Steam `https://steamcommunity.com/profiles/76561199576549086`, GitHub
  `https://github.com/son0778713447-beep`, Email `mailto:son.nt.65cntt@ntu.edu.vn`.
  Discord ID `1124362061523193906` (`sunsunn4924`) là nguồn cho cả link social và chấm
  trạng thái; ID cũ `656866942581473280` là tài khoản khác (`nhan_neee`).
- Lượt xem: Abacus `GET https://abacus.jasoncameron.dev/hit/son-links-nts/visits-2026`,
  **production key `son-links-nts/visits-2026`**, toàn cục (**mỗi lần tải +1**), `Intl.NumberFormat('vi-VN')`,
  ẩn khi lỗi, **không cookie, không `localStorage`**. Key tạo bằng `/create` để có admin
  key reset về 0; key cũ `son-links-nts/visits` tạo bằng `/hit` không reset được.
- Avatar: `assets/avatar.webp` (ảnh cá nhân, crop vuông 512×512 từ ảnh người dùng gửi).
- Decoration: `assets/avatar-decoration.png` (asset gốc của reference).
- Nhạc: **playlist 6 track**. Track 1 là track gốc của reference (URL remote); năm track
  còn lại là MP3 local `assets/music/*.mp3`. Mỗi track có `src`, `title`, `artist`, `lang`.
  **Tự phát khi mở trang** khi trình duyệt cho phép; chỉ `NotAllowedError` mới bật
  fallback một lần `pointerdown`/`keydown`. Lỗi media tự bỏ qua track lỗi, tối đa một
  vòng playlist rồi dừng paused.
- Bìa player: `assets/cover.mp4` (video Silver Wolf do người dùng cung cấp, 256×256,
  11,4 giây, không tiếng, lặp lại) + `assets/cover-poster.webp` làm poster.

## 3. Bố cục

### Cột nội dung

- Full viewport, căn giữa dọc và ngang.
- Padding ngoài: `50px 15px`.
- Cột rộng tối đa `640px`; ở 390px cột rộng `360px`; ở 320px rộng `290px`.
- Card và player xếp dọc, cách nhau `15px`.

### Card

- Kích thước tham chiếu: `640×406` desktop, `360×406` ở 390px, tự tăng chiều cao khi chữ wrap ở 320px.
- Padding `35px 15px`; radius `20px`.
- Background: `linear-gradient(25deg, rgba(255,255,255,.1), rgba(0,208,255,.1))` trên
  `rgba(25,0,255,.1)`.
- Không border, không shadow, không backdrop blur.
- Avatar `118×118`, ảnh tròn; decoration `137×137` đặt absolute, lệch `-9.5px`.
- Chấm trạng thái Discord `24×24` ở góc dưới-phải avatar (`right: 1px; bottom: 1px`),
  icon `18×18`, viền 3px `--status-ring: #0b1020`, `z-index: 10000` (trên decoration
  `9999`); ẩn `hidden` khi chưa có dữ liệu. Năm biến thể: online xanh đặc `#45a366`;
  idle vàng `#ffc04e` khuyết trăng; dnd đỏ `#da3e44` gạch ngang; streaming tím
  `#9147ff` nút play trắng; offline/invisible xám `#84858d` vòng rỗng.
- Khoảng cách avatar → tên: `7px`.
- Tên: Satoshi `600`, `39.5px` ở desktop, co lại để vừa một dòng ở mobile; line-height `55px`;
  màu `#00c8ff`; glow `0 0 16.5px`.
- Overlay `.name-stars` tĩnh nằm ngoài `h1` (để `setText()` không xóa): 20 ngôi sao
  `✦`/`·`, 7–17px, twinkle so le 5.1–6.4s, mỗi sao sáng khoảng 26% chu kỳ; `aria-hidden`,
  `pointer-events: none`; ẩn hoàn toàn khi reduced motion.
- Font: Satoshi là font chính và vẫn vẽ chữ Latin. Fallback tiếng Việt là **subset Inter
  v20 chính thức (OFL)** dưới family alias nội bộ **"Satoshi VN"** = Inter 400/500/600
  (`assets/fonts/inter-vietnamese-400.woff2`, `inter-vietnamese-500.woff2`,
  `inter-vietnamese-600.woff2`; ba file giống hệt vì subset là variable font phủ
  100–900; `unicode-range` chỉ chữ tiếng Việt, không đổi chữ Latin).
  Vì Satoshi và Be Vietnam Pro đặt dấu tiếng Việt sai ở cỡ chữ nhỏ, dấu huyền/dấu ngã của
  Inter căn giữa, dính với nguyên âm và hợp phong cách hình học; bản chính thức này căn
  dấu ngã của `ễ` giữa nguyên âm. `body` stack
  `"Satoshi VN", "Satoshi", "Segoe UI", system-ui, sans-serif`: fallback tiếng Việt đứng
  trước để glyph tiếng Việt sẵn có của Satoshi không thắng, `unicode-range` giữ chữ Latin
  trên Satoshi, không còn rơi sang Segoe UI cho ký tự tiếng Việt.
- `.name` và `.intro-title` dùng `"Satoshi VN", "Satoshi", "Segoe UI", system-ui, sans-serif`
  + `letter-spacing: -0.01em`; phần còn lại trang theo stack body.
- Bio: `19px`, weight `570`, line-height `26px`, màu `#00c8ff`, max-width `432px` desktop;
  cách tên `5px`.
- Social row: cách bio `30px`; icon `36×36`, gap `9px` (giảm còn `8px` ở `max-width:
  370px`); ở `max-width: 359px` icon co còn `32×32` và gap `6px` để bảy icon vừa một
  hàng trong bề rộng nội dung card `320px`; màu `#7b7bff` + glow xanh; tất cả bảy icon
  là link live.
- Nút Zalo dùng **wordmark Zalo** (Simple Icons) khắc rỗng trong badge tròn đặc
  `currentColor`, đồng bộ với icon Facebook.
- Meta: absolute `bottom: 12px; left/right: 15px`; **ba mục**: vị trí + bộ đếm lượt xem
  gói trong nhóm trái `.meta-left` (`inline-flex`, `align-items: center`, `gap: 7px`,
  `min-width: 0`); `.views` (icon mắt `14px` + số, `inline-flex`, `gap 5px`, `nowrap`,
  `tabular-nums`, `--accent-soft`, `hidden` khi không có dữ liệu, `aria-label`/`title`
  `Lượt xem trang` → `Lượt xem: N`) **nằm ngay bên phải** vị trí “Nha Trang, Việt Nam”,
  cách 7px, nhóm `.meta-left` căn trái; **Hồ sơ ↗** bên phải căn phải; chữ nhỏ màu cyan
  mờ; vừa `320px` không tràn ngang.

### Player

- Kích thước tham chiếu: `360×89` mobile, `640×95` desktop.
- Padding `12px` mobile / `15px` desktop; radius `20px`; cùng gradient với card.
- Artwork `65×65`, radius `10px`; là `<video>` bìa động, `object-fit: cover`, có poster.
- Khoảng cách artwork → nội dung `15px`.
- Title `17px/500`, màu cyan, một dòng, ellipsis.
- Hàng dưới cao `34px`: thời gian `16.5px` màu cyan 70%, seek nhìn thấy 2px nhưng vùng
  bấm cao `44px` (`margin: -13px 0` để thanh không xê dịch), controls phẳng
  (previous 26px, play 34px, next 26px), không nền, không border.
- Ở ≤370px: timeline dùng `gap: 5px`, thời gian `15px`, controls `margin-left: 0` để
  không bị cắt.
- Nút play/pause trong player đồng bộ trạng thái; nút loa góc trên trái điều chỉnh âm lượng.

### Nút loa / Âm lượng

- Fixed `top: 15px; left: 15px`; `60×60`; padding `12px`; radius `15px`.
- Cùng gradient với card; border `2px solid rgba(25,0,255,.09)`; icon cyan.
- `.sound` (`data-volume-toggle`) mở/đóng `.volume-panel`, `aria-expanded`, `aria-controls="volume-panel"`.
- `.volume-panel` **nằm ngay bên phải nút** trên cùng một hàng, căn giữa dọc (không đặt dưới nút):
  `position: fixed; top: 15px; left: 85px; width: 190px; height: 60px; padding: 0 14px`;
  `display: flex; align-items: center; gap: 10px`; cùng gradient/border/radius; vừa `320px`
  (cạnh phải 275px); ẩn bằng `hidden`.
- Range `0–100` (`data-volume`, mặc định `80`, step `1`, 2px track `--volume-progress`, thumb `10px`);
  nhãn `data-volume-value` `13px` `600` tabular; `aria-valuetext` `N%`; `title` `Âm lượng: N%`.
- Mức `0` tắt tiếng; `>0` bỏ tắt tiếng; icon muted (`0%`) / low (`<50%`) / high (`≥50%`).
- Lưu `localStorage` `son-links-volume` (`0..1`, mặc định `0.8`, fallback `0.8`, nuốt lỗi storage).
- Bàn phím `Enter`/`Space`, `Escape` đóng + trả focus, click ra ngoài đóng, `focusout` đóng,
  mở panel focus range; nút play/pause trong player vẫn riêng.

## 4. Nền và asset

- `body` màu `#0a0a0a`.
- Video gốc của reference: fixed, phủ full viewport, `object-fit: cover`, scale `1.12`,
  `z-index: -1`, autoplay muted loop playsinline.
- Lớp `assets/dot.png` lặp lại full viewport, `z-index: -1`.
- Cursor gốc `assets/cursor.png` chỉ bật trên thiết bị có pointer chính xác.
- Đuôi sao `.cursor-trail` fixed `z-index: 9000`, `pointer-events: none`, `aria-hidden`;
  chỉ tạo hạt khi `pointerType === 'mouse'`, throttle 45ms, tối đa 24 hạt, mỗi hạt 750ms
  rồi tự xóa; tắt khi reduced motion.
- Asset nhỏ lưu cục bộ: avatar, decoration, cover MP4 + poster, dot, cursor,
  Satoshi + subset Inter v20 tiếng Việt (fallback chữ tiếng Việt "Satoshi VN"), năm MP3 `assets/music/*.mp3`.
- Video nền dùng URL remote của reference; audio: track 1 URL remote + năm MP3 local.
- Bìa player local rất nhẹ (khoảng 108 KB) nên không cần đưa lên remote.

## 5. Motion

- Background: video gốc tự chạy; không thêm gradient/aurora tự vẽ.
- Avatar: decoration gốc float rất nhẹ và glow pulse; không thêm vòng hoa tự tạo.
- Tên: glow pulse + 20 sao twinkle so le; không còn lớp sparkle GIF nền.
- Bìa player: video ngắn tự chạy, lặp lại, luôn muted; có poster dự phòng.
- Card/player: fade + rise nhẹ khi vào trang.
- `prefers-reduced-motion: reduce`: tắt video nền, dừng bìa player và hiển thị poster,
  tắt float/glow pulse/entrance, tắt 20 sao và đuôi sao theo con trỏ; giữ glow tĩnh,
  nội dung và màu tĩnh.

## 6. Tương tác

- **Màn hình chào (intro gate) mỗi lần tải**, không "click to enter" corporate:
  `<dialog class="intro" data-intro aria-labelledby="intro-title" aria-describedby="intro-sub">`
  + `showModal()` (focus trap, inert, `::backdrop` tối `rgba(10,10,10,.55)` + `blur(8px)`),
  `z-index: 1000`, fullscreen, `intro-in` scale/fade 260ms; `@media reduce` tắt motion.
- Bên trong `<button class="intro-hit" data-intro-dismiss aria-label="Bắt đầu và phát nhạc">`
  **full-size**, kính (`--card-color` + `--card-gradient`, `border 1px rgba(0,200,255,.22)`,
  `border-radius: 24px`, `max-width: calc(100vw - 32px)`, `padding 32px 28px`, `gap 12px`,
  soft cyan glow), `♪` `.intro-note` `aria-hidden` `intro-bob` chậm, `.intro-title`
  **“Hello cậu”** + `.intro-wave` `👋` `aria-hidden` `intro-wave` (wave `-8deg`→`10deg`→`-8deg`
  ~2.4s, `transform-origin` cổ tay; reduced-motion tắt) `"Satoshi VN","Satoshi",...`
  `clamp(34px,10vw,56px)` 600 cyan `text-shadow`, `.intro-line.intro-sub` **“Chúc cậu một
  ngày vui vẻ”** `clamp(16px,4.2vw,18px)` 600 cyan mờ `id="intro-sub"` + `.intro-smile`
  `😊` `aria-hidden` (`margin-left: .18em`, `inline-block`), `.intro-line.intro-cta`
  **“Chạm vào bất kì để tận hưởng nhạc nhé”** `clamp(12px,3.4vw,14px)` mờ hơn; `♪` `.intro-note`
  `aria-hidden` nhỏ; spans không `<h1>`; không busy; không tràn ngang 320/390/1440.
- Bấm/chạm bất kỳ đâu / `Enter`/`Space`/`Escape`: chống đóng hai lần, class `is-leaving`
  (fade+scale-out ~220ms), `intro.close()`, `audio.play()` **ngay trong cử chỉ**, focus về
  `main` (`tabindex=-1`, `preventScroll`); `cancel` Escape `preventDefault`; không hiện lại;
  không lưu storage; không chặn nút loa. JS **không** gọi `attemptAutoplay()` lúc tải khi
  gate hiển thị, chờ cử chỉ đóng gate; gate là lớp UX, **không** phải khóa âm thanh cứng:
  `autoplay` vẫn có trong markup nên trình duyệt với chính sách dễ dãi có thể phát trước
  khi đóng gate; không thể vượt qua chính sách autoplay của trình duyệt. `audio.play()`
  trong cử chỉ phát ngay; nếu `showModal` không khả dụng/ném lỗi hoặc không có gate →
  `attemptAutoplay()`; nếu `audio.play()` sau gate bị từ chối bởi autoplay policy
  (`NotAllowedError`) → listener một lần `pointerdown`/`keydown` (`unlockAutoplay`, trừ
  `[data-play]`) lưới an toàn, gỡ khi phát được, không tự phát lại sau khi dừng.
- Nút loa góc trên trái điều chỉnh âm lượng; player: play/pause thật, seek, **Bài trước/Bài
  tiếp theo** (chuyển track, không còn tua ±10 giây); **auto-advance** hết track → track
  kế + **wrap**; tiêu đề `title · artist` + `lang` cập nhật; `<audio ... autoplay
  preload="metadata">` không `loop` attribute, JS set `audio.loop`.
- **Lỗi media** (`error`): tự bỏ qua track lỗi sang track kế (wrap), tối đa một vòng
  playlist rồi dừng paused; không timer/retry vô hạn. Chỉ `NotAllowedError` mới bật
  listener mở khóa autoplay; lỗi media gỡ listener này và không gọi `play()` sau lỗi.
- Bìa player không có tiếng và không ảnh hưởng đến nhạc.
- Social có URL: mở tab mới với `rel="noopener noreferrer"`.
- **Presence Discord live**: `initDiscordStatus()` gọi Lanyard REST
  `https://api.lanyard.rest/v1/users/${profile.discordId}` mỗi 30 giây, bỏ qua khi tab
  ẩn, refresh ngay khi tab hiện lại, timeout 5 giây, không chồng request. `activities`
  có `type === 1` → streaming; còn lại map `online`/`idle`/`dnd`/`offline`; trạng thái
  lạ hoặc lỗi 404/mạng/timeout/JSON → ẩn chấm. `aria-label`/`title` tiếng Việt:
  Đang hoạt động, Đang chờ, Không làm phiền, Đang phát trực tiếp, Ngoại tuyến. Presence
  công khai qua Lanyard; không bot/backend/dependency mới.
- Bàn phím: skip link, focus ring, Enter/Space trên button, arrow keys trên seek.
- Không fake view count, không fake số liệu; số lượt xem lấy từ Abacus toàn cục,
  mỗi lần tải +1, ẩn khi lỗi, không cookie/không storage.

## 7. Kỹ thuật

```text
E:\son-links\
  index.html
  assets\
    styles.css
    site.js
    profile.js
    avatar.webp
    avatar-decoration.png
    cover.mp4
    cover-poster.webp
    dot.png
    cursor.png
    fonts\satoshi.woff2
    fonts\inter-vietnamese-400.woff2
    fonts\inter-vietnamese-500.woff2
    fonts\inter-vietnamese-600.woff2
    music\love-is-a-beautiful-pain.mp3
    music\co-chut-ngot-ngao.mp3
    music\bien-dao-va-em.mp3
    music\despacito.mp3
    music\kawaiikute-gomen.mp3
  tests\content.test.mjs
  tools\serve.mjs
  README.md
  DESIGN.md
```

- Static HTML/CSS/JS, không framework, không build step.
- `assets/profile.js` là nguồn dữ liệu duy nhất cho tên, bio, avatar, bìa player, nhạc,
  social và Discord ID (`discordId`).
- Video nền remote; audio: track 1 remote + năm MP3 local `assets/music/*.mp3`; mọi asset còn
  lại local. Presence lấy từ Lanyard REST, không có backend riêng.
- Không deploy, không push.

## 8. Kiểm tra

- `npm test` pass.
- Render 320, 390, 1440; không tràn ngang; card/player đúng tỉ lệ.
- Avatar cá nhân hiển thị tròn, decoration đúng vị trí.
- Video nền chạy, bìa player lặp lại, decoration và tên có motion; 20 sao twinkle quanh
  tên, không còn nền `sparkle.gif`; đuôi sao chạy trên pointer chính xác.
- Reduced-motion tắt video nền/bìa player, hiển thị poster, tắt 20 sao và đuôi sao.
- Audio autoplay khi trình duyệt cho phép + fallback một lần khi bị chặn; play/pause/seek hoạt động; **Bài trước/Bài tiếp theo** chuyển track + auto-advance + wrap; âm lượng `0–100` mặc định `80`, `0` tắt tiếng, lưu `localStorage`.
- Bảy social đúng URL và thứ tự; GitHub/Email/portfolio `Hồ sơ ↗` đúng URL.
- Chấm Discord hiện đúng năm trạng thái (online/idle/dnd/streaming/offline), đúng góc
  dưới-phải, 24px/18px; ẩn khi 404/mạng/timeout/JSON sai/trạng thái lạ; cập nhật sau 30
  giây; không tràn ngang hoặc đè tên/bio ở 320/390/1440; reduced motion vẫn hiện chấm.
- Console không lỗi; request local không 404.
- So screenshot với reference tại 390×844 và 1440×900.
