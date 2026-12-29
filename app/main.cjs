// The desktop app: a window, a small local file server, the meeting point for a network game, and updates.
// Game rules never run in here. This side only passes messages along.
const{app,BrowserWindow,Menu,ipcMain,net,session,shell}=require('electron');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),dgram=require('node:dgram'),crypto=require('node:crypto');
const{WebSocketServer}=require('ws');
const SHELL=1,HOME=47801,LAN=47800,CALL=47802,BUNDLED=path.join(__dirname,'game');
if(process.env.HH_DATA)app.setPath('userData',process.env.HH_DATA);
if(!process.env.HH_DATA&&!app.requestSingleInstanceLock())app.quit();
app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');
const store=()=>path.join(app.getPath('userData'),'game'),mark=()=>path.join(store(),'current.json');
const json=f=>{try{return JSON.parse(fs.readFileSync(f,'utf8'))}catch{return null}};
const newer=(a,b)=>{const p=String(a).split('.').map(Number),q=String(b).split('.').map(Number);for(let i=0;i<3;i++)if((p[i]||0)!==(q[i]||0))return(p[i]||0)>(q[i]||0);return false};
let root=BUNDLED,info={},win=null,origin='',lan=null,secret='',games=new Map(),looking=false;

/** Use the newest version on this computer. One that never manages to start twice is dropped. */
function choose(){
  root=BUNDLED;info=json(path.join(BUNDLED,'version.json'))||{version:'0.0.0'};const c=json(mark());
  if(c&&/^\d+\.\d+\.\d+$/.test(c.version)&&newer(c.version,info.version)){const dir=path.join(store(),c.version),m=json(path.join(dir,'version.json'));
    if(m&&(c.tries||0)<2&&(m.shell||1)<=SHELL){fs.writeFileSync(mark(),JSON.stringify({...c,tries:(c.tries||0)+1}));root=dir;info=m}}
}

// ---------- files ----------
const TYPE={html:'text/html; charset=utf-8',js:'text/javascript',json:'application/json',webp:'image/webp',mp4:'video/mp4',mp3:'audio/mpeg',woff2:'font/woff2',txt:'text/plain; charset=utf-8'};
const CSP="default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; worker-src 'self'; connect-src 'self' ws: wss: https: http://127.0.0.1:*; frame-ancestors 'none'; base-uri 'none'; form-action 'none'";
const serve=guest=>(q,s)=>{
  const host=(q.headers.host||'').replace(/:\d+$/,'');                    // only answer to addresses, so other websites can't reach in
  if(!(host==='127.0.0.1'||host==='localhost'||(guest&&(/^[\d.]+$/.test(host)||/\.local$/.test(host)))))return s.writeHead(403).end();
  if(q.method!=='GET'&&q.method!=='HEAD')return s.writeHead(405).end();
  let p;try{p=decodeURIComponent(new URL(q.url,'http://x').pathname)}catch{return s.writeHead(400).end()}
  const f=path.normalize(path.join(root,p==='/'?'index.html':p)),ext=path.extname(f).slice(1);
  if(!f.startsWith(root+path.sep)||!TYPE[ext])return s.writeHead(404).end();
  fs.readFile(f,(e,d)=>{if(e)return s.writeHead(404).end();if(ext==='html'&&guest)d=Buffer.from(String(d).replace('name="hh-lan" content=""','name="hh-lan" content="guest"'));
    s.writeHead(200,{'Content-Type':TYPE[ext],'Content-Length':d.length,'Cache-Control':'no-cache','Content-Security-Policy':CSP,'X-Content-Type-Options':'nosniff'});s.end(q.method==='HEAD'?undefined:d)})};
const listen=(srv,port,host)=>new Promise((ok,no)=>{srv.once('error',no);srv.listen(port,host,()=>{srv.off('error',no);ok(srv.address().port)})});

