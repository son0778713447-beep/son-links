# Sơn Links

Trang bio-link một trang cho **Nguyễn Trường Sơn** — Backend Developer Intern · .NET & Web.
Đây là project độc lập tại `E:\son-links`, không thay thế portfolio hiện có.

Trang là HTML/CSS/JS tĩnh, không framework và không có build step. Font Be Vietnam Pro
được lưu cục bộ trong `assets/fonts/`; trang không tải font hay asset từ host bên ngoài.

## Chạy local

```powershell
cd E:\son-links
npm start
```

Mở <http://127.0.0.1:4173/>. Server chỉ lắng nghe trên `127.0.0.1`.

Chạy kiểm tra nội dung:

```powershell
npm test
```

## Cấu trúc chính

```text
E:\son-links\
  index.html               # khung trang, metadata, skip link
  assets\
    profile.js             # tên, bio, avatar, nhạc và URL social
    site.js                # hydrate nội dung, trạng thái pending, audio player
    styles.css             # giao diện, nền động, responsive, reduced motion
    avatar-placeholder.svg # avatar tạm chữ S.
    favicon.svg
    fonts\                 # Be Vietnam Pro (woff2, cục bộ)
  media\
    ambient-loop.wav       # nhạc nền tạm 28 giây
  tests\content.test.mjs   # kiểm tra nội dung, audio và accessibility
  tools\
    serve.mjs              # static server có HTTP Range cho audio
    make-ambient.mjs       # tạo lại nhạc nền tạm
```

## Thay avatar

Cách nhanh nhất là ghi đè `assets/avatar-placeholder.svg` bằng ảnh thật (giữ nguyên tên
file và đường dẫn tương đối). Ảnh nên vuông, tối thiểu 256×256 px.

Nếu dùng file JPG/PNG/WEBP, đặt file trong `assets/` rồi sửa `avatar` trong
`assets/profile.js`:

```js
avatar: 'assets/avatar-cua-ban.jpg',
```

`initProfile()` trong `assets/site.js` đang đặt alt là “Ảnh đại diện tạm của …”.
Khi thay ảnh thật, sửa câu alt đó cho phù hợp.

## Thay nhạc nền

Ghi đè `media/ambient-loop.wav` bằng file WAV của bạn, hoặc sửa `audio` trong
`assets/profile.js`:

```js
audio: {
  src: 'media/ambient-loop.wav',
  title: 'Tên bản nhạc',
  artist: 'Tên nghệ sĩ',
  loop: true,
},
```

Giữ đường dẫn tương đối. Nếu đổi định dạng file, cập nhật `src` tương ứng. Muốn tạo lại
bản ambient placeholder hiện tại:

```powershell
npm run audio
```

Nhạc không bao giờ tự phát; người dùng phải bấm nút play hoặc nút loa ở góc trên trái.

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
- Có hỗ trợ `prefers-reduced-motion: reduce`: nền động và hiệu ứng vào trang dừng lại.
- `DESIGN.md` là tài liệu thiết kế gốc của project.
