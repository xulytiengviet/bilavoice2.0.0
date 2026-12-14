import { createBrowserOutput } from './google-voice.mjs';

// Browser speech is played outside the captured tab.
const browserVoice=createBrowserOutput();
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
      message.textContent = share ? 'Chọn tab video có âm thanh.' : 'Đang bật loa…';
      try {
        // Browser speech needs no AudioContext or model initialization.
        await start(Promise.resolve());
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
    title.textContent = 'Đang đọc';
    message.textContent = text;
    return browserVoice.play(text,1.03).finally(() => {
      title.textContent = 'Loa tiếng Việt';
    });
  },
  stop() {
    browserVoice.stop();
    title.textContent = 'Loa tiếng Việt';
    message.textContent = 'Đã dừng đọc.';
  },
};
if (window.opener) window.opener.postMessage('bila-speaker', location.origin);
else message.textContent = 'Mở từ trang BilaVoice Live để bắt đầu.';
