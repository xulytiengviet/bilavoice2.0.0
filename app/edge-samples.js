/* CI audio is an audition only, never a live narration readiness proof. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.BilaEdgeSamples=factory();})(globalThis,()=>{
'use strict';
const ids={hoaimy:'vi-VN-HoaiMyNeural',namminh:'vi-VN-NamMinhNeural'};
function valid(m){return m?.schema==='bilavoice.edge-samples.v1'&&m.provider==='edge-tts'&&m.status==='pass'&&m.version==='7.4.2'&&Number.isFinite(Date.parse(m.generatedAt))&&Object.keys(ids).every(k=>{const v=m.voices?.[k];return v?.id===ids[k]&&v.file===k+'.mp3'&&typeof v.sha256==='string'&&/^[a-f0-9]{64}$/.test(v.sha256)&&Number.isInteger(v.bytes)&&v.bytes>=1000&&Number.isFinite(v.duration)&&v.duration>=.5&&Number.isFinite(v.rms)&&v.rms>=.001&&Number.isFinite(v.peak)&&v.peak>=.008;});}
async function verified(base,m,key){if(!valid(m)||!Object.hasOwn(ids,key))throw Error('Mẫu CI chưa đạt 2/2');const v=m.voices[key],r=await fetch(new URL(v.file,base),{cache:'no-cache'});if(!r.ok)throw Error('MP3 HTTP '+r.status);const b=await r.arrayBuffer();const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),n=>n.toString(16).padStart(2,'0')).join('');if(b.byteLength!==v.bytes||hash!==v.sha256)throw Error('Sai SHA-256 MP3');return new Blob([b],{type:'audio/mpeg'});}
return Object.freeze({ids,valid,verified});
});