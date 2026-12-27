// Online play. Every round runs here, on the server, so nobody's computer decides who was caught.
// "public" drops a player into the liveliest game with room. "new" makes a private one with a code for friends.
import{WebSocketServer}from'ws';import path from'node:path';import{pathToFileURL}from'node:url';import crypto from'node:crypto';
const STEP=1/60,MAX=+process.env.MAX_GAMES||60,LETTERS='BCDFGHJKLMNPQRSTVWXZ';
export async function makeArena({web,srv,whoIs,byToken,known,ipOf}){
  const{Match}=await import(pathToFileURL(path.join(web,'js/game/match.js')));
  const rooms=new Map(),perIp=new Map();let n=0;
  function open(priv){
    if(rooms.size>=MAX)return null;let id;do id=Array.from(crypto.randomBytes(5),b=>LETTERS[b%LETTERS.length]).join('');while(rooms.has(id));
    const r={id,priv,socks:new Map(),acc:0,quiet:0};r.match=new Match((to,m)=>{const s=JSON.stringify(m);for(const[k,ws]of to==='*'?r.socks:[[to,r.socks.get(to)]])if(ws?.readyState===1&&ws.bufferedAmount<1e6)ws.send(s)},{slack:.3});rooms.set(id,r);return r;
  }
  /** Returns the game someone ended up in, or the reason they couldn't. */
  function seat(id,ws,want,who,proto){
    const code=String(want||'public').toUpperCase().replace(/[^A-Z]/g,'').slice(0,8);let list,why='';
    if(want==='public')list=[...rooms.values()].filter(r=>!r.priv&&r.match.peers.size<8).sort((a,b)=>b.match.peers.size-a.match.peers.size);
    else if(want==='new')list=[];else{const r=rooms.get(code);if(!r)return'There’s no game with the code '+(code||'you typed')+'. Check it with your friend.';list=[r]}
    const place=r=>{r.socks.set(id,ws);const no=r.match.refuse(id,{proto,name:who.name,key:who.id});if(no){r.socks.delete(id);why=no;return false}ws.room=r;r.quiet=0;ws.send(JSON.stringify({t:'room',id:r.id,code:r.priv?r.id:''}));return true};
    // someone reconnecting goes back to the game that still holds their place
    if(want==='public')list.sort((a,b)=>(b.match.game.gone.has(who.id)&&1)-(a.match.game.gone.has(who.id)&&1)||b.match.peers.size-a.match.peers.size);
    for(const r of list)if(place(r))return'';if(why&&(want!=='public'||/version/.test(why)))return why;
    const r=open(want==='new');return r?place(r)?'':why:'Every game server is busy right now. Try again in a minute.';
  }
  const wss=new WebSocketServer({noServer:true,maxPayload:8192});
  srv.on('upgrade',(q,sock,head)=>{
    const ip=ipOf(q);sock.on('error',()=>{});if(new URL(q.url,'http://x').pathname!=='/play'||!known(q.headers.origin)||(perIp.get(ip)||0)>=16)return sock.destroy();
    wss.handleUpgrade(q,sock,head,ws=>{
      const id='p'+(++n);let count=0,joined=false;perIp.set(ip,(perIp.get(ip)||0)+1);ws.alive=true;const cookie=whoIs(q),late=setTimeout(()=>joined||ws.close(),8000);
      const beat=setInterval(()=>{count=0;if(!ws.alive)return ws.terminate();ws.alive=false;ws.ping()},4000);ws.on('pong',()=>ws.alive=true);ws.on('error',()=>{});
      const no=why=>{ws.send(JSON.stringify({t:'no',why}));setTimeout(()=>ws.close(),200)};
      ws.on('message',d=>{if(++count>600)return ws.close();let m;try{m=JSON.parse(d)}catch{return}if(!m||typeof m!=='object')return;
        if(!joined){if(m.t!=='hello')return;const who=(/^[0-9a-f]{64}$/.test(m.token)?byToken(m.token):null)||cookie;if(!who)return no('Please log in again to play online.');joined=true;const why=seat(id,ws,m.room,who,m.proto);if(why){joined=false;no(why)}return}
        if(m.t!=='hello')ws.room.match.message(id,m)});
      ws.on('close',()=>{clearInterval(beat);clearTimeout(late);const c=(perIp.get(ip)||1)-1;c?perIp.set(ip,c):perIp.delete(ip);const r=ws.room;if(r){r.match.bye(id);r.socks.delete(id)}});
    });
  });
  let last=performance.now();setInterval(()=>{const t=performance.now(),dt=(t-last)/1000;last=t;
    for(const r of rooms.values()){if(!r.match.peers.size){r.quiet+=dt;if(r.quiet>(r.priv?300:70))rooms.delete(r.id);else if(r.quiet>5)continue}   // an empty game waits a little, in case someone's connection dropped
      r.acc=Math.min(.25,r.acc+dt);while(r.acc>=STEP){r.acc-=STEP;try{r.match.tick()}catch(e){console.error('Game',r.id,e);for(const ws of r.socks.values())ws.close();rooms.delete(r.id);break}}}},8);
  return{stats:()=>({games:rooms.size,players:[...rooms.values()].reduce((a,r)=>a+r.match.peers.size,0)})};
}
