// ONNX input names and tensor shapes are part of the pinned V-TTS graphs.
const digits='không một hai ba bốn năm sáu bảy tám chín'.split(' ');
function phrases(text) {
  const words=text.normalize('NFC').toLowerCase()
    .replace(/[0-9]/g,d=>' '+digits[Number(d)]+' ')
    .replace(/[^\p{L}\p{M}.,?!\s]/gu,' ').replace(/\s+([,.?!])/g,'$1')
    .replace(/([,.?!])(?=\p{L})/gu,'$1 ').split(/\s+/);
  const chunks=[];
  let group=[];
  for(const word of words) {
    if(!/\p{L}/u.test(word)) continue;
    if(word.length>80) throw Error('Một từ quá dài để đọc.');
    group.push(word);
    if(group.length===22 || /[.!?]$/.test(word)) {
      chunks.push(group.join(' '));
      group=[];
    }
  }
  if(group.length) chunks.push(group.join(' '));
  if(!chunks.length) throw Error('Cần ít nhất một từ hoặc chữ số để đọc.');
  return chunks;
}
export async function createSynth(ort,g2p,read,progress=()=>{}) {
  const config=JSON.parse(new TextDecoder().decode(await read('tts_config.json')));
  if(config.sample_rate!==24000 || config.speakers.NF!==0 || config.speakers.NM1!==2)
    throw Error('Cấu hình giọng không tương thích.');
  const sessions={};
  // Overlap the next download with initialization, keeping at most two graphs in flight.
  const names=['text_encoder','duration_predictor','flow','decoder'];
  let bytes=await read(names[0]+'.onnx');
  for(const [i,name] of names.entries()) {
    progress(i+1,names.length);
    const [session,next]=await Promise.all([
      ort.InferenceSession.create(bytes,{executionProviders:['wasm'],graphOptimizationLevel:'all'}),
      names[i+1] ? read(names[i+1]+'.onnx') : null
    ]);
    sessions[name]=session;
    bytes=next;
  }
  const ints=(a,dims)=>new ort.Tensor('int64',BigInt64Array.from(a,BigInt),dims);
  const floats=(c,n,fill=0)=>new ort.Tensor('float32',new Float32Array(c*n).fill(fill),[1,c,n]);
  async function render(text,speaker,rate) {
    const lang=config.language_id_map.VI;
    const input=g2p.textToPhonemes(text,config.symbol_to_id,lang);
    const {phonemes,tones,languages}=g2p.addBlanks(input,lang);
    const n=phonemes.length;
    if(n>1024) throw Error('Hãy chia nhỏ câu đọc.');
    const {x_encoded:x,x_mask,g,m_p,logs_p}=await sessions.text_encoder.run({
      phone_ids:ints(phonemes,[1,n]),phone_lengths:ints([n],[1]),
      tone_ids:ints(tones,[1,n]),language_ids:ints(languages,[1,n]),
      speaker_id:ints([speaker],[1]),bert:floats(1024,n),ja_bert:floats(768,n)
    });
    const {logw}=await sessions.duration_predictor.run({x,x_mask,g});
    const lengths=Array.from(logw.data,(d,i)=>Math.ceil(Math.exp(d)*x_mask.data[i]/rate));
    const frames=lengths.reduce((a,b)=>a+b,0);
    if(!Number.isSafeInteger(frames)||frames<1||frames>3000) throw Error('Đoạn đọc vượt giới hạn.');
    const channels=m_p.dims[1],latent=floats(channels,frames);
    let seed=20261214;
    for(let c=0;c<channels;c++) {
      let cursor=c*frames;
      for(let t=0;t<n;t++) {
        const i=c*n+t, scale=.667*Math.exp(logs_p.data[i]);
        for(let j=0;j<lengths[t];j++) {
          seed=(Math.imul(1664525,seed)+1013904223)>>>0;
          latent.data[cursor++]=m_p.data[i]+scale*(seed/2147483648-1);
        }
      }
    }
    const {z}=await sessions.flow.run({z_p:latent,y_mask:floats(1,frames,1),g});
    const {audio}=await sessions.decoder.run({z,g});
    return audio.data.slice();
  }
  return async(text,voice='NF',rate=1,progress=()=>{})=>{
    if(!['NF','NM1'].includes(voice)||!Number.isFinite(rate)||rate<.75||rate>1.4||
       typeof text!=='string'||text.length>2400) throw Error('Kiểm tra giọng, tốc độ và giới hạn 2.400 ký tự.');
    const chunks=phrases(text),parts=[];
    let length=0;
    for(const chunk of chunks) {
      progress(parts.length+1,chunks.length);
      const part=await render(chunk,config.speakers[voice],rate);
      parts.push(part);
      length+=part.length+4800;
      if(length>14400000) throw Error('Thời lượng vượt 10 phút. Hãy chia nhỏ bài.');
    }
    const pcm=new Float32Array(length);
    let cursor=0;
    for(const part of parts) {
      pcm.set(part,cursor);
      cursor+=part.length+4800;
    }
    return pcm;
  };
}

// A successful model load alone does not establish either speaker's readiness.
export async function checkVoices(render,progress=()=>{},phrase='a') {
  const samples={phrase};
  for(const [i,id] of ['NF','NM1'].entries()) {
    progress(i+1);
    const pcm=await render(phrase,id);
    const first=samples.NF;
    if(!(pcm instanceof Float32Array)||!pcm.every(Number.isFinite)||
       !pcm.some(x=>Math.abs(x)>.001)) throw Error('Tín hiệu giọng '+id+' không hợp lệ.');
    if(first && pcm.length===first.length && pcm.every((x,j)=>x===first[j]))
      throw Error('Hai giọng trả về cùng một tín hiệu.');
    samples[id]=pcm;
  }
  return samples;
}
