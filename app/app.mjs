/* Adapted from Saydi Live STT v1.1.0 (MIT, Long Ngo): tab capture, final/interim results, streaming PCM and cleanup. */

import './core.js';
import './audio-routing.js';
import './quick-start.js';
import { createClient } from '../speech/client.mjs';
import { voiceStorage } from '../speech/offline.mjs';
import { createNarrator, createOutput } from './narration.mjs';
import { createGoogleOutput } from './google-voice.mjs';

const $ = (id) => document.getElementById(id),
  C = globalThis.BilaSubtitle,
  A = globalThis.BilaAudioRouting,
  Q = globalThis.BilaQuick;
let player = null,
  ready = false,
  loadingPlayer = false,
  video = '',
  translator = null,
  translationBusy = false,
  pending = [],
  cues = [],
  generation = 0,
  session = null,
  starting = false,
  voiceWindow = null,
  voiceReady = false,
  audioChanging = false,
  voiceSelection = 'AUTO',
  preparePromise = null,
  quickBusy = false,
  localStatus = 'unknown',
  sttProbe = null,
  autoLoadTimer = null,
  videoLoading = false,
  videoEpoch = 0;
const state = (s, error = false) => {
  $('state').textContent = s;
  $('state').dataset.error = String(error);
};
const run = (fn) => async () => {
  try {
    await fn();
  } catch (e) {
    state(e.message || String(e), true);
  }
};
const current = () => {
  try {
    return Math.max(0, Number(player?.getCurrentTime()) || 0);
  } catch {
    return 0;
  }
};

// Serialise full SRT only when needed. Live captions do not need to sort the
// entire transcript after each intermediate result.
let renderTimer;
function render() {
  $('cueCount').textContent = cues.length ? cues.length + ' đoạn' : '';
  if ($('subtitles').open && !renderTimer) renderTimer = setTimeout(renderSrt, 200);
}
function renderSrt() {
  clearTimeout(renderTimer);
  renderTimer = null;
  for (const l of ['en', 'vi']) {
    const el = $(l + 'Srt'),
      bottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 30;
    el.value = C.srt(cues, l);
    if (bottom) el.scrollTop = el.scrollHeight;
    $(l + 'Count').textContent = cues.filter((c) => c[l]).length + ' đoạn';
  }
}

$('subtitles').ontoggle = () => {
  if ($('subtitles').open) renderSrt();
};

function audioStatus() {
  $('audioStatus').textContent = session?.silent
    ? 'Đã tắt tiếng gốc ở loa. Nhận dạng vẫn chạy.'
    : !$('speak').checked && !$('original').checked
      ? 'Chỉ hiển thị phụ đề.'
      : '';
}
function sttChoice() {
  return Q.stt({
    engine: $('engine').value,
    localStatus,
    localOnly: $('localSpeech').checked,
    consent: $('consent').checked,
    credential: !!($('credential').value.trim() || $('endpoint').value.trim()),
    speech: !!R(),
  });
}

let previewEpoch = 0,
  previewTask = null,
  popupPoll,
  outputReady = false,
  waiting = false;
let storageFailed = false,
  samples;
