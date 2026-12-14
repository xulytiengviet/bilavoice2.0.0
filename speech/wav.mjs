// 24 kHz mono PCM16. The last RIFF chunk contains UTF-8 IR, SHA-256, and pad if odd.
const encoder=new TextEncoder(), decoder=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true});
const max=32*1024*1024;
const fail=()=>{throw Error('Thiếu IR hoặc WAV đã thay đổi. Dùng Chép lời cho âm thanh thường.');};
const hash=async bytes=>new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
export async function makeWav(pcm,ir) {
  if(!(pcm instanceof Float32Array)||!pcm.length) fail();
  const payload=encoder.encode(JSON.stringify(ir)), len=pcm.length*2;
  const end=52+len+payload.length;
  if(end+33>max||payload.length>2**21) fail();
  const b=new Uint8Array(end+32+end%2), d=new DataView(b.buffer);
  const word=(i,n)=>d.setUint32(i,n,true);
  b.set(encoder.encode('RIFF')); word(4,b.length-8);
  b.set(encoder.encode('WAVEfmt '),8);
  word(16,16); word(20,0x10001); word(24,24000); word(28,48000); word(32,0x100002);
  b.set(encoder.encode('data'),36); word(40,len);
  for(let i=0;i<pcm.length;i++) {
    if(!Number.isFinite(pcm[i])) fail();
    d.setInt16(44+2*i,Math.max(-32768,Math.min(32767,Math.round(pcm[i]*32768))),true);
  }
  b.set(encoder.encode('bvIR'),44+len); word(48+len,payload.length+32);
  b.set(payload,52+len);
  b.set(await hash(b.subarray(0,end)),end);
  return b;
}
export async function recoverWav(b,engine) {
  if(!(b instanceof Uint8Array)||b.length<86||b.length>max) fail();
  const d=new DataView(b.buffer,b.byteOffset,b.byteLength);
  const u=i=>d.getUint32(i,true), tag=(i,s)=>decoder.decode(b.subarray(i,i+s.length))===s;
  const pos=44+u(40);
  if(!tag(0,'RIFF')||u(4)!==b.length-8||!tag(8,'WAVEfmt ')||u(16)!==16||
     u(20)!==0x10001||u(24)!==24000||u(28)!==48000||u(32)!==0x100002||
     !tag(36,'data')||pos<=44||pos%2||pos+40>b.length||!tag(pos,'bvIR')) fail();
  const size=u(pos+4),end=pos+8+size-32;
  if(size<=32||size>2**21+32||end+32+size%2!==b.length||(size%2&&b.at(-1)!==0)) fail();
  const digest=await hash(b.subarray(0,end));
  if(digest.some((v,i)=>b[end+i]!==v)) fail();
  const ir=JSON.parse(decoder.decode(b.subarray(pos+8,end)));
  return {ir,...engine.decode(ir)};
}
