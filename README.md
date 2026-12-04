# Sơn Links

Trang bio-link một trang cho **Nguyễn Trường Sơn**, clone giao diện và hiệu ứng của
`https://guns.lol/nhan_neee`: nền video rừng đêm, lớp chấm, card kính xanh, avatar kèm
decoration, tên phát sáng có 20 ngôi sao lấp lánh, đuôi sao nhỏ theo con trỏ, hàng icon
social và player nhạc. Avatar có thêm
**chấm trạng thái Discord trực tiếp** ở góc dưới-phải. Avatar và bìa player dùng ảnh/video
cá nhân do người dùng cung cấp; bìa player là một đoạn video ngắn lặp lại.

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
`localStorage`, social link live, bộ đếm lượt xem + fallback khi chặn request,
reduced motion, tràn ngang, bìa player)
được chạy thủ công bằng Playwright trong quá trình phát triển. Project giữ không
dependency và không build step, nên các kiểm tra đó không nằm trong `npm test`.

## Cấu trúc chính

```text
E:\son-links\
  index.html                  # khung trang, video nền, card, player
  assets\
    profile.js                # tên, bio, avatar, bìa player, nhạc, URL social và Discord ID
    site.js                   # hydrate nội dung, social, audio, âm lượng, reduced motion, đuôi sao, trạng thái Discord, lượt xem
    styles.css                # clone layout/effect của reference
    avatar.webp               # avatar cá nhân
    avatar-decoration.png     # decoration gốc
    cover.mp4                 # bìa player động (loop 256×256)
    cover-poster.webp         # poster của bìa player
    dot.png                   # lớp chấm nền
    cursor.png                # custom cursor
    fonts\satoshi.woff2       # Satoshi variable font
    fonts\inter-vietnamese-400.woff2 # official Inter v20 Vietnamese subset (fallback "Satoshi VN")
    fonts\inter-vietnamese-500.woff2 # same variable subset
    fonts\inter-vietnamese-600.woff2 # same variable subset
    music\                    # năm MP3 local của playlist
      love-is-a-beautiful-pain.mp3
      co-chut-ngot-ngao.mp3
      bien-dao-va-em.mp3
      despacito.mp3
      kawaiikute-gomen.mp3
  tests\content.test.mjs      # kiểm tra nội dung, asset, audio và accessibility
  tools\serve.mjs             # static server có HTTP Range
```

Video nền dùng URL remote của reference; nhạc là playlist 6 track: track 1 dùng URL remote
của reference, năm track còn lại là MP3 local trong `assets/music/`:

```text
https://r2.guns.lol/10fc444a-76ee-44b7-8a87-8e20af33635c.mov
https://r2.guns.lol/16d93932-6949-4337-bbba-bd0bbf94b5e0.mp3
assets/music/love-is-a-beautiful-pain.mp3
assets/music/co-chut-ngot-ngao.mp3
assets/music/bien-dao-va-em.mp3
assets/music/despacito.mp3
assets/music/kawaiikute-gomen.mp3
```

Trang cần mạng để tải video nền và track nhạc remote; năm MP3 local chạy offline. Các asset
còn lại đều local; bìa player là `assets/cover.mp4` (256×256, không tiếng, khoảng 108 KB)
nên tải rất nhẹ.

### Font

- Font chính là **Satoshi** variable (`assets/fonts/satoshi.woff2`); Satoshi vẫn vẽ chữ Latin.
- **Fallback tiếng Việt là subset Inter v20 chính thức (OFL)** `inter-vietnamese-400.woff2` /
  `inter-vietnamese-500.woff2` / `inter-vietnamese-600.woff2` (`assets/fonts/`) dưới **family
  alias nội bộ `"Satoshi VN"`**, làm **fallback chỉ cho chữ tiếng Việt** qua `unicode-range`,
  không ảnh hưởng chữ Latin.
- Ba file `inter-vietnamese-*.woff2` giống hệt nhau vì subset là variable font phủ
  100–900; cùng một file phục vụ 400/500/600. Bản chính thức này căn dấu ngã của `ễ`
  giữa nguyên âm; subset cũ đẩy dấu ngã sang phải.
- Vì sao: Satoshi và Be Vietnam Pro đặt dấu tiếng Việt sai ở cỡ chữ nhỏ; dấu huyền/dấu ngã
  của Inter căn giữa, dính với nguyên âm và hợp phong cách hình học.