const preview = createOutput();
const googlePreview = createGoogleOutput();
let localPhase='loading', localText='Đang chuẩn bị giọng nội bộ…', localDetail='', localStarted=false, voiceDiscoveryDone=false;
const selectedSpeaker=()=>voiceSelection==='AUTO'?(googlePreview.voice()?'GOOGLE':'NF'):voiceSelection;
function loadLocal() {localStarted=true;client.preload();}
function refreshVoice() {
  const g=googlePreview.voice(), useGoogle=selectedSpeaker()==='GOOGLE';
  if(!useGoogle&&!localStarted&&(voiceDiscoveryDone||voiceSelection!=='AUTO'))loadLocal();
  voiceReady=useGoogle||localPhase==='ready';
  const phase=useGoogle?'ready':localPhase;
  $('voiceState').dataset.state=phase;
  $('voiceState').textContent=useGoogle?'Đã tìm thấy '+g.name:localPhase==='ready'?'Hai giọng nội bộ đã sẵn sàng':localText;
  $('reloadVoice').hidden=phase!=='error';
  $('voiceSource').textContent=useGoogle?'Google · '+(g.localService?'Trên thiết bị':'Dịch vụ giọng trực tuyến'):'V-TTS · Xử lý trên thiết bị';
  $('storage').textContent=useGoogle?'Giọng Google có thể gửi văn bản đến dịch vụ đọc. Chọn Nam/Nữ để đọc nội bộ.':localPhase==='error'?localDetail:storageFailed?'Không lưu được mô hình ngoại tuyến.':localPhase==='ready'?'Đã kiểm tra Nam/Nữ nội bộ.':'Giọng nội bộ tải khoảng 176 MiB khi cần.';
  controls();
}
function speaker() {
  try {
    return voiceWindow && !voiceWindow.closed ? voiceWindow.bilaSpeaker : null;
  } catch {
    return null;
  }
}
function cacheError() {
  storageFailed = true;
  $('storage').textContent = 'Chưa lưu được giọng ngoại tuyến. Kiểm tra kết nối và bộ nhớ máy.';
}
navigator.serviceWorker?.addEventListener('message', ({ data }) => {
  if (data?.type === 'voice-storage-error') cacheError();
});
const client = createClient({
  storage: voiceStorage().catch(cacheError),
  onSamples: (data) => {
    samples = data;
  },
  voiceState(phase, text, detail) {
    localPhase=phase;localText=text;localDetail=detail;
    if(phase!=='ready')samples=undefined;
    refreshVoice();
  },
  status() {},
});
function synthesize(text, voice, rate = 1.1) {
  // Finish an in-flight inference before reusing its graph. An obsolete
  // preview or cue is discarded instead of terminating the shared worker.
  if(voice==='GOOGLE')return Promise.resolve(null);
  return client
    .run({ action: 'tts', text, voice, rate }, new AbortController().signal)
    .then((r) => r.pcm);
}
const narration = createNarrator({
  synthesize,
  speaker: selectedSpeaker,
  output: speaker,
  onSkip: () => state('Đọc chậm hơn video. Đã bỏ qua một câu đọc, vẫn giữ đầy đủ phụ đề.'),
  onError: (e) => state('Lỗi thuyết minh. ' + e.message, true),
});
function cancelPreview() {
  previewEpoch++;
  preview.stop();
  googlePreview.stop();
  $('listen').querySelector('span').textContent = 'Nghe thử';
  $('listen').dataset.play = 'idle';
}
async function listen() {
  if (previewTask) {
    cancelPreview();
    return;
  }
  const text = $('sample').value.trim();
  if (!/[\p{L}\d]/u.test(text)) throw Error('Nhập một câu tiếng Việt để nghe thử.');
  const turn = ++previewEpoch;
  $('listen').dataset.play = 'preparing';
  $('listen').querySelector('span').textContent = 'Hủy nghe thử';
  const task = (async () => {
    const voice=selectedSpeaker();
    if(voice==='GOOGLE'){
      $('listen').dataset.play='playing';
      $('listen').querySelector('span').textContent='Dừng nghe thử';
      await googlePreview.play(text);
      return;
    }
    await preview.unlock();
    if(turn!==previewEpoch)return;
    const pcm=text===samples?.phrase?samples[voice]:await synthesize(text,voice,1);
    if (turn !== previewEpoch) return;
    $('listen').dataset.play = 'playing';
    $('listen').querySelector('span').textContent = 'Dừng nghe thử';
    await preview.play(pcm);
  })();
  previewTask = task;
  controls();
  try {
    await task;
  } finally {
    previewTask = null;
    cancelPreview();
    controls();
  }
}
function chooseVoice(id) {
  if (id !== voiceSelection) cancelPreview();
  voiceSelection = id;
  for (const b of document.querySelectorAll('[data-voice]'))
    b.setAttribute('aria-pressed', String(b.dataset.voice === id));
  savePrefs();
  refreshVoice();
}
for (const b of document.querySelectorAll('[data-voice]'))
  b.onclick = () => chooseVoice(b.dataset.voice);
$('listen').onclick = run(listen);
$('sample').onkeydown = (e) => {
  if (e.key === 'Enter' && !$('listen').disabled) $('listen').click();
};
$('reloadVoice').onclick = () => {
  state('Đang nạp lại hai giọng tiếng Việt…');
  loadLocal();
};
window.addEventListener('online', () => {
  if ($('voiceState').dataset.state === 'error') loadLocal();
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && previewTask) cancelPreview();
});

