// Which map to start on; every game after that is somewhere else. One choice, shown wherever a game can be started, remembered on this computer.
import{NAMES}from'./game/maps.js';
const ALL={random:'Random',...NAMES},read=()=>{try{return localStorage.getItem('hh-map')}catch{return null}};
let map=read();if(!ALL[map])map='random';
export const chosenMap=()=>map;
export function mapPicker(){
  const boxes=document.querySelectorAll('.mappick');
  const draw=()=>{for(const b of boxes)for(const i of b.querySelectorAll('input'))i.checked=i.value===map};
  boxes.forEach((b,n)=>{const g=document.createElement('legend');g.textContent='First map';b.append(g);for(const[id,name]of Object.entries(ALL)){const l=document.createElement('label'),i=document.createElement('input'),s=document.createElement('span');i.type='radio';i.name='map'+n;i.value=id;s.textContent=name;l.append(i,s);b.append(l);i.onchange=()=>{map=id;try{localStorage.setItem('hh-map',id)}catch{}draw()}}});draw();
}
