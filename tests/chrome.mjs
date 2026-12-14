// Use a fresh profile. Exercise actual browser inference, including a reload offline.
import {chromium} from 'playwright-core';
import {strict as assert} from 'node:assert';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
const options=process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'};
if(process.env.BV_HEADLESS) {
  const {default:headless}=await import('@sparticuz/chromium');
  options.executablePath=await headless.executablePath();
  options.args=headless.args;
  delete options.channel;
}
const browser=await chromium.launch(options);
try {
  await mkdir('build',{recursive:true});
  const context=await browser.newContext({viewport:{width:1340,height:980},acceptDownloads:true});
  const page=await context.newPage();
  page.setDefaultTimeout(120000);
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e);});
  page.on('requestfailed',r=>console.error(r.url().slice(0,150),r.failure()));
  const loc=s=>page.locator(s);
  const click=s=>loc(s).click();
  const field=s=>loc(s).innerText();
  const ready=async()=>{
    await page.waitForFunction(()=>!document.querySelector('#generate').disabled||document.querySelector('#status.error'));
    console.log(await field('#status'));
  };
  const save=async(s,name)=>{
    const download=page.waitForEvent('download');await click(s);await (await download).saveAs('build/'+name);
  };
  await page.goto(process.env.DEMO||'http://127.0.0.1:8888/');
  await ready();
  const voicesReady=async()=>{
    await page.waitForFunction(()=>document.querySelector('#voiceState').dataset.state!=='loading');
    assert.equal(await loc('#voiceState').getAttribute('data-state'),'ready');
    assert.equal(await loc('#audio').getAttribute('src'),null,'preload must be silent');
  };
  assert.equal(await loc('#source').isEditable(),true);
  // No user interaction or offline button before both voices are ready.
  await voicesReady();
  const warmed=await page.evaluate(async()=>{
    const files=await (await fetch('./files.json')).json();
    const cached=[];
    for(const [path,entry] of Object.entries(files)) {
      if(!path.startsWith('models/')) continue;
      if(await caches.match(new URL('./_bv/'+entry.sha256,location.href))) cached.push(path);
    }
    return cached;
  });
  assert.equal(warmed.length,5);
  assert.ok(warmed.every(path=>path.startsWith('models/tts/')));
  console.log('Voice pack stored on startup, no ASR weights');
  await page.screenshot({path:'build/view.png'});
  await page.setViewportSize({width:390,height:844});
  await page.screenshot({path:'build/mobile.png',fullPage:true});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390);
  await page.setViewportSize({width:1200,height:900});
  await click('[data-voice="NM1"]');
  await loc('#rate').press('ArrowRight');
  await context.setOffline(true);
  await page.reload();
  await ready();
  assert.equal(await loc('[data-voice="NM1"]').getAttribute('aria-pressed'),'true');
  assert.equal(await loc('#rate').inputValue(),'1.05');
  await click('#resetRate');
  await voicesReady();
  await loc('#source').fill('Xin chào!');
  await loc('#source').press('Control+Enter');
  await ready();
  assert.match(await field('#status'),/Đã tạo giọng nam/);
  console.log('Offline TTS works without full offline download');
  await context.setOffline(false);
  await page.waitForFunction(()=>!document.querySelector('#offline').disabled||document.querySelector('#network.error'));
  await click('#offline');
  await page.waitForFunction(()=>document.querySelector('#network.error')||document.querySelector('#offline').innerText.includes('Đã lưu'));
  console.log(await field('#network'));
  assert.match(await field('#offline'),/Đã lưu/);
  await context.setOffline(true);
  await page.reload();
  await ready();
  await voicesReady();
  console.log('OFFLINE reload OK');
  const text='Xin chào, tôi yêu tiếng Việt.';
  await loc('#source').fill(text);
  for(const voice of ['NF','NM1']) {
    await click('[data-voice="'+voice+'"]');
    await click('#generate');
    await ready();
    assert.match(await field('#status'),/Đã tạo giọng/);
    await save('#wav',voice+'.wav');
    await page.waitForFunction(()=>document.querySelector('#audio').duration>0);
    console.log(voice,'seconds',await loc('#audio').evaluate(a=>a.duration));
    await click('#clear');
    await click('[data-view="recover"]');
    await loc('#fileIR').setInputFiles('build/'+voice+'.wav');
    await ready();
    assert.equal(await loc('#source').inputValue(),text);
    await click('[data-view="listen"]');
    await loc('#fileSound').setInputFiles('build/'+voice+'.wav');
    await ready();
    assert.match(await field('#status'),/Đã chép lời/);
    console.log(voice,'ASR',await field('#transcribed'));
    assert.ok((await field('#transcribed')).trim().length>0);
    await click('[data-view="write"]');
  }
  const female=await readFile('build/NF.wav'),male=await readFile('build/NM1.wav');
  assert.ok(!male.equals(female));
  female[50]^=1;
  await writeFile('build/changed.wav',female);
  await click('[data-view="recover"]');
  await loc('#fileIR').setInputFiles('build/changed.wav');
  await page.waitForSelector('#status.error');
  await click('[data-kind="cvnss"]');
  console.log('CVNSS',await loc('#source').inputValue());
  await click('#read');
  assert.equal(await field('#article'),text);
  await click('#closeReader');
  await click('#phones button:first-child');
  assert.match(await field('#choices'),/xin/);
  assert.deepEqual(errors,[]);
  console.log('PASS');
} finally {await browser.close();}