function controls() {
  const busy = quickBusy || starting || !!session || waiting;
  const remote = $('engine').value === 'deepgram';
  $('chromeSettings').hidden = remote;
  $('remoteSettings').hidden = !remote;
  for (const id of ['original', 'viOnly', 'speak'])
    $(id).disabled = starting || waiting || audioChanging || !!session?.closing;
  $('listen').disabled = busy || !voiceReady || (!!previewTask && $('listen').dataset.play === 'idle');
  $('sample').disabled = busy || !!previewTask;
  $('start').disabled = busy || !!previewTask || ($('speak').checked && !voiceReady);
  $('stop').disabled = !session && !waiting && !starting;
  for (const id of [
    'engine',
    'credential',
    'endpoint',
    'scheme',
    'url',
    'load',
    'installEn',
    'localSpeech',
  ])
    $(id).disabled = busy;
  $('consent').disabled = busy || (!remote && $('localSpeech').checked);
  $('installEn').hidden = !remote && localStatus === 'available';
  $('consentRow').hidden = !remote && localStatus === 'available';
  $('clear').disabled = $('import').disabled = busy || translationBusy;
  $('prepare').disabled = busy || !!preparePromise || !!translator;
  $('prepare').textContent = translator ? 'Bộ dịch đã sẵn sàng' : 'Chuẩn bị bộ dịch';
  $('healthSTT').textContent = remote
    ? 'Deepgram'
    : {
        local: 'Tiếng Anh trên máy',
        online: 'Nhận dạng trực tuyến',
        unsupported: 'Cần hỗ trợ nhận dạng',
        checking: 'Chrome · Anh → Việt',
        install: 'Cần gói tiếng Anh',
        consent: 'Cần chọn cách nhận dạng',
      }[sttChoice()];
  audioStatus();
}
function closeSpeaker() {
  clearInterval(popupPoll);
  narration.stop();
  outputReady = false;
  waiting = false;
  if (voiceWindow && !voiceWindow.closed) voiceWindow.close();
  voiceWindow = null;
}
function openSpeaker() {
  if (voiceWindow && !voiceWindow.closed) {
    waiting = !session;
    controls();
    state('Trong cửa sổ Loa tiếng Việt, bấm Chia sẻ lại và chọn Tab Chrome → BilaVoice Live.');
    voiceWindow.focus();
    return;
  }
  voiceWindow = window.open('./voice.html', '_blank', 'popup,width=410,height=295');
  if (!voiceWindow) throw Error('Hãy cho phép cửa sổ bật lên để phát thuyết minh riêng.');
  waiting = true;
  controls();
  state('Trong cửa sổ Loa tiếng Việt: chia sẻ Tab Chrome → BilaVoice Live và bật âm thanh tab.');
  popupPoll = setInterval(() => {
    if (voiceWindow?.closed) {
      closeSpeaker();
      if (session && !session.closing) void stop('Cửa sổ loa đã đóng. Bấm Bắt đầu để mở lại.');
      else {
        if ($('state').dataset.error !== 'true') state('Đã đóng cửa sổ loa.');
        controls();
      }
    }
  }, 400);
}
window.addEventListener('message', (event) => {
  if (
    event.origin !== location.origin ||
    !voiceWindow ||
    event.source !== voiceWindow ||
    event.data !== 'bila-speaker' ||
    !waiting
  )
    return;
  const win = voiceWindow,
    share = !session;
  speaker().connect(async (unlocking) => {
    if (win !== voiceWindow || win.closed) throw Error('Phiên đã đóng.');
    waiting = false;
    try {
      if (share) await start(win, unlocking);
      else {
        await unlocking;
        if (win !== voiceWindow || win.closed) throw Error('Phiên đã đóng.');
        outputReady = true;
        controls();
        state('Đã bật thuyết minh.');
      }
    } catch (e) {
      outputReady = false;
      // Release the main toolbar after a rejected source, even if the speaker is open.
      waiting = false;
      const error = A.captureError(e);
      state(error.message, true);
      controls();
      throw error;
    }
  }, share);
});
function enqueue(c, speak = false) {
  if (c.status === 'translating' || c.status === 'queued') return;
  c.status = 'queued';
  pending.push({ c, speak: speak && $('speak').checked ? session : null, generation });
  void pump();
}
async function pump() {
  if (translationBusy || !translator) return;
  translationBusy = true;
  controls();
  try {
    while (pending.length) {
      const task = pending.shift(),
        c = task.c;
      if (task.generation !== generation) continue;
      c.status = 'translating';
      try {
        const vi = String(await translator.translate(c.en)).trim();
        if (task.generation !== generation) continue;
        if (!vi) throw Error('Bản dịch rỗng');
        c.vi = vi;
        c.status = 'done';
        $('liveVi').textContent = vi;
        render();
        if (
          task.speak &&
          task.speak === session &&
          session.playing &&
          $('speak').checked &&
          outputReady
        ) {
          narration.say(vi);
        }
      } catch (e) {
        c.status = 'error';
        state('Dịch lỗi: ' + e.message + ' · có thể thử lại.', true);
      }
    }
  } finally {
    translationBusy = false;
    controls();
  }
}
function prepare({ warm = false } = {}) {
  if (translator) return Promise.resolve(true);
  if (preparePromise) return preparePromise;
  if (!globalThis.Translator)
    return Promise.reject(
      Error('E201: Trình duyệt chưa có Translator API EN → VI. Mở bằng Google Chrome tương thích.'),
    );
  const opts = { sourceLanguage: 'en', targetLanguage: 'vi' };
  const p = (async () => {
    const available = await Translator.availability(opts);
    if (available === 'unavailable') throw Error('E201: Thiết bị chưa hỗ trợ bộ dịch EN → VI.');
    if (warm && available !== 'available') return false;
    state('Đang nạp bộ dịch EN → VI…');
    const t = await Translator.create({
      ...opts,
      monitor(m) {
        m.addEventListener('downloadprogress', (e) =>
          state('Đang tải bộ dịch: ' + Math.round(e.loaded * 100) + '%'),
        );
      },
    });
    try {
      const result = await t.translate('Hello.');
      if (!String(result || '').trim()) throw Error('Bộ dịch trả về rỗng');
      translator = t;
    } catch (e) {
      t.destroy?.();
      throw e;
    }
    state('Bộ dịch đã sẵn sàng.');
    void pump();
    return true;
  })();
  preparePromise = p;
  controls();
  return p.finally(() => {
    if (preparePromise === p) preparePromise = null;
    controls();
  });
}
function warmTranslation() {
  if (globalThis.Translator && !translator && !preparePromise)
    void prepare({ warm: true }).catch(() => {});
}
function accept(text, start, end) {
  if (cues.length >= 10000) {
    void stop('Đã đạt 10.000 đoạn. Hãy xuất SRT.');
    return;
  }
  const c = C.addCue(cues, { en: text, start, end });
  if (!c) return;
  $('liveEn').textContent = c.en;
  render();
  enqueue(c, true);
}
function loadPlayer({ automatic = false } = {}) {
  const id = C.videoId($('url').value);
  if (session || starting || waiting) throw Error('Dừng phiên trước khi đổi video');
  if (id === video && (ready || videoLoading)) return true;
  if (translationBusy) throw Error('Chờ bản dịch hiện tại hoàn tất trước khi đổi video');
  if (cues.length && (automatic || !confirm('Đổi video và xóa phụ đề hiện tại?'))) return false;
  reset();
  video = id;
  ready = false;
  videoLoading = true;
  videoEpoch++;
  $('playerStatus').hidden = false;
  $('playerStatus').textContent = 'Đang tải YouTube…';
  if (player) {
    player.destroy();
    player = null;
  }
  const host = document.querySelector('.player');
  host.replaceChildren(Object.assign(document.createElement('div'), { id: 'video' }));
  if (globalThis.YT?.Player) {
    makePlayer();
  } else if (!loadingPlayer) {
    loadingPlayer = true;
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.onerror = () => {
      loadingPlayer = false;
      videoLoading = false;
      script.remove();
      $('playerStatus').textContent = 'Không tải được YouTube API';
      controls();
    };
    document.head.append(script);
  }
  const epoch = videoEpoch;
  setTimeout(() => {
    if (epoch === videoEpoch && !ready && videoLoading) {
      videoLoading = false;
      $('playerStatus').textContent = 'YouTube tải quá lâu. Bấm Mở video để thử lại.';
      controls();
    }
  }, 20000);
  controls();
  return true;
}
window.onYouTubeIframeAPIReady = () => {
  loadingPlayer = false;
  if (video) makePlayer();
};
function makePlayer() {
  const epoch = videoEpoch;
  player = new YT.Player('video', {
    videoId: video,
    width: '100%',
    height: '100%',
    playerVars: { origin: location.origin, playsinline: 1, rel: 0 },
    events: {
      onReady: () => {
        if (epoch !== videoEpoch) return;
        ready = true;
        videoLoading = false;
        $('playerStatus').textContent = 'Video sẵn sàng.';
        controls();
        warmTranslation();
        if ($('engine').value === 'chrome') void probeSTT();
      },
      onError: (e) => {
        if (epoch !== videoEpoch) return;
        ready = false;
        videoLoading = false;
        $('playerStatus').textContent =
          'YouTube không phát được video (mã ' + e.data + '). Có thể chủ video cấm nhúng.';
        controls();
        if (session) void stop('YouTube lỗi');
      },
      onStateChange: (e) => {
        if (epoch === videoEpoch && session?.playing && [0, 2, 5].includes(e.data))
          void stop('Video đã dừng. Bạn có thể xuất SRT hoặc bắt đầu lại.');
      },
    },
  });
}
function reset() {
  generation++;
  pending = [];
  cues = [];
  render();
  $('liveEn').textContent = $('liveVi').textContent = '—';
  narration.stop();
}
const R = () => globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition;
const enOpts = { langs: ['en-US'], processLocally: true };
function probeSTT() {
  if (sttProbe) return sttProbe;
  const cls = R();
  sttProbe = (async () => {
    try {
      localStatus =
        cls?.available && 'processLocally' in cls.prototype
          ? await cls.available(enOpts)
          : 'unavailable';
    } catch {
      localStatus = 'unavailable';
    }
    return localStatus;
  })();
  return sttProbe.finally(() => {
    sttProbe = null;
    controls();
  });
}
async function installEn() {
  const cls = R();
  if (!cls?.install || !cls?.available) throw Error('Chrome chưa hỗ trợ nhận dạng trên máy');
  const a = await cls.available(enOpts);
  if (a === 'unavailable') throw Error('Không có gói en-US');
  const ok = a === 'available' || (await cls.install(enOpts));
  await probeSTT();
  state(ok ? 'Gói en-US sẵn sàng. Bấm Bắt đầu.' : 'Cài gói en-US thất bại.');
}
async function validateChrome(local) {
  const cls = R();
  if (!cls) throw Error('Chrome Speech không khả dụng');
  const major = Number(navigator.userAgent.match(/Chrome\/(\d+)/)?.[1] || 0);
  if (major < 135) throw Error('Cần Chrome 135 trở lên để nhận dạng âm thanh tab.');
  if (local) {
    if (
      !cls.available ||
      !('processLocally' in cls.prototype) ||
      (await cls.available(enOpts)) !== 'available'
    )
      throw Error('Cài gói tiếng Anh hoặc cho phép nhận dạng trực tuyến.');
  }
}

