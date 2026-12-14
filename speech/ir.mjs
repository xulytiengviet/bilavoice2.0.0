// Table order and digest fix the integer choice for each homophone.
import {parseRegistry} from './registry.mjs';
export const tableId='ef9b4539bcb4a669a5a7c530757f45d6adc064b15ac659761e99aa4f737f1ae4';
const enc=new TextEncoder(), dec=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true});
const valid=s=>typeof s==='string' && s.length<=12000 && dec.decode(enc.encode(s))===s;
const profile=row=>row.reading_status==='vi_N'?'vi_N':'SEA';
const key=(p,phone)=>p+'\t'+phone;
const fail=()=>{throw Error('IR không hợp lệ hoặc không khớp bảng âm vị.');};
function equivalent(a,b) {
  if(a===b) return true;
  const tone=/[\u0300\u0301\u0303\u0309\u0323]/gu;
  const x=a.normalize('NFD'), y=b.normalize('NFD'), marks=x.match(tone);
  return marks?.length===1 && y.match(tone)?.length===1 && y.includes(marks[0]) &&
    x.replace(tone,'')===y.replace(tone,'');
}
export async function createEngine(codec,tsv) {
  const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(tsv)));
  if(Array.from(hash,x=>x.toString(16).padStart(2,'0')).join('')!==tableId || !codec.selfTest().ok) fail();
  const rows=parseRegistry(tsv), reverse=new Map();
  for(const row of rows.values()) {
    if(!row.phone) continue;
    const index=key(profile(row),row.phone);
    if(!reverse.has(index)) reverse.set(index,[]);
    reverse.get(index).push(row);
  }
  function candidates(phone,p='SEA') {
    if(!['SEA','vi_N'].includes(p) || typeof phone!=='string') return [];
    return [...(reverse.get(key(p,phone))||[])];
  }
  function encode(text,kind='cqn') {
    if(!valid(text)||!['cqn','cvnss'].includes(kind)) throw Error('Kiểm tra hệ chữ và giới hạn 12.000 ký tự.');
    const units=[];
    for(const raw of text.match(/[\p{L}\p{M}]+|[^\p{L}\p{M}]+/gu)??[]) {
      if(!/^\p{L}/u.test(raw)) {units.push(raw); continue;}
      const word=raw.normalize('NFC');
      const code=kind==='cvnss'?word:codec.fromCqn(word).cvss;
      const row=/^[a-zA-Z]{1,6}$/.test(code) && rows.get(code.toLowerCase());
      // Never assign another spelling's phonemes to a codec collision.
      if(!row || (kind==='cqn' && !equivalent(row.cqn,word.toLowerCase()))) {
        units.push({literal:raw});
        continue;
      }
      const unit=row.phone ? {profile:profile(row),phone:row.phone,
        choice:reverse.get(key(profile(row),row.phone)).indexOf(row)} : {code:row.code};
      if(raw!==(kind==='cqn'?row.cqn:row.code)) unit.original=raw;
      units.push(unit);
    }
    return {schema:'bila.speech-ir/2',table:tableId,kind,units};
  }
  function decode(ir) {
    if(ir?.schema!=='bila.speech-ir/2'||ir.table!==tableId||!['cqn','cvnss'].includes(ir.kind)||
       !Array.isArray(ir.units)||ir.units.length>12000 || Object.keys(ir).length!==4) fail();
    let source='',cqn='',cvnss='';
    const tokens=[];
    for(const unit of ir.units) {
      if(typeof unit==='string') {
        if(source.length+unit.length>12000) fail();
        source+=unit; cqn+=unit; cvnss+=unit;
        continue;
      }
      if(!unit||typeof unit!=='object'||Array.isArray(unit)) fail();
      let row;
      if(unit.phone!==undefined) {
        if(!Number.isSafeInteger(unit.choice)||unit.choice<0) fail();
        row=candidates(unit.phone,unit.profile)[unit.choice];
      } else if(unit.code!==undefined) row=rows.get(unit.code);
      if(!row&&!valid(unit.literal)) fail();
      const raw=unit.literal??unit.original??(ir.kind==='cqn'?row.cqn:row.code);
      if(!valid(raw)||source.length+raw.length>12000) fail();
      const word=raw.normalize('NFC');
      source+=raw;
      cqn+=ir.kind==='cqn'||!row?word:codec.fromCvss(word).cqn;
      cvnss+=ir.kind==='cvnss'||!row?word:codec.fromCqn(word).cvss;
      tokens.push(row??{code:word,cqn:word,phone:null,reading_status:'literal'});
    }
    const expected=encode(source,ir.kind);
    if(expected.units.length!==ir.units.length||expected.units.some((u,i)=>{
      const actual=ir.units[i];
      if(typeof u==='string') return u!==actual;
      return typeof actual!=='object'||Object.keys(u).length!==Object.keys(actual).length||
        Object.keys(u).some(k=>u[k]!==actual[k]);
    })) fail();
    return {source,cqn,cvnss,tokens};
  }
  return Object.freeze({encode,decode,candidates,size:rows.size});
}
