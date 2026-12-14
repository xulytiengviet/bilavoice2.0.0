const test=require('node:test'),a=require('node:assert/strict'),Q=require('../app/quick-start.js');
test('STT auto prefers local and requires explicit consent for cloud',()=>{a.equal(Q.stt({localStatus:'available',consent:true}),'local');a.equal(Q.stt({localStatus:'unavailable'}),'consent');a.equal(Q.stt({localStatus:'unavailable',consent:true}),'online');a.equal(Q.stt({localStatus:'unavailable',localOnly:true,consent:true}),'install');a.equal(Q.stt({engine:'deepgram',credential:true}),'consent');a.equal(Q.stt({engine:'deepgram',consent:true}),'credential');a.equal(Q.stt({engine:'deepgram',consent:true,credential:true}),'deepgram');});
test('ignore old speaker preference and retain allowlisted settings',()=>{
  const p=Q.preferences('{"voice":"NM1","route":"remote","original":false,"consent":true,"voiceConsent":true,"token":"secret"}');
  a.deepEqual(p,{original:false,speak:true,localOnly:false,engine:'chrome'});
  for(const raw of ['bad','null','{}','{"voice":"unknown"}','{"profile":"old","route":"old"}'])
    a.equal(Object.hasOwn(Q.preferences(raw),'voice'),false);
});
