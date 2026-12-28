// Every place the game can be played. To add one: write its file, bake its light, and list it here.
import*as warehouse from'./map.js';
import*as street from'./street.js';
import*as plant from'./plant.js';
import*as hospital from'./hospital.js';
import*as school from'./school.js';
import*as subway from'./subway.js';
import*as mall from'./mall.js';
import*as ship from'./ship.js';
import*as airport from'./airport.js';
import*as carnival from'./carnival.js';
const none={rots:[],spins:[],bulbs:[],gates:[],dummies:[],vents:[],zones:[],twist:''};   // a map only says what it uses
export const MAPS={warehouse:{...none,...warehouse,name:'The Warehouse',light:'',old:true},street:{...none,...street,name:'The Street',light:'street-'},plant:{...none,...plant,name:'The Plant',light:'plant-'},hospital:{...none,...hospital,name:'The Hospital',light:'hospital-'},school:{...none,...school,name:'The School',light:'school-'},subway:{...none,...subway,name:'The Subway',light:'subway-'},mall:{...none,...mall,name:'The Mall',light:'mall-'},ship:{...none,...ship,name:'The Ship',light:'ship-'},airport:{...none,...airport,name:'The Airport',light:'airport-'},carnival:{...none,...carnival,name:'The Carnival',light:'carnival-'}};
export const NAMES=Object.fromEntries(Object.entries(MAPS).map(([k,m])=>[k,m.name]));
