// The mountain tea house in numbers (metres, Y up). The hill climbs towards -Z, the valley lies at +Z. Every tea-*.js
// module takes its coordinates from here, so that all parts fit together. Spec: docs/superpowers/specs/2026-12-28-tea-house-design.md
export const RISE=.16,TREAD=.32,STEPS=20          // each outdoor flight: 20 steps, 3.2 m up, 6.4 m along
export const level={foot:0,lane:3.2,court:6.4,top:9.6}
// Flights: x range, z at the bottom, y at the bottom; they climb towards -Z.
export const stairs={
  one:{x0:-1.2,x1:1.2,z:28,y:0},
  two:{x0:-1.2,x1:1.2,z:11,y:3.2},                // 2126: washed away for z 6.2..9.2 under the waterfall
  three:{x0:-1,x1:1,z:-3,y:6.4}
}
export const gap=[6.2,9.2]
export const area={
  foot:{x0:-5,x1:5,z0:28,z1:34,y:0},lane:{x0:-9,x1:9,z0:15,z1:21.6,y:3.2},passage:{x0:-1.5,x1:1.5,z0:11,z1:15,y:3.2},
  court:{x0:-7,x1:9,z0:-3,z1:4.6,y:6.4},top:{x0:-5,x1:5,z0:-17,z1:-9.4,y:9.6}
}
// House: outer faces of walls .2 thick. Lower room (charcoal) y 3.2..6.1, tea room and bridge room floor y 6.4.
export const house={x0:1.5,x1:9,z0:4.6,z1:15,low:3.2,floor:6.4,slab:6.1,eaves:9,ridge:10.5,lowBack:8}
export const bridge={x0:-1.5,x1:1.5,z0:11,z1:15,floor:6.4,under:6.1,ridge:9.8}
export const doors={
  front:{axis:'x',x0:3,x1:4.4,z:4.6,y0:6.4,y1:8.6},   // in the wall z = 4.6, tea room to forecourt
  coal:{axis:'z',z0:12.2,z1:13.4,x:1.5,y0:3.2,y1:5.3} // in the wall x = 1.5, charcoal room to passage
}
export const windows={big:{x0:-1.1,x1:1.1,y0:7,y1:8.5,z:15},south:[{x0:2.2,x1:4.2,y0:7.1,y1:8.4,z:15},{x0:5,x1:7,y0:7.1,y1:8.4,z:15}]}
export const flight={x0:7.75,x1:8.85,zLow:12.5,zHigh:8,low:3.2,high:6.4}   // wooden stair; opening above x 7.6..9, z 8..12
// Things to use. The main tea table stands in the bridge room before the big window.
export const table={x:0,z:13.55,y:6.4,top:.42,w:1.5,d:.85}
export const lanterns=[[-3.6,8.55,3.4],[1.9,8.5,3.7],[5.9,8.55,3.8]]    // dark ones in the forecourt, centres
export const litLanterns=[[-1.05,5.3,15.45],[4.6,8.4,15.79],[-6.2,5.35,16.2],[2.3,5.2,13.9],[7.6,8.5,3.7],[.95,11.7,-10]]  // always lit in 2026
export const bell={x:-2.6,y:11.0,z:-11.2},cat={x:-4.4,y:3.72,z:16.1}        // the cat lies on a low stone bench, top y 3.6
// 2126 water: lands on the middle of flight two, runs down through the passage, then west along the lane and over its end.
export const fall={x:-1.35,z:7.7,yTop:9.2,yLand:4.9,width:1.9}
export const stream=[[0,4.7,7.9],[0,3.9,9.6],[0,3.3,11],[-.2,3.27,13],[-.5,3.26,15],[-3.4,3.25,16.4],[-9,3.2,17.2]]
export const harbour={x:-60,y:-34,z:210}         // lights of the fishing port, seen from the lookout through the gap in the fog