// When the speaker requests capture, exclude its own tab, then check the
// selected video tab if Chrome supports Capture Handle.
let handle;
try {
  const id = crypto.randomUUID();
  navigator.mediaDevices.setCaptureHandleConfig({ handle: id, permittedOrigins: [location.origin] });
  handle = id;
} catch {}
function capture(silent, win) {
  const devices = win.navigator.mediaDevices;
  if (!devices?.getDisplayMedia) throw Error('Chrome chưa hỗ trợ chia sẻ tab.');
  if (silent && devices.getSupportedConstraints?.().suppressLocalAudioPlayback !== true)
    throw Error('Chrome chưa hỗ trợ tắt tiếng gốc tại loa.');
  return devices.getDisplayMedia(A.captureOptions(silent, win !== window));
}
async function start(win = window, unlocking = null) {
  if (starting || session) return;
  if (!ready || !translator) throw Error('Video hoặc bộ dịch chưa sẵn sàng');
  if ($('speak').checked && ((!outputReady && !unlocking) || !voiceReady))
    throw Error('Giọng đọc chưa sẵn sàng. Bật giọng hoặc tắt thuyết minh.');
  const choice = sttChoice(),
    engine = $('engine').value,
    local = choice === 'local';
  if (!['local', 'online', 'deepgram'].includes(choice)) throw Error('STT chưa sẵn sàng: ' + choice);
  const silent = !$('original').checked;
  starting = true;
  controls();
  state('Đang chờ Chrome chia sẻ âm thanh tab video…');
  let stream = null,
    s = null;
  try {
    player.pauseVideo();
    stream = await capture(silent, win);
    if (win !== window && (win !== voiceWindow || win.closed)) throw Error('Đã hủy chia sẻ.');
    const surfaceTrack = stream.getVideoTracks()[0];
    const track = stream.getAudioTracks()[0];
    A.verifyTab(surfaceTrack, handle, () =>
      win.confirm('Chrome chưa cung cấp mã tab. Bạn đã chọn đúng tab BilaVoice Live có video?'),
    );
    A.verifyAudio(track);
    A.assertSuppression(track, silent);
    if (unlocking) {
      await unlocking;
      if (win !== voiceWindow || win.closed) throw Error('Đã hủy chia sẻ.');
      outputReady = true;
    }
    s = {
      stream,
      track,
      engine,
      local,
      silent,
      playing: false,
      closing: false,
      anchor: current(),
      speechStart: null,
      lastEnd: current(),
      clock: null,
    };
    session = s;
    starting = false;
    controls();
    for (const t of stream.getTracks())
      t.addEventListener(
        'ended',
        () => {
          if (session === s) void stop('Chrome đã dừng chia sẻ tab.');
        },
        { once: true },
      );
    if(engine==='chrome'){
      await validateChrome(local);
      if(session!==s)return;
    }
    state('Đã nhận luồng tab. Đang khởi động nhận dạng…');
    player.setPlaybackRate(1);
    if (player.isMuted?.()) player.unMute();
    if (player.getVolume?.() === 0) player.setVolume(100);
    s.anchor = current();
    s.lastEnd = s.anchor;
    s.playing = true;
    s.clock = { pos: s.anchor, wall: performance.now() };
    const recognition=engine==='chrome'?startChrome(s):startDeepgram(s);
    // Chrome needs live audio; start video before waiting for STT.
    player.playVideo();
    await recognition;
    if(session!==s)return;
    s.timer = setInterval(() => {
      if (session !== s || !s.playing) return;
      if (player.isMuted?.() || player.getVolume?.() === 0) {
        void stop('Hãy dùng công tắc Tiếng gốc để tiếp tục nhận dạng.');
        return;
      }
      const p = current(),
        now = performance.now(),
        delta = p - s.clock.pos,
        wall = (now - s.clock.wall) / 1000;
      if (delta < -0.5 || delta > wall + 1.5 || Math.abs(player.getPlaybackRate() - 1) > 0.01) {
        void stop('Đã dừng do tua hoặc đổi tốc độ video để giữ đúng mốc thời gian.');
        return;
      }
      s.clock = { pos: p, wall: now };
    }, 500);
    audioStatus();
    state(
      'Đang nhận dạng tiếng Anh → dịch tiếng Việt.' +
        (s.silent ? ' · Đã yêu cầu Chrome tắt tiếng gốc tại loa.' : ''),
    );
  } catch (e) {
    if (s && session === s) await stop('', true);
    else stream?.getTracks().forEach((t) => t.stop());
    throw A.captureError(e);
  } finally {
    starting = false;
    controls();
  }
}
function startChrome(s) {
  return new Promise((resolve, reject) => {
    const cls = R(),
      r = new cls();
    s.rec = r;
    r.lang = 'en-US';
    r.continuous = true;
    r.interimResults = true;
    r.maxAlternatives = 1;
    if (s.local) r.processLocally = true;
    let opened = false;
    const timeout = setTimeout(() => {
      if (!opened) reject(Error('E501: Chrome Speech chưa khởi động sau 15 giây. Kiểm tra âm thanh tab hoặc quyền nhận dạng.'));
    }, 15000);
    r.onstart = () => {
      opened = true;
      clearTimeout(timeout);
      resolve();
    };
    r.onspeechstart = () => {
      s.speechStart = current();
    };
    r.onresult = (e) => {
      if (session !== s || !s.playing) return;
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const result = e.results[i],
          t = result[0].transcript.trim();
        if (!t) continue;
        $('liveEn').textContent = t;
        if (result.isFinal) {
          const end = Math.max(s.lastEnd + 0.15, current()),
            start = Math.min(
              end - 0.1,
              Math.max(s.lastEnd, s.speechStart ?? end - Math.max(0.5, t.split(/\s+/).length * 0.36)),
            );
          accept(t, start, end);
          s.lastEnd = end;
          s.speechStart = null;
        }
      }
    };
    r.onerror = (e) => {
      clearTimeout(timeout);
      if (!opened) reject(Error('E502: Chrome Speech: ' + e.error));
      else if (session === s) void stop('E502: Chrome Speech: ' + e.error);
    };
    r.onend = () => {
      clearTimeout(timeout);
      if (!opened) reject(Error('Chrome Speech kết thúc trước khi sẵn sàng'));
      else if (session === s && !s.closing)
        void stop('Chrome đã dừng nhận dạng. Bấm Bắt đầu để tiếp tục.');
    };
    try {
      r.start(s.track);
    } catch (e) {
      clearTimeout(timeout);
      reject(e);
    }
  });
}
async function credential() {
  const ep = $('endpoint').value.trim();
  if (ep) {
    const u = new URL(ep);
    if (u.protocol !== 'https:' || u.username || u.password)
      throw Error('Token endpoint phải là HTTPS');
    const res = await fetch(u, {
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
      redirect: 'error',
    });
    if (!res.ok) throw Error('Token endpoint HTTP ' + res.status);
    const data = await res.json();
    if (typeof data.access_token !== 'string' || !data.access_token) throw Error('Thiếu access_token');
    return ['bearer', data.access_token];
  }
  return [$('scheme').value, $('credential').value.trim()];
}
async function startDeepgram(s) {
  const auth = await credential();
  if (session !== s) return;
  const url = new URL('wss://api.deepgram.com/v1/listen');
  for (const [k, v] of Object.entries({
    model: 'nova-3',
    language: 'en-US',
    encoding: 'linear16',
    sample_rate: '16000',
    channels: '1',
    smart_format: 'true',
    punctuate: 'true',
    interim_results: 'true',
    endpointing: '300',
  }))
    url.searchParams.set(k, v);
  const socket = new WebSocket(url, auth);
  s.socket = socket;
  socket.binaryType = 'arraybuffer';
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(Error('Deepgram kết nối quá lâu')), 10000);
    socket.onopen = () => {
      clearTimeout(timer);
      resolve();
    };
    socket.onerror = () => {
      clearTimeout(timer);
      reject(Error('Deepgram từ chối kết nối hoặc khóa không hợp lệ'));
    };
    socket.onclose = () => {
      clearTimeout(timer);
      reject(Error('Deepgram đóng kết nối'));
    };
  });
  if (session !== s) return;
  socket.onmessage = (e) => {
    if (session !== s) return;
    try {
      const d = JSON.parse(e.data),
        a = d.channel?.alternatives?.[0],
        t = a?.transcript?.trim();
      if (d.type !== 'Results' || !t) return;
      $('liveEn').textContent = t;
      if (d.is_final) {
        const w = a.words || [],
          start = s.anchor + Number(w[0]?.start ?? d.start),
          end = s.anchor + Number(w.at(-1)?.end ?? Number(d.start) + Number(d.duration));
        accept(t, Math.max(0, start), Math.max(start + 0.05, end));
      }
    } catch (err) {
      state('Deepgram: ' + err.message, true);
    }
  };
  socket.onclose = () => {
    if (session === s && !s.closing) void stop('Mất kết nối Deepgram. Bắt đầu lại để tiếp tục.');
  };
  socket.onerror = () => {
    if (session === s && !s.closing) void stop('Deepgram kết nối lỗi.');
  };
  const ctx = new AudioContext();
  s.ctx = ctx;
  await ctx.audioWorklet.addModule('audio-worklet.js');
  if (session !== s) return;
  const source = ctx.createMediaStreamSource(new MediaStream([s.track])),
    node = new AudioWorkletNode(ctx, 'pcm16-capture', {
      processorOptions: { targetSampleRate: 16000 },
    }),
    gain = ctx.createGain();
  gain.gain.value = 0;
  source.connect(node).connect(gain).connect(ctx.destination);
  s.nodes = [source, node, gain];
  node.port.onmessage = (e) => {
    if (
      session !== s ||
      !s.playing ||
      s.closing ||
      e.data?.type !== 'pcm' ||
      socket.readyState !== WebSocket.OPEN
    )
      return;
    if (socket.bufferedAmount > 1_000_000) {
      void stop('Deepgram quá tải mạng. Đã dừng để tránh mất đồng bộ.');
      return;
    }
    socket.send(e.data.buffer);
  };
  await ctx.resume();
}
async function stop(message = 'Đã dừng.', abort = false) {
  const s = session;
  if (!s) {
    if (waiting || voiceWindow) {
      closeSpeaker();
      controls();
      state('Đã hủy.');
      return;
    }
    state('Bấm Hủy trong hộp chia sẻ của Chrome.');
    return;
  }
  if (s.closing) return;
  s.closing = true;
  s.playing = false;
  narration.stop();
  clearInterval(s.timer);
  try {
    player?.pauseVideo();
  } catch {}
  try {
    s.rec?.abort();
  } catch {}
  for (const n of s.nodes || []) {
    try {
      n.disconnect();
    } catch {}
  }
  s.stream.getTracks().forEach((t) => t.stop());
  if (s.socket?.readyState === WebSocket.OPEN && !abort) {
    try {
      s.socket.send(JSON.stringify({ type: 'Finalize' }));
      await new Promise((r) => setTimeout(r, 700));
    } catch {}
  }
  try {
    s.socket?.close();
  } catch {}
  try {
    await s.ctx?.close();
  } catch {}
  if (session === s) session = null;
  closeSpeaker();
  controls();
  if (message) state(message);
}
async function setOriginal(on) {
  const s = session;
  if (!s) {
    $('original').checked = on;
    savePrefs();
    audioStatus();
    return;
  }
  if (audioChanging || s.closing) {
    $('original').checked = !s.silent;
    return;
  }
  audioChanging = true;
  controls();
  try {
    const silent = !on;
    if (await A.changeSuppression(s.track, silent)) {
      if (session !== s) return;
      s.silent = silent;
      $('original').checked = on;
      state('Đã đổi chế độ phát âm thanh. Nhận dạng vẫn chạy.');
    } else {
      if (session !== s) return;
      const actual = A.suppression(s.track);
      if (actual !== null) s.silent = actual;
      $('original').checked = !s.silent;
      state(
        'Chrome không đổi được chế độ âm thanh trong phiên này. Dừng, chọn chế độ mong muốn rồi bắt đầu lại.',
        true,
      );
    }
  } finally {
    savePrefs();
    audioChanging = false;
    controls();
  }
}
$('original').onchange = run(() => setOriginal($('original').checked));