- `body` dùng stack `"Satoshi VN", "Satoshi", "Segoe UI", system-ui, sans-serif`: fallback
  tiếng Việt đứng **trước** để glyph tiếng Việt sẵn có của Satoshi không bao giờ thắng;
  `unicode-range` giữ chữ Latin trên Satoshi. Segoe UI chỉ còn là dự phòng cuối khi cả hai
  font trên không khả dụng.
- `.name` và `.intro-title` dùng `font-family: "Satoshi VN", "Satoshi", "Segoe UI", system-ui,
  sans-serif;` + `letter-spacing: -0.01em;`; phần còn lại trang theo stack body.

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

Player là **playlist 6 track**. Sửa `audio` trong `assets/profile.js`:

```js
audio: {
  loop: true,
  tracks: [
    {
      src: 'https://example.com/nhac-cua-ban.mp3', // hoặc local 'assets/music/...'
      title: 'Tên bản nhạc',
      artist: 'Tên nghệ sĩ',
      lang: 'vi',
    },
    // thêm track khác...
  ],
},
```

- Mỗi track cần `src` (remote hoặc local tương đối, không rename/re-encode file local),
  `title` bắt buộc; `artist` (hiển thị `title · artist`) và `lang` (cập nhật `lang` của
  tiêu đề, `title`/`artist`/`lang` được đồng bộ khi chuyển track).
- **Sáu track**: track 1 là bài tiếng Trung gốc
  `https://r2.guns.lol/16d93932-6949-4337-bbba-bd0bbf94b5e0.mp3`; năm track còn lại là MP3
  local trong `assets/music/` (`love-is-a-beautiful-pain`, `co-chut-ngot-ngao`,
  `bien-dao-va-em`, `despacito`, `kawaiikute-gomen`).
- Nút **Bài trước** (`data-prev-track`, `aria-label="Bài trước"`) và **Bài tiếp theo**
  (`data-next-track`, `aria-label="Bài tiếp theo"`) chuyển track (**không còn tua ±10 giây**);
  chuyển track phát ngay, reset thời gian về `0:00`, `title`/`lang` cập nhật.
- **Auto-advance**: hết track (`ended`) tự nhảy track kế tiếp và phát; **wrap**: track cuối
  → track đầu, track đầu bấm “Bài trước” → track cuối.
- **Loop**: `audio.loop = tracks.length === 1 && profile.audio.loop !== false;` — playlist
  nhiều track **không** `loop`, dựa `ended` để wrap; chỉ một track thì `loop` khi
  `profile.audio.loop !== false`. `profile.audio.loop` mặc định `true`.
- `<audio data-audio preload="metadata" autoplay>` **không** có `loop` attribute; JS set
  `audio.loop`.
- Nhạc **tự phát khi mở trang** khi trình duyệt cho phép; JS cố gắng `audio.play()`.
  `autoplay` vẫn nằm trong markup theo spec, nên với chính sách autoplay dễ dãi trình
  duyệt có thể phát nhạc **trước khi gate được đóng**; gate chỉ là lớp UX, không phải
  khóa âm thanh cứng. Trang không thể vượt qua chính sách autoplay của trình duyệt.
- **Lỗi media** (`error`: thiếu file, remote/CDN lỗi, decode lỗi, offline): tự động bỏ
  qua track lỗi sang track kế tiếp (wrap), tối đa **một vòng playlist**; nếu mọi track
  đều lỗi thì dừng ở trạng thái paused, không lặp request vô hạn. Chỉ lỗi
  `NotAllowedError` từ `play()` mới bật listener một lần `pointerdown`/`keydown` để mở
  khóa autoplay; lỗi media khác gỡ listener này.

### Màn hình chào (intro gate)

- Mỗi lần mở trang, hiện **màn hình chào toàn màn hình** dễ thương, không chữ "click to
  enter" kiểu corporate:
  `<dialog class="intro" data-intro aria-labelledby="intro-title" aria-describedby="intro-sub">`,
  `showModal()` (focus trap + inert phía sau + `::backdrop` tối mờ), bên trong một
  `<button class="intro-hit" data-intro-dismiss aria-label="Bắt đầu và phát nhạc">` **kính,
  full-size**, `♪` `aria-hidden` nhỏ, `.intro-title` **“Hello cậu”** + `.intro-wave`
  `👋` `aria-hidden` `intro-wave` (wave `-8deg`→`10deg`→`-8deg` ~2.4s, `transform-origin`
  cổ tay; tắt khi reduced-motion, font tiếng Việt an toàn), `.intro-line.intro-sub`
  **“Chúc cậu một ngày vui vẻ”** (`intro-sub`, `clamp(16px,4.2vw,18px)` 600, kèm
  `.intro-smile` `😊` `aria-hidden` ngay sau câu), `.intro-line.intro-cta`
  **“Chạm vào bất kì để tận hưởng nhạc nhé”** (nhỏ hơn, cyan mờ hơn); spans không `<h1>`;
  không bị busy; vừa 320/390/1440 không tràn ngang.
