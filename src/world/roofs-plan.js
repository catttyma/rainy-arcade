// The pigeon loft on the roofs 天台鴿舍 in numbers (metres, Y up). Five roofs of an old block, joined by planks and iron stairs.
// y 0 is the lowest roof; the street lies at -13. Everything beyond the edges is air.
export const street=-13,level={a:0,b:.24,e:2.4,c:2.4,d:4.4}
export const roof={a:{x0:-12,x1:-1,z0:5,z1:18,y:0},b:{x0:1.5,x1:12,z0:3,z1:16,y:.24},c:{x0:-12,x1:0,z0:-8,z1:.2,y:2.4},e:{x0:1.5,x1:9,z0:-6.6,z1:-1.8,y:2.4},d:{x0:-8,x1:9,z0:-18,z1:-12,y:4.4}}
export const planks=[[-1.05,9,1.55,10.2,.12],[-.05,-5,1.55,-3.8,2.4]]                 // x0,z0,x1,z1,y over the gaps between houses
export const hut={x0:-11.9,x1:-8.6,z0:14.6,z1:17.9,top:2.7,door:{x0:-10.9,x1:-9.9,y1:2.1}}  // stairwell, door in the wall z = 14.6
export const loft={x0:6.8,x1:11.6,z0:3.4,z1:7.4,floor:.24,eaves:2.9,ridge:3.8,door:{x0:7.2,x1:8.2,y1:2.3}} // pigeon loft, one walks in through the wall z = 7.4
export const shed={x0:-7.6,x1:-3.4,z0:-17.7,z1:-14.8,floor:4.4,top:6.9}               // iron-sheet room with a lit window, closed
export const tanks=[[-10.6,-6.6,1.0],[-8.2,-6.8,1.0],[7.6,-5.4,.9]]                      // water towers on legs: x, z, radius
export const lines=[[-7,-6.4,-7,-1.4],[-5.2,-6.4,-5.2,-1.4],[-3.4,-6.4,-3.4,-1.4]].map(l=>[...l,4.35]) // washing lines x0,z0,x1,z1,y
export const steps={ac:[-11,-9.6,5,.2,0,2.4],be:[2,3.4,3,-1.8,.24,2.4],cd:[-1.6,-.2,-8,-12,2.4,4.4]}
export const sign={x0:-6,x1:7,z:-18.4,y0:5.6,y1:9.4}                                      // back of a big neon sign on its frame, faces the city at -Z
export const beds=[[3,13,6.4,15],[8.4,10,11.4,14.6]]                                     // vegetable beds in foam boxes x0,z0,x1,z1 on roof b
const l=loft,h=hut,tank=([x,z,r],y)=>[x-r,y,z-r,x+r,y+3.4,z+r]
export const plan={base:-3,
  floors:[...Object.values(roof).map(r=>[r.x0,r.z0,r.x1,r.z1,r.y]),...planks.map(p=>[...p,'wood'])],
  stairs:Object.values(steps).map(v=>[...v,'wood']),
  rocks:[[h.x0,0,h.z0,h.x1,h.top,h.z1],[shed.x0,4.4,shed.z0,shed.x1,shed.top,shed.z1]],
  walls:[tank(tanks[0],2.4),tank(tanks[1],2.4),tank(tanks[2],2.4),[l.x0,.24,l.z1-.1,l.door.x0,2.9,l.z1],[l.door.x1,.24,l.z1-.1,l.x1,2.9,l.z1],[l.x0,.24,l.z0,l.x0+.1,2.9,l.z1],[l.x1-.1,.24,l.z0,l.x1,2.9,l.z1],[l.x0,.24,l.z0,l.x1,2.9,l.z0+.1],
    ...beds.map(b=>[b[0],.24,b[1],b[2],.62,b[3]])],
  rails:[],
  spots:[[-6,12,0],[-3,17,0],[-11,8,0],[3,10,.24],[7.8,5.6,.24],[7.4,15.4,.24],[-5,-3,2.4],[-11,-1,2.4],[4,-4,2.4],[0,-14,4.4],[8,-17,4.4],[-7.4,-13,4.4]],
  exit:{zone:[-11.4,13.4,-9.4,14.6,0]}
}
