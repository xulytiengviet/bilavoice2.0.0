const test=require('node:test'),a=require('node:assert/strict'),R=require('../app/audio-routing.js'),fs=require('node:fs');
test('silent mode requests output suppression without disabling capture',()=>{const o=R.captureOptions(true);a.equal(o.audio.suppressLocalAudioPlayback,true);a.equal(o.video.displaySurface,'browser');a.equal(R.captureOptions(false).audio.suppressLocalAudioPlayback,false);});
test('silent mode fails closed when setting missing or false',()=>{for(const v of [undefined,false])a.throws(()=>R.assertSuppression({getSettings:()=>({suppressLocalAudioPlayback:v})},true),/E408/);a.equal(R.assertSuppression({getSettings:()=>({suppressLocalAudioPlayback:true})},true),true);});
test('dynamic output change preserves track and confirms actual setting',async()=>{let value=false;const t={enabled:true,getSettings:()=>({suppressLocalAudioPlayback:value}),getConstraints:()=>({echoCancellation:false}),applyConstraints:async c=>{a.equal(c.echoCancellation,false);value=c.suppressLocalAudioPlayback;}};a.equal(await R.changeSuppression(t,true),true);a.equal(t.enabled,true);a.equal(await R.changeSuppression(t,false),true);});
test('unsupported live change reports false, no false success',async()=>{const t={getSettings:()=>({suppressLocalAudioPlayback:false}),applyConstraints:async()=>{}};a.equal(await R.changeSuppression(t,true),false);a.equal(await R.changeSuppression({getSettings:()=>({})},true),false);});
test('isolated speaker excludes itself from tab selection',()=>{
  const opts=R.captureOptions(true,true);
  a.equal(opts.selfBrowserSurface,'exclude');
  a.equal(opts.preferCurrentTab,false);
  a.equal(opts.audio.suppressLocalAudioPlayback,true);
  a.equal(R.captureOptions(false).preferCurrentTab,true);
  a.doesNotMatch(fs.readFileSync('app/app.mjs','utf8'),/player\.mute\(/);
});

test('tab identity distinguishes known mismatches from missing metadata',()=>{
  const video=(handle,surface='browser')=>({
    getSettings:()=>({displaySurface:surface}),getCaptureHandle:()=>handle?{handle}:null
  });
  R.verifyTab(video('a'),'a',()=>a.fail('unexpected question'));
  a.throws(()=>R.verifyTab(video('b'),'a',()=>true),/đúng tab/);
  a.throws(()=>R.verifyTab(video(null,'window'),'a',()=>true),/màn hình/);
  a.throws(()=>R.verifyTab(video(null),'a',()=>false),/hủy/);
  R.verifyTab(video(null),'a',()=>true);
});
