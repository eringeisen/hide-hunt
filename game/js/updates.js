// One button: look for a newer version, fetch it, and restart into it. Only the desktop app has it;
// the web version is always the newest already.
const $=i=>document.getElementById(i);
export function setupUpdates(hh){
  if(!hh?.update)return;const b=$('update'),say=t=>{$('news').textContent=t};b.hidden=false;let busy=false,hide;
  hh.ready();hh.update.progress(p=>busy&&say('Updating: '+Math.round(p*100)+'%'));
  b.onclick=async()=>{if(busy)return;busy=true;clearTimeout(hide);say('Checking for a new version...');
    try{const r=await hh.update.run();say(r.state==='current'?'You have the newest version, '+r.version+'.':r.state==='shell'?'This update needs a fresh copy of the app. Opening the download page.':r.state==='none'?'Updates aren’t connected yet. They start once the game is on GitHub.':'Updated to '+r.version+'. Restarting...')}
    catch(e){busy=false;say('Couldn’t update: '+String(e.message||'no connection').replace(/^Error invoking remote method '\w+': (Error: )?/,'')+'. Your game still works.')}
    busy=false;hide=setTimeout(()=>say(''),9000)};
  hh.update.peek().then(v=>{if(v){b.textContent='Update to '+v;b.classList.add('main')}else b.title='You have version '+hh.version}).catch(()=>{});
}
