import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createClient} from '../speech/client.mjs';

const tick=()=>new Promise(resolve=>setImmediate(resolve));
const request=(client,action='tts',controller=new AbortController())=>
  client.run({action,text:'Tiếng Việt',voice:'NF'},controller.signal);

function fixture(storage=Promise.resolve()) {
  const workers=[],states=[],messages=[];
  function spawn() {
    const worker={
      actions:[],closed:false,
      postMessage(data) {this.actions.push(data.action);},
      reply(data) {this.onmessage({data});},
      terminate() {this.closed=true;}
    };
    workers.push(worker);
    return worker;
  }
  const client=createClient({spawn,storage,voiceState:s=>states.push(s),status:s=>messages.push(s)});
  return {client,workers,states,messages};
}

test('one initialization for automatic preload, retry clicks and early synthesis',async()=>{
  let release;
  const {client,workers,states,messages}=fixture(new Promise(resolve=>{release=resolve;}));
  client.preload();
  client.preload();
  const queued=request(client);
  assert.equal(workers.length,0);
  release();
  await tick();
  assert.equal(workers.length,1);
  const [worker]=workers;
  assert.deepEqual(worker.actions,['prepare']);
  worker.reply({message:'stage 1'});
  assert.equal(messages.length,1);
  worker.reply({ready:true});
  await tick();
  assert.deepEqual(worker.actions,['prepare','tts']);
  worker.reply({pcm:1});
  assert.equal((await queued).pcm,1);
  const next=client.run({action:'tts',voice:'NM1'},new AbortController().signal);
  await tick();
  worker.reply({pcm:2});
  assert.equal((await next).pcm,2);
  assert.equal(states.at(-1),'ready');
  assert.deepEqual(worker.actions,['prepare','tts','tts']);
});

test('cancelling a queued read leaves the bootstrap running without stale playback',async()=>{
  const {client,workers,states}=fixture();
  const abort=new AbortController();
  client.preload();
  const queued=request(client,'tts',abort);
  abort.abort();
  await assert.rejects(queued,{name:'AbortError'});
  workers[0].reply({ready:true});
  await tick();
  assert.equal(states.at(-1),'ready');
  assert.deepEqual(workers[0].actions,['prepare']);
  assert.equal(workers[0].closed,false);
});

test('preload error allows retry and recognition stays isolated',async()=>{
  const {client,workers,states}=fixture();
  client.preload();
  await tick();
  const query=request(client,'asr');
  workers[0].reply({error:'offline'});
  workers[1].reply({text:'Xin chào'});
  assert.equal((await query).text,'Xin chào');
  assert.equal(states.at(-1),'error');
  client.preload();await tick();
  workers[2].reply({ready:true});await tick();
  const bad=request(client,'asr');
  workers[1].reply({error:'no sound'});
  await assert.rejects(bad,/no sound/);
  assert.equal(workers[2].closed,false);
  assert.equal(states.at(-1),'ready');
});

test('stop during synthesis reinitializes one fresh worker and ignores late messages',async()=>{
  const {client,workers,states}=fixture();
  client.preload();await tick();
  workers[0].reply({ready:true});await tick();
  const controller=new AbortController();
  const requestInProgress=request(client,'tts',controller);
  await tick();
  controller.abort();
  await assert.rejects(requestInProgress,{name:'AbortError'});
  await tick();
  assert.equal(workers[0].closed,true);
  assert.deepEqual(workers[1].actions,['prepare']);
  workers[0].reply({pcm:123});
  workers[1].reply({ready:true});await tick();
  assert.equal(states.at(-1),'ready');
});

test('worker that stops responding is terminated; retry can recover',async()=>{
  const workers=[],states=[];
  const client=createClient({
    storage:Promise.resolve(), timeoutMs:25,
    spawn:()=>{const w={postMessage(){},terminate(){this.closed=true;}};workers.push(w);return w;},
    voiceState:(phase)=>states.push(phase),status:()=>{}
  });
  client.preload();
  await new Promise(resolve=>setTimeout(resolve,80));
  assert.equal(states.at(-1),'error');
  assert.equal(workers[0].closed,true);
  client.preload();await tick();
  workers[1].onmessage({data:{ready:true}});
  await tick();
  assert.equal(states.at(-1),'ready');
});

test('live readiness rejects missing or identical voice samples then accepts distinct PCM',async()=>{
  const workers=[],states=[],samples=[];
  const client=createClient({
    storage:Promise.resolve(),
    spawn:()=>{const w={postMessage(){},terminate(){this.closed=true;}};workers.push(w);return w;},
    voiceState:(phase)=>states.push(phase),status:()=>{},onSamples:s=>samples.push(s)
  });
  const pcm=new Float32Array(6000).fill(.1);
  client.preload();await tick();
  workers[0].onmessage({data:{ready:true,samples:{phrase:'Xin chào.',NF:pcm,NM1:pcm.slice()}}});
  await tick();
  assert.equal(states.at(-1),'error');
  assert.equal(samples.length,0);
  client.preload();await tick();
  workers[1].onmessage({data:{ready:true,samples:{phrase:'Xin chào.',NF:pcm,NM1:new Float32Array(6000).fill(.2)}}});
  await tick();
  assert.equal(states.at(-1),'ready');
  assert.equal(samples.length,1);
});
