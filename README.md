# Sơn Links

Trang bio-link một trang cho **Nguyễn Trường Sơn**, clone giao diện và hiệu ứng của
`https://guns.lol/nhan_neee`: nền video rừng đêm, lớp chấm, card kính xanh, avatar kèm
decoration, tên phát sáng có sparkle, hàng icon social và player nhạc. Avatar và bìa
player dùng ảnh/video cá nhân do người dùng cung cấp; bìa player là một đoạn video ngắn
lặp lại.

Đây là project độc lập tại `E:\son-links`, không thay thế portfolio hiện có. Trang là
HTML/CSS/JS tĩnh, không framework và không có build step.

## Chạy local

```powershell
cd E:\son-links
npm start
```

Mở <http://127.0.0.1:4173/>. Server chỉ lắng nghe trên `127.0.0.1`.

Chạy kiểm tra nội dung tự động:

```powershell
npm test
```

Các kiểm tra runtime (audio autoplay + fallback khi trình duyệt chặn, âm lượng +
`localStorage`, pending link không điều hướng, reduced motion, tràn ngang, bìa player)
được chạy thủ công bằng Playwright trong quá trình phát triển. Project giữ không
dependency và không build step, nên các kiểm tra đó không nằm trong `npm test`.

## Cấu trúc chính

```text
E:\son-links\
  index.html                  # khung trang, video nền, card, player
  assets\
    profile.js                # tên, bio, avatar, bìa player, nhạc và URL social
    site.js                   # hydrate nội dung, pending state, audio, reduced motion
    styles.css                # clone layout/effect của reference
    avatar.webp               # avatar cá nhân
    avatar-decoration.png     # decoration gốc
    cover.mp4                 # bìa player động (loop 256×256)
    cover-poster.webp         # poster của bìa player
    dot.png                   # lớp chấm nền
    sparkle.gif               # sparkle sau tên
    cursor.png                # custom cursor
    fonts\satoshi.woff2       # Satoshi variable font
    fonts\be-vietnam-pro-400.woff2 # Be Vietnam Pro 400 (fallback chữ tiếng Việt "Satoshi VN")
    fonts\be-vietnam-pro-500.woff2 # Be Vietnam Pro 500 (fallback chữ tiếng Việt "Satoshi VN")
    fonts\be-vietnam-pro-600.woff2 # Be Vietnam Pro 600 (fallback chữ tiếng Việt "Satoshi VN")
  tests\content.test.mjs      # kiểm tra nội dung, asset, audio và accessibility
  tools\serve.mjs             # static server có HTTP Range
```

Video nền và nhạc dùng URL remote của reference để repo không phình to:

```text
https://r2.guns.lol/10fc444a-76ee-44b7-8a87-8e20af33635c.mov
https://r2.guns.lol/16d93932-6949-4337-bbba-bd0bbf94b5e0.mp3
```

Trang cần mạng để tải video nền và nhạc. Các asset còn lại đều local; bìa player là
`assets/cover.mp4` (256×256, không tiếng, khoảng 108 KB) nên tải rất nhẹ.

### Font

- Font chính là **Satoshi** variable (`assets/fonts/satoshi.woff2`).
- **Satoshi không có đủ glyph tiếng Việt có dấu sẵn** (ví dụ `ễ`, `ờ`, `ơ`, `ư`); trước đây
  Chrome rơi sang Segoe UI cho riêng các ký tự Satoshi thiếu khiến dấu không khớp. Trang thêm
  family **"Satoshi VN"** (Be Vietnam Pro 400/500/600, `assets/fonts/be-vietnam-pro-*.woff2`)
  làm **fallback chỉ cho chữ tiếng Việt** qua `unicode-range`, không ảnh hưởng chữ Latin.
- `body` dùng stack `"Satoshi", "Satoshi VN", "Segoe UI", system-ui, sans-serif`; Segoe UI
  chỉ còn là dự phòng cuối khi cả hai font trên không khả dụng.
- **Ngoại lệ cho tên:** Satoshi dựng dấu tiếng Việt sai vị trí cho tên, nên `.name` dùng
  `font-family: "Satoshi VN", "Satoshi", "Segoe UI", system-ui, sans-serif;` (Be Vietnam Pro
  trước) + `letter-spacing: -0.01em;`; phần còn lại trang vẫn Satoshi + fallback tiếng Việt.

## Thay avatar

Ghi đè `assets/avatar.webp` bằng ảnh vuông (tối thiểu 256×256 px), hoặc đổi `avatar`
trong `assets/profile.js`:

```js
avatar: 'assets/avatar-cua-ban.jpg',
```

Nếu đổi sang file khác, đặt file trong `assets/` và cập nhật đường dẫn. `initProfile()`
trong `assets/site.js` đặt alt thành “Ảnh đại diện của …”.

## Thay bìa động của player

Bìa player là video vuông lặp lại, không tiếng. Ghi đè hai file:

```text
assets/cover.mp4           # video 1:1, H.264/MP4, nên ngắn và nhẹ
assets/cover-poster.webp   # frame đầu của video, dùng làm poster
```

Hoặc đổi đường dẫn trong `assets/profile.js`:

```js
cover: {
  src: 'assets/cover.mp4',
  poster: 'assets/cover-poster.webp',
},
```