function speakChanged() {
  if (!$('speak').checked) narration.stop();
  else if (session && !outputReady) {
    try {
      openSpeaker();
    } catch (e) {
      $('speak').checked = false;
      throw e;
    }
  }
  savePrefs();
  controls();
}
$('speak').onchange = run(speakChanged);
$('viOnly').onclick = run(async () => {
  $('speak').checked = true;
  speakChanged();
  await setOriginal(false);
});
async function copy(lang) {
  renderSrt();
  const t = $(lang + 'Srt');
  if (!t.value) throw Error('Chưa có phụ đề ' + lang.toUpperCase());
  try {
    await navigator.clipboard.writeText(t.value);
  } catch {
    t.focus();
    t.select();
    if (!document.execCommand('copy')) throw Error('Nhấn Ctrl+C để sao chép.');
  }
  state('Đã sao chép SRT ' + lang.toUpperCase());
}
function save(lang) {
  renderSrt();
  const text = $(lang + 'Srt').value;
  if (!text) throw Error('Chưa có phụ đề');
  const u = URL.createObjectURL(new Blob(['\uFEFF', text], { type: 'text/plain;charset=utf-8' })),
    a = document.createElement('a');
  a.href = u;
  a.download = (video || 'BilaVoice') + '.' + lang + '.srt';
  a.click();
  setTimeout(() => URL.revokeObjectURL(u), 1000);
}
function savePrefs() {
  try {
    localStorage.setItem(
      'bilavoice-ui-v3',
      JSON.stringify({
        voice: voiceSelection,
        original: $('original').checked,
        speak: $('speak').checked,
        localOnly: $('localSpeech').checked,
        engine: $('engine').value,
      }),
    );
  } catch {}
}
function restorePrefs() {
  let raw;
  try {
    raw = localStorage.getItem('bilavoice-ui-v3');
  } catch {}
  const p = Q.preferences(raw);
  $('original').checked = p.original;
  $('speak').checked = p.speak;
  $('localSpeech').checked = p.localOnly;
  $('engine').value = p.engine;
  chooseVoice(p.voice);
}
function activation() {
  return navigator.userActivation?.isActive !== false;
}
async function quickStart() {
  if (quickBusy || starting || session || waiting || previewTask) return;
  quickBusy = true;
  controls();
  try {
    const id = C.videoId($('url').value);
    if (id !== video || !ready) {
      if (!loadPlayer()) return;
      if (!ready) {
        state('Đang nạp video. Bấm Bắt đầu khi video sẵn sàng.');
        return;
      }
    }
    if($('engine').value==='chrome'&&localStatus==='downloadable'&&!$('consent').checked&&activation()&&R()?.install){
      state('Đang chuẩn bị gói tiếng Anh trên máy…');
      await R().install(enOpts);
      await probeSTT();
    }
    if (!translator) {
      await prepare();
      if (!translator) return;
    }
    let choice = sttChoice();
    if (choice === 'checking') {
      await probeSTT();
      choice = sttChoice();
    }
    if (choice === 'consent') {
      $('advanced').open = true;
      state('Cài gói tiếng Anh trên máy hoặc cho phép nhận dạng trực tuyến.', true);
      $('consent').focus();
      return;
    }
    if (choice === 'install' || choice === 'credential' || choice === 'unsupported') {
      $('advanced').open = true;
      throw Error(
        choice === 'install'
          ? 'Cài gói nhận dạng tiếng Anh trên máy trước.'
          : choice === 'credential'
            ? 'Nhập khóa/token Deepgram.'
            : 'Chrome không cung cấp SpeechRecognition. Chọn Deepgram nếu có token.',
      );
    }

    if (!activation()) {
      state('Đã chuẩn bị xong. Bấm Bắt đầu để chia sẻ tab.');
      return;
    }
    if ($('speak').checked) {
      if (!voiceReady) throw Error('Đợi hai giọng nạp xong hoặc tắt thuyết minh để chỉ tạo phụ đề.');
      openSpeaker();
    } else await start();
  } finally {
    quickBusy = false;
    controls();
  }
}
$('url').addEventListener('input', () => {
  clearTimeout(autoLoadTimer);
  if (session || starting || quickBusy || waiting) return;
  autoLoadTimer = setTimeout(() => {
    try {
      const id = C.videoId($('url').value);
      if (id !== video && !cues.length && !session && !waiting && !starting)
        loadPlayer({ automatic: true });
    } catch {}
  }, 350);
});
$('url').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    void run(quickStart)();
  }
});
for (const id of ['engine', 'localSpeech', 'consent', 'credential', 'endpoint'])
  $(id).addEventListener('change', () => {
    savePrefs();
    controls();
  });
