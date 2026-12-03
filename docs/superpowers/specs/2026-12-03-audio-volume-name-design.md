# Audio autoplay, volume control and Vietnamese font fallback — Design

## 1. Mục tiêu

Sửa ba vấn đề trên trang Sơn Links:

1. Nhạc tự phát khi mở trang.
2. Nút góc trên trái dùng để điều chỉnh âm lượng, không còn là nút play/pause.
3. Dấu ngã trong “Nguyễn” hết lệch.

## 2. Nguyên nhân lỗi dấu ngã

Font Satoshi Variable 2.000 không có glyph dựng sẵn cho các nguyên âm tiếng Việt
(`ễ`, `ờ`, `ơ`, `ư`, …). Chrome thử Satoshi trước, thiếu glyph nên rơi sang
Segoe UI Semibold cho riêng các ký tự đó. Segoe UI có metric và thiết kế dấu khác
Satoshi, nên dấu `~` trên `ễ` bị đẩy cao và lệch phải so với phần chữ Satoshi.

Bằng chứng: `CSS.getPlatformFontsForNode` trả về 15 glyph Satoshi + 3 glyph
Segoe UI Semibold cho tên; `fontTools` xác nhận Satoshi không có U+1EC5 (`ễ`),
U+1EDD (`ờ`), U+01A1 (`ơ`), U+01B0 (`ư`).

## 3. Hướng sửa

### 3.1. Font dự phòng tiếng Việt

Thêm Be Vietnam Pro 400/500/600 (đã có trong lịch sử project) làm family
`"Satoshi VN"`, chỉ khai báo với `unicode-range` của Vietnamese subset:

```css
unicode-range: U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169,
  U+01A0-01B1, U+01AF-01B0, U+1EA0-1EF9, U+20AB;
```

`body` dùng stack `"Satoshi", "Satoshi VN", "Segoe UI", system-ui, sans-serif`.
Chữ Latin vẫn do Satoshi vẽ; chỉ các ký tự tiếng Việt mà Satoshi thiếu mới rơi sang
Be Vietnam Pro. Cách này giữ được phần lớn giao diện reference và sửa đúng gốc lỗi.

Ngoại lệ đã được kiểm chứng: Satoshi tự ghép `ễ` từ `ê` + dấu ngã bằng GSUB `ccmp`,
nên dù `unicode-range` loại trừ U+1EC5, Chrome vẫn vẽ `ễ` bằng Satoshi với dấu lệch.
Vì vậy riêng `.name` dùng `"Satoshi VN"` (Be Vietnam Pro) trước Satoshi:

```css
.name {
  font-family: "Satoshi VN", "Satoshi", "Segoe UI", system-ui, sans-serif;
  letter-spacing: -0.01em;
}
```

`letter-spacing: -0.01em` bảo đảm tên vẫn một dòng ở 320px (Be Vietnam Pro rộng hơn
Satoshi khoảng 4%). Các phần còn lại của trang vẫn dùng Satoshi + fallback.

### 3.2. Autoplay

- Thêm `autoplay` cho `<audio data-audio>`.
- `initAudio()` gọi `audio.play()` ngay sau khi gán `src`, `loop`, `volume`.
- Nếu trình duyệt chặn autoplay có tiếng, gắn listener một lần cho
  `pointerdown`/`keydown`; lần tương tác đầu tiên (trừ nút play của player) sẽ gọi
  `play()` và gỡ listener khi thành công.
- Không hứa vượt được chính sách autoplay của trình duyệt; đây là mức tốt nhất
  một trang web được phép làm.

### 3.3. Điều chỉnh âm lượng

- Nút `.sound` góc trái thành nút mở/đóng panel âm lượng:
  `aria-expanded`, `aria-controls="volume-panel"`, `title` động.
- Panel đặt dưới nút, gồm range `0–100` (`data-volume`) và nhãn phần trăm
  (`data-volume-value`).
- Kéo range đặt `audio.volume`; mức 0 đặt `audio.muted = true`, mức > 0 bỏ mute.
- Icon có ba trạng thái: muted (0%), low (<50%), high (≥50%).
- Mở panel thì focus range; Escape đóng và trả focus về nút; click ra ngoài đóng.
- Lưu mức âm lượng vào `localStorage` key `son-links-volume`; mặc định 80%.
- Nút play/pause trong player vẫn giữ nguyên chức năng.

## 4. Không làm

- Không thêm dịch vụ, backend hay dependency mới.
- Không đổi bố cục card/player ngoài vùng nút góc trái.
- Không fake autoplay nếu trình duyệt chặn; không tự bật âm thanh sau khi người dùng
  đã pause.
- Không deploy/push.

## 5. Kiểm tra

- `npm test` pass.
- Tên và bio không còn glyph Segoe UI cho `ễ`, `ờ`, `ơ`, `ư`; dấu ngã cân đối ở
  1440 và 390.
- Autoplay chạy khi trình duyệt cho phép; khi bị chặn, click/chạm/phím đầu tiên phát.
- Volume 0/50/100 thay đổi âm thanh thật; icon và phần trăm đúng; panel đóng/mở
  bằng chuột, bàn phím, Escape, click ngoài.
- Player play/pause, seek, rewind/forward vẫn hoạt động.
- 320/390/1440 không tràn ngang; console không lỗi.
- Reduced motion vẫn tắt video nền/bìa và giữ poster.
