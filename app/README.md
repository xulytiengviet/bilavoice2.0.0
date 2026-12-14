# BilaVoice Live · Thuyết minh tiếng Việt

[Mở trên Chrome](https://xulytiengviet.github.io/bilavoice2.0.0/app/) · [Đọc văn bản](https://xulytiengviet.github.io/bilavoice2.0.0/) · [Điều kiện sử dụng](../NOTICE.txt)

Long Ngo phát triển. Mã ứng dụng theo MIT, kế thừa khâu thu âm tab, nhận dạng và xử lý PCM từ Saydi Live STT 1.1.0. **Mô hình và bộ chuyển âm V-TTS theo CC BY-NC 4.0, chỉ dùng phi thương mại.**

## Giọng trình duyệt (R4)

Ứng dụng Live chỉ dùng Web Speech API với giọng tiếng Việt có sẵn. Ưu tiên Google, sau đó giọng tiếng Việt khác không mang tên Microsoft/Azure. Không tải mô hình TTS, không chạy Worker ONNX, không kiểm thử PCM khi mở trang. Không giả định có cả Nam và Nữ. Nếu thiếu giọng phù hợp, tắt thuyết minh để sử dụng phụ đề hoặc dùng trình duyệt có giọng tiếng Việt. Giọng trực tuyến có thể gửi văn bản đọc đến dịch vụ của trình duyệt. Bấm Nghe thử để kiểm tra thực tế. Trang đọc văn bản riêng vẫn giữ V-TTS.

## Xem video có thuyết minh

1. Dán liên kết video YouTube tiếng Anh cho phép nhúng. Trang tự mở video. Nếu đã có phụ đề, bấm **Mở video** và xác nhận trước khi thay.
2. Dùng **Chỉ nghe tiếng Việt** hoặc hai công tắc độc lập. Có thể tắt cả hai để chỉ lấy phụ đề.
3. Bấm **Bắt đầu**. Nếu cần, mở **Nhận dạng và dịch** để cài gói tiếng Anh và chuẩn bị bộ dịch Anh → Việt của Chrome. Dùng Chrome máy tính có hỗ trợ nhận dạng luồng âm thanh tab và Translator API. Khả năng tải gói ngôn ngữ tùy thiết bị.
4. Khi bật thuyết minh, cửa sổ **Loa tiếng Việt** sẽ mở. Ứng dụng ưu tiên tab và yêu cầu Chrome ẩn lựa chọn toàn màn hình, không cấp quyền thay người dùng. Nếu chọn sai nguồn hoặc hủy, nút Bắt đầu trên trang chính được mở lại; có thể bấm Chia sẻ lại trong cửa sổ loa. Bấm **Chia sẻ tab video**, chọn tab **BilaVoice Live** đang có video và bật chia sẻ âm thanh tab. Nếu Chrome ẩn mã tab, xác nhận lại tab có video trước khi tiếp tục. Giữ cửa sổ loa mở. Cửa sổ này chỉ phát kết quả, không tải thêm bộ mô hình. Khi tắt thuyết minh từ đầu, chia sẻ ngay trong tab chính.
5. Bấm **Dừng** trước khi tua, đổi tốc độ hoặc chuyển video. Mở **Phụ đề SRT** để sao chép hay lưu từng ngôn ngữ. Có thể nhập SRT tiếng Anh để dịch khi thiếu nhận dạng.

## Giới hạn và xử lý lỗi

| Dấu hiệu | Cách xử lý |
|---|---|
| Không có giọng phù hợp | Kiểm tra danh sách giọng của trình duyệt và bấm **Thử lại**. Nếu còn giao diện cũ, đóng các tab BilaVoice rồi mở lại. |
| Đã nghe thử nhưng chưa xem được trực tiếp | Giọng đọc, nhận dạng, bộ dịch và chia sẻ tab là các chức năng độc lập. Kiểm tra **Nhận dạng và dịch**, quyền cửa sổ bật lên và quyền chia sẻ tab. |
| Không có nhận dạng trên máy | Cài gói en-US nếu được hỗ trợ. Khi tự chọn nhận dạng trực tuyến, phải đồng ý gửi âm thanh tab đến dịch vụ nhận dạng. Deepgram là lựa chọn riêng cho nhận dạng tiếng Anh. Khóa và sự đồng ý không được lưu. |
| Chrome không xác nhận đã tắt tiếng gốc | Dừng, chọn lại chế độ rồi chia sẻ tab. Nếu vẫn gặp lỗi, bật **Tiếng gốc**. Không tắt tiếng ngay trong YouTube vì bộ nhận dạng cần tín hiệu đó. |
| Giọng chậm hơn video | Tốc độ phụ thuộc CPU, độ dài câu và thời gian dịch. Trang giới hạn hai câu chờ, có thể bỏ qua lời đọc cũ để bắt kịp video và vẫn lưu phụ đề. |

## Kiểm thử

Dựng theo [README chính](../README.md). Sau khi chạy `python3 tools/site.py`, phục vụ thư mục `site` tại `127.0.0.1:8888` và chạy `node tests/live-chrome.mjs` với Playwright Core và Chrome. Bộ kiểm thử Live mô phỏng Web Speech, YouTube, bộ dịch và nhận dạng tiếng Anh, kiểm tra không tải mô hình TTS. Kiểm tra chất lượng giọng trình duyệt trên thiết bị thực. Đặt `BV_CAPTURE=1` trên Chrome hỗ trợ chia sẻ tab để kiểm tra đường thu tab của trình duyệt với trang thử nghiệm. Trước khi dùng thực tế, kiểm tra riêng bằng video được phép nhúng, loa và gói ngôn ngữ trên thiết bị đích.
