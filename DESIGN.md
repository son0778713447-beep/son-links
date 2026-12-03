# Sơn Links — Design Doc

## 1. Mục tiêu

Một trang bio-link một trang, lấy cảm hứng từ `guns.lol/nhan_neee`, dùng cho Nguyễn Trường Sơn. Trang là project riêng, không thay thế portfolio hiện tại.

Điểm khác reference:

- Bỏ màn hình “click to enter”; vào trang là thấy nội dung ngay.
- Thêm Facebook, Telegram, Zalo, Steam bên cạnh GitHub và Email.
- Không dùng avatar, nhạc, ảnh nền hoặc thông tin cá nhân của trang mẫu.
- Không hiển thị số lượt xem giả.

## 2. Nội dung

- Tên: **Nguyễn Trường Sơn**
- Vai trò: **Backend Developer Intern · .NET & Web**
- Bio ngắn: **Sinh viên Công nghệ phần mềm ĐH Nha Trang. Đang thực tập .NET tại Sweetsoft.**
- Avatar: placeholder monogram `S.` (thay bằng ảnh thật sau).
- Liên kết: Facebook, Telegram, Zalo, Steam, GitHub, Email.
- Liên kết phụ: portfolio `https://son0778713447-beep.github.io/cv/`.
- Nhạc: một bản ambient loop tự tạo, dùng làm placeholder; không dùng nhạc có bản quyền.

Các URL Facebook/Telegram/Zalo/Steam sẽ nằm trong một object cấu hình. Nếu chưa có link thật, icon vẫn hiển thị nhưng ở trạng thái “đang cập nhật”, không dẫn tới link tự đoán.

## 3. Bố cục

### Mobile (320–430px)

- Nền full viewport.
- Nút bật/tắt âm thanh ở góc trên trái, dạng ô kính 52–60px.
- Cột nội dung rộng bằng viewport trừ 15px mỗi bên.
- Card kính ở giữa:
  - avatar tròn 118–128px, có vòng trang trí;
  - tên lớn, phát sáng;
  - bio 2–4 dòng;
  - hàng icon social;
  - dòng trạng thái nhỏ thay cho view count giả.
- Player nhạc ở dưới card, cùng chiều rộng.

### Desktop (768px+)

- Cột nội dung max-width khoảng 430px, căn giữa.
- Card và player giữ tỉ lệ giống mobile, không kéo full chiều ngang.
- Nền vẫn full viewport, có chiều sâu và chuyển động rất nhẹ.

## 4. Visual

- Nền: xanh đêm gần đen, gradient radial, lớp chấm mờ, sao nhỏ chuyển động chậm, vignette.
- Accent: cyan `#00c8ff`.
- Card: gradient kính `rgba(255,255,255,.10)` → `rgba(0,208,255,.10)`, viền sáng mảnh, radius 20px.
- Chữ: Be Vietnam Pro (local, hỗ trợ tiếng Việt); tên dùng weight 700, thân dùng 400/500.
- Tên có glow cyan và vài đốm sáng nhỏ; không dùng ký tự Unicode biến đổi font.
- Icon social: nút kính tròn/vuông bo góc, icon trắng/cyan, có tooltip và focus ring.
- Player: artwork placeholder, tên track, thời lượng, progress bar, play/pause, tua lại/tiếp.
- Không dùng custom cursor để không cản trở thao tác.

## 5. Tương tác

- Vào trang: card và player fade/slide lên nhẹ; không có màn hình chờ.
- Nút loa góc trái: bật/tắt tiếng; trạng thái có nhãn rõ ràng.
- Player: play/pause thật, progress bar có thể kéo, thời gian cập nhật; nhạc không tự phát khi tải trang.
- Social icon: mở tab mới với `rel="noopener noreferrer"`; icon chưa có link thì không điều hướng.
- `prefers-reduced-motion`: tắt animation nền và hiệu ứng chuyển động.
- Bàn phím: mọi control đều focus được, có `:focus-visible`.

## 6. Kỹ thuật

- Static HTML/CSS/JS, không framework, không build step.
- Cấu trúc dự kiến:

```text
E:\son-links\
  index.html
  assets\
    styles.css
    site.js
    avatar-placeholder.svg
    fonts\
  media\
    ambient-loop.wav
  README.md
  DESIGN.md
  package.json (chỉ để chạy test/content check)
```

- Nội dung dễ sửa: tên, bio, link, nhạc nằm trong `assets/site.js`.
- Ảnh/video nền thật có thể thêm sau; trước mắt dùng nền CSS để nhẹ và ổn định.
- Không cần backend.

## 7. Kiểm tra

- Render ở 320, 390, 768 và 1440px; không tràn ngang.
- Kiểm tra console không lỗi, request không fail.
- Kiểm tra keyboard: Tab qua các link/control, Enter/Space hoạt động.
- Kiểm tra audio: play/pause, seek, mute; không autoplay.
- Kiểm tra link: đúng URL, mở tab mới, link chưa cập nhật không điều hướng.
- Kiểm tra `prefers-reduced-motion`.
- Chạy test nội dung cơ bản bằng Node nếu có.

## 8. Chưa chốt

- URL thật của Facebook, Telegram, Zalo, Steam.
- Ảnh avatar thật (nếu muốn thay monogram).
- Ảnh/video nền thật (nếu muốn thay nền CSS).
- Bài nhạc thật (nếu muốn thay ambient placeholder).
- Có deploy lên GitHub Pages hay chỉ chạy local.

## 9. Phê duyệt

Cần người dùng xác nhận design doc này trước khi bắt đầu code.
