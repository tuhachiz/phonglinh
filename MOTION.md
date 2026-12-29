# Chuyển động Phong Linh

## Thay tranh hoặc thêm một bộ dáng

Giữ cùng kích thước đầu, hướng mặt và đường chân trong mỗi hàng. Mỗi ô chứa một dáng toàn thân liền nét trên nền trong suốt. Để trống giữa hai hình, kể cả đuôi, khăn, mũ, tóc và vũ khí. Bóng, chớp sáng, vệt chém, bụi và đạn được vẽ riêng trong game.

| Nhóm | Bộ hình | Thứ tự từ trái sang phải |
| --- | --- | --- |
| Nhẫn giả | hero | Thủ, lấy đà, đấm, nhấc gối, trúng đòn, chống tay |
| Nhẫn giả | run | Chạm đất, trụ, nâng gối, sải chân, trụ chân kia, đổi gối |
| Nhẫn giả | throw | Chạm thắt lưng, rút phi tiêu, nâng tay, lấy đà, thả phi tiêu, hạ tay |
| Nhẫn giả | snap | Mở thế, nâng gối, đá ngang, hạ chân, thu thế |
| Nhẫn giả | fly | Khuỵu chân, bật nhảy, đá cao, duỗi ngang, chống tay tiếp đất |
| Nhẫn giả | impact | Văng lên, rơi xuống, chống tay, nhổm dậy |
| Linh thú | pets | Bốn pha chạy, bật hoặc trườn, sau đó lấy đà và tung chiêu |
| Quái | monsters | Ba pha chạy, lấy đà, tấn công, trúng đòn |
| Hộ vệ và Hồ Diện | rivals | Ba pha chạy, lấy đà, tấn công, trúng đòn. Mặt hướng trái |
| Boss thú và quỷ | chiefs, elites | Đứng, hai pha chạy, lấy đà, tấn công, trúng đòn |

Mọi nhóm ngoài rivals nhìn sang phải. Hai hàng hero và run cùng mã tạo thành 12 khung bổ sung cho một nhẫn giả. Quái và linh thú còn có hai dáng đứng và đánh từ bộ base. Bảng nhiệm vụ dùng cùng ảnh sáu ô với boss trong trận.

1. Đặt tranh WebP có kênh alpha ở `assets/motion-<tên>.webp`. Đăng ký các hàng trong `motion-config.mjs`. Mỗi mã gom các hàng theo thứ tự khai báo. Có thể dùng tệp một hàng riêng để bổ sung một nhân vật. Với quái và linh thú mới, thêm một hàng hai ô cuối cùng cho dáng đứng và đánh.
2. Chạy `node build-motion.mjs --inspect` để kiểm tra số hình. Công cụ tách các vùng liền nét, bỏ đốm nhỏ, sắp theo hàng, cắt viền, chừa lề và nén. Nếu hai hình chạm nhau, chỉnh lại tranh hoặc khai báo đường ngăn bằng `barriers`. Dùng `order` nếu tranh có thứ tự khác.
3. Chạy `node build-motion.mjs --only=hero0` khi chỉ đổi bộ dáng của Ren. Chạy `node build-motion.mjs` khi thay đổi nhiều hàng. Máy đóng gói dùng Node.js và ImageMagick với lệnh identify và convert. Điện thoại chỉ tải ảnh đã nén cùng tọa độ khung.
4. Gắn mã boss vào thuộc tính `bank` của nhiệm vụ trong `docs/road.js`. Dùng kiểu cơ thể `skin` phù hợp để lấy chiều cao và chuyển động. Khi thêm kiểu cơ thể mới, bổ sung kích thước và nhịp bước trong `docs/motion.js`. Nhân vật chơi được và linh thú hoàn toàn mới còn cần chỉ số, tranh gốc và quy tắc chiến đấu tương ứng.
5. Kiểm tra bằng `node test-motion.mjs`, `node test-effects.mjs` và `node test-road.mjs`. Khi thêm một đối tượng vào game, bổ sung tình huống kiểm thử để đảm bảo tất cả tư thế mới đều xuất hiện trong trình vẽ.

## Nhịp chiến đấu

Mô phỏng chạy 60 bước mỗi giây. Chân đổi dáng theo quãng đường, bóng nằm trên mặt sân và vị trí giữa các bước được nội suy riêng. Khi dịch chuyển tức thời, bỏ qua đoạn nội suy dài. Thời điểm đòn đánh trúng, tiêu hao chakra, hồi chiêu và phát đạn thuộc về mô phỏng. Hiệu ứng dùng cùng mốc thời gian. Máy bật chế độ Nhẹ giới hạn nhịp vẽ ở 60 lần mỗi giây và bớt vệt sáng.

Mỗi lần cập nhật, kiểm tra cả hai hướng nhìn, điểm đặt chân khi đổi dáng, hướng vũ khí, cử động khi trúng đòn, dấu hiệu trước khi boss đánh, và việc dừng chuyển động khi mở sách. Đối chiếu thuật mẫu trong Học viện với cùng thuật trong trận. Giữ nguyên thứ tự mã thuật và mã nhẫn giả để bản lưu cũ vẫn dùng được.

## Tư thế nghỉ và ngã

