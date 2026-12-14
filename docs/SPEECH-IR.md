# Đặc tả Bila Speech IR v2

Ứng dụng và Server dùng chung [ir.mjs](../speech/ir.mjs), [wav.mjs](../speech/wav.mjs) và [B27-G2P](https://github.com/xulytiengviet/B27-G2P/tree/41c727e6f26df0cf50de259ace1e0553fe2646f5). Tệp IR là UTF-8 JSON. Bảng cố định theo SHA-256. Thay bảng cần di chuyển phiên bản và lưu bản cũ để giải mã.

| Trường | Ý nghĩa |
|---|---|
| schema | `bila.speech-ir/2` |
| table | SHA-256 của registry-v1.tsv nguyên gốc |
| kind | `cqn` hoặc `cvnss`, hệ chữ nguồn |
| units | Mảng theo thứ tự gốc, gồm chuỗi phân cách, bản ghi âm vị, mã chờ duyệt hoặc chữ nguyên văn |
| profile, phone, choice | Bảng SEA hoặc vi_N, chuỗi âm vị nguyên bản và chỉ số từ 0 trong nhóm đồng âm theo thứ tự dòng TSV |
| code | Mã có cấu trúc nhưng chưa có âm vị |
| literal | Chuỗi chữ ngoài bảng hoặc va chạm chính tả chưa thể gán âm vị |
| original | Dạng gốc khi chữ hoa, dấu tổ hợp hoặc cách đặt dấu khác mặc định |

Với từ có âm vị, P2G tra cặp (profile, phone), chọn đúng choice rồi phục hồi original nếu có. Không có choice thì hiển thị các ứng viên để người dùng chọn. Khi lưu IR, luôn lưu cả table và kind. JavaScript dựng lại IR từ văn bản sau giải mã và từ chối trường mâu thuẫn. Trình đọc C++ kiểm tra định dạng, hàm băm, chỉ số biến thể, kiểu trường và giới hạn. Việc xác nhận chính tả Quốc ngữ bằng codec đầy đủ thuộc về JavaScript.

## Ngoại lệ cho nhà phát triển

| Trường hợp | Xử lý |
|---|---|
| Các mã có cùng âm vị | 2.528 dòng ngoài ứng viên đầu tiên. Không tự gán choice = 0 nếu thiếu dữ liệu. |
| 2.559 mã chờ duyệt | Lưu code, hiển thị cảnh báo. Khi đưa vào từ điển phát âm cần thẩm định trước. |
| Mã bí danh hoặc mã hóa lại thành mã khác | Không lấy chuỗi Quốc ngữ hiển thị làm khóa gốc. Giữ IR. Đổi hệ chữ trong demo rồi quay lại giữ bản cũ đến khi người dùng sửa. |
| hòa và hoà, thủy và thuỷ | Đối chiếu vị trí dấu thanh khi phần nguyên âm và thanh trùng nhau. Dữ liệu gốc luôn giữ nguyên. |
| Tên riêng, ngoại ngữ, chữ số, viết tắt | Giữ nguyên trong IR. TTS dùng bộ tách âm riêng của V-TTS trên Quốc ngữ, đọc số theo từng chữ số. Cách đọc có thể khác ý định. |
| Âm thanh mất bvIR, thu lại hoặc nén | Báo lỗi khi khôi phục. Chỉ chép lời khi người dùng yêu cầu. ASR có thể nhầm cả dấu và từ. |

G2P B27 phục vụ tra cứu, lưu và đảo chữ. Bộ phát âm V-TTS nhận Quốc ngữ sau giải mã IR và dùng bảng âm vị huấn luyện riêng. Không đưa trực tiếp mã số âm vị SEA vào tensor của V-TTS.

## Tệp WAV

RIFF little-endian, WAVE, fmt PCM chuẩn 16 byte, một kênh, 24.000 Hz, 16 bit. Ngay sau data là chunk `bvIR`, độ dài 32 + số byte JSON. SHA-256 nhị phân 32 byte phủ từ byte 0 tới hết JSON, bao gồm cả tín hiệu PCM, tiêu đề và độ dài. Thêm một byte 0 ngoài chunk nếu độ dài lẻ. Tệp tối đa 32 MiB, JSON tối đa 2 MiB. Không đổi thứ tự các chunk. Hàm băm phát hiện lỗi dữ liệu, không xác thực người gửi. Đừng dùng IR làm bằng chứng về nội dung thật của tiếng nói. Chỉ chia sẻ tệp khi được phép chia sẻ văn bản gốc.

## BitNet.cpp

Tùy chọn C++17 đã thử với Microsoft BitNet commit `0b341e582afbf9e1011f24744b554c96a3477eb5`, llama.cpp `390c307752ab78fd8189f359d6954c9ba1be74af`. Ví dụ Linux, bắt đầu ở thư mục gốc BilaVoice.

```sh
python3 tools/prepare.py --core
git clone https://github.com/microsoft/BitNet.git ../BitNet
git -C ../BitNet checkout 0b341e582afbf9e1011f24744b554c96a3477eb5
git -C ../BitNet submodule update --init
cmake -S ../BitNet -B build-bitnet -DGGML_NATIVE=OFF -DLLAMA_BUILD_TESTS=OFF -DLLAMA_BUILD_EXAMPLES=OFF -DLLAMA_BUILD_TOOLS=OFF -DLLAMA_CURL=OFF -DCMAKE_BUILD_TYPE=Release
cmake --build build-bitnet --target llama --parallel 3
cmake -S native -B build -DBITNET_ROOT="$PWD/../BitNet" -DBITNET_LIB="$PWD/build-bitnet/bin/libllama.so" -DCMAKE_BUILD_TYPE=Release
cmake --build build
build/bilavoice data/registry-v1.tsv tokens BilaVoice.wav ../BitNet/3rdparty/llama.cpp/models/ggml-vocab-llama-bpe.gguf
```

Lệnh tokens mở từ vựng GGUF bằng `llama_model_load_from_file` với `vocab_only`, gọi `llama_tokenize` cho đúng hệ chữ nguồn và trả ID token. Kiểm tra này không chạy sinh văn bản, huấn luyện hoặc suy luận giọng nói trong BitNet. TTS và ASR dùng ONNX. Khi dùng mô hình khác hãy truyền đúng GGUF của mô hình đó. Không dùng trit của chữ viết làm trọng số của mạng.

## Đọc dữ liệu cũ

SDK v1 giữ `bila.speech-ir/1`, tối đa 896 byte UTF-8, VU hoặc VC và chữ số Base27. WAV v1 là tín hiệu 27-FSK có CRC-16. Để chuyển sang v2, giải mã bằng SDK v1 rồi gọi `engine.encode(old.source.text,old.source.kind)`. ABI `bv_pack`, `bv_unpack`, `bv_trits` không thay đổi.