// ---------- the meeting point ----------
const addresses=()=>Object.entries(os.networkInterfaces()).flatMap(([n,l])=>(l||[]).filter(a=>a.family==='IPv4'&&!a.internal&&!/^169\.254\./.test(a.address)).map(a=>({n,...a}))).sort((a,b)=>(/^(en|eth|wl|Wi)/.test(b.n)?1:0)-(/^(en|eth|wl|Wi)/.test(a.n)?1:0));
let hostSock=null;
async function openLan(name){
  await closeLan();const srv=http.createServer(serve(true)),wss=new WebSocketServer({server:srv,path:'/play',maxPayload:8192}),guests=new Map();let n=0;
  const port=await listen(srv,LAN,'0.0.0.0').catch(()=>{throw Error('Another game is already running on this computer.')});
  wss.on('connection',(ws,q)=>{
    if(!hostSock||guests.size>=12)return ws.close();const id='g'+(++n);guests.set(id,ws);ws.alive=true;let count=0;const reset=setInterval(()=>{count=0;if(!ws.alive)return ws.terminate();ws.alive=false;ws.ping()},4000);ws.on('pong',()=>ws.alive=true);
    ws.on('message',d=>{if(++count>600)return ws.close();let m;try{m=JSON.parse(d)}catch{return}if(hostSock?.readyState===1)hostSock.send(JSON.stringify({from:id,m}))});
    ws.on('error',()=>{});ws.on('close',()=>{clearInterval(reset);guests.delete(id);if(hostSock?.readyState===1)hostSock.send(JSON.stringify({from:id,gone:true}))})});
  const call=dgram.createSocket({type:'udp4',reuseAddr:true});call.on('error',()=>{});await new Promise(r=>call.bind(0,r));call.setBroadcast(true);
  lan={srv,wss,guests,call,port,name:name.replace(/[^A-Za-z0-9_-]/g,'').slice(0,16)||'Survivor',players:1};
  const shout=()=>{const b=Buffer.from(JSON.stringify({g:'hide-and-hunt',name:lan.name,players:lan.players,port}));const to=new Set(['255.255.255.255','127.0.0.1']);for(const a of addresses()){const i=a.address.split('.').map(Number),k=a.netmask.split('.').map(Number);to.add(i.map((v,j)=>(v&k[j])|(~k[j]&255)).join('.'))}for(const t of to)call.send(b,CALL,t,()=>{})};
  lan.beat=setInterval(shout,1500);shout();const ip=addresses()[0]?.address;return{url:origin.replace('http','ws')+'/host?key='+secret,address:ip?`http://${ip}:${port}`:''};
}
async function closeLan(){const l=lan;lan=null;hostSock?.close();hostSock=null;if(!l)return;clearInterval(l.beat);l.call.close();for(const g of l.guests.values())g.close();l.wss.close();l.srv.closeAllConnections?.();await new Promise(r=>l.srv.close(r))}
function hostLine(srv){
  const w=new WebSocketServer({noServer:true,maxPayload:1<<20});
  srv.on('upgrade',(q,sock,head)=>{const u=new URL(q.url,'http://x');if(u.pathname!=='/host'||u.searchParams.get('key')!==secret||q.headers.origin!==origin||!lan)return sock.destroy();
    w.handleUpgrade(q,sock,head,ws=>{hostSock=ws;ws.on('error',()=>{});ws.on('message',d=>{if(!lan)return;let m;try{m=JSON.parse(d)}catch{return}if(m.players!=null){lan.players=m.players;return}const s=JSON.stringify(m.m);for(const[id,g]of m.to==='*'?lan.guests:[[m.to,lan.guests.get(m.to)]])if(g?.readyState===1&&g.bufferedAmount<2e6)g.send(s)})})});
}
function listenForGames(){
  const s=dgram.createSocket({type:'udp4',reuseAddr:true}),own=()=>new Set(['127.0.0.1',...addresses().map(a=>a.address)]);
  s.on('error',()=>{});s.on('message',(b,r)=>{if(b.length>400)return;let m;try{m=JSON.parse(b)}catch{return}if(m.g!=='hide-and-hunt'||!(m.port>0&&m.port<65536))return;if(lan&&own().has(r.address))return;
    const mine=own().has(r.address),ip=mine?'127.0.0.1':r.address;games.set(ip+':'+m.port,{ip,port:m.port|0,name:String(m.name).replace(/[^A-Za-z0-9_-]/g,'').slice(0,16),players:Math.min(8,Math.max(0,m.players|0)),at:Date.now()});tell()});
  s.bind(CALL);setInterval(()=>{for(const[k,g]of games)if(Date.now()-g.at>5000){games.delete(k);tell()}},1500);
}
let told='';const tell=()=>{if(!looking||!win)return;const l=[...games.values()].map(({at,...g})=>g),k=JSON.stringify(l);if(k!==told){told=k;win.webContents.send('found',l)}};

