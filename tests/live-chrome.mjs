// Use a fresh profile. Exercise actual browser inference, including a reload offline.
import { chromium } from 'playwright-core';
import { strict as assert } from 'node:assert';
import { mkdir } from 'node:fs/promises';
const options = process.env.CHROME_PATH
  ? { executablePath: process.env.CHROME_PATH }
  : { channel: 'chrome' };
if (process.env.BV_HEADLESS) {
  const { default: headless } = await import('@sparticuz/chromium');
  options.executablePath = await headless.executablePath();
  options.args = headless.args;
  delete options.channel;
}
if (process.env.BV_CAPTURE)
  options.args = [
    ...(options.args || []),
    '--auto-select-tab-capture-source-by-title=BilaVoice Live Capture Test',
  ];
const browser = await chromium.launch(options);
try {
  await mkdir('build', { recursive: true });
  const context = await browser.newContext({ viewport: { width: 1366, height: 850 } });
  context.setDefaultTimeout(process.env.DEMO ? 420000 : 90000);
  const page = await context.newPage();
  const errors = [],
    connections = [];
  context.on('request', (request) => connections.push(new URL(request.url())));
  context.on('weberror', (event) => {
    console.error(event.error());
    errors.push(event.error().message);
  });
  await context.addInitScript(() => {
    // Observe the actual float samples handed to Web Audio. Do not stub TTS.
    window.probes = [];
    window.work = [];
    const send = Worker.prototype.postMessage;
    Worker.prototype.postMessage = function (data, ...rest) {
      window.work.push(data.action);
      return send.call(this, data, ...rest);
    };
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      const data = this.buffer.getChannelData(0);
      let peak = 0,
        hash = 1;
      for (const value of data) {
        peak = Math.max(peak, Math.abs(value));
        hash = (Math.imul(hash, 31) + Math.round(value * 32768)) | 0;
      }
      window.probes.push({ hash, peak, length: data.length, rate: this.buffer.sampleRate });
      return start.apply(this, args);
    };
  });
  const click = (s) => page.locator(s).click();
  async function ready() {
    await page.waitForFunction(() => document.querySelector('#voiceState').dataset.state !== 'loading');
    console.log(
      'Voice startup',
      await page.locator('#voiceState').textContent(),
      await page.locator('#storage').textContent(),
    );
    assert.equal(await page.locator('#voiceState').getAttribute('data-state'), 'ready');
    assert.deepEqual(await page.evaluate(() => window.probes), []);
  }
  await page.addInitScript(() => { if (!localStorage.getItem('bilavoice-ui-v3')) localStorage.setItem('bilavoice-ui-v3', JSON.stringify({voice:'NF'})); });
  await page.goto(process.env.DEMO || 'http://127.0.0.1:8888/app/');
  await ready();
  assert.equal(connections.filter((x) => x.pathname.includes('/models/asr/')).length, 0);
  assert.equal(
    connections.filter((x) => x.protocol === 'https:' && x.origin !== new URL(page.url()).origin)
      .length,
    0,
  );
  assert.equal(await page.locator('[data-voice]').count(), 3);
  await page.screenshot({ path: 'build/live.png' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: 'build/live-mobile.png', fullPage: true });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
  await page.setViewportSize({ width: 1366, height: 850 });
  for (const id of ['NM1', 'NF']) {
    await click('[data-voice="' + id + '"]');
    await click('#listen');
    await page.waitForFunction(() => document.querySelector('#listen').dataset.play === 'playing');
    await click('#listen');
    await page.waitForFunction(() => !document.querySelector('#start').disabled);
  }
  const warm = await page.evaluate(() => ({ audio: window.probes.splice(0), work: window.work }));
  assert.notEqual(warm.audio[0].hash, warm.audio[1].hash);
  assert.deepEqual(warm.work, ['prepare'], 'default samples must not invoke synthesis again');
  console.log('Two instant previews, one worker bootstrap');
  await page.locator('#sample').fill('Xin chào Việt Nam.');
  const samples = async (p) => p.evaluate(() => window.probes);
  const check = ({ peak, rate, length }) => {
    assert.ok(peak > 0.001 && Number.isFinite(peak));
    assert.ok(length > 4800);
    assert.equal(rate, 24000);
  };
  for (const id of ['NF', 'NM1']) {
    await click('[data-voice="' + id + '"]');
    await click('#listen');
    await page.waitForFunction(() => document.querySelector('#listen').dataset.play === 'idle');
    const pcm = (await samples(page)).at(-1);
    check(pcm);
    console.log(id, pcm);
  }
  const [female, male] = await samples(page);
  assert.notEqual(female.hash, male.hash);
  await context.setOffline(true);
  await page.reload();
  await ready();
  assert.equal(await page.locator('[data-voice=NM1]').getAttribute('aria-pressed'), 'true');
  await page.locator('#sample').fill('Xin chào Việt Nam.');
  await page.locator('#sample').press('Enter');
  await page.waitForFunction(() => window.probes.length === 1);
  assert.equal((await samples(page))[0].hash, male.hash);
  await click('#listen');
  await page.waitForFunction(() => !document.querySelector('#start').disabled);
  console.log('Offline reload and playback OK');
  await context.setOffline(false);
  // Reproducible video, English transcription and translation inputs for CI.
  // The worker, popup, synthesis, Web Audio playback and SRT are real.
  const realCapture = !!process.env.BV_CAPTURE;
  if (realCapture)
    await page.evaluate(() => {
      document.title = 'BilaVoice Live Capture Test';
    });
  if (!realCapture)
    await context.addInitScript(() => {
      const devices = navigator.mediaDevices;
      devices.getSupportedConstraints = () => ({ suppressLocalAudioPlayback: true });
      devices.getDisplayMedia = async (opts) => {
        const origin = window.opener || window;
        origin.captureOptions = opts;
        let silent = opts.audio.suppressLocalAudioPlayback;
        const audio = Object.assign(new EventTarget(), {
          stop() {
            origin.audioStopped = true;
          },
          getSettings: () => ({ suppressLocalAudioPlayback: silent }),
          applyConstraints: async (c) => {
            silent = c.suppressLocalAudioPlayback;
          },
        });
        const video = Object.assign(new EventTarget(), {
          getSettings: () => ({ displaySurface: 'browser' }),
          stop() {},
        });
        return {
          getAudioTracks: () => [audio],
          getVideoTracks: () => [video],
          getTracks: () => [video, audio],
        };
      };
    });
  await page.evaluate(() => {
    window.YT = {
      Player: class {
        constructor(_, options) {
          this.options = options;
          setTimeout(() => options.events.onReady(), 10);
        }
        getCurrentTime() {
          return this.playing ? (performance.now() - this.base) / 1000 : 0;
        }
        playVideo() {
          this.playing = true;
          this.base = performance.now();
        }
        pauseVideo() {
          this.playing = false;
        }
        setPlaybackRate() {}
        getPlaybackRate() {
          return 1;
        }
      },
    };
    window.SpeechRecognition = class {
      static async available() {
        return 'available';
      }
      get processLocally() {
        return true;
      }
      set processLocally(v) {}
      start(track) {
        if (!track) throw Error('No audio track');
        window.testRec = this;
        this.onstart();
      }
      abort() {}
    };
    window.Translator = class {
      static async availability() {
        return 'available';
      }
      static async create() {
        return { translate: async () => 'Xin chào Việt Nam.' };
      }
    };
    window.cue = () =>
      window.testRec.onresult({
        resultIndex: 0,
        results: [Object.assign([{ transcript: 'Hello Vietnam.' }], { isFinal: true })],
      });
  });
  await page.locator('#url').fill('https://youtu.be/dQw4w9WgXcQ');
  await page.waitForFunction(() =>
    !!document.querySelector('#video') && document.querySelector('#state').hidden,
  );
  assert.equal(await page.locator('.capture-hint').count(), 0);
  assert.equal(await page.locator('#state').isVisible(), false);
  await click('#viOnly');
  assert.equal(await page.locator('#original').isChecked(), false);
  const outputPromise = page.waitForEvent('popup');
  await click('#start');
  const output = await outputPromise;
  output.on('dialog', async (dialog) => {
    if (dialog.type() === 'confirm' && dialog.message().includes('BilaVoice Live')) {
      console.log('Tab identity unavailable, confirming the selected test tab');
      await dialog.accept();
    } else await dialog.dismiss();
  });
  if (realCapture) {
    output.on('console', (msg) => {
      if (msg.text().startsWith('Capture settings')) console.log(msg.text());
    });
    await output.evaluate(() => {
      const capture = navigator.mediaDevices.getDisplayMedia.bind(navigator.mediaDevices);
      navigator.mediaDevices.getDisplayMedia = async (options) => {
        const stream = await capture(options);
        const audio = stream.getAudioTracks()[0],
          video = stream.getVideoTracks()[0];
        console.log(
          'Capture settings',
          JSON.stringify({
            surface: video?.getSettings().displaySurface,
            identified: !!video?.getCaptureHandle?.()?.handle,
            audio: audio?.readyState,
            suppressed: audio?.getSettings().suppressLocalAudioPlayback,
          }),
        );
        return stream;
      };
    });
  }
  // Reproduce a wrong-window choice before the real (or simulated) tab selection.
  await output.evaluate(() => {
    const capture = navigator.mediaDevices.getDisplayMedia.bind(navigator.mediaDevices);
    let attempt = 0;
    navigator.mediaDevices.getDisplayMedia = async (options) => {
      if (attempt++ !== 0) return capture(options);
      const video = { getSettings: () => ({displaySurface:'window'}), stop() {window.opener.badVideoStopped=true;} };
      const audio = { stop() {window.opener.badAudioStopped=true;} };
      return { getVideoTracks:()=>[video], getAudioTracks:()=>[audio], getTracks:()=>[video,audio] };
    };
  });
  await output.locator('#share').click();
  await page.waitForFunction(() => document.querySelector('#state').textContent.includes('E401') && !document.querySelector('#start').disabled);
  assert.ok(await page.evaluate(() => window.badVideoStopped && window.badAudioStopped && !window.testRec));
  await output.locator('#share').waitFor({state:'visible'});
  await output.locator('#share').click();
  try {
    await page.waitForFunction(
      () => !!window.testRec || document.querySelector('#state').dataset.error === 'true',
      null,
      { timeout: 15000 },
    );
    assert.ok(await page.evaluate(() => !!window.testRec));
  } catch (e) {
    console.error(
      await page.locator('#state').textContent(),
      await output.locator('#message').textContent(),
    );
    throw e;
  }
  if (!realCapture) {
    const options = await page.evaluate(() => window.captureOptions);
    assert.equal(options.selfBrowserSurface, 'exclude');
    assert.equal(options.monitorTypeSurfaces, 'exclude');
    assert.equal(options.audio.suppressLocalAudioPlayback, true);
  }
  await page.waitForFunction(() =>
    document.querySelector('#state').textContent.startsWith('Đang nhận'),
  );
  for (const [i, id] of ['NM1', 'NF'].entries()) {
    await click('[data-voice="' + id + '"]');
    await page.evaluate(() => window.cue());
    await output.waitForFunction((count) => window.probes.length === count, i + 1);
    assert.ok((await output.locator('#label').textContent()).includes(i ? 'Nữ' : 'Nam'));
    check((await samples(output))[i]);
    console.log('Live output', id, (await samples(output))[i]);
  }
  const waves = await samples(output);
  assert.notEqual(waves[0].hash, waves[1].hash);
  assert.equal((await samples(page)).length, 1, 'narration must not feed the captured tab');
  await click('#original');
  if (!realCapture) await page.waitForFunction(() => document.querySelector('#original').checked);
  await click('#speak');
  await click('#subtitles summary');
  await page.waitForFunction(() => document.querySelector('#viCount').textContent === '2 đoạn');
  assert.ok((await page.locator('#viSrt').inputValue()).includes('Xin chào Việt Nam.'));
  await click('#stop');
  await page.waitForFunction(() => document.querySelector('#stop').disabled);
  if (!realCapture) assert.ok(await page.evaluate(() => window.audioStopped));
  console.log(realCapture ? 'Real Chrome tab capture' : 'Simulated tab capture');
  console.log('Live routing, voice switch, mute, subtitles and stop OK');
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
