const test=require('node:test'),a=require('node:assert/strict'),I=require('../src/speech-ir.js'),C=require('../src/core.js');
const samples=['','Tiếng Việt!', '  Tôi yêu Việt Nam.\n', 'a\u0301 và á', '\uFEFFĐặng 🐦\u0000','ma má mà mả mã mạ'];
test('source exact: both kinds, non-NFC and BOM',()=>{for(const kind of ['cqn','cvnss'])for(const text of samples){const ir=I.g2p(text,kind);a.deepEqual(I.p2g(ir).source,{kind,text});a.equal(C.tritsToSymbols(ir.trits),ir.symbols);}});
test('WAV exact roundtrip',()=>{for(const kind of ['cqn','cvnss']){const ir=I.g2p('Tiếng Việt!',kind);a.deepEqual(I.fromWav(I.toWav(ir)).source,ir.source);}});
test('reject invalid envelope',()=>{a.throws(()=>I.pack('\ud800'));a.throws(()=>I.pack('a'.repeat(897)));a.throws(()=>I.unpack('VUAAAA'));a.throws(()=>I.unpack('VUA   ZZ'));});
test('six tones',()=>a.deepEqual(I.analyze('ma má mà mả mã mạ').map(x=>x.tone),['ngang','sắc','huyền','hỏi','ngã','nặng']));
test('C++17 parity',t=>{const {spawnSync}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),cc=process.env.CXX||'g++';
 if(spawnSync(cc,['--version']).error){if(process.env.CI)throw Error('No C++ compiler');return t.skip('No C++ compiler');}
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'bila-')),exe=path.join(dir,process.platform==='win32'?'bila.exe':'bila');
 try{const b=spawnSync(cc,['-std=c++17','-O2','native/bila_ir.cpp','native/cli.cpp','-o',exe],{encoding:'utf8'});a.equal(b.status,0,b.stderr);
 for(const text of samples)for(const kind of ['cqn','cvnss']){const p=spawnSync(exe,['pack-'+kind],{input:text,encoding:'utf8'});a.equal(p.status,0);a.equal(p.stdout,I.pack(text,kind));const q=spawnSync(exe,['unpack'],{input:p.stdout,encoding:'utf8'});a.equal(q.status,0);a.equal(q.stdout,text);}}
 finally{fs.rmSync(dir,{recursive:true,force:true});}});

test('strict Base27 rejects non-alphabet trailing newline',()=>a.throws(()=>I.unpack('VUA   A\n')));
