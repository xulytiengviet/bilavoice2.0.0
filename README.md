# BilaVoice 4.0 — Reversible Vietnamese Speech Core

Long Ngo · MIT · 2026

[Demo Chrome online/offline](https://xulytiengviet.github.io/bilavoice2.0.0/) · [IR specification](docs/SPEECH-IR.md) · [Native C++](native/) · [Server](https://github.com/xulytiengviet/Server)

Focused TTS/STT/ASR, CVNSS4.0 and lossless source transport. Run `npm test`. For native `cmake -S native -B build && cmake --build build`. Actual phonemes are optional upstream Bila-G2P WASM; two voices must be configured on device. Data WAV is not natural speech. Offline cache requires initial HTTPS access; ASR/TTS requires installed Vietnamese support. Legacy lab remains in Git history and source for compatibility; not loaded by the new UI.

See detailed limitations and ABI in the IR specification.

## Browser SDK 1.0
[SDK demo and embed](https://xulytiengviet.github.io/bilavoice2.0.0/sdk/) · [API reference](sdk/README.md) · [Standalone bundle](sdk/v1/bilavoice.js). `npm run build:sdk` regenerates the bundle.

## BilaVoice Live — YouTube EN → VI
[Open app](https://xulytiengviet.github.io/bilavoice2.0.0/app/) · [Source & requirements](app/README.md). Tab audio with explicit permission, Chrome/Deepgram STT, Chrome Translator, Vietnamese voice popup, dual SRT copy/export.
