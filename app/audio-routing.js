/* BilaVoice Live — independent audio routing. Long Ngo · MIT. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.BilaAudioRouting = factory();
})(globalThis, () => {
  'use strict';
  function captureOptions(silent, fromOutput = false) {
    return {
      video: { displaySurface: 'browser' },
      audio: { suppressLocalAudioPlayback: !!silent },
      preferCurrentTab: !fromOutput,
      selfBrowserSurface: fromOutput ? 'exclude' : 'include',
      systemAudio: 'exclude',
      surfaceSwitching: 'exclude',
    };
  }
  function suppression(track) {
    const v = track?.getSettings?.().suppressLocalAudioPlayback;
    return typeof v === 'boolean' ? v : null;
  }
  function assertSuppression(track, silent) {
    const actual = suppression(track);
    if (silent && actual !== true)
      throw Error(
        'E408: Chrome không xác nhận tắt tiếng gốc ở loa. Không dùng YouTube mute vì sẽ mất STT. Chọn nghe tiếng gốc hoặc cập nhật Chrome.',
      );
    if (!silent && actual === true)
      throw Error('E408: Tab vẫn đang bị tắt tiếng tại loa. Dừng chia sẻ rồi bắt đầu lại.');
    return actual;
  }
  async function changeSuppression(track, silent) {
    const before = suppression(track);
    if (before === silent) return true;
    if (!track?.applyConstraints || before === null) return false;
    try {
      await track.applyConstraints({
        ...track.getConstraints?.(),
        suppressLocalAudioPlayback: !!silent,
      });
    } catch {
      return false;
    }
    return suppression(track) === silent;
  }
  return Object.freeze({ captureOptions, suppression, assertSuppression, changeSuppression });
});
