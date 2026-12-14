# BilaVoice 4.2 · Giọng đọc tiếng Việt

[Demo trên Chrome](https://xulytiengviet.github.io/bilavoice2.0.0/) · [Thuyết minh video](https://xulytiengviet.github.io/bilavoice2.0.0/app/) · [Đặc tả IR và ngoại lệ](docs/SPEECH-IR.md) · [C++17](native/bilavoice.cpp) · [Server](https://github.com/xulytiengviet/Server)

Long Ngo phát triển. Mã ứng dụng MIT. **Gói giọng V-TTS chỉ dùng phi thương mại** theo CC BY-NC 4.0. Xem [ghi công và điều kiện riêng](NOTICE.txt).

## Thuyết minh YouTube

[Trang Live](app/README.md) tự nạp hai giọng dùng chung với trang đọc. Chọn **Nữ** hoặc **Nam** rồi bấm **Nghe thử**. Có thể nghe câu mẫu ngay cả khi chưa mở video. Nhận dạng tiếng Anh và dịch chỉ cần khi xử lý phụ đề hoặc video.

## Dùng trên Chrome

Giao diện web theo kiểu WinForms. Có thể sử dụng ngay trong tab hoặc bấm **Cài ứng dụng** khi Chrome cho phép để mở trong cửa sổ riêng. Các phím tắt và điều khiển dùng được ở cả hai chế độ.

**Hai giọng được nạp tự động khi mở trang.** Lần đầu cần mạng để tải chung khoảng 176 MiB. Trong lúc chuẩn bị, bạn có thể soạn văn bản, đổi giọng hoặc yêu cầu đọc trước. Khi thấy **Cả hai giọng đã sẵn sàng**, Chrome đã khởi tạo bốn phiên ONNX và chạy thử im lặng. Mỗi lần mở lại, ứng dụng khởi tạo lại từ bộ nhớ đệm của hồ sơ Chrome. Nếu không tải được, bấm **Thử lại**. Nếu đã mở bản cũ, hãy đóng các tab BilaVoice rồi mở lại để dùng phiên bản mới.

| Thao tác | Kết quả |
|---|---|
| Ctrl + Enter | Tạo và phát giọng đã chọn. Khi chưa nạp xong, chờ một lần rồi tự đọc. |
| Esc | Hủy yêu cầu đọc, dừng tác vụ đang chạy, thoát trang đọc hoặc tạm dừng phát tùy ngữ cảnh. |
| Mũi tên bên cạnh tốc độ | Trả tốc độ về 1×. Giọng và tốc độ được lưu cục bộ. |
| Tải bản ngoại tuyến | Lưu thêm PhoWhisper và các tệp còn thiếu để chép lời khi mất mạng. |

1. Nhập Quốc ngữ hoặc chuyển sang CVNSS4.0 rồi dán mã. Bấm một âm vị B27 để xem mọi cách viết đã biết. Mục cam chưa có âm vị được phê duyệt.
2. Chọn **Nữ** (NF) hoặc **Nam** (NM1), chỉnh tốc độ, bấm **Tạo giọng đọc**. Hai giọng miền Bắc dùng cùng mô hình V-TTS, hai mã người nói riêng. Âm thanh là WAV PCM 16 bit, 24 kHz, một kênh. Mỗi lượt đọc tối đa 2.400 đơn vị UTF-16 sau khi đổi về Quốc ngữ.
3. **Tải WAV** lưu cả giọng và IR. **Tải IR** chỉ lưu dữ liệu khôi phục, tối đa 12.000 đơn vị UTF-16. Dùng **Khôi phục** rồi **Tải TXT gốc** để giữ cả chữ hoa, dấu tổ hợp và kiểu xuống dòng có trong IR. Ô nhập HTML chuẩn hóa xuống dòng thành LF khi gõ hoặc dán.
4. **Chép lời** dùng PhoWhisper-tiny tiếng Việt trực tiếp trên máy. Ghi micro tối đa 60 giây hoặc mở tệp âm thanh tối đa 5 phút và 32 MiB. Đọc lại bản chép trước khi dùng.
5. Sau lần nạp giọng thành công, có thể đọc ngoại tuyến nếu Chrome cho phép lưu bộ nhớ đệm. Để chép lời ngoại tuyến, bấm **Tải bản ngoại tuyến** khi có Internet. Đợi báo đã lưu tổng cộng khoảng 240 MiB, rồi mở lại đúng địa chỉ trong cùng hồ sơ Chrome. Nếu bị gián đoạn, bấm tải lại để tiếp tục. Xóa dữ liệu trang, trình duyệt thu hồi bộ nhớ hoặc thay phiên bản có thể cần tải lại. Lần đầu cần HTTPS hoặc localhost. Không chạy bằng file://.
6. **Chế độ đọc** tạo bài viết tiếng Việt từ nội dung hiện tại. Chọn **Đọc bằng BilaVoice** để nghe hai giọng của ứng dụng. Trong [Reading Mode của Chrome](https://support.google.com/chrome/answer/14218344), Chrome quản lý danh sách giọng. Trang web không cài hai giọng vào hệ điều hành.

**Giới hạn của tính khả nghịch.** Thử nghiệm từng mã theo lô với mẫu PCM kiểm thử đã khôi phục chính xác 19.440/19.440 mã từ IR và WAV nguyên vẹn. Có 16.881 mã có âm vị B27. 2.559 mã còn lại được giữ bằng mã gốc. Đây là phép thử chuyển dữ liệu. Nghe lại từ loa, micro, tệp đã nén hoặc WAV mất khối IR phải dùng ASR và có thể sai chữ. WAV chứa dữ liệu văn bản đọc được, không mã hóa bí mật.

## Tự chạy

Cần Node.js 22+, Python 3.10+, curl. Lần chuẩn bị đầu tiên cần mạng. Công cụ kiểm tra SHA-256 và kích thước từng tệp theo [resources.json](resources.json). Web Worker dùng ONNX Runtime Web và Transformers.js. Demo chính không gửi văn bản hoặc âm thanh tới máy chủ suy luận.

```sh
python3 tools/site.py
npm run check
npm test
npm start
```

Mở http://127.0.0.1:8000/. Nếu chỉ cần lõi G2P, P2G và C++ thì thay lệnh dựng trang bằng `python3 tools/prepare.py --core`. Trên Windows có thể dùng `py -3` thay cho `python3`.

```sh
cmake -S native -B build -DCMAKE_BUILD_TYPE=Release
cmake --build build --config Release
build/bilavoice data/registry-v1.tsv g2p vidf
build/bilavoice data/registry-v1.tsv p2g SEA 'sˈin'
build/bilavoice data/registry-v1.tsv restore BilaVoice.wav > source.txt
BILA_NATIVE=./build/bilavoice npm test
```

[Quy trình CI](.github/workflows/pages.yml) chạy kiểm thử SDK, bảng B27, C++ và Chrome. Chrome kiểm tra hai giọng tự nạp trước lần đọc đầu, ngắt mạng để đọc khi chưa tải ASR, sau đó lưu gói đầy đủ, ngắt mạng, tải lại, sinh hai giọng, chép lời từ mẫu, đọc lại WAV và từ chối mẫu bị sửa. CI chỉ yêu cầu bản chép có nội dung. Xem [cách kết nối BitNet.cpp và giới hạn của bộ tách token](docs/SPEECH-IR.md#bitnetcpp).

## Tương thích

[Browser SDK v1](sdk/README.md), [HTML độc lập](https://xulytiengviet.github.io/bilavoice2.0.0/sdk/BilaVoice-Online-Offline.html) và [BilaVoice Live](app/README.md) được giữ ở đường dẫn riêng. SDK v1 tiếp tục dùng khung Base27 và WAV dữ liệu 27-FSK, không chứa mô hình mới. Ứng dụng YouTube có chính sách kết nối riêng. Các thử nghiệm cũ và dịch vụ Python đã tách khỏi bản triển khai chính. [Mã cũ](https://github.com/xulytiengviet/bilavoice2.0.0/tree/archive/before-local-voices-4.1).
