const test=require('node:test'),a=require('node:assert/strict'),C=require('../app/core.js'),fs=require('node:fs'),vm=require('node:vm');
test('YouTube URL allowlist, reject deceptive domains and malformed IDs',()=>{for(const u of ['https://www.youtube.com/watch?v=dQw4w9WgXcQ','https://youtu.be/dQw4w9WgXcQ?t=4','https://www.youtube.com/shorts/dQw4w9WgXcQ'])a.equal(C.videoId(u),'dQw4w9WgXcQ');for(const u of ['https://youtube.com.evil.test/watch?v=dQw4w9WgXcQ','javascript:alert(1)','https://youtube.com/watch?v=bad','https://user@youtube.com/watch?v=dQw4w9WgXcQ'])a.throws(()=>C.videoId(u));});
test('SRT time formatting and translation timestamps',()=>{const x=C.parseSrt('\uFEFF1\r\n00:00:01,250 --> 00:00:04,100\r\nHello world.\r\n\r\n2\r\n00:00:05,000 --> 00:00:08,000\r\nGood morning.');x[0].vi='Xin chào.';x[1].vi='Chào buổi sáng.';a.equal(C.stamp(3661.234),'01:01:01,234');const y=C.parseSrt(C.srt(x,'vi'));a.deepEqual(y.map(v=>[v.start,v.end]),x.map(v=>[v.start,v.end]));a.equal(y[0].en,'Xin chào.');});
test('empty and duplicate cues rejected, invalid SRT rejected',()=>{const c=[];a.ok(C.addCue(c,{start:0,end:2,en:'Hello'}));a.equal(C.addCue(c,{start:.1,end:2.1,en:'Hello'}),null);a.equal(C.addCue(c,{start:3,end:2,en:'bad'}),null);a.throws(()=>C.parseSrt('1\n00:00:03,000 --> 00:00:02,000\nbad'));});
test('UTF-8 chunks preserve source without splitting code points',()=>{const t='Việt Nam 🐦'.repeat(200),parts=C.splitUtf8(t);a.equal(parts.join(''),t);a.ok(parts.every(p=>Buffer.byteLength(p)<=850));});
test('Live app uses browser speech without model preload and with valid UI bindings',()=>{
  for (const [html,js] of [['app/index.html','app/app.mjs'],['app/voice.html','app/voice.mjs']]){
    const h=fs.readFileSync(html,'utf8'),s=fs.readFileSync(js,'utf8');
    a.ok(h.includes('type="module"'));
    a.doesNotMatch(h+s,/azure|edge-tts|microsoft|neuralProfile|voiceRoute/i);
    for (const m of s.matchAll(/(?:\$|getElementById)\(['"]([^'"]+)['"]\)/g)) a.ok(h.includes('id="'+m[1]+'"'),m[1]);
  }
  const h=fs.readFileSync('app/index.html','utf8');
  a.doesNotMatch(h,/data-voice=|176 MiB|V-TTS/);
  a.equal(h.includes('sdk/v1/bilavoice.js'),false);
  const live=fs.readFileSync('app/app.mjs','utf8');
  a.doesNotMatch(live,/createClient|voiceStorage|client\.preload|\.onnx|speech\/client/);
  a.match(live,/createBrowserOutput/);
  for(const file of ['speech/client.mjs','speech/worker.mjs','speech/tts.mjs','app/narration.mjs','app/voice.mjs']) a.doesNotMatch(fs.readFileSync(file,'utf8'),/azure|edge-tts|microsoft|speechSynthesis|SpeechSynthesisUtterance/i);
});
test('Saydi PCM worklet produces 16 kHz packets and silent output',()=>{let Klass;const messages=[];const ctx=vm.createContext({sampleRate:48000,AudioWorkletProcessor:class{constructor(){this.port={postMessage:m=>messages.push(m)};}},registerProcessor:(name,k)=>{a.equal(name,'pcm16-capture');Klass=k;}});vm.runInContext(fs.readFileSync('app/audio-worklet.js','utf8'),ctx);const p=new Klass({processorOptions:{targetSampleRate:16000}});for(let i=0;i<400;i++)p.process([[new Float32Array(128).fill(.25),new Float32Array(128).fill(.5)]],[[new Float32Array(128)]]);const pcm=messages.filter(x=>x.type==='pcm');a.ok(pcm.length>=10);a.equal(pcm[0].buffer.byteLength,3200);a.ok(new Int16Array(pcm[0].buffer).every(x=>x===12288));});