# BilaVoice Browser SDK 1.0.0

Long Ngo · MIT · 2026. Single classic JS bundle. No npm/API key for IR. Browser ESM wrapper available.

```html
<script src="https://xulytiengviet.github.io/bilavoice2.0.0/sdk/v1/bilavoice.js"></script>
<script>
const sdk = BilaVoice.create();
const ir = sdk.makeIR("Tôi yêu tiếng Việt.", {input:"cqn"});
console.log(ir.cvnss, sdk.restore(ir).source.text);
</script>
```

Browser ESM: import BilaVoice from './bilavoice.mjs'; keep bilavoice.js alongside it. CommonJS: require('./bilavoice.js'). Use external application JS under strict CSP. Pin a commit or self-host for byte-for-byte reproducibility.

## API
BilaVoice.VERSION, IR_SCHEMA, MAX_UTF8_BYTES (896), fromCqn, fromCvss, inspectWord, audit, makeIR(text,{input}), restore(ir), base27.pack(text,kind), unpack(symbols), toTrits(symbols), fromTrits(trits).
Instance: create({offlineOnly:true,voices:{male:voiceURI,female:voiceURI}}).
- makeIR(text,{input:"cqn"|"cvnss"}) / g2p: synchronous orthographic IR. restore(ir) / p2g: exact original source from envelope, not inverse acoustic recognition.
- phonemize(textOrIR,{allowCanonical:false}): Promise of IR plus upstream G2P phonemes. loadG2P() explicitly downloads and caches pinned WASM/dictionary (~63 MB); first download needs Internet. Confirm ambiguity before setting allowCanonical:true.
- encodeWav(textOrIR): Blob audio/wav 27-FSK data, not human speech. decodeWav(Blob|ArrayBuffer|TypedArray): Promise<IR>; CRC check, no guarantee after recording or compression.
- listVoices(): [{id,name,lang,local}]. Wait for voiceschanged if empty. setVoices({male,female}) requires two distinct Vietnamese voice IDs; caller verifies gender/dialect. speak(textOrIR,{voice:"female"|"male",rate:1,pitch:1,allowCanonical:false}): Promise resolves on end. stopSpeaking() rejects active promise with ABORTED. Global browser speech queue is shared.
- capabilities(), localSTTStatus(), installSTT(): report support/install vi-VN pack. recognize(): Promise<{text,confidence,ir,exact:false}>; call from user gesture, permit microphone. stopRecognition() requests result, abortRecognition() cancels. No automatic cloud fallback in local mode.
- With create({offlineOnly:false}): transcribe(audioBlob,{baseURL,provider:"whisper"|"gemini",token,signal}) and synthesize(textOrIR,{baseURL,voice,token,signal,allowCanonical}): optional Server API over HTTPS/loopback. Cross-origin needs server CORS; server defaults same-origin. Never embed privileged tokens in public HTML. Current IR rejects >896 UTF-8 bytes.
- SDK-specific errors have code; codec and browser errors may be native Error.

## Offline
Self-host bilavoice.js with HTML and app JS. Core does not fetch. For offline reload cache your assets in YOUR service worker (offline-sw.js sample). SDK never registers a service worker. G2P Cache Storage is origin-specific, first download required; can be evicted. Natural speech requires supported voices/packs. No bundled speech models or fixed male/female voice weights; cannot register custom Chrome Reading Mode voice.
CSP for G2P: script-src 'self' 'wasm-unsafe-eval'; connect-src 'self' https://raw.githubusercontent.com; allow SDK origin if remote; media-src blob: for WAV.

## Build
npm run build:sdk; npm run check:sdk; npm test. Generated bundle embeds converter, RingCore, RingAudio, SpeechIR and pinned G2P loader.

## Single-file demo
[Download standalone HTML](BilaVoice-Online-Offline.html). Embeds SDK 1.0.0 snapshot and also loads the official CDN; choose offline or online manually. Core works without network; real speech and WASM assets retain their documented requirements.
