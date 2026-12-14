/* BilaVoice YouTube interpreter — Long Ngo · MIT. Pure SRT/URL helpers. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.BilaSubtitle=factory();})(globalThis,()=>{
 'use strict';
 const idPattern=/^[A-Za-z0-9_-]{11}$/;
 function videoId(raw){
  const s=String(raw).trim();if(idPattern.test(s))return s;
  let u;try{u=new URL(s);}catch{throw Error('URL YouTube không hợp lệ');}
  if(!['https:','http:'].includes(u.protocol)||u.username||u.password)throw Error('URL không hợp lệ');
  const h=u.hostname.toLowerCase();let id=null;
  if(h==='youtu.be')id=u.pathname.split('/')[1];
  else if(['youtube.com','www.youtube.com','m.youtube.com','music.youtube.com','www.youtube-nocookie.com','youtube-nocookie.com'].includes(h)){
   if(u.pathname==='/watch')id=u.searchParams.get('v');else{const p=u.pathname.split('/');if(['embed','shorts','live'].includes(p[1]))id=p[2];}
  }
  if(!idPattern.test(id||''))throw Error('Chỉ hỗ trợ URL video YouTube hợp lệ');return id;
 }
 function stamp(seconds){if(!Number.isFinite(seconds)||seconds<0)throw Error('Timestamp không hợp lệ');let n=Math.round(seconds*1000);const ms=n%1000;n=Math.floor(n/1000);const s=n%60;n=Math.floor(n/60);const m=n%60,h=Math.floor(n/60);return [h,m,s].map(v=>String(v).padStart(2,'0')).join(':')+','+String(ms).padStart(3,'0');}
 function parseStamp(t){const m=/^(\d{2,}):([0-5]\d):([0-5]\d)[,.](\d{3})$/.exec(t);if(!m)throw Error('SRT timestamp lỗi: '+t);return +m[1]*3600+ +m[2]*60+ +m[3]+ +m[4]/1000;}
 function clean(t){return String(t).replace(/\r\n?/g,'\n').split('\n').map(s=>s.trim()).filter(Boolean).join('\n');}
 function parseSrt(text){if(typeof text!=='string'||text.length>2_000_000)throw Error('SRT vượt 2 MB ký tự');const v=text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').trim();if(!v)return [];return v.split(/\n[ \t]*\n+/).map((b,i)=>{
  const lines=b.split('\n');if(/^\d+$/.test(lines[0].trim()))lines.shift();const m=/^(\d{2,}:\d\d:\d\d[,.]\d{3})\s+-->\s+(\d{2,}:\d\d:\d\d[,.]\d{3})(?:\s+.*)?$/.exec(lines.shift()?.trim()||'');if(!m)throw Error('SRT sai tại khối '+(i+1));const start=parseStamp(m[1]),end=parseStamp(m[2]),en=clean(lines.join('\n'));if(end<=start||!en)throw Error('SRT rỗng hoặc sai thời gian khối '+(i+1));return {start,end,en,vi:'',status:'pending'};
 });}
 function srt(cues,lang){if(!['en','vi'].includes(lang))throw Error('Ngôn ngữ SRT không hợp lệ');return cues.filter(c=>clean(c[lang]||'')).slice().sort((a,b)=>a.start-b.start||a.end-b.end).map((c,i)=>(i+1)+'\n'+stamp(c.start)+' --> '+stamp(c.end)+'\n'+clean(c[lang])).join('\n\n')+(cues.some(c=>clean(c[lang]||''))?'\n':'');}
 function addCue(cues,c){if(!Number.isFinite(c.start)||!Number.isFinite(c.end)||c.start<0||c.end<=c.start||!clean(c.en))return null;const text=clean(c.en);if(cues.some(x=>Math.abs(x.start-c.start)<.35&&Math.abs(x.end-c.end)<.5&&x.en===text))return null;const item={start:c.start,end:c.end,en:text,vi:'',status:'pending'};cues.push(item);return item;}
 function splitUtf8(text,max=850){const e=new TextEncoder(),out=[];let part='',n=0;for(const ch of text){const b=e.encode(ch).length;if(n+b>max){out.push(part);part='';n=0;}part+=ch;n+=b;}if(part)out.push(part);return out;}
 return Object.freeze({videoId,stamp,parseStamp,parseSrt,srt,addCue,splitUtf8});
});