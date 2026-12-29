// Which place this page shows. Chosen once, before the engine loads; `?place=tea` is the mountain tea house.
// Engine files branch on `place` in plain JS, so the street compiles exactly the shaders it always had.
// `tea` means: a place with heights (floors, stairs, climber.js) and the look of the open country, not the street. The numbers the
// engine needs for such a place are fields here; what differs from `hill` is written with the place.
import {bounds,start} from './kit.js'
const q=new URLSearchParams(location.search),from=q.get('from')

const street={
  id:'street',tea:false,modules:['buildings','shops','props','nature','atmosphere','transit','interact'],bounds,start,
  // Coming down from the mountain one arrives at the temple end, from the roofs at the stairwell.
  spawn:from&&from!=='street'?{x:0,z:42.5,yaw:0,pitch:.02}:start,
  sun:[-.1,.42,-.9],grid:{ox:-11,oy:0,oz:-62,pitch:.5,nx:44,ny:28,nz:248},roof:{nx:88,nz:496,pitch:.25},
  mirror:true,flood:true,train:true,rain:true
}
const hill={
  tea:true,mirror:false,flood:false,train:false,rain:true, // rain: drops draw rings on the puddles of 2026
  grid:{ox:-14,oy:-1,oz:-20,pitch:.5,nx:56,ny:36,nz:116},roof:{nx:112,nz:232,pitch:.25}, // light volume: lamps and occluders work inside it
  stone:true,                                // concrete is drawn as hewn sandstone
  key:{now:-5.2,later:-2.7},                 // middle grey the eye settles on, log2
  eye:[0,8.3,1],lo:[-13,-1,-19],hi:[13,18,37], // where the reflection probe stands, and the box it is seen in
  fade:{x:[13,19],z1:[37,46],z0:[-19,-26],y:[16,24]}, // where the light volume gives way to plain sky light
  sunZ:[-6,24],sunAhead:6,sunY:z=>6-z*.2,    // window of the sun shadow along the walk, and the ground's height in it
  fog:'valley',                              // see post.js
  eyes:Array.from({length:14},(_,i)=>1.4+i*.8),wide:10 // heights and half width one can stand at (plants-lod.js)
}
const at=(x,y,z,yaw,pitch)=>({x,y,z,yaw,pitch}),place_=(id,o)=>({...hill,id,spawn:o.start,ground:id+'-ground',sound:'audio-'+id,...o})
const tea=place_('tea',{
  modules:['tea-ground','tea-terrain','tea-house','tea-props','tea-nature','tea-vista','tea-water','tea-air'],start:at(.3,0,32.4,.04,.16),
  // The hill climbs towards -Z; the valley and the 2126 sunrise are at +Z.
  sun:[.3,.34,.89]
})
// A halt of the old timber railway in the cloud forest. The line runs along X; the wood rises towards -Z.
const forest=place_('forest',{
  modules:['forest-ground','forest-terrain','forest-station','forest-train','forest-nature','forest-air'],start:at(-1,0,17,.05,.05),
  sun:[-.42,.5,.62],grid:{ox:-22,oy:-1,oz:-22,pitch:.5,nx:88,ny:32,nz:84},roof:{nx:176,nz:168,pitch:.25},
  key:{now:-5.3,later:-3.0},eye:[0,3,3],lo:[-21,-1,-21],hi:[21,14,19],fade:{x:[20,27],z1:[18,26],z0:[-20,-28],y:[13,20]},
  sunZ:[-12,12],sunY:()=>2,fog:'wood',rain:false,eyes:[1.2,1.9,2.7,3.6,4.4,5.2],wide:18
})
// A small fishing harbour under a lighthouse. The sea lies at +X and +Z, the rock with the tower at -Z.
const harbor=place_('harbor',{
  modules:['harbor-ground','harbor-terrain','harbor-buildings','harbor-boats','harbor-sea','harbor-nature','harbor-air'],start:at(-9,1.6,21,-.35,.06),
  sun:[.72,.3,.42],grid:{ox:-20,oy:-1,oz:-26,pitch:.5,nx:76,ny:44,nz:100},roof:{nx:152,nz:200,pitch:.25},
  key:{now:-5.0,later:-2.7},eye:[-4,4,6],lo:[-19,-1,-25],hi:[17,20,23],fade:{x:[17,24],z1:[23,31],z0:[-25,-32],y:[19,27]},
  sunZ:[-15,15],sunY:()=>3,fog:'coast',rain:false,eyes:[1.6,2.4,3.2,4,4.8,5.6,6.4,7.2],wide:16
})
// Roofs of four-storey houses, joined by planks and steps. y 0 is the lowest roof; the street is 13 m further down.
const roofs=place_('roofs',{
  modules:['roofs-ground','roofs-city','roofs-huts','roofs-loft','roofs-things','roofs-nature','roofs-air'],start:at(-7,0,14.5,-.2,.08),
  sun:[.62,.36,-.7],grid:{ox:-17,oy:-3,oz:-20,pitch:.5,nx:68,ny:32,nz:80},roof:{nx:136,nz:160,pitch:.25},stone:false,rain:false,
  key:{now:-4.9,later:-2.8},eye:[0,3.5,2],lo:[-16,-3,-19],hi:[16,12,19],fade:{x:[15,22],z1:[18,26],z0:[-18,-26],y:[11,18]},
  sunZ:[-12,12],sunY:()=>1,fog:'open',eyes:[1.2,2,2.8,3.6,4.4,5.2,6],wide:14
})
export const places={street,tea,forest,harbor,roofs}
export const place=places[q.get('place')]||street

// Loads another place in the same era. Only one is ever in memory.
export function goTo(id,later){
  const n=new URLSearchParams();if(id!=='street')n.set('place',id)
  n.set('from',place.id);if(later)n.set('year','2126');if(q.get('lang'))n.set('lang',q.get('lang'))
  location.assign('?'+n)
}