- Bấm/chạm **bất kỳ đâu** trên gate (hoặc `Enter`/`Space`/`Escape` bàn phím): guard chống
  đóng hai lần, thêm class `is-leaving` (fade/scale-out ~220ms), `intro.close()`, **gọi
  `audio.play()` ngay trong cử chỉ**, focus về `main` (`tabindex=-1`, `preventScroll`);
  `cancel` (Escape) `preventDefault` + cùng đường đóng. Không hiện lại trong lần tải này;
  **không** lưu `localStorage`/`sessionStorage` để bỏ qua khi reload.
- Khi có gate, `initAudio()` **không** gọi `attemptAutoplay()` của JS lúc tải, chờ cử chỉ
  đóng gate để phát. Gate là lớp UX, **không** phải khóa âm thanh cứng: `autoplay` vẫn có
  trong markup nên trình duyệt với chính sách autoplay dễ dãi có thể phát trước khi đóng
  gate; trang không thể vượt qua chính sách autoplay của trình duyệt. Nếu `showModal`
  không khả dụng/ném lỗi (hoặc không có gate), quay về hành vi `attemptAutoplay()`. Nếu
  `audio.play()` sau gate bị từ chối bởi autoplay policy (`NotAllowedError`), gắn lại
  listener một lần `pointerdown`/`keydown` (`unlockAutoplay`, trừ nút `[data-play]`) làm
  lưới an toàn; sau khi phát được gỡ listener, **không tự phát lại** sau khi người dùng
  đã dừng. Lỗi media không bật listener này; chúng đi qua đường bỏ qua track lỗi ở trên.
- `<audio data-audio preload="metadata" autoplay>` vẫn có `autoplay`; không có `loop`
  attribute, JS set `audio.loop` theo độ dài playlist.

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

## Liên kết social

Bảy icon trong `assets/profile.js` (`socials`, cùng `index.html`) là **link live**,
đúng thứ tự: **Facebook, Discord, TikTok, Zalo, Steam, GitHub, Email**.

```js
socials: [
  { id: 'facebook', label: 'Facebook', url: 'https://www.facebook.com/nguyen.truong.son.33058?locale=vi_VN' },
  { id: 'discord', label: 'Discord', url: 'https://discord.com/users/1124362061523193906' },
  { id: 'tiktok', label: 'TikTok', url: 'https://www.tiktok.com/@son290620050' },
  { id: 'zalo', label: 'Zalo', url: 'https://zalo.me/0389078582' },
  { id: 'steam', label: 'Steam', url: 'https://steamcommunity.com/profiles/76561199576549086' },
  { id: 'github', label: 'GitHub', url: 'https://github.com/son0778713447-beep' },
  { id: 'email', label: 'Email', url: 'mailto:son.nt.65cntt@ntu.edu.vn' },
],
```

- Link `http(s)` (`Facebook`, `Discord`, `TikTok`, `Zalo`, `Steam`, `GitHub`) mở tab mới với
  `target="_blank"` + `rel="noopener noreferrer"`; `mailto:` (`Email`) mở ứng dụng mail.
- SVG `aria-hidden="true" focusable="false"`; không còn trạng thái cập nhật.
- Logo Facebook, Discord, TikTok, Zalo, Steam, GitHub, Email là icon Simple Icons/local; nút Zalo dùng **wordmark Zalo** (Simple Icons) khắc rỗng trong badge tròn đặc, đồng bộ với Facebook.
- Icon `36px`, gap `9px`; ở `max-width: 359px` icon co còn `32px` và gap `6px` để bảy
  icon vừa một hàng trong bề rộng nội dung card `320px`.
- Link `Hồ sơ ↗` (`data-profile-portfolio`) nằm ở meta cuối card, `portfolioUrl` trong
  cùng file `assets/profile.js`; nhãn tiếng Việt **Hồ sơ ↗** (không còn nhãn `Portfolio`).

### Chấm trạng thái Discord

