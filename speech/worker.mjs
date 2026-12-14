import {createSynth} from './tts.mjs';
const root=new URL('../',import.meta.url);
const runtime=new URL('runtime/',root).href;
let synth,recognizer;
const note=message=>postMessage({message});

async function initVoice() {
  note('Đang nạp hai giọng tiếng Việt…');
  const ort=await import('../runtime/ort.wasm.min.mjs');
  ort.env.wasm.numThreads=1;
  ort.env.wasm.wasmPaths=runtime;
  const g2p=await import('../runtime/vi.mjs');
  return createSynth(ort,g2p,async name=>{
    const response=await fetch(new URL('models/tts/'+name,root));
    if(!response.ok) throw Error('Chưa có tệp '+name);
    return new Uint8Array(await response.arrayBuffer());
  });
}

async function initRecognition() {
  note('Đang nạp PhoWhisper cho tiếng Việt…');
  const {pipeline,env}=await import('../runtime/transformers.min.js');
  env.allowRemoteModels=false;
  env.allowLocalModels=true;
  env.localModelPath=new URL('models/',root).href;
  env.useBrowserCache=false;
  env.backends.onnx.wasm.wasmPaths=runtime;
  env.backends.onnx.wasm.numThreads=1;
  return pipeline('automatic-speech-recognition','asr',{device:'wasm',dtype:'q8'});
}
self.onmessage=async({data})=>{
  try {
    if(data.action==='tts') {
      synth??=await initVoice();
      const pcm=await synth(data.text,data.voice,data.rate,(i,n)=>note('Đang tạo giọng · '+i+'/'+n));
      postMessage({pcm},[pcm.buffer]);
    } else if(data.action==='asr') {
      recognizer??=await initRecognition();
      note('Đang chép lời trên thiết bị…');
      const result=await recognizer(data.pcm,{language:'vi',task:'transcribe',chunk_length_s:25,stride_length_s:4});
      postMessage({text:result.text.trim()});
    } else throw Error('Tác vụ không hợp lệ.');
  } catch(e) { postMessage({error:String(e.message||e)}); }
};
