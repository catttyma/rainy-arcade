// Loose things of the tea house: under the eaves and along the walls, off the way up. 2126: what the slope and the years left.
import {area} from './tea-plan.js'
const L=Math.PI/2,lane=area.lane.y,court=area.court.y,foot=area.foot.y,top=area.top.y
// Firewood under the eaves: four below, three in the hollows between them, as they settle.
const pile=[['log0',4.3,15.497,0,-.032],['log1',4.32,15.63,0,0],['log2',4.3,15.77,0,0],['log3',4.32,15.886,0,.015],['log1',4.31,15.57,.11,.143],['log3',4.341,15.674,.097,-.277],['log0',4.295,15.815,.107,-.044]].map(([kind,x,z,up,a])=>({kind,x,z,y:lane+up,free:!!up,q:[a,0,0,1]}))
export const mountain=later=>later?[
  {kind:'woodStool',x:3.33,z:16.47,y:lane,q:[.512,.209,-.401,.73]},{kind:'basket',x:-2.9,z:16.05,y:lane,turn:[0,2,0]},{kind:'redWoodStool',x:5.5,z:3.7,y:court,turn:[0,3.1,0]},{kind:'flatBasket',x:2.3,z:3.9,y:court,turn:[0,1,0]},{kind:'basket',x:-2.5,z:3.85,y:court,turn:[0,5,0]},
  {kind:'stone3',x:-5.7,z:3.7,y:court},{kind:'stone1',x:-5.35,z:3.45,y:court,turn:[0,1,0]},{kind:'stone2',x:-5.6,z:3.25,y:court,turn:[0,2,0]},{kind:'pebble1',x:-5.2,z:3.75,y:court,turn:[0,3,0]},
  {kind:'stone0',x:6.9,z:16.1,y:lane,turn:[0,.6,0]},{kind:'stone2',x:6.55,z:16.4,y:lane,turn:[0,1.9,0]},{kind:'pebble0',x:6.95,z:16.8,y:lane},{kind:'stone1',x:-3.9,z:29.6,y:foot,turn:[0,2.2,0]},{kind:'pebble1',x:-3.6,z:29.9,y:foot,turn:[0,.7,0]},
  {kind:'plank0',x:5.2,z:16.05,y:lane,turn:[0,.12,0]},{kind:'plank1',x:4.6,z:3.35,y:court,turn:[0,.5,0]},{kind:'plank1',x:-3.4,z:-11.2,y:top,turn:[0,1.3,0]},
  {kind:'tin',x:4.35,z:15.85,y:lane,turn:[L,.5,0]},{kind:'tin',x:6.4,z:3.95,y:court},{kind:'tin',x:6.55,z:3.8,y:court,turn:[L,2,0]}
]:[
  {kind:'woodStool',x:3.1,z:16.3,y:lane},{kind:'basket',x:-2.75,z:16.05,y:lane,turn:[0,1.3,0]},{kind:'redWoodStool',x:5.35,z:3.7,y:court,turn:[0,2.6,0]},{kind:'flatBasket',x:2.35,z:3.95,y:court,turn:[0,3.9,0]},{kind:'basket',x:-2.35,z:3.85,y:court,turn:[0,5.2,0]},
  // Somebody's hat on the stool by the lane, somebody's tray on the other.
  {kind:'hat',x:3.1,z:16.3,y:lane+.267,turn:[0,.4,0]},
  {kind:'tray',x:5.345,z:3.7,y:court+.3,turn:[0,.6,0]},{kind:'cup',x:5.29,z:3.67,y:court+.312},{kind:'cup',x:5.4,z:3.735,y:court+.312},
  {kind:'broom',x:6.346,z:4.288,y:court,q:[.078,-.076,.006,.994]},
  ...pile,
  {kind:'coal0',x:4.3,z:9.35,y:lane,q:[.242,.283,-.074,.925]},{kind:'coal1',x:4.52,z:9.27,y:lane,q:[.114,.824,-.18,.524]},{kind:'coal0',x:3.1,z:9.3,y:lane,q:[.202,.583,-.153,.772]},{kind:'coal1',x:5.9,z:9.4,y:lane,q:[.212,.094,-.02,.973]},
  {kind:'pebble0',x:-3.7,z:30.1,y:foot},{kind:'pebble1',x:-3.45,z:29.8,y:foot,turn:[0,1.4,0]},{kind:'pebble1',x:3.9,z:-2.3,y:court,turn:[0,2.5,0]},{kind:'pebble0',x:3.6,z:-2.45,y:court,turn:[0,.8,0]}
]