- Chấm tròn **24×24** nằm ở góc **dưới-phải** avatar (`right: 1px; bottom: 1px`), icon
  **18×18**, viền 3px màu `--status-ring: #0b1020` để tách khỏi ảnh; `z-index` nằm trên
  decoration. Trạng thái ẩn (`hidden`) cho tới khi có dữ liệu thật.
- Nguồn presence: **Lanyard REST**
  `GET https://api.lanyard.rest/v1/users/${profile.discordId}`. Discord ID hiện tại là
  `1124362061523193906` (`sunsunn4924`), khai báo một lần ở `discordId` trong
  `assets/profile.js`; link social Discord cũng dựng từ ID này.
- `initDiscordStatus()` trong `assets/site.js` cập nhật **30 giây/lần**, bỏ qua request
  khi tab ẩn và refresh ngay khi tab hiện lại; mỗi request có `AbortController` timeout
  5 giây, `cache: 'no-store'`, không chồng request.
- Icon và màu theo Discord: **online** xanh `#45a366`; **idle** vàng `#ffc04e` khuyết
  hình trăng; **dnd** đỏ `#da3e44` có gạch ngang; **streaming** tím `#9147ff` có nút play
  (khi `activities` có `type === 1`); **offline/invisible** xám `#84858d` vòng rỗng.
- `aria-label`/`title` tiếng Việt: `Đang hoạt động`, `Đang chờ`, `Không làm phiền`,
  `Đang phát trực tiếp`, `Ngoại tuyến`.
- 404 / lỗi mạng / timeout / JSON sai / trạng thái lạ: **ẩn chấm**, không bao giờ hiện
  trạng thái giả. Lanyard công khai presence của tài khoản; trang không cần bot, backend
  hay dependency mới.

### Bộ đếm lượt xem (Abacus)

- Meta góc dưới card có ba mục: vị trí + **lượt xem** gói trong nhóm trái `.meta-left`
  (`inline-flex`, `align-items: center`, `gap: 7px`, `min-width: 0`); icon mắt + số
  **nằm ngay bên phải** “Nha Trang, Việt Nam”, cách 7px, nhóm căn trái; `aria-label`/
  `title` `Lượt xem trang`, sau khi tải `Lượt xem: N`; `Hồ sơ ↗` vẫn căn phải; cả ba
  mục vẫn vừa 320px không tràn ngang.
- `initViews()` trong `assets/site.js` gọi
  `GET https://abacus.jasoncameron.dev/hit/son-links-nts/visits-2026`
  (`cache: 'no-store'`, `Accept: application/json`, `AbortController` timeout 5s).
- **Bộ đếm toàn cục (global)**: **mỗi lần tải trang +1**; số hiển thị là giá trị thật
  từ API, định dạng `Intl.NumberFormat('vi-VN')`. Không bịa số.
- **Production key: `son-links-nts/visits-2026`.** Key này được tạo bằng `/create` nên
  có admin key để reset về 0; key cũ `son-links-nts/visits` tạo bằng `/hit` không reset
  được. Admin key chỉ lưu ngoài repo, không commit.
- Nếu request lỗi / `!response.ok` / JSON không hợp lệ / `value` không hữu hạn hoặc `< 0`
  / quá 5s, phần tử giữ `hidden`, không hiện `0` hay `—` như dữ liệu thật.
- **Không cookie, không `localStorage`** cho bộ đếm; không backend riêng.

## Ghi chú

- Trang đã deploy tại **https://son0778713447-beep.github.io/son-links/** (GitHub Pages,
  nhánh `main`, repo `son0778713447-beep/son-links`); không có backend riêng.
- Không có màn hình “click to enter”, không có thống kê giả; số lượt xem lấy từ API
  Abacus toàn cục (`son-links-nts/visits-2026`), ẩn khi không lấy được.
- Có hỗ trợ `prefers-reduced-motion: reduce`: video nền và bìa player dừng (bìa hiển thị
  poster tĩnh), decoration và glow pulse của tên dừng, 20 sao trên tên và đuôi sao theo
  con trỏ tắt, hiệu ứng vào trang tắt; glow tĩnh của tên vẫn giữ.
- Đuôi sao theo con trỏ chỉ chạy trên pointer chính xác (`pointerType === 'mouse'`), throttle
  45ms, tối đa 24 hạt, mỗi hạt tan sau 750ms; lớp phủ `pointer-events: none` nên không
  chặn click.
- Avatar và bìa player là asset cá nhân do người dùng cung cấp. Các asset còn lại lấy từ
  reference theo xác nhận của người dùng; thay bằng asset cá nhân nếu cần.
- `DESIGN.md` là tài liệu thiết kế của project.
