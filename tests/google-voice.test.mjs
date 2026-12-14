import {test} from 'node:test';
import assert from 'node:assert/strict';
import {browserVoice,createBrowserOutput} from '../app/google-voice.mjs';
const vi={name:'Google tiếng Việt',lang:'vi-VN',voiceURI:'Google vi',localService:false};
test('Vietnamese browser voices; prefer Google, exclude Microsoft',()=>{
 const bad=[{name:'Microsoft HoaiMy',lang:'vi-VN'},{name:'Google US English',lang:'en-US'},{name:'Google Microsoft',lang:'vi'},{name:'Azure Vietnamese',lang:'vi'}];
 assert.equal(browserVoice(bad),null);
 const other={name:'Other Vietnamese',lang:'vi'};
 assert.equal(browserVoice([other]),other);
 assert.equal(browserVoice([...bad,other,vi]),vi);
 const premium={...vi,name:'Google Vietnamese Natural'};
 assert.equal(browserVoice([vi,premium]),premium);
});
test('explicit voice, rate, cancel and errors',async()=>{
 let u,canceled=0;
 const host={speechSynthesis:{getVoices:()=>[vi],speak:x=>{u=x;},cancel:()=>canceled++},SpeechSynthesisUtterance:class{constructor(text){this.text=text;}}};
 const out=createBrowserOutput(host);
 let job=out.play('Xin chào.');
 assert.equal(u.voice,vi);assert.equal(u.lang,'vi-VN');assert.equal(u.rate,1);
 u.onend();await job;
 job=out.play('Tiếng Việt');out.stop();await job;assert.equal(canceled,1);
 job=out.play('Lỗi');u.onerror({error:'network'});await assert.rejects(job,/network/);
 await assert.rejects(createBrowserOutput({}).play('a'),/Không có giọng/);
});
