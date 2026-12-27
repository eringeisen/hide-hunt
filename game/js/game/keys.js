// Which key does what. Everyone can change them; choices stay on this computer.
export const ACTIONS=[ // name, words, usual key, shown on screen while playing
  ['f','Forward','KeyW'],['b','Back','KeyS'],['l','Left','KeyA'],['r','Right','KeyD'],
  ['run','Run','ShiftLeft','Run'],['walk','Walk quietly','AltLeft','Quiet'],['crouch','Crouch. Hold to crawl. Tap while running to slide','KeyC','Crouch'],['jump','Jump, climb and vault','Space','Climb'],['dodge','Dodge (needs 8 seconds to recover)','KeyV','Dodge'],['back','Look behind (hold)','KeyX','Behind'],
  ['leanl','Lean left','KeyQ','Lean'],['leanr','Lean right','KeyR','Lean'],['use','Open or shut. Hold to hide inside','KeyE','Open'],['torch','Torch (hunters)','KeyF','Torch'],['who','See who is left (hold)','Tab','Players'],['help','Show or hide the keys','KeyH']];
const SAVE='hh-keys',usual=()=>Object.fromEntries(ACTIONS.map(a=>[a[0],a[2]]));
let bind=usual();try{const s=JSON.parse(localStorage.getItem(SAVE)||'{}');for(const a in bind)if(typeof s[a]==='string')bind[a]=s[a]}catch{}
const keep=()=>{try{localStorage.setItem(SAVE,JSON.stringify(bind))}catch{}};
const mac=/Mac/.test(navigator.platform||navigator.userAgent),ALSO={ArrowUp:'f',ArrowDown:'b',ArrowLeft:'l',ArrowRight:'r',ShiftRight:'run',...(mac||window.hh?{ControlLeft:'duck'}:{})};   // elsewhere Ctrl+W would close the browser tab
export const action=code=>{for(const a in bind)if(bind[a]===code)return a;return ALSO[code]};
const NAMES={Space:'Space',ShiftLeft:'Shift',ShiftRight:'Right Shift',ControlLeft:'Ctrl',ControlRight:'Right Ctrl',AltLeft:mac?'Option':'Alt',AltRight:mac?'Right Option':'Right Alt',MetaLeft:mac?'Command':'Win',Tab:'Tab',Enter:'Enter',Backspace:'Backspace',CapsLock:'Caps',ArrowUp:'Up',ArrowDown:'Down',ArrowLeft:'Left',ArrowRight:'Right',Comma:',',Period:'.',Slash:'/',Semicolon:';',Quote:"'",BracketLeft:'[',BracketRight:']',Minus:'-',Equal:'=',Backquote:'`',Backslash:'\\'};
export const label=a=>{const c=bind[a];return NAMES[c]||c.replace(/^Key|^Digit/,'').replace('Numpad','Num ')};
let waiting=null;
export function controls(changed){
  const $=i=>document.getElementById(i),box=$('controls'),list=$('controls-list');let back=null;
  const draw=()=>{list.replaceChildren(...ACTIONS.map(([a,words])=>{const r=document.createElement('div'),s=document.createElement('span'),b=document.createElement('button');s.textContent=words;b.type='button';b.textContent=waiting===a?'Press a key':label(a);b.className=waiting===a?'wait':'';b.setAttribute('aria-label',words+': '+label(a)+'. Change');b.onclick=()=>{waiting=a;draw()};r.append(s,b);return r}),...[['Look around','Mouse'],['Tag someone (hunters)','Click'],['Game menu','Esc'],...(ALSO.ControlLeft?[['Crouch while held','Ctrl']]:[])].map(([w,k])=>{const r=document.createElement('div'),s=document.createElement('span'),b=document.createElement('b');s.textContent=w;b.textContent=k;r.append(s,b);return r}))};
  addEventListener('keydown',e=>{if(box.hidden)return;e.stopImmediatePropagation();
    if(waiting){e.preventDefault();if(e.code!=='Escape'){const other=Object.keys(bind).find(a=>bind[a]===e.code&&a!==waiting);if(other)bind[other]=bind[waiting];bind[waiting]=e.code;keep();changed?.()}waiting=null;draw()}
    else if(e.code==='Escape'){e.preventDefault();close()}},true);
  const close=()=>{box.hidden=true;waiting=null;back?.focus?.({preventScroll:true})};
  $('controls-done').onclick=close;$('controls-reset').onclick=()=>{bind=usual();keep();waiting=null;draw();changed?.()};
  for(const b of document.querySelectorAll('.controls'))b.onclick=()=>{back=b;waiting=null;draw();box.hidden=false;$('controls-done').focus({preventScroll:true})};
}
