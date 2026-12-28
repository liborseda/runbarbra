// Control: the real YouTube player on a plain page without RunBarbra's code, to tell YouTube's own refusals from ours.
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html'});r.end(fs.readFileSync(path.join(__dirname,'plain.html')))}).listen(8799);
(async()=>{
 const b=await chromium.launch();
 async function run(label,url,sel){
  const ctx=await b.newContext({viewport:{width:1000,height:800}});const p=await ctx.newPage();const out=[];
  p.on('console',m=>{const t=m.text();if(/^CTL|^CSP/.test(t))out.push(t)});
  await ctx.addInitScript(()=>{document.addEventListener('securitypolicyviolation',e=>{if(window===window.top)console.log('CSP '+e.violatedDirective+' '+e.blockedURI)});
   if(window===window.top)addEventListener('message',e=>{if(/youtube/.test(e.origin)){let d=e.data;if(typeof d!=='string')d=JSON.stringify(d);const m=d.match(/"event":"onError","info":(\d+)/);if(m)console.log('CTL error '+m[1]);const s=d.match(/"playerState":(-?\d)/);if(s)console.log('CTL state '+s[1])}})});
  await p.goto(url);await p.waitForTimeout(12000);
  if(sel){await p.click(sel).catch(()=>{});await p.waitForTimeout(6000)}
  const note=sel?await p.textContent('#tvNote').catch(()=>''):'';
  console.log(label.padEnd(44),[...new Set(out)].join(' | ')||'(no events)',note?'| tvNote: '+JSON.stringify(note):'');
  await ctx.close()}
 await run('plain page, no CSP, Barbra clip','http://localhost:8799/?v=9VQdVA2hjsA');
 await run('plain page, no CSP, Google dev clip','http://localhost:8799/?v=M7lc1UVf-VE');
 await run('live RunBarbra, Google dev clip (?v=)','https://liborseda.github.io/runbarbra/?v=M7lc1UVf-VE&first=10','#play');
 await b.close();srv.close()})();
