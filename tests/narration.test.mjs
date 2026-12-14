import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkVoices } from '../speech/tts.mjs';
import { createNarrator } from '../app/narration.mjs';

test('both speaker probes must be finite, non-silent and distinct before ready', async () => {
  const ids = [];
  await checkVoices(async (_, voice) => {
    ids.push(voice);
    return Float32Array.of(voice === 'NF' ? 0.25 : -0.25);
  });
  assert.deepEqual(ids, ['NF', 'NM1']);
  for (const bad of [
    Float32Array.of(0),
    new Float32Array(),
    Float32Array.of(0.5, NaN),
    Float32Array.of(0.25),
  ]) {
    await assert.rejects(
      checkVoices(async (_, voice) => (voice === 'NF' ? Float32Array.of(0.25) : bad)),
    );
  }
});

const tick = () => new Promise((resolve) => setImmediate(resolve));
function fixture() {
  let voice = 'NF',
    skipped = 0;
  const jobs = [],
    played = [],
    errors = [];
  const out = {
    play: async (pcm) => {
      played.push(pcm);
    },
    stop() {},
  };
  const narrator = createNarrator({
    synthesize: (text, id) =>
      new Promise((resolve) => jobs.push({ text, id, finish: () => resolve(text + id) })),
    speaker: () => voice,
    output: () => out,
    onError: (e) => errors.push(e),
    onSkip: () => skipped++,
  });
  return { narrator, played, errors, jobs, skipped: () => skipped, select: (id) => (voice = id) };
}

test('one synthesis at a time, bounded queue and no replay after stop', async () => {
  const { narrator, played, jobs, errors, skipped } = fixture();
  for (const item of ['a', 'b', 'c', 'd']) narrator.say(item);
  assert.equal(skipped(), 1);
  assert.equal(jobs.length, 1);
  jobs[0].finish();
  await tick();
  assert.equal(jobs[1].text, 'c');
  narrator.stop();
  narrator.say('e');
  jobs[1].finish();
  await tick();
  assert.equal(jobs[2].text, 'e');
  jobs[2].finish();
  await tick();
  assert.deepEqual(played, ['aNF', 'eNF']);
  assert.deepEqual(errors, []);
});

test('switching speaker before playback reuses the text with the new speaker', async () => {
  const { narrator, played, jobs, select } = fixture();
  narrator.say('xin');
  select('NM1');
  jobs[0].finish();
  await tick();
  assert.equal(jobs[1].id, 'NM1');
  assert.equal(played.length, 0);
  jobs[1].finish();
  await tick();
  assert.deepEqual(played, ['xinNM1']);
});
