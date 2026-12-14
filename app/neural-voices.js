/* Microsoft voice adapter — Long Ngo · MIT. Official browser SpeechSynthesis + optional Azure SDK. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.BilaNeural=factory();})(globalThis,()=>{
 'use strict';
 const profiles=Object.freeze({hoaimy:Object.freeze({id:'vi-VN-HoaiMyNeural',label:'HoaiMy · Nữ'}),namminh:Object.freeze({id:'vi-VN-NamMinhNeural',label:'NamMinh · Nam'})});
 const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
 function profileOf(v){if(!/^vi(?:[-_]|$)/i.test(v?.lang||''))return null;const id=norm(v.id||v.voiceURI),name=norm(v.name),both=id+' '+name;for(const [key,p] of Object.entries(profiles)){if(id===norm(p.id)||name===norm(p.id)||(both.includes('microsoft')&&both.includes(key)&&(/neural|natural|online/.test(both))))return key;}return null;}
 function eligible(voices,{local=false,consent=false}={}){return voices.filter(v=>/^vi(?:[-_]|$)/i.test(v.lang)&&((v.local??v.localService)===true||(!local&&consent))).slice().sort((a,b)=>{const score=v=>profileOf(v)==='hoaimy'?0:profileOf(v)==='namminh'?1:2;return score(a)-score(b);});}
 function find(voices,key,options){return eligible(voices,options).find(v=>profileOf(v)===key)||null;}
 function selection(value){return value==='hoaimy'||value==='namminh'||value==='manual'?value:null;}
 function popupURL(profile,consent,route='auto'){const key=selection(profile);if(!key||key==='manual')throw Error('Chọn HoaiMy hoặc NamMinh');if(!['auto','browser','azure','edge'].includes(route))throw Error('Nguồn giọng không hợp lệ');return (route==='edge'?'bridge.html':'voice.html')+'?v=1.5.0&profile='+key+'&online='+(consent===true?'1':'0')+'&provider='+route;}
 function routeProvider(route,voices,key){if(route==='azure'||route==='browser')return route;if(route==='auto')return find(voices,key,{consent:true})?'browser':'azure';return 'browser';}
 function region(value){const s=String(value||'').trim().toLowerCase();if(!/^[a-z][a-z0-9]{2,30}$/.test(s))throw Error('Region Azure không hợp lệ, ví dụ southeastasia');return s;}
 function ssml(text,key,rate=1){const p=profiles[key];if(!p)throw Error('Giọng neural không hợp lệ');if(!Number.isFinite(rate)||rate<.7||rate>1.5)throw Error('Tốc độ không hợp lệ');const esc=String(text).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g,'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'})[c]);return '<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="vi-VN"><voice name="'+p.id+'"><prosody rate="'+Math.round((rate-1)*100)+'%">'+esc+'</prosody></voice></speak>';}
 return Object.freeze({profiles,profileOf,eligible,find,selection,popupURL,routeProvider,region,ssml});
});