$('load').onclick = run(() => loadPlayer());
$('prepare').onclick = run(() => prepare());

$('start').onclick = run(quickStart);
$('stop').onclick = run(() => stop());
$('installEn').onclick = run(installEn);
restorePrefs();
globalThis.speechSynthesis?.addEventListener('voiceschanged',refreshVoice);
setTimeout(()=>{voiceDiscoveryDone=true;refreshVoice();},1500);
void probeSTT();
warmTranslation();
$('retry').onclick = run(() => {
  if (!translator) throw Error('Nạp bộ dịch trước');
  for (const c of cues) if (!c.vi && ['error', 'pending'].includes(c.status)) enqueue(c, false);
});
$('clear').onclick = run(() => {
  if (confirm('Xóa toàn bộ phụ đề?')) reset();
});
$('import').onchange = run(async () => {
  const file = $('import').files[0];
  if (!file) return;
  if (file.size > 2_000_000) throw Error('SRT quá lớn');
  const list = C.parseSrt(await file.text());
  if (!translator) await prepare();
  if (session || starting || waiting) throw Error('Dừng phiên trước khi nhập phụ đề.');
  if (list.length > 10000) throw Error('Tối đa 10.000 đoạn');
  if (cues.length && !confirm('Thay toàn bộ phụ đề?')) return;
  reset();
  cues = list;
  render();
  for (const c of cues) enqueue(c, false);
});
for (const [id, l] of [
  ['copyEn', 'en'],
  ['copyVi', 'vi'],
])
  $(id).onclick = run(() => copy(l));
for (const [id, l] of [
  ['saveEn', 'en'],
  ['saveVi', 'vi'],
])
  $(id).onclick = run(() => save(l));
window.addEventListener('pagehide', () => {
  if (session) {
    session.stream.getTracks().forEach((t) => t.stop());
    try {
      session.socket?.close();
      session.rec?.abort();
    } catch {}
  }
  cancelPreview();
  closeSpeaker();
});

controls();
