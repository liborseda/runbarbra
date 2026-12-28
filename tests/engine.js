// Speech engine check: the patched vendor/mespeak.js must give byte-identical output to the
// unpatched engine (taken from git commit bd8b5bf) for the first 76 renders, and keep working for 3,000.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),os=require('os'),{execSync}=require('child_process');
const ORIG=path.join(os.tmpdir(),'mespeak.orig.js');
fs.writeFileSync(ORIG,execSync('git show bd8b5bf:vendor/mespeak.js',{cwd:path.join(__dirname,'..'),maxBuffer:1<<26}));
const HTML='<!doctype html><meta charset="utf-8"><script src="/runbarbra/vendor/mespeak.js"></script>';
async function run(b,bundle,n){const p=await b.newPage();
 await p.route('**/__t.html',r=>r.fulfill({contentType:'text/html',body:HTML}));
 await p.route('**/vendor/mespeak.js',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(bundle)}));
 await p.goto('http://localhost:8766/runbarbra/__t.html');await p.waitForFunction(()=>window.meSpeak,null,{timeout:30000});
 const out=await p.evaluate(n=>{const V=[['klatt',45,150],['croak',20,125],['klatt3',70,165]];const res=[];let ms=0;
  for(let i=0;i<n;i++){const v=V[i%3];const t='Name '+i+(i%5?' Kouřílek':' and a much longer surname here');const s=performance.now();let raw;
   try{raw=meSpeak.speak(t,{rawdata:'array',variant:v[0],pitch:v[1],speed:v[2]})}catch(e){res.push('ERR '+String(e).slice(0,50));break}
   ms+=performance.now()-s;let h=0;for(let k=0;k<raw.length;k++)h=(h*31+raw[k])>>>0;res.push(raw.length+':'+h)}
  return {res,avg:ms/res.length}},n);
 await p.close();return out}
(async()=>{const b=await chromium.launch();
 const o=await run(b,ORIG,76), q=await run(b,path.join(__dirname,'../vendor/mespeak.js'),3000);
 let same=0;for(let i=0;i<76;i++)if(o.res[i]===q.res[i])same++;
 console.log('original: renders',o.res.length,'avg ms',o.avg.toFixed(1));
 console.log('patched : renders',q.res.length,'avg ms',q.avg.toFixed(1),'| errors',q.res.filter(x=>x.startsWith('ERR')).length);
 console.log('renders 1-76 byte-identical to the original:',same,'/ 76');
 const lens=q.res.slice(76).map(x=>+x.split(':')[0]);console.log('renders 77-3000 output sizes min/max bytes:',Math.min(...lens),Math.max(...lens));
 await b.close()})();
