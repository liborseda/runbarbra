// RunBarbra regression suite against the local GitHub Pages stand-in (srv.js on :8766).
const {chromium}=require('playwright');const fs=require('fs');
const U='http://localhost:8766/runbarbra/';
const MOCK=fs.readFileSync(__dirname+'/mock.js','utf8');
const only=process.argv[2]?new RegExp(process.argv[2]):null;
let pass=0,fail=0,B;const allCsp=[],allExt=[],allErr=[];
const ok=(name,cond,info)=>{cond?pass++:fail++;console.log((cond?'PASS ':'FAIL ')+name+(info!==undefined?'  — '+info:''))};
const near=(a,b,t=0.07)=>Math.abs(a-b)<=t;
const vols=p=>p.logs.filter(l=>l.startsWith('vol ')).map(l=>{const m=l.match(/vol (\S+) @video (\S+)/);return {v:+m[1],t:+m[2]}});
const voices=p=>p.logs.filter(l=>l.startsWith('voice ')).map(l=>+l.split('@video ')[1]);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function open(ctx,url,{M={},init,wait=1200}={}){
 let own=null;if(!ctx){own=ctx=await B.newContext({viewport:{width:1280,height:900}});await ctx.grantPermissions(['clipboard-read','clipboard-write'],{origin:'http://localhost:8766'})}
 const p=await ctx.newPage();p.own=own;p.logs=[];p.errs=[];p.csp=[];p.ext=[];p.statuses=[];
 p.on('pageerror',e=>p.errs.push(e.message));
 p.on('console',m=>{const t=m.text();if(t.startsWith('LOG CSP'))p.csp.push(t);else if(t.startsWith('LOG '))p.logs.push(t.slice(4));else if(m.type()==='error'&&!/status of 404/.test(t))p.errs.push('console: '+t)});
 p.on('request',r=>{const h=new URL(r.url()).hostname;if(h!=='localhost'&&h!=='www.youtube.com'&&!r.url().startsWith('data:'))p.ext.push(r.url())});
 p.on('response',r=>{if(r.request().resourceType()==='document'&&r.frame()===p.mainFrame())p.statuses.push(r.status()+' '+decodeURI(r.url().replace('http://localhost:8766','')))});
 await p.route('https://www.youtube.com/iframe_api',r=>r.fulfill({contentType:'text/javascript',body:MOCK}));
 await p.route('https://www.youtube.com/s/player/**',r=>r.fulfill({contentType:'text/javascript',body:'window.__widget=1'}));
 await p.route('https://www.youtube.com/embed/**',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><title>embed</title>'}));
 await p.addInitScript(M=>{window.__M=M;
  document.addEventListener('securitypolicyviolation',e=>console.log('LOG CSP '+e.violatedDirective+' '+e.blockedURI));
  const st=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(w){if(this.buffer&&this.buffer.length>100){const y=window.__yt;console.log('LOG voice @video '+(y?(y.getCurrentTime()+((w||0)-this.context.currentTime)).toFixed(2):'-'))}return st.apply(this,arguments)};
  let o;Object.defineProperty(window,'meSpeak',{configurable:true,get(){return o},set(v){const s=v.speak;v.speak=function(){window.__renders=(window.__renders||0)+1;return s.apply(this,arguments)};o=v}});
 },M);
 if(init)await p.addInitScript(init);
 await p.goto(url);await p.waitForTimeout(wait);return p}
async function done(p){allCsp.push(...p.csp);allExt.push(...p.ext);allErr.push(...p.errs.map(e=>e.slice(0,140)));await p.close();if(p.own)await p.own.close()}
const T=async(name,fn)=>{if(only&&!only.test(name))return;try{await fn()}catch(e){ok(name+' (crashed)',false,e.message.split('\n')[0])}};

(async()=>{
const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});B=b;
const ctx=await b.newContext({viewport:{width:1280,height:900}});
await ctx.grantPermissions(['clipboard-read','clipboard-write'],{origin:'http://localhost:8766'});

await T('default',async()=>{const p=await open(null,U,{M:{offset:15}});
 await p.click('#play');await sleep(1900);
 const v=vols(p).filter(x=>x.v!==100),r=vols(p).filter(x=>x.v===100&&x.t>15.5),vo=voices(p);
 ok('default: one shout at 15.75',vo.length===1&&near(vo[0],15.75),JSON.stringify(vo));
 ok('default: duck to 5 just before it',v.length===1&&v[0].v===5&&near(v[0].t,15.70),JSON.stringify(v));
 ok('default: volume back to 100 after 0.9 s',r.length>=1&&near(r[0].t,16.65,0.06),JSON.stringify(r));
 ok('default: button says STOP',(await p.textContent('#play'))==='STOP');
 await p.click('#play');await sleep(100);
 ok('default: STOP restores PLAY',(await p.textContent('#play'))==='PLAY');
 ok('default: custom-video notice hidden',await p.locator('#custom').isHidden());
 await done(p)});

await T('user volume',async()=>{const p=await open(null,U,{M:{offset:15,vol:40}});
 await p.click('#play');await sleep(1900);
 const v=vols(p);ok('user volume 40: dips to 2, returns to 40',v.some(x=>x.v===2&&near(x.t,15.70))&&v.some(x=>x.v===40&&x.t>16.5)&&!v.some(x=>x.v===100),JSON.stringify(v));
 await done(p)});

await T('stuck volume',async()=>{const p=await open(null,U,{M:{offset:15,vol:3}});
 await p.click('#play');await sleep(300);
 ok('volume left at 3 is reset to 100 on PLAY',vols(p).some(x=>x.v===100),JSON.stringify(vols(p)));
 await done(p)});

await T('stop-play',async()=>{const p=await open(null,U,{M:{offset:15}});
 await p.click('#play');await sleep(560);await p.click('#play');await p.click('#play');await sleep(1600);await p.click('#play');
 const d=vols(p).filter(x=>x.v<100);
 ok('quick STOP then PLAY: no stray dip outside a shout',d.length>=1&&d.every(x=>near(x.t,15.70,0.06)),JSON.stringify(d));
 ok('quick STOP then PLAY: volume ends at 100',vols(p).slice(-1)[0].v===100,JSON.stringify(vols(p).slice(-2)));
 await done(p)});

await T('seek',async()=>{const p=await open(null,U,{M:{offset:15}});
 await p.click('#play');await sleep(1900);
 await p.evaluate(()=>{window.__M.offset=0;__yt.seekTo(14.6)});await sleep(1700);await p.click('#play');
 const vo=voices(p);ok('seek back past a shout: it is shouted again',vo.length===2&&near(vo[1],15.75),JSON.stringify(vo));
 await done(p)});

await T('youtube own button',async()=>{const p=await open(null,U);
 await p.evaluate(()=>{__yt.t=15;__yt.userTap()});await sleep(1100);
 ok('play from YouTube’s own button: shouts follow',near(voices(p)[0]||0,15.75),JSON.stringify(voices(p)));
 ok('play from YouTube’s own button: our button says STOP',(await p.textContent('#play'))==='STOP');
 await p.evaluate(()=>__yt.pauseVideo());await sleep(150);
 ok('pause in the player: our button returns to PLAY',(await p.textContent('#play'))==='PLAY');
 await done(p)});

await T('autoplay blocked',async()=>{const p=await open(null,U,{M:{block:true}});
 await p.click('#play');await sleep(3800);
 ok('autoplay blocked: hint appears',/tap ▶/.test(await p.textContent('#tvNote')),await p.textContent('#tvNote'));
 await p.evaluate(()=>{__yt.t=15;__yt.userTap()});await sleep(1100);
 ok('autoplay blocked: tap in the video, hint clears',(await p.textContent('#tvNote'))==='');
 ok('autoplay blocked: shouts work after the tap',near(voices(p)[0]||0,15.75),JSON.stringify(voices(p)));
 await done(p)});

await T('pending',async()=>{const p=await open(null,U,{M:{readyDelay:2500},wait:600});
 await p.click('#play');await sleep(150);
 ok('PLAY before the clip is ready: says it will start',/starts by itself/.test(await p.textContent('#tvNote')),await p.textContent('#tvNote'));
 await sleep(2300);
 ok('PLAY before ready: starts when ready',p.logs.includes('seek 0')&&(await p.textContent('#play'))==='STOP',p.logs.join('|'));
 await done(p)});

await T('pending cancel',async()=>{const p=await open(null,U,{M:{readyDelay:2000},wait:400});
 await p.click('#play');await sleep(100);await p.click('#play');await sleep(2200);
 ok('PLAY then STOP before ready: nothing starts',!p.logs.includes('seek 0')&&(await p.textContent('#play'))==='PLAY',p.logs.join('|'));
 await done(p)});

await T('errors',async()=>{for(const [c,re] of [[150,/can’t be played outside YouTube/],[100,/removed or made private/],[153,/didn’t get this page’s address/],[2,/isn’t a valid/],[5,/error 5/]]){
  const p=await open(null,U,{wait:500});await p.evaluate(c=>__yt.o.events.onError({data:c}),c);await sleep(50);
  const t=await p.textContent('#tvNote'),open_=await p.evaluate(()=>document.getElementById('admin').open);
  ok('YouTube error '+c+': explained',re.test(t)&&(open_===[2,100,150].includes(c)),t+' | panel open: '+open_);await done(p)}});

await T('bad storage',async()=>{for(const val of ['null','[]','"text"','{"names":{"x":1},"voice":123,"yt":"javascript:alert(1)","first":"abc","vid":"<img src=x>"}','{broken']){
  const p=await open(null,U,{init:v=>localStorage.setItem('jmeno-na-beat',v),wait:900});
  await p.evaluate(v=>localStorage.setItem('jmeno-na-beat',v),val);
  ok('saved data '+val.slice(0,30)+': page works',p.errs.length===0&&p.logs.includes('player 9VQdVA2hjsA')&&await p.locator('#voices input').count()===3&&(await p.inputValue('#first'))==='15.75',p.errs.join('|')+' '+p.logs.filter(l=>l.startsWith('player')));
  await done(p)}
 await ctx.clearCookies();await (await ctx.newPage()).evaluate(()=>{}).catch(()=>{});
});

await T('bad saved video',async()=>{const p=await open(null,U,{init:()=>{if(!sessionStorage.x){sessionStorage.x=1;localStorage.setItem('jmeno-na-beat',JSON.stringify({yt:'hello'}))}}});
 ok('saved video link that isn’t one: original clip loads',p.logs.includes('player 9VQdVA2hjsA'),p.logs.join('|'));
 await p.click('#play');await sleep(200);ok('...and PLAY works',p.logs.includes('seek 0'));
 await p.evaluate(()=>localStorage.removeItem('jmeno-na-beat'));await done(p)});

await T('link video',async()=>{
 let p=await open(ctx,U+'?v=AAAAAAAAAAA&first=20',{M:{offset:18}});
 ok('?v= link: that clip loads',p.logs.includes('player AAAAAAAAAAA'));
 ok('?v= link: “not the original” notice shows',await p.locator('#custom').isVisible());
 await p.click('#play');await sleep(2300);await p.click('#play');
 ok('?v= link: shout at its own first time (20)',near(voices(p)[0]||0,20),JSON.stringify(voices(p)));
 const st=await p.evaluate(()=>localStorage.getItem('jmeno-na-beat')||'');
 ok('?v= link: not saved in the browser',!/AAAAAAAAAAA/.test(st),st);
 await done(p);
 p=await open(ctx,U);ok('next plain visit: original clip again',p.logs.includes('player 9VQdVA2hjsA')&&await p.locator('#custom').isHidden(),p.logs.join('|'));await done(p);
 p=await open(null,U+'?v=AAAAAAAAAAA&first=20');await p.click('#orig');await sleep(200);
 ok('USE THE ORIGINAL: back to the original, address cleaned',p.logs.includes('cue 9VQdVA2hjsA')&&!p.url().includes('?')&&await p.locator('#custom').isHidden(),p.url());
 await done(p)});

await T('link video junk',async()=>{const p=await open(null,U+'?v=%3Cscript%3Ealert(1)%3C%2Fscript%3E&first=-5');
 ok('?v=<script> and first=-5: ignored',p.logs.includes('player 9VQdVA2hjsA')&&(await p.inputValue('#first'))==='15.75');
 await done(p);
 const q=await open(null,U+'?v=https%3A%2F%2Fevil.example%2Fwatch%3Fv%3DAAAAAAAAAAA');
 ok('?v= pointing at another site: ignored',q.logs.includes('player 9VQdVA2hjsA'));await done(q)});

await T('change video panel',async()=>{const p=await open(null,U,{M:{offset:0}});
 await p.click('summary');
 for(const [inp,want] of [['https://youtu.be/AAAAAAAAAAA?t=3','AAAAAAAAAAA'],['youtube.com/shorts/BBBBBBBBBBB','BBBBBBBBBBB'],['https://m.youtube.com/watch?feature=x&v=CCCCCCCCCCC','CCCCCCCCCCC'],['https://music.youtube.com/watch?v=DDDDDDDDDDD&list=x','DDDDDDDDDDD'],['https://www.youtube.com/embed/EEEEEEEEEEE','EEEEEEEEEEE'],['javascript:alert(1)//?v=FFFFFFFFFFF',''],['https://evil.example/?v=GGGGGGGGGGG','']]){
  await p.fill('#yt',inp);await p.fill('#first','20');await p.click('#ytLoad');await sleep(80);
  const got=p.logs.filter(l=>l.startsWith('cue ')).slice(-1)[0]||'';
  ok('video link “'+inp.slice(0,40)+'”',want?got==='cue '+want:/doesn’t look like/.test(await p.textContent('#msg')),got+' | '+await p.textContent('#msg'))}
 await p.fill('#yt','https://youtu.be/AAAAAAAAAAA');await p.fill('#first','abc');await p.click('#ytLoad');await sleep(50);
 ok('first shout “abc”: refused',/from 0 to 600/.test(await p.textContent('#msg')));
 await p.fill('#first','9999');await p.click('#ytLoad');await sleep(50);
 ok('first shout 9999: refused',/from 0 to 600/.test(await p.textContent('#msg')));
 await p.fill('#first','20,5');await p.click('#ytLoad');await sleep(50);
 ok('first shout “20,5” (comma): accepted as 20.5',p.url().includes('first=20.5'),p.url());
 await p.click('#tryFirst');await sleep(3300);
 ok('TEST FIRST SHOUT: seeks to 17.5, shouts at 20.5',p.logs.includes('seek 17.5')&&near(voices(p).slice(-1)[0]||0,20.5),JSON.stringify(voices(p)));
 await p.click('#reset');await sleep(100);
 ok('RESET: original clip and address',p.logs.includes('cue 9VQdVA2hjsA')&&!p.url().includes('?'),p.url());
 await done(p)});

await T('many names',async()=>{const many=Array.from({length:300},(_,i)=>'name'+i).join(',');const t0=Date.now();
 const p=await open(null,U+many,{wait:2500});const el=Date.now()-t0;
 const len=(await p.inputValue('#names')).length,r=await p.evaluate(()=>window.__renders||0);
 ok('link with 300 names: no freeze',el<6000,el+' ms');
 ok('link with 300 names: field capped at 200 characters',len<=200,len);
 ok('link with 300 names: only 7 rendered',r<=7,r+' renders');
 ok('link with 300 names: note says only 7 fit',/only the first 7/.test(await p.textContent('#count')));
 await done(p)});

await T('junk names',async()=>{const p=await open(null,U+'a%E2%80%AEb,..,%2E%2E,x%00y,-,tom');
 ok('control, bidi and dot-only names dropped',(await p.inputValue('#names'))==='Ab, Xy, Tom',await p.inputValue('#names'));
 await p.fill('#names','..');await p.click('#play');await sleep(100);await p.click('#play');
 ok('names “..”: address stays inside the app',new URL(p.url()).pathname==='/runbarbra/',p.url());
 await p.fill('#names','Anna/Bell?, Tom#1, A+B, 100%');await p.click('#share');await sleep(150);
 const clip=await p.evaluate(()=>navigator.clipboard.readText());
 ok('share link strips / ? # + %',clip===U+'annabell,tom1,ab,100',clip);
 await done(p)});

await T('redirects',async()=>{
 for(const [path,names,final] of [
  ['matej-kourilek','Matej Kourilek','/runbarbra/matej-kourilek'],
  ['mat%C4%9Bj-kou%C5%99%C3%ADlek','Matěj Kouřílek','/runbarbra/matěj-kouřílek'],
  ['anna,tom/','Anna, Tom','/runbarbra/anna,tom'],
  ['anna/?v=AAAAAAAAAAA&first=20','Anna','/runbarbra/anna?v=AAAAAAAAAAA&first=20'],
  ['#petr-novak','Petr Novak','/runbarbra/petr-novak']]){
  const p=await open(null,U+path,{wait:1500});
  const n=await p.inputValue('#names'),u=decodeURI(p.url().replace('http://localhost:8766',''));
  ok('link /runbarbra/'+path+' → '+names,n===names&&u===final,n+' | '+u+' | '+p.statuses.join(', '));
  if(path==='matej-kourilek'){await p.reload();await sleep(1500);ok('reload of a name link keeps the name',(await p.inputValue('#names'))===names)}
  await done(p)}
 const p=await open(null,U+'index.html');ok('/runbarbra/index.html opens the app',(await p.locator('#play').count())===1&&p.statuses[0].startsWith('200'));await done(p);
});

await T('enter restarts',async()=>{const p=await open(null,U,{M:{offset:15}});
 await p.click('#play');await sleep(400);await p.fill('#names','Zed');await p.press('#names','Enter');await sleep(1200);
 ok('Enter while playing restarts with the new names',p.logs.filter(l=>l==='seek 0').length===2&&(await p.textContent('#play'))==='STOP'&&(await p.textContent('#say'))==='Zed',p.logs.filter(l=>l.startsWith('seek')).join('|')+' say='+await p.textContent('#say'));
 await done(p)});

await T('long session',async()=>{const p=await open(null,U,{M:{offset:15},wait:2500});
 const r=await p.evaluate(()=>{let n=0;for(let i=0;i<150;i++){try{if(meSpeak.speak('warm up '+i,{rawdata:'array'}).length)n++}catch(e){}}return n});
 await p.fill('#names','Fresh Name');await p.click('#play');await sleep(1900);
 ok('after 150 renders the voice still works (engine crashed at 78 before)',r===150&&near(voices(p)[0]||0,15.75),r+' renders, voices '+JSON.stringify(voices(p)));
 await done(p)});

await T('voice preview',async()=>{const p=await open(null,U,{wait:2500});
 await p.click('text=Tin');await sleep(600);const a=voices(p).length;
 await p.click('#play');await sleep(300);await p.click('text=Gramps');await sleep(400);const b2=voices(p).length;
 ok('voice preview when stopped, none while playing',a===1&&b2===1,a+' / '+b2);
 await done(p)});

await T('apple voices',async()=>{const p=await open(null,U,{M:{offset:15},init:()=>{
  const V=[{name:'Reed (English (UK))',lang:'en-GB',voiceURI:'com.apple.eloquence.en-GB.Reed'},{name:'Grandpa (English (UK))',lang:'en-GB',voiceURI:'com.apple.eloquence.en-GB.Grandpa'},{name:'Eddy (English (UK))',lang:'en-GB',voiceURI:'com.apple.eloquence.en-GB.Eddy'},{name:'Samantha',lang:'en-US',voiceURI:'com.apple.voice.compact.en-US.Samantha'}];
  speechSynthesis.getVoices=()=>V;speechSynthesis.speak=u=>console.log('LOG ss "'+u.text+'" @video '+(window.__yt?__yt.getCurrentTime().toFixed(2):'-'))}});
 const labels=await p.locator('#voices span').allTextContents();
 ok('Apple voices listed after the built-in ones',labels.join(',')==='Bot,Gramps,Tin,Reed,Grandpa,Eddy',labels.join(','));
 await p.click('text=Reed');await sleep(100);p.logs=p.logs.filter(l=>!l.startsWith('ss'));
 await p.click('#play');await sleep(1900);
 const ss=p.logs.filter(l=>l.startsWith('ss "')&&!l.startsWith('ss " "'));
 ok('Reed shouts 0.1 s before the beat',ss.length===1&&near(+ss[0].split('@video ')[1],15.65),ss.join('|'));
 await done(p)});

await T('old browser',async()=>{const p=await open(null,U,{init:()=>{delete window.ResizeObserver;if(window.Intl)delete Intl.Segmenter}});
 ok('no ResizeObserver / Intl.Segmenter: works',p.errs.length===0&&await p.evaluate(()=>document.getElementById('cv').width)!==160||p.errs.length===0,p.errs.join('|'));
 await done(p)});

await T('reduced motion',async()=>{const c2=await b.newContext({reducedMotion:'reduce',viewport:{width:1280,height:800}});
 const p=await open(c2,U,{init:()=>{const r=window.requestAnimationFrame.bind(window);window.__raf=0;window.requestAnimationFrame=f=>{window.__raf++;return r(f)}},wait:1500});
 const n=await p.evaluate(()=>window.__raf),painted=await p.evaluate(()=>{const c=document.getElementById('cv');return c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(x=>x>0)});
 ok('reduced motion: scene drawn once, not animated',n<=2&&painted,n+' frames requested');
 await done(p);await c2.close()});

await T('layout',async()=>{for(const [w,h] of [[320,568],[360,640],[375,667],[390,844],[768,1024],[1280,800]]){
  const c2=await b.newContext({viewport:{width:w,height:h}});const p=await open(c2,U,{wait:1500});
  const m=await p.evaluate(()=>{const r=e=>document.querySelector(e).getBoundingClientRect();return {sw:document.documentElement.scrollWidth,vw:innerWidth,tv:Math.round(r('.tv').right),play:Math.round(r('#play').bottom),pw:Math.round(r('#play').width)}});
  await p.screenshot({path:require('os').tmpdir()+'/runbarbra-L'+w+'.png'});
  ok('layout '+w+'×'+h+': nothing wider than the screen'+(w>320?', PLAY above the fold':''),m.sw<=m.vw&&m.tv<=m.vw&&(w===320||m.play<=h),JSON.stringify(m));
  await done(p);await c2.close()}});

await T('fonts',async()=>{const p=await open(null,U,{wait:1500});
 const f=await p.evaluate(async()=>{await document.fonts.ready;return [document.fonts.check('16px "Pixelify Sans"'),document.fonts.check('16px "Press Start 2P"'),[...document.fonts].filter(x=>x.status==='loaded').map(x=>x.family).join(',')]});
 ok('fonts load from this site',f[0]&&f[1]&&/Pixelify/.test(f[2])&&/Press Start/.test(f[2]),JSON.stringify(f));
 await done(p)});

await T('no javascript',async()=>{const c2=await b.newContext({javaScriptEnabled:false});const p=await c2.newPage();await p.goto(U);
 ok('without JavaScript: says it needs JavaScript',await p.locator('.nojs').isVisible());await p.close();await c2.close()});

await T('sound hint',async()=>{
 // Headless Chromium never blocks audio, so act like a phone browser: audio stays suspended until a click.
 const p=await open(null,U,{wait:2500,init:()=>{const AC=window.AudioContext;window.AudioContext=class extends AC{constructor(o){super(o);super.suspend()}resume(){return window.__gesture?super.resume():Promise.resolve()}};addEventListener('click',()=>{window.__gesture=true},true)}});
 await p.evaluate(()=>{__yt.t=15;__yt.userTap()});await sleep(1100);
 ok('clip started without touching the page: asks for a tap to enable the voice',/Tap anywhere/.test(await p.textContent('#vnote')),await p.textContent('#vnote'));
 await p.mouse.click(5,5);await sleep(300);
 ok('...and the tap clears that note',(await p.textContent('#vnote'))==='',await p.textContent('#vnote'));
 await p.evaluate(()=>{__yt.seekTo(29.9)});await sleep(1300);
 ok('...and the next shout is heard',voices(p).some(v=>near(v,30.75)),JSON.stringify(voices(p)));
 await done(p)});

console.log('\nCSP violations:',allCsp.length?allCsp:'none');
console.log('Requests to other sites:',allExt.length?[...new Set(allExt)]:'none');
console.log('Page errors:',allErr.length?[...new Set(allErr)]:'none');
console.log(`\n${pass} passed, ${fail} failed`);
await b.close()})();
