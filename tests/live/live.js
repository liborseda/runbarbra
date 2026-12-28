// Live site with the real YouTube player: name-link forwarding, CSP violations, player events.
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:900}});
 const hosts={},failed={};
 ctx.on('request',r=>{const h=new URL(r.url()).host;hosts[h]=(hosts[h]||0)+1});
 ctx.on('requestfailed',r=>{const h=new URL(r.url()).host;failed[h]=(failed[h]||0)+1});
 await ctx.addInitScript(()=>{
  const top=window===window.top;
  document.addEventListener('securitypolicyviolation',e=>console.log('CSP['+(top?'OUR PAGE':location.host)+'] '+e.violatedDirective+' '+e.blockedURI));
  if(top)addEventListener('message',e=>{if(/youtube/.test(e.origin)){let d=e.data;if(typeof d!=='string')d=JSON.stringify(d);if(!/infoDelivery/.test(d)||/playerState|"volume"|error/i.test(d))console.log('YT '+d.slice(0,200))}});
 });
 const p=await ctx.newPage();
 p.on('console',m=>{const t=m.text();if(/^CSP|^YT /.test(t))console.log('  '+t);else if(m.type()==='error')console.log('  [console error] '+t.slice(0,160))});
 p.on('pageerror',e=>console.log('  PAGEERROR '+e.message));
 const docs=[];p.on('response',r=>{if(r.request().resourceType()==='document'&&r.frame()===p.mainFrame())docs.push(r.status()+' '+decodeURI(r.url()))});
 await p.goto('https://liborseda.github.io/runbarbra/matej-kourilek');await p.waitForTimeout(9000);
 console.log('documents:',docs.join(' -> '));
 console.log('final URL:',decodeURI(p.url()),'| names:',await p.inputValue('#names'),'| tvNote:',JSON.stringify(await p.textContent('#tvNote')));
 console.log('iframe:',JSON.stringify(await p.evaluate(()=>{const f=document.querySelector('.tv iframe');return f?{src:f.src,allow:f.getAttribute('allow')}:null})));
 await p.click('#play');await p.waitForTimeout(7000);
 console.log('after PLAY: button',await p.textContent('#play'),'| tvNote:',JSON.stringify(await p.textContent('#tvNote')));
 console.log('hosts requested:',JSON.stringify(hosts));console.log('requests failed (blocked here):',JSON.stringify(failed));
 await b.close()})();