Video được đặt trong khung 65×65 với `object-fit: cover`, tự phát khi trang mở nhưng
luôn `muted` và `loop`; video không có tiếng nên không ảnh hưởng đến nhạc. Với
`prefers-reduced-motion: reduce`, video bìa dừng và hiển thị poster tĩnh.

## Thay nhạc nền

Sửa `audio` trong `assets/profile.js`:

```js
audio: {
  src: 'https://example.com/nhac-cua-ban.mp3',
  title: 'Tên bản nhạc',
  artist: 'Tên nghệ sĩ',
  loop: true,
},
```

Có thể dùng file local trong `assets/` hoặc `media/`; giữ đường dẫn tương đối nếu chạy
local. Nhạc **tự phát khi mở trang**; trang cố gắng `audio.play()`. Nếu trình duyệt chặn
autoplay có tiếng theo chính sách của nó (ví dụ chưa có tương tác người dùng), trang gắn
listener một lần cho `pointerdown`/`keydown` và thử phát lại đúng một lần ở tương tác đầu
tiên (trừ nút play của player, để nút đó tự phát/dừng không bị tranh chấp); sau khi phát
được hoặc sau khi người dùng đã dừng, listener được gỡ và **không tự phát lại**. Không có
cách nào trang vượt qua chính sách autoplay của trình duyệt; đây là mức tốt nhất một trang
tĩnh được phép làm. Đây không phải autoplay giả.

Khi trình duyệt chặn autoplay, trang hiện một **gợi ý nhẹ** không chặn thao tác:
`<p class="audio-hint" data-audio-hint hidden role="status" aria-live="polite">♪ chạm nhẹ
để nghe nhạc</p>`, đặt giữa trên cùng (`z-index: 9`, `pointer-events: none`, không khuất
nút loa, không tràn ngang, thu nhỏ ở `≤370px`); chỉ xuất hiện khi lần `audio.play()` đầu
bị từ chối, **không** xuất hiện khi autoplay được cho phép, tự ẩn ngay khi phát được và
**không** hiện lại sau khi người dùng đã dừng; không hijack focus; hiệu ứng `float` nhẹ +
`♪` `bob`, tắt khi `prefers-reduced-motion`.

### Âm lượng

- Nút loa góc trên trái (`.sound`, `data-volume-toggle`) **không** phát/dừng nhạc nữa;
  nó mở/đóng panel âm lượng `.volume-panel` (`data-volume-panel`) nằm **ngay bên phải
  nút** trên cùng một hàng, căn giữa dọc; nút play/pause trong player vẫn là nút
  phát/dừng duy nhất.
- Panel có `input[type=range]` `0–100` (`data-volume`, mặc định `80`) và nhãn phần trăm
  (`data-volume-value`); mức `0` tắt tiếng (`audio.muted`), mức `>0` bỏ tắt tiếng; icon
  `data-icon-volume-muted|low|high`: muted ở 0%, low khi `<50%`, high khi `≥50%`.
- Mức âm lượng được lưu vào `localStorage` key `son-links-volume` (giá trị `0..1`, mặc
  định `0.8`); mở lại trang giữ nguyên. Giá trị lưu không hợp lệ bị bỏ qua về mặc định;
  lỗi truy cập storage được nuốt.
- Bàn phím: mở/đóng bằng `Enter`/`Space`, `Escape` đóng và trả focus về nút, click ra
  ngoài đóng, focus rời `.volume` đóng, range thao tác bằng mũi tên/`Home`/`End`; mở
  panel focus vào range.

## Thêm link Facebook / Telegram / Zalo / Steam

Mở `assets/profile.js` và điền URL thật vào từng mục:

```js
socials: [
  { id: 'facebook', label: 'Facebook', url: 'https://www.facebook.com/ten-cua-ban' },
  { id: 'telegram', label: 'Telegram', url: 'https://t.me/ten-cua-ban' },
  { id: 'zalo', label: 'Zalo', url: 'https://zalo.me/so-dien-thoai' },
  { id: 'steam', label: 'Steam', url: 'https://steamcommunity.com/id/ten-cua-ban' },
  // ...
],
```

- URL để trống (`''`) sẽ hiển thị trạng thái **“đang cập nhật”**: icon vẫn còn, nhưng
  không điều hướng và được thông báo qua `aria-disabled` / `title`.
- Link `http(s)` mở tab mới với `rel="noopener noreferrer"`; `mailto:` mở ứng dụng mail.
- Link portfolio nằm ở `portfolioUrl` trong cùng file.

## Ghi chú

- Trang chỉ chạy local, **chưa được deploy** và không có backend.
- Không có màn hình “click to enter”, không có số lượt xem hay thống kê giả.
- Có hỗ trợ `prefers-reduced-motion: reduce`: video nền và bìa player dừng (bìa hiển thị
  poster tĩnh), decoration và glow pulse của tên dừng, hiệu ứng vào trang tắt; glow tĩnh
  của tên vẫn giữ.
- Avatar và bìa player là asset cá nhân do người dùng cung cấp. Các asset còn lại lấy từ
  reference theo xác nhận của người dùng; thay bằng asset cá nhân nếu cần.
- `DESIGN.md` là tài liệu thiết kế của project.
