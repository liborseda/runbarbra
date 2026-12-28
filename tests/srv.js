// Stand-in for GitHub Pages: serves /runbarbra/* from the repo; unknown paths get 404.html with status 404, like Pages.
const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'..'),PORT=+process.env.PORT||8766,T={'.html':'text/html; charset=utf-8','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png'};
http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);
 if(!u.startsWith('/runbarbra/')){r.writeHead(301,{Location:'/runbarbra/'});return r.end()}
 let f=path.join(ROOT,u.slice('/runbarbra/'.length));if(u.endsWith('/'))f=path.join(f,'index.html');
 if(fs.existsSync(f)&&fs.statSync(f).isFile()){r.writeHead(200,{'Content-Type':T[path.extname(f)]||'application/octet-stream'});return fs.createReadStream(f).pipe(r)}
 const nf=path.join(ROOT,'404.html');r.writeHead(404,{'Content-Type':'text/html; charset=utf-8'});r.end(fs.existsSync(nf)?fs.readFileSync(nf):'404')}).listen(PORT,()=>console.log('RunBarbra test server: http://localhost:'+PORT+'/runbarbra/'));
