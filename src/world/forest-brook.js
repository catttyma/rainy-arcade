// OWNER: forest-living. Course of the brook in numbers: [x, water level, z]. forest-terrain digs the bed, forest-air pours the water.
// It falls down the west bank, passes under the track through a culvert and leaves along the yard.
export const brook=[[-19.5,5.2,-14],[-18.2,3.5,-9.6],[-17.2,1.6,-5],[-16.6,.15,-2.2],[-16.6,-.35,-1.2],[-16.3,-.4,3.4],[-14.6,-.5,7],[-12.2,-.55,10.5],[-11,-.6,14],[-11.6,-.7,19],[-14,-1,26],[-18,-1.8,36]]
export const brookWidth=1.3
// Nearest point of the course: d metres to the middle, y water level there.
export function brookAt(x,z){
  let d=1e9,y=0
  for(let i=1;i<brook.length;i++){const [ax,ay,az]=brook[i-1],[bx,by,bz]=brook[i],u=bx-ax,w=bz-az,t=Math.min(1,Math.max(0,((x-ax)*u+(z-az)*w)/(u*u+w*w))),e=Math.hypot(ax+u*t-x,az+w*t-z);if(e<d){d=e;y=ay+(by-ay)*t}}
  return{d,y}
}
