# Sơn Links — Design Doc

## 1. Mục tiêu

Một trang bio-link một trang cho **Nguyễn Trường Sơn**, clone sát giao diện và hiệu ứng của
`https://guns.lol/nhan_neee`: nền video rừng đêm, lớp chấm, card kính xanh, avatar kèm
decoration gốc, tên phát sáng có sparkle, hàng icon social và player nhạc. Avatar và bìa
player là asset cá nhân do người dùng cung cấp; bìa player là video ngắn lặp lại.

Khác reference:

- Bỏ màn hình “click to enter”; vào trang là thấy nội dung ngay.
- Dùng tên, bio, vị trí và portfolio của Sơn.
- Hàng icon có Facebook, Telegram, Zalo, Steam, GitHub, Email thay vì chỉ Discord.
- Không hiển thị số lượt xem giả; góc dưới card là vị trí và link portfolio.
- Giữ skip link, focus ring và `prefers-reduced-motion` dù reference không có.

Người dùng xác nhận có quyền dùng asset gốc của reference (decoration, video nền, nhạc,
dot, sparkle, font Satoshi, cursor). Avatar và bìa player do người dùng cung cấp.
Be Vietnam Pro (family "Satoshi VN", fallback chữ tiếng Việt) lấy từ lịch sử project,
không phải dependency mới.

## 2. Nội dung

- Tên: **Nguyễn Trường Sơn**
- Bio: **Sinh viên Công nghệ phần mềm ĐH Nha Trang. Đang thực tập .NET tại Sweetsoft.**
- Vị trí: **Nha Trang, Việt Nam**
- Portfolio: `https://son0778713447-beep.github.io/cv/`
- Social: Facebook, Telegram, Zalo, Steam (URL đang chờ), GitHub, Email.
- Avatar: `assets/avatar.webp` (ảnh cá nhân, crop vuông 512×512 từ ảnh người dùng gửi).
- Decoration: `assets/avatar-decoration.png` (asset gốc của reference).
- Nhạc: track gốc của reference, phát qua URL remote; không autoplay.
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
- Khoảng cách avatar → tên: `7px`.
- Tên: Satoshi `600`, `39.5px` ở desktop, co lại để vừa một dòng ở mobile; line-height `55px`;
  màu `#00c8ff`; glow `0 0 16.5px`; nền là `assets/sparkle.gif`.
- Font: Satoshi là font chính. Vì Satoshi thiếu glyph tiếng Việt có dấu sẵn (`ễ`, `ờ`, `ơ`,
  `ư`, …), thêm family **"Satoshi VN"** = Be Vietnam Pro 400/500/600 (`unicode-range` chỉ
  chữ tiếng Việt, không đổi chữ Latin); `body` stack
  `"Satoshi", "Satoshi VN", "Segoe UI", system-ui, sans-serif`, không còn rơi sang Segoe UI
  cho ký tự tiếng Việt.
- Ngoại lệ cho tên: Satoshi dựng dấu tiếng Việt sai vị trí (tách `ê`+dấu, dấu `~` trên `ễ`
  bị đẩy cao/lệch) nên `.name` dùng `"Satoshi VN", "Satoshi", "Segoe UI", system-ui,
  sans-serif` (Be Vietnam Pro trước) + `letter-spacing: -0.01em`; phần còn lại trang vẫn
  Satoshi + fallback tiếng Việt.
- Bio: `19px`, weight `570`, line-height `26px`, màu `#00c8ff`, max-width `432px` desktop;
  cách tên `5px`.
- Social row: cách bio `30px`; icon `36×36`, gap `9px` (giảm còn `8px` ở 320px), màu
  `#7b7bff` + glow xanh; icon chưa có URL mờ đi nhưng vẫn focus được.
- Meta: absolute `bottom: 12px; left/right: 15px`; vị trí bên trái, portfolio bên phải;
  chữ nhỏ màu cyan mờ.

### Player

