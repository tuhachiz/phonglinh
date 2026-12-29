# Phong Linh · Hành trình nhẫn giả

Game hành động 2D dành cho **iPhone và Android ở chế độ ngang**. Bản 1.20 có 3 nhân vật, 34 nhẫn thuật, 4 linh thú, 8 nhiệm vụ, sân tập, đấu đơn và tháp 13 tầng.

![Phong Linh](docs/title-phone.webp)

## Chạy ngay

Dùng Node.js 22 trở lên. Dự án đã có đủ mã nguồn, hình ảnh, phông chữ và mã tạo âm thanh. Không cần cài gói npm, đăng nhập, khóa API hay máy chủ dữ liệu.

```sh
npm start
```

Mở [trang giới thiệu](http://127.0.0.1:8080/) trên máy tính. Để chơi trên điện thoại, dừng máy chủ bằng Ctrl+C rồi chạy lệnh sau trên mạng Wi-Fi tin cậy.

```sh
npm run start:lan
```

Kết nối điện thoại cùng Wi-Fi với máy tính. Mở địa chỉ Wi-Fi mà cửa sổ lệnh in ra. Bạn cũng có thể mở chính địa chỉ Wi-Fi đó trên máy tính và quét mã QR bằng điện thoại. Địa chỉ 127.0.0.1 chỉ hoạt động trên thiết bị chạy máy chủ.

Chọn **Chơi ngay** và xoay ngang. Dùng cần trái để di chuyển. Chạm nút phải để đánh, giữ để ném phi tiêu, vẽ ấn rồi chạm để thi triển. Vào **Sân tập → Thử nghiệm** để thử toàn bộ nhẫn thuật. Máy tính và máy tính bảng chỉ hiển thị phần giới thiệu.

## Phát hành

Mỗi lần đẩy lên `main`, [Publish Phong Linh](https://github.com/tuhachiz/phonglinh/actions/workflows/pages.yml) dựng trang di động và chạy `npm test`. Khi kiểm thử thành công, GitHub Actions đưa nội dung `docs/` lên nhánh `gh-pages`. Nếu có nhiều lần đẩy liên tiếp, quy trình ưu tiên bản mới nhất. Không cần đẩy thủ công lên nhánh phát hành.

Quy trình chỉ báo thành công cho bản phát hành khi [mã commit đang chạy](https://tuhachiz.github.io/phonglinh/revision.txt) trùng với commit nguồn và nội dung [trang chơi](https://tuhachiz.github.io/phonglinh/mobile/) khớp với bản đã kiểm tra. Nếu kiểm thử thất bại, bản trước vẫn chạy. Có thể chạy lại quy trình bằng **Run workflow** trên nhánh `main`.

[GitHub Pages](https://github.com/tuhachiz/phonglinh/settings/pages) của dự án dùng **Deploy from a branch → gh-pages → / (root)**. Tệp `revision.txt` được tạo riêng lúc phát hành. Khi thay đổi cách dựng trang di động trong `build-mobile.mjs`, hãy cập nhật cả bước `Publish only the tested site` để hai bản khớp nhau.

Trên máy chủ tĩnh khác, tải toàn bộ nội dung bên trong `docs/` lên vị trí muốn phục vụ. Giữ nguyên cấu trúc thư mục. Dùng HTTPS để hỗ trợ cài lên màn hình chính. Liên kết chơi và mã QR được tạo theo địa chỉ triển khai. Tài nguyên dùng đường dẫn tương đối nên có thể đặt game trong thư mục con.

Tiến trình và thiết lập được lưu trong trình duyệt với các khóa `phongLinh` và `phongLinh.controls.v1`. Đổi tên miền, giao thức, cổng hoặc thiết bị sẽ mở vùng lưu khác. Hãy giữ bản cũ nếu còn cần dữ liệu trên đó. Các liên kết tham khảo ở sách nhẫn thuật chỉ mở khi bạn bấm vào.

## Phát triển

| Vị trí | Nội dung |
| --- | --- |
| `docs/index.html`, `docs/intro.*` | Trang giới thiệu, lựa chọn nhân vật và mã QR |
| `game.html`, `build-mobile.mjs` | Mẫu trang chơi và lệnh cập nhật `docs/mobile/index.html` |
| `docs/ui.js`, `docs/controls.js`, `docs/ink.js` | Giao diện, lưu tiến trình và nhận diện nét vẽ |
| `docs/combat.js`, `docs/advanced.js`, `docs/leaf.js` | Chiến đấu và nhẫn thuật |
| `docs/dojo.js`, `docs/tower-ai.js`, `docs/road.js` | Sân tập, đối thủ, đấu tháp và nhiệm vụ |
| `docs/render.js`, `docs/motion.js`, `docs/shuriken.js` | Hoạt ảnh, hiệu ứng và phi tiêu |
| `assets/`, `motion-config.mjs`, [MOTION.md](MOTION.md) | Hình gốc, cấu hình và hướng dẫn tạo khung hình |
| `test*.mjs` | Các bộ kiểm thử tự động |

Chỉnh JavaScript và CSS ngay trong `docs/`. Giữ thư mục này trong Git vì nó chứa cả mã nguồn lẫn tài nguyên sử dụng trực tiếp. Sau khi sửa `game.html`, chạy hai lệnh sau.

```sh
npm run build
npm test
```

Chỉ cần `npm run sprites` khi thay hình nguồn. Công cụ này dùng ImageMagick với `convert` và `identify`, Python 3, FontTools và Brotli. Trên Debian có thể dùng các gói `imagemagick`, `python3-fonttools`, `python3-brotli`. Có thể đặt biến môi trường `PYTHON` để chỉ định trình thông dịch. Nếu chỉ chỉnh động tác ném của Ren, chạy `node build-motion.mjs --only=throw0`.

Trang giới thiệu tạo mã QR trong trình duyệt. Tệp dự phòng `docs/play.svg` được tạo bằng `python3 build-qr.py https://tuhachiz.github.io/phonglinh/mobile/` trên Linux có `libqrencode4` và `libzbar0`. Khi chuyển máy chủ, có thể tái tạo tệp này với URL công khai mới.

## Tài nguyên đi kèm

- [Lora](docs/lora-license.txt) và [Nunito](docs/nunito-license.txt) được phục vụ trực tiếp từ thư mục game.
- [QRCode for JavaScript](docs/vendor/LICENSE.txt) được đóng gói cục bộ để tạo mã QR trên thiết bị.
