// Where PLAY and the main blocks land on common screen sizes.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const [w,h] of [[320,568],[360,640],[375,667],[390,844],[412,915],[667,375],[844,390],[768,1024],[1024,768],[1366,768],[1280,800],[1920,1080]]){
 const c=await b.newContext({viewport:{width:w,height:h}});const p=await c.newPage();
 await p.route('https://www.youtube.com/iframe_api',r=>r.fulfill({contentType:'text/javascript',body:''}));
 await p.goto('http://localhost:8766/runbarbra/');await p.waitForTimeout(700);
 const m=await p.evaluate(()=>{const r=e=>{const x=document.querySelector(e).getBoundingClientRect();return [Math.round(x.top),Math.round(x.bottom)]};return {h1:r('h1'),say:r('#say'),tv:r('.tv'),input:r('#names'),play:r('#play'),hero:r('.hero')}});
 console.log(w+'x'+h,(m.play[1]<=h?'PLAY visible':'PLAY BELOW FOLD by '+(m.play[1]-h)),JSON.stringify(m));await c.close()}
await b.close()})();
