import { createOutput } from './narration.mjs';
import { createGoogleOutput } from './google-voice.mjs';

// This window owns audio playback only. No second copy of the models.
const output = createOutput();
const google=createGoogleOutput();
const button = document.getElementById('share');
const message = document.getElementById('message');
const title = document.getElementById('label');
document.getElementById('cancelCapture').onclick = () => window.close();
window.bilaSpeaker = {
  connect(start, share) {
    if (!share) {
      message.textContent = 'Bật tiếng Việt cho phiên đang chạy.';
      button.textContent = 'Bật tiếng Việt';
    }
    button.disabled = false;
    button.onclick = async () => {
      button.disabled = true;
      message.textContent = share ? 'Đang chờ Chrome. Chọn Tab Chrome → BilaVoice Live, bật âm thanh tab.' : 'Đang bật loa…';
      try {
        // Begin both operations in the gesture; do not begin STT until audio unlock succeeds.
        const unlocking = output.unlock();
        unlocking.catch(() => {});
        await start(unlocking);
        button.hidden = true;
        message.textContent = 'Đang chờ bản dịch…';
        window.opener?.focus();
      } catch (error) {
        message.textContent = error.message;
        button.textContent = share ? 'Chia sẻ lại tab video' : 'Bật lại tiếng Việt';
        button.disabled = false;
      }
    };
  },
  play(pcm, text, voice) {
    title.textContent = 'Đang đọc · ' + (voice === 'GOOGLE' ? 'Google' : voice === 'NM1' ? 'Nam' : 'Nữ');
    message.textContent = text;
    return (voice==='GOOGLE'?google.play(text,1.03):output.play(pcm)).finally(() => {
      title.textContent = 'Loa tiếng Việt';
    });
  },
  stop() {
    output.stop();
    google.stop();
    title.textContent = 'Loa tiếng Việt';
    message.textContent = 'Đã dừng đọc.';
  },
};
if (window.opener) window.opener.postMessage('bila-speaker', location.origin);
else message.textContent = 'Mở từ trang BilaVoice Live để bắt đầu.';
