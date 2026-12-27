// The few things the game may ask the app to do.
const{contextBridge,ipcRenderer:ipc}=require('electron');
const on=ch=>f=>{ipc.removeAllListeners(ch);ipc.on(ch,(_,v)=>f(v))};
contextBridge.exposeInMainWorld('hh',{version:ipc.sendSync('version'),ready:()=>ipc.send('ready'),
  update:{run:()=>ipc.invoke('update'),peek:()=>ipc.invoke('peek'),progress:on('progress')},
  lan:{host:n=>ipc.invoke('host',String(n)),stop:()=>ipc.invoke('unhost'),look:v=>ipc.send('look',!!v),found:on('found')}});