Bộ `rest0`, `rest1`, `rest2` trong `assets/motion-rest.webp` chứa sáu dáng của mỗi nhẫn giả theo thứ tự thả lỏng, hít vào, chớp mắt, khuỵu gối, chống tay và nằm xuống. Giữ điểm giữa hai bàn chân ở cùng vị trí với `stancePivot` trong `docs/render.js`. Nhịp thở, độ nghiêng và thời gian chớp mắt do `idlePose` trong `docs/stance.js` điều khiển.

Bốn hàng của `assets/motion-down.webp` lần lượt là quái, bốn boss đầu, ba boss tiếp theo và nhóm hộ vệ cùng Hồ Diện. Hai ô cuối của hàng ba và bốn là biến thể dự phòng được bỏ qua khi đóng gói. Hướng mặt khớp với bộ gốc. Dùng `downKey` để ánh xạ hình nằm của từng đối thủ. Mỗi trận chỉ nạp các hàng cần dùng.

Khi HP về 0, `Fight` lưu vị trí và hướng va chạm vào `falls` rồi xử lý kết quả ngay. Đường rơi, điểm tiếp đất và độ nảy dùng chung đồng hồ của trận. Khi kết thúc trận, giao diện lưu tiến độ rồi chạy đoạn cuối trong một cảnh riêng. Nút Ngã trong Sân tập dùng lại các tư thế này và thêm động tác chống tay, nhổm dậy khi đứng lên. Cảnh thử giữ nguyên trạng thái chiến đấu.

Sau khi thay hình, chạy `node build-motion.mjs`, `node test-motion.mjs` và `node test-stance.mjs`. Kiểm tra các tư thế ở tốc độ 1× và 0,5×, nhất là khi hai bên là cùng một nhẫn giả.

## Phản ứng trúng đòn

Đòn nhẹ làm mục tiêu giật lùi theo hướng va chạm. Với đòn mạnh, `launchRecord` trong `docs/stance.js` ghi lại hướng, quãng đường và thời gian bị đánh văng. `advanceLaunch` cập nhật vị trí trên sân và phát âm thanh tiếp đất. `launchPose` chọn tư thế, độ cao và nhịp nảy theo cùng đồng hồ. Nếu mục tiêu hết máu khi đang bay, `Fight.drop` giữ nguyên đường rơi và bỏ đoạn đứng lên.

Ba hàng của `assets/motion-impact.webp` dành cho ba nhẫn giả, cùng thứ tự với bộ `hero`. Hình của quái và boss lấy từ các bộ dáng trúng đòn, thu người và nằm sẵn có. Khi chỉnh thời gian, kiểm tra cả vòng vàng trên nút đánh và chạy `node test-impact.mjs` để thử chuỗi ba đòn, các hướng văng, mép sân, khiên, ngắt kết ấn và khả năng phản công sau khi đứng dậy.

## Liên kích ba đòn

Cú đấm dùng hàng `hero`. Hai hàng cùng mã nhẫn giả trong `motion-snap.webp` và `motion-fly.webp` tạo thành một bộ mười hình `combo`. Dùng `node build-motion.mjs --only=combo0` khi chỉ thay hình của Ren. Điểm trụ trong `kickPivots` bám theo cổ chân khi đứng và theo hông khi nhảy.

Trong `docs/motion.js`, `blows` quy định thời điểm chạm và độ dài động tác theo bước mô phỏng 1/60 giây. Cú đấm chạm ở bước 4, đá ngang ở bước 6 và đá bay ở bước 10. Khi đổi nhịp, chỉnh đồng thời bảng `forms` để đúng lúc tay hoặc chân duỗi ra. `advanceStrike` kiểm tra vị trí mục tiêu ở bước chạm. Đòn hụt không gây sát thương và không hồi chakra.

Mỗi lần chạm nút đánh chỉ thực hiện một đòn. Có thể chạm sớm để nối các đòn còn lại. Khi ném phi tiêu, kết ấn, đổi màn hoặc bị đánh văng, game bỏ các đòn đang chờ. Chạy `node test-combo.mjs`, `node test-touch.mjs` và `node test-motion.mjs` để kiểm tra cả hai hướng, các nhịp chạm, thời điểm gây sát thương và hình hiển thị.

## Ném phi tiêu

Mỗi hàng của `assets/motion-throw.webp` gồm sáu tư thế theo thứ tự từ trái sang phải. Ba hàng lần lượt là Ren, Yui và Sora. Sau khi thay hình, căn lại tâm phi tiêu theo bàn tay ở từng tư thế trong `grip` của `docs/shuriken.js`. Tọa độ tính từ điểm trụ khi nhân vật nhìn sang phải. Cả hai hướng dùng chung bảng này.

Âm thanh rút phi tiêu vang ở bước 4. Phi tiêu rời tay ở bước 15 và nhân vật trở về thế đứng ở bước 29. Mỗi bước dài 1/60 giây. Đòn ném dùng vị trí hiện tại khi thả tay. Vệt gió lấy tối đa 13 điểm trên đường bay đã chiếu lên màn hình. Nếu đổi thời gian, kiểm tra cả lúc bị đánh ngã, số phi tiêu nổ còn lại và động tác của đối thủ trong sân tập bằng `node test-shuriken.mjs`.