- Kích thước tham chiếu: `360×89` mobile, `640×95` desktop.
- Padding `12px` mobile / `15px` desktop; radius `20px`; cùng gradient với card.
- Artwork `65×65`, radius `10px`; là `<video>` bìa động, `object-fit: cover`, có poster.
- Khoảng cách artwork → nội dung `15px`.
- Title `17px/500`, màu cyan, một dòng, ellipsis.
- Hàng dưới cao `34px`: thời gian `16.5px` màu cyan 70%, seek 2px, controls phẳng
  (rewind 26px, play 34px, forward 26px), không nền, không border.
- Ở ≤370px: timeline dùng `gap: 5px`, thời gian `15px`, controls `margin-left: 0` để
  không bị cắt.
- Nút play/pause và nút loa góc trên trái đồng bộ trạng thái.

### Nút loa

- Fixed `top: 15px; left: 15px`; `60×60`; padding `12px`; radius `15px`.
- Cùng gradient với card; border `2px solid rgba(25,0,255,.09)`; icon cyan.

## 4. Nền và asset

- `body` màu `#0a0a0a`.
- Video gốc của reference: fixed, phủ full viewport, `object-fit: cover`, scale `1.12`,
  `z-index: -1`, autoplay muted loop playsinline.
- Lớp `assets/dot.png` lặp lại full viewport, `z-index: -1`.
- Cursor gốc `assets/cursor.png` chỉ bật trên thiết bị có pointer chính xác.
- Asset nhỏ lưu cục bộ: avatar, decoration, cover MP4 + poster, dot, sparkle, cursor,
  Satoshi + Be Vietnam Pro (fallback chữ tiếng Việt "Satoshi VN").
- Video nền và audio dùng URL remote của reference để tránh repo phình to.
- Bìa player local rất nhẹ (khoảng 108 KB) nên không cần đưa lên remote.

## 5. Motion

- Background: video gốc tự chạy; không thêm gradient/aurora tự vẽ.
- Avatar: decoration gốc float rất nhẹ và glow pulse; không thêm vòng hoa tự tạo.
- Tên: sparkle GIF gốc chạy trong nền chữ + glow pulse.
- Bìa player: video ngắn tự chạy, lặp lại, luôn muted; có poster dự phòng.
- Card/player: fade + rise nhẹ khi vào trang.
- `prefers-reduced-motion: reduce`: tắt video nền, dừng bìa player và hiển thị poster,
  tắt float/glow pulse/entrance, bỏ sparkle GIF; giữ glow tĩnh, nội dung và màu tĩnh.

## 6. Tương tác

- Không có màn hình chờ.
- Nút loa và player: play/pause thật, seek, rewind/forward 10 giây; nhạc không tự phát.
- Bìa player không có tiếng và không ảnh hưởng đến nhạc.
- Social có URL: mở tab mới với `rel="noopener noreferrer"`.
- Social chưa có URL: không điều hướng, báo “đang cập nhật” qua `title`/`aria-description`.
- Bàn phím: skip link, focus ring, Enter/Space trên button, arrow keys trên seek.
- Không fake view count, không fake số liệu.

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
    sparkle.gif
    cursor.png
    fonts\satoshi.woff2
    fonts\be-vietnam-pro-400.woff2
    fonts\be-vietnam-pro-500.woff2
    fonts\be-vietnam-pro-600.woff2
  tests\content.test.mjs
  tools\serve.mjs
  README.md
  DESIGN.md
```

- Static HTML/CSS/JS, không framework, không build step.
- `assets/profile.js` là nguồn dữ liệu duy nhất cho tên, bio, avatar, bìa player, nhạc và social.
- Video/audio remote; mọi asset còn lại local.
- Không deploy, không push.

## 8. Kiểm tra

- `npm test` pass.
- Render 320, 390, 1440; không tràn ngang; card/player đúng tỉ lệ.
- Avatar cá nhân hiển thị tròn, decoration đúng vị trí.
- Video nền chạy, bìa player lặp lại, decoration và tên có motion.
- Reduced-motion tắt video nền/bìa player, hiển thị poster và tắt motion.
- Audio không autoplay; play/pause/seek/rewind/forward hoạt động.
- Pending social không điều hướng; GitHub/Email/portfolio đúng URL.
- Console không lỗi; request local không 404.
- So screenshot với reference tại 390×844 và 1440×900.
