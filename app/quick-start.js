/* BilaVoice Quick Start — deterministic startup decisions, no permission bypass. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.BilaQuick = factory();
})(globalThis, () => {
  'use strict';
  function stt({
    engine = 'chrome',
    localStatus = 'unknown',
    localOnly = false,
    consent = false,
    credential = false,
    speech = true,
  } = {}) {
    if (engine === 'deepgram') return !consent ? 'consent' : !credential ? 'credential' : 'deepgram';
    if (!speech) return 'unsupported';
    if (localStatus === 'unknown') return 'checking';
    if (localStatus === 'available') return 'local';
    if (localOnly) return 'install';
    return consent ? 'online' : 'consent';
  }
  function preferences(raw) {
    let p;
    try {
      p = JSON.parse(raw || '{}');
    } catch {
      p = {};
    }
    p = p || {};
    return {
      voice: p.voice === 'NM1' ? 'NM1' : 'NF',
      original: typeof p.original === 'boolean' ? p.original : true,
      speak: typeof p.speak === 'boolean' ? p.speak : true,
      localOnly: p.localOnly === true,
      engine: p.engine === 'deepgram' ? 'deepgram' : 'chrome',
    };
  }
  return Object.freeze({ stt, preferences });
});
