import { createOutput } from './narration.mjs';

// This window owns audio playback only. No second copy of the models.
const output = createOutput();
const button = document.getElementById('share');
const message = document.getElementById('message');
const title = document.getElementById('label');
window.bilaSpeaker = {
  connect(start, share) {
    if (!share) {
      message.textContent = 'Bật tiếng Việt cho phiên đang chạy.';
      button.textContent = 'Bật tiếng Việt';
    }
    button.disabled = false;
    button.onclick = async () => {
      button.disabled = true;
      try {
        // Start both browser operations within the same user gesture.
        await Promise.all([output.unlock(), start()]);
        button.hidden = true;
        message.textContent = 'Đang chờ bản dịch…';
        window.opener?.focus();
      } catch (error) {
        message.textContent = error.message;
        button.disabled = false;
      }
    };
  },
  play(pcm, text, voice) {
    title.textContent = 'Đang đọc · ' + (voice === 'NM1' ? 'Nam' : 'Nữ');
    message.textContent = text;
    return output.play(pcm).finally(() => {
      title.textContent = 'Loa tiếng Việt';
    });
  },
  stop() {
    output.stop();
    title.textContent = 'Loa tiếng Việt';
    message.textContent = 'Đã dừng đọc.';
  },
};
if (window.opener) window.opener.postMessage('bila-speaker', location.origin);
else message.textContent = 'Mở từ trang BilaVoice Live để bắt đầu.';
