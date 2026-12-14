// A single graph serves both speakers. Bound latency without discarding subtitles.
export function createNarrator({ synthesize, speaker, output, onError, onSkip }) {
  const queue = [];
  let epoch = 0,
    busy = false,
    played = Promise.resolve();
  async function drain() {
    if (busy) return;
    busy = true;
    try {
      while (queue.length) {
        const text = queue.shift(),
          turn = epoch;
        try {
          // Synthesize the next cue while the previous one is playing.
          const voice = speaker();
          const pcm = await synthesize(text, voice);
          if (turn !== epoch) continue;
          await played;
          if (turn !== epoch) continue;
          if (speaker() !== voice) {
            queue.unshift(text);
            continue;
          }
          played = output()
            .play(pcm, text, voice)
            .catch((error) => {
              if (turn === epoch) onError(error);
            });
        } catch (error) {
          if (turn === epoch) onError(error);
        }
      }
    } finally {
      busy = false;
    }
  }
  return {
    say(text) {
      if (queue.length >= 2) {
        queue.shift();
        onSkip();
      }
      queue.push(text);
      void drain();
    },
    stop() {
      epoch++;
      queue.length = 0;
      played = Promise.resolve();
      output()?.stop();
    },
  };
}

// Create the context in the window that will actually play the sound.
export function createOutput() {
  let context, active;
  function stop() {
    if (active) {
      active.stop();
      active = null;
    }
  }
  return {
    async unlock() {
      context ??= new AudioContext();
      await context.resume();
      if (context.state !== 'running') throw Error('Chrome chưa cho phép phát âm thanh.');
    },
    async play(pcm) {
      if (context?.state !== 'running') throw Error('Cần bật âm thanh trong cửa sổ phát.');
      stop();
      const buffer = context.createBuffer(1, pcm.length, 24000);
      buffer.copyToChannel(pcm, 0);
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.connect(context.destination);
      active = source;
      await new Promise((resolve) => {
        source.onended = () => {
          source.disconnect();
          if (active === source) active = null;
          resolve();
        };
        source.start();
      });
    },
    stop,
  };
}
