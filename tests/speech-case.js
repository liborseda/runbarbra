// Names reach both voices in lower case; the screen keeps them as typed.
const {chromium}=require('playwright');const fs=require('fs');const MOCK=fs.readFileSync(__dirname+'/mock.js','utf8');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
 await p.route('https://www.youtube.com/iframe_api',r=>r.fulfill({contentType:'text/javascript',body:MOCK}));
 await p.route('https://www.youtube.com/**',r=>r.fulfill({contentType:'text/html',body:''}));
 await p.addInitScript(()=>{window.__M={};window.__said=[];
  Object.defineProperty(window,'meSpeak',{configurable:true,set(v){const s=v.speak;v.speak=function(t,o){window.__said.push(t);return s.apply(this,arguments)};Object.defineProperty(window,'meSpeak',{value:v,writable:true,configurable:true})}})});
 await p.goto('http://localhost:8766/runbarbra/');await p.waitForFunction(()=>window.meSpeak,null,{timeout:20000});
 await p.fill('#names','MATEJ Kourilek, matej kourilek, Anna, ÉVA, ŽOFIE');await p.waitForTimeout(2500);
 const r0=await p.evaluate(()=>{const s=t=>{const a=meSpeak.speak(t,{rawdata:'array'});let h=0;for(const x of a)h=(h*31+x)|0;return a.length+':'+h};return ['Tom','TOM','tom','Eva','EVA','eva','Libor','LIBOR','libor','Anna Nova','ANNA NOVA','anna nova','McDonald','mcdonald'].map(t=>t+'='+s(t)).join('  ')});console.log(r0);const r=await p.evaluate(()=>{
  const sum=t=>{const a=meSpeak.speak(t,{rawdata:'array'});let h=0;for(const x of a)h=(h*31+x)|0;return a.length+':'+h};
  const said=window.__said.slice();window.__said.length=0;
  // Apple path: capture the text handed to speechSynthesis
  const got=[];speechSynthesis.speak=u=>got.push(u.text);speakSS('Tom HANKS','');
  return {said,raw:{caps:sum('MATEJ KOURILEK'),title:sum('Matej Kourilek'),lower:sum('matej kourilek')},apple:got}});
 console.log(JSON.stringify(r,null,1));
 console.log('display kept as typed:',await p.textContent('#say'));await b.close()})();
