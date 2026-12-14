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
      monitorTypeSurfaces: 'exclude',
      windowAudio: 'exclude',
      surfaceSwitching: 'exclude',
    };
  }
  // A missing handle can mean that Chrome withholds the tab identity.
  // Refuse a known mismatch, and require confirmation before processing an unknown tab.
  function verifyTab(track, expected, confirmTab) {
    const surface = track?.getSettings().displaySurface;
    if (!track || surface !== 'browser')
      throw Error('E401: Chọn mục Tab Chrome → BilaVoice Live có video; không chọn màn hình/cửa sổ.');
    const actual = track.getCaptureHandle?.()?.handle;
    if (expected && actual) {
      if (actual !== expected) throw Error('E402: Chọn đúng tab BilaVoice Live đang mở video.');
      return;
    }
    if (!confirmTab()) throw Error('Đã hủy. Hãy chia sẻ tab BilaVoice Live có video.');
  }
  function verifyAudio(track) {
    if (!track || track.readyState === 'ended')
      throw Error('E403: Chưa có âm thanh. Chọn Tab Chrome và bật Chia sẻ âm thanh của tab.');
  }
  function captureError(error) {
    if (error?.name === 'NotAllowedError')
      return Error('E404: Chia sẻ đã bị hủy hoặc từ chối. Bấm Chia sẻ lại khi sẵn sàng.');
    if (error?.name === 'InvalidStateError')
      return Error('E405: Cần thao tác trực tiếp. Bấm Chia sẻ lại trong cửa sổ loa.');
    if (error?.name === 'NotReadableError')
      return Error('E406: Chrome không thu được nguồn đã chọn. Hãy chọn lại tab video.');
    return error;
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
  return Object.freeze({
    verifyTab,
    verifyAudio,
    captureError,
    captureOptions,
    suppression,
    assertSuppression,
    changeSuppression,
  });
});
