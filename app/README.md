# BilaVoice Live · Thuyết minh tiếng Việt

[Mở trên Chrome](https://xulytiengviet.github.io/bilavoice2.0.0/app/) · [Đọc văn bản](https://xulytiengviet.github.io/bilavoice2.0.0/) · [Điều kiện sử dụng](../NOTICE.txt)

Long Ngo phát triển. Mã ứng dụng theo MIT, kế thừa khâu thu âm tab, nhận dạng và xử lý PCM từ Saydi Live STT 1.1.0. **Mô hình và bộ chuyển âm V-TTS theo CC BY-NC 4.0, chỉ dùng phi thương mại.**

## Google tự động (mặc định R3)

Ưu tiên giọng Google vi/vi-VN do Web Speech API công bố; không dùng giọng khác chỉ vì cùng ngôn ngữ. Không giả định giới tính hay chất lượng neural. Giọng Google trực tuyến có thể gửi văn bản dịch tới dịch vụ đọc. Nếu không có giọng Google, tự dùng Nữ V-TTS; chọn Nam/Nữ để dùng nội bộ bất cứ lúc nào. Google có thể không xuất hiện trên mọi máy hoặc khi mất mạng. Nếu dịch vụ báo lỗi khi phát, chọn Nam/Nữ để tiếp tục. Chỉ tải mô hình V-TTS khi cần.

## Nghe thử ngay trên máy (Nam/Nữ V-TTS)

1. Mở trang qua HTTPS hoặc localhost. Lần đầu, trình duyệt tải khoảng 176 MiB cho cả hai giọng. Bạn có thể chọn giọng hoặc dán liên kết trong lúc nạp.
2. Khi thấy **Hai giọng đã sẵn sàng**, chọn **Nữ** (NF) hoặc **Nam** (NM1) rồi bấm **Nghe thử**. Câu “Xin chào.” đã có sẵn. Bạn có thể thay bằng câu khác dài tối đa 180 ký tự UTF-16 và nhấn Enter. Nhấn Esc để dừng.
3. Giọng được tổng hợp tại máy. Không cần tài khoản, khóa dịch vụ hay cài giọng vào hệ điều hành. Khi bộ nhớ đệm còn nguyên, có thể mở lại trang bằng cùng hồ sơ trình duyệt và nghe thử ngoại tuyến. Video YouTube vẫn cần mạng.

Ứng dụng Live dùng Google Vietnamese qua Web Speech API nếu có, hoặc V-TTS NF/NM1; không sử dụng Microsoft Neural, Azure hoặc edge-tts. Nếu Worker không phản hồi trong 180 giây (tính từ tiến độ gần nhất), ứng dụng báo lỗi và cho phép thử lại, không hiển thị trạng thái sẵn sàng giả.

Cùng một Web Worker và bốn phiên ONNX phục vụ hai mã người nói. Khi mở trang, Worker tổng hợp thử cả hai giọng trong im lặng. Chỉ báo sẵn sàng khi hai tín hiệu PCM 24 kHz có mẫu hữu hạn, có âm lượng và khác nhau. Tín hiệu thử được chuyển thẳng sang tab để phát ngay lần đầu. Phép thử này không kiểm tra loa vật lý hay chất lượng dịch.

## Xem video có thuyết minh

1. Dán liên kết video YouTube tiếng Anh cho phép nhúng. Trang tự mở video. Nếu đã có phụ đề, bấm **Mở video** và xác nhận trước khi thay.
2. Dùng **Chỉ nghe tiếng Việt** hoặc hai công tắc độc lập. Có thể tắt cả hai để chỉ lấy phụ đề.
3. Bấm **Bắt đầu**. Nếu cần, mở **Nhận dạng và dịch** để cài gói tiếng Anh và chuẩn bị bộ dịch Anh → Việt của Chrome. Dùng Chrome máy tính có hỗ trợ nhận dạng luồng âm thanh tab và Translator API. Khả năng tải gói ngôn ngữ tùy thiết bị.
4. Khi bật thuyết minh, cửa sổ **Loa tiếng Việt** sẽ mở. Ứng dụng ưu tiên tab và yêu cầu Chrome ẩn lựa chọn toàn màn hình, không cấp quyền thay người dùng. Nếu chọn sai nguồn hoặc hủy, nút Bắt đầu trên trang chính được mở lại; có thể bấm Chia sẻ lại trong cửa sổ loa. Bấm **Chia sẻ tab video**, chọn tab **BilaVoice Live** đang có video và bật chia sẻ âm thanh tab. Nếu Chrome ẩn mã tab, xác nhận lại tab có video trước khi tiếp tục. Giữ cửa sổ loa mở. Cửa sổ này chỉ phát kết quả, không tải thêm bộ mô hình. Khi tắt thuyết minh từ đầu, chia sẻ ngay trong tab chính.
5. Đổi giọng để áp dụng từ câu tiếp theo. Bấm **Dừng** trước khi tua, đổi tốc độ hoặc chuyển video. Mở **Phụ đề SRT** để sao chép hay lưu từng ngôn ngữ. Có thể nhập SRT tiếng Anh để dịch khi thiếu nhận dạng.

## Giới hạn và xử lý lỗi

| Dấu hiệu | Cách xử lý |
|---|---|
| Nạp giọng không thành công | Kiểm tra kết nối, dung lượng và bấm **Thử lại**. Trình duyệt có thể thu hồi dữ liệu đã lưu. Nếu còn giao diện cũ, đóng các tab BilaVoice rồi mở lại. |
| Đã nghe thử nhưng chưa xem được trực tiếp | Giọng đọc, nhận dạng, bộ dịch và chia sẻ tab là các chức năng độc lập. Kiểm tra **Nhận dạng và dịch**, quyền cửa sổ bật lên và quyền chia sẻ tab. |
| Không có nhận dạng trên máy | Cài gói en-US nếu được hỗ trợ. Khi tự chọn nhận dạng trực tuyến, phải đồng ý gửi âm thanh tab đến dịch vụ nhận dạng. Deepgram là lựa chọn riêng cho nhận dạng tiếng Anh. Khóa và sự đồng ý không được lưu. |
| Chrome không xác nhận đã tắt tiếng gốc | Dừng, chọn lại chế độ rồi chia sẻ tab. Nếu vẫn gặp lỗi, bật **Tiếng gốc**. Không tắt tiếng ngay trong YouTube vì bộ nhận dạng cần tín hiệu đó. |
| Giọng chậm hơn video | Tốc độ phụ thuộc CPU, độ dài câu và thời gian dịch. Trang giới hạn hai câu chờ, có thể bỏ qua lời đọc cũ để bắt kịp video và vẫn lưu phụ đề. |

## Kiểm thử

Dựng theo [README chính](../README.md). Sau khi chạy `python3 tools/site.py`, phục vụ thư mục `site` tại `127.0.0.1:8888` và chạy `node tests/live-chrome.mjs` với Playwright Core và Chrome. Bộ kiểm thử dùng giọng thật, phát qua Web Audio, tải lại ngoại tuyến và mô phỏng đầu vào YouTube, bộ dịch, nhận dạng tiếng Anh. Đặt `BV_CAPTURE=1` trên Chrome hỗ trợ chia sẻ tab để kiểm tra đường thu tab của trình duyệt với trang thử nghiệm. Trước khi dùng thực tế, kiểm tra riêng bằng video được phép nhúng, loa và gói ngôn ngữ trên thiết bị đích.
