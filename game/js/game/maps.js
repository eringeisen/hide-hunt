// Every place the game can be played. To add one: write its file, bake its light, and list it here.
import*as warehouse from'./map.js';
import*as street from'./street.js';
export const MAPS={warehouse:{...warehouse,name:'The Warehouse',light:''},street:{...street,name:'The Street',light:'street-'}};
export const NAMES=Object.fromEntries(Object.entries(MAPS).map(([k,m])=>[k,m.name]));
