const fs=require('node:fs');
const specs=[["converter","vendor/cvnss4_0_converter.v5.js"],["core","src/core.js"],["audio","src/audio.js"],["speech","src/speech-ir.js"],["g2p","assets/g2p-runtime.mjs"]];
const wrap=(k,s)=>"\n(function(module,require){\n"+s+"\n})({set exports(v){mods["+JSON.stringify(k)+"]=v;},get exports(){return mods["+JSON.stringify(k)+"]||{};}},requireLocal);\n";
let bundle="/* Generated BilaVoice SDK 1.0.0 | Long Ngo | MIT */\n(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.BilaVoice=factory();})(globalThis,function(){\n'use strict';\nconst mods=Object.create(null);\nconst requireLocal=p=>{const key=({'./core.js':'core','./audio.js':'audio','../vendor/cvnss4_0_converter.v5.js':'converter'})[p];if(!key)throw Error('Unknown SDK dependency '+p);return mods[key];};\n";
for(const [k,p] of specs){let s=fs.readFileSync(p,'utf8');if(k==='g2p')s=s.replace('export async function loadG2P()','async function loadG2P()')+'\nmodule.exports={loadG2P};';bundle+=wrap(k,s);}
bundle+='\n'+fs.readFileSync('sdk/src/api.js','utf8')+'\n});\n';
const dest='sdk/v1/bilavoice.js';if(process.argv.includes('--check')){if(fs.readFileSync(dest,'utf8')!==bundle)throw Error('SDK bundle stale');}else fs.writeFileSync(dest,bundle);
