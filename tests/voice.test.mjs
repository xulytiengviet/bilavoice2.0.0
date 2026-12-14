import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createEngine} from '../speech/ir.mjs';
import codec from '../vendor/cvnss4_0_converter.v5.js';
import {makeWav,recoverWav} from '../speech/wav.mjs';
const table='data/registry-v1.tsv';
const tsv=readFileSync(table,'utf8');
const engine=await createEngine(codec,tsv);
const pcm=new Float32Array([0,-.5,.5,-1,1]);
const mixed='\ufeff  Hà Nội\r\nTIẾNG Việt! hoà hòa, thuỷ\t🪷 27.\n'+'Đặng'.normalize('NFD');

test('all structural B27 codes retain their identity, including aliases and review rows',async()=>{
  const rows=tsv.trimEnd().split('\n').slice(1).map(line=>line.split('\t'));
  assert.equal(rows.length,19440);
  let phones=0,other=0,alternatives=0;
  for(let i=0;i<rows.length;i+=120) {
    const group=rows.slice(i,i+120);
    const text=group.map(([code])=>code).join(' ');
    const ir=engine.encode(text,'cvnss');
    const d=await recoverWav(await makeWav(pcm,ir),engine);
    assert.equal(d.source,text);
    assert.equal(d.cqn,group.map(row=>row[1]).join(' '));
    for(const [k,row] of group.entries()) {
      const unit=ir.units[2*k];
      if(row[5]) {
        assert.equal(unit.phone,row[5]);
        assert.equal(engine.candidates(unit.phone,unit.profile)[unit.choice].code,row[0]);
        phones++;
        if(unit.choice>0) alternatives++;
      } else { assert.deepEqual(unit,{code:row[0]}); other++; }
    }
  }
  assert.deepEqual([phones,other,alternatives],[16881,2559,2528]);
  console.info({phones,other,alternatives});
});

test('source case, punctuation, alternate accents, NFD, empty strings and literal words',async()=>{
  for(const text of [mixed,'','Hồ Chí Minh 🇻🇳 / xyz!','a\u0000b','C++ 4.0','Thủy Thuỷ hòa hoà']) {
    const ir=engine.encode(text);
    assert.equal(engine.decode(JSON.parse(JSON.stringify(ir))).source,text);
    assert.equal((await recoverWav(await makeWav(pcm,ir),engine)).source,text);
  }
  assert.equal(engine.decode(engine.encode('hoà hòa')).cvnss,'hoal hoal');
  assert.equal(engine.decode(engine.encode('tizb vidf','cvnss')).cqn,'tiếng việt');
});

test('reject corruption, invalid input, changed samples, table drift and forged choices',async()=>{
  const ir=engine.encode('Tôi yêu tiếng Việt');
  const wav=await makeWav(pcm,ir);
  for(const index of [0,4,20,24,36,40,44,56,66,wav.length-2,wav.length-1]) {
    const changed=wav.slice();
    changed[index]^=1;
    await assert.rejects(recoverWav(changed,engine));
  }
  await assert.rejects(recoverWav(wav.slice(0,-2),engine));
  await assert.rejects(createEngine(codec,tsv+' '));
  await assert.rejects(makeWav(new Float32Array([NaN]),ir));
  assert.throws(()=>engine.encode('a'.repeat(12001)));
  assert.throws(()=>engine.encode('\ud800'));
  assert.throws(()=>engine.encode('abc','other'));
  assert.throws(()=>engine.decode({...ir,table:'x'}));
  const copy=structuredClone(ir);
  copy.units[0].original='Hà';
  assert.throws(()=>engine.decode(copy));
  ir.units[0].choice=1e6;
  assert.throws(()=>engine.decode(ir));
});
test('C++ and JS agree on IR, P2G and WAV',{skip:!process.env.BILA_NATIVE},async()=>{
  const run=(...args)=>execFileSync(process.env.BILA_NATIVE,[table,...args],
    {encoding:'utf8',stdio:['ignore','pipe','pipe']});
  const dir=mkdtempSync(join(tmpdir(),'bv-'));
  const file=join(dir,'ir.wav');
  try {
    for(const code of ['tizb','vidf','a','toiy']) {
      const ir=engine.encode(code,'cvnss');
      assert.deepEqual(JSON.parse(run('g2p',code)),ir);
      const {profile,phone}=ir.units[0];
      assert.deepEqual(JSON.parse(run('p2g',profile,phone)),
        engine.candidates(phone,profile).map(({code,cqn})=>({code,cqn})));
    }
    for(const [source,kind] of [[mixed,'cqn'],['Tizb vidf.','cvnss']]) {
      const wav=await makeWav(pcm,engine.encode(source,kind));
      writeFileSync(file,wav);
      assert.equal(run('restore',file),source);
      wav[44]^=1;
      writeFileSync(file,wav);
      assert.throws(()=>run('restore',file));
    }
  } finally {rmSync(dir,{recursive:true,force:true});}
});