// ---------- updates: the game's own files, straight from its GitHub page ----------
const get=async(u,h)=>{const r=await net.fetch(u,{headers:h,cache:'no-store'});if(!r.ok)throw Error(r.status===403||r.status===429?'GitHub is busy, try again in a few minutes':r.status===404?'the update couldn’t be found':'GitHub answered '+r.status);return r};
const testing=!app.isPackaged&&process.env.HH_UPDATES;                       // lets the updater be tried out before a release
async function latest(){
  const repo=info.repo;if(testing)return{base:testing,m:await(await get(testing+'/version.json')).json()};
  if(!/^[\w.-]+\/[\w.-]+$/.test(repo||''))return null;const sha=(await(await get(`https://api.github.com/repos/${repo}/commits/main`,{Accept:'application/vnd.github.sha'})).text()).trim();if(!/^[0-9a-f]{40}$/.test(sha))throw Error('GitHub gave an unexpected answer');
  const base=`https://raw.githubusercontent.com/${repo}/${sha}/game`;return{base,m:await(await get(base+'/version.json')).json()};
}
async function update(){
  const l=await latest();if(!l)return{state:'none'};const{base,m}=l;if(!/^\d+\.\d+\.\d+$/.test(m.version))throw Error('the update is damaged');
  if(!newer(m.version,info.version))return{state:'current',version:info.version};
  if((m.shell||1)>SHELL){shell.openExternal(`https://github.com/${info.repo}/releases/latest`);return{state:'shell',version:m.version}}
  const list=Object.entries(m.files),total=list.reduce((a,[,f])=>a+f.size,0);if(list.length>2000||total>6e8)throw Error('the update is damaged');
  const dir=path.join(store(),m.version),tmp=dir+'.part';fs.rmSync(tmp,{recursive:true,force:true});let done=0;
  const have=info.files||{};let next=0,off=false;const work=async()=>{try{while(!off&&next<list.length){const[p,f]=list[next++];
    if(!/^[\w-][\w.\/-]*$/.test(p)||p.includes('..')||!TYPE[path.extname(p).slice(1)])throw Error('the update is damaged');
    const to=path.join(tmp,p);fs.mkdirSync(path.dirname(to),{recursive:true});let b=null;const ok=b=>b&&b.length===f.size&&crypto.createHash('sha256').update(b).digest('hex')===f.sha256;
    if(have[p]?.sha256===f.sha256)try{b=fs.readFileSync(path.join(root,p))}catch{}
    for(let n=0;!ok(b);n++)try{b=Buffer.from(await(await get(base+'/'+p.split('/').map(encodeURIComponent).join('/'))).arrayBuffer());if(!ok(b))throw Error('a file arrived damaged, try again')}catch(e){if(n>2||off)throw e;await new Promise(r=>setTimeout(r,800*(n+1)))}      // one dropped connection shouldn't cost the whole update
    fs.writeFileSync(to,b);done+=f.size;if(!off)win?.webContents.send('progress',done/total)}}catch(e){off=true;throw e}};
  await Promise.all([work(),work(),work(),work()]);fs.writeFileSync(path.join(tmp,'version.json'),JSON.stringify(m));fs.rmSync(dir,{recursive:true,force:true});fs.renameSync(tmp,dir);
  fs.writeFileSync(mark(),JSON.stringify({version:m.version,tries:0}));const keep=info.version;
  setTimeout(()=>{closeLan();choose();win?.loadURL(origin+'/');for(const d of fs.readdirSync(store()))if(/^\d/.test(d)&&d!==m.version&&d!==keep)fs.rmSync(path.join(store(),d),{recursive:true,force:true})},1600);
  return{state:'updated',version:m.version};
}

// ---------- the window ----------
app.whenReady().then(async()=>{
  if(process.platform!=='darwin')Menu.setApplicationMenu(null);   // so Ctrl and W together never close the game
  choose();secret=crypto.randomBytes(24).toString('hex');const srv=http.createServer(serve(false));let port;for(const p of[+process.env.HH_PORT||HOME,47811,47821,0])try{port=await listen(srv,p,'127.0.0.1');break}catch{}
  origin='http://127.0.0.1:'+port;hostLine(srv);listenForGames();
  session.defaultSession.setPermissionRequestHandler((_,p,ok)=>ok(p==='pointerLock'||p==='fullscreen'));
  ipcMain.on('version',e=>{e.returnValue=info.version});ipcMain.on('ready',()=>{const c=json(mark());if(c&&root!==BUNDLED)fs.writeFileSync(mark(),JSON.stringify({...c,tries:0}))});
  ipcMain.on('look',(_,v)=>{looking=v;told='';tell()});ipcMain.handle('host',(_,n)=>openLan(n));ipcMain.handle('unhost',()=>closeLan());
  let going=null;ipcMain.handle('update',()=>going??=update().finally(()=>going=null));ipcMain.handle('peek',async()=>{const l=await latest();return l&&newer(l.m.version,info.version)?l.m.version:null});
  win=new BrowserWindow({width:1440,height:860,minWidth:860,minHeight:540,backgroundColor:'#0c0d0c',title:'Hide and Hunt',autoHideMenuBar:true,icon:path.join(__dirname,'icon.png'),webPreferences:{preload:path.join(__dirname,'preload.cjs'),sandbox:true,contextIsolation:true,nodeIntegration:false,backgroundThrottling:false}});
  win.webContents.on('will-navigate',(e,u)=>{if(!u.startsWith(origin+'/'))e.preventDefault()});win.webContents.setWindowOpenHandler(()=>({action:'deny'}));win.on('page-title-updated',e=>e.preventDefault());
  win.webContents.on('did-start-navigation',e=>{if(e.isMainFrame&&!e.isSameDocument){looking=false;closeLan()}});win.on('closed',()=>{win=null});win.loadURL(origin+'/');
});
app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus()}});
app.on('window-all-closed',()=>app.quit());
