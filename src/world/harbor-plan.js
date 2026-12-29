// The lighthouse of the tides 潮聲燈塔 in numbers (metres, Y up). Sea at +X and +Z, the rock with the tower at -Z.
// Sea level: 2026 y 0. By 2126 the coast has risen and the sea stands at -1.7, far out beyond the reef.
export const sea={now:0,later:-1.7},level={reef:.4,quay:1.6,terrace:4,rock:6.4}
export const quay={x0:-16,x1:-1,z0:8,z1:23},pier={x0:-1,x1:14,z0:12,z1:15},reef={x0:1,x1:13,z0:-4,z1:7}
export const terrace={x0:-15,x1:-2,z0:-4,z1:3.2},rock={x0:-10,x1:4,z0:-20,z1:-8.8}
export const tower={x:-3,z:-15.4,r:2.1,gallery:14.4,lamp:15.6,top:17.8}              // door faces +Z
export const nets={x0:-15,x1:-8.6,z0:-3.9,z1:-.6,floor:4,eaves:6.4,ridge:7.5,door:{x0:-12.4,x1:-10.8,y1:6.1}} // net shed, door in the wall z = -.6
export const ice={x0:-15.9,x1:-12,z0:8.2,z1:12.4,floor:1.6,top:4.6}                 // ice house, closed
// Tide pools in the reef: hollows about .45 deep with water at y .33; one walks round them. [x, z, half width x, half width z]
export const pools=[[10.4,4.7,1.7,1.15],[8.3,-1.9,1.35,1.0],[3.1,-2.2,1.15,.85]]
export const boats=[{x:8.4,z:10.1,yaw:Math.PI/2,len:7},{x:7.2,z:17.2,yaw:-Math.PI/2,len:8.6},{x:1.6,z:18.4,yaw:.15,len:4.6}] // moored in 2026, lying on the ground in 2126
export const steps={slip:[-.8,1,7,12,.4,1.6],terrace:[-12,-10.2,8,3.2,1.6,4],rock:[-4.8,-3.2,-4,-8.8,4,6.4]}
export const bell={x:12.9,y:3.3,z:13.5},crane={x:-2.4,y:1.6,z:20.6},lamps=[[-6,4.9,9],[4.5,4.6,14.6],[13.4,4.4,12.5],[-5.4,6.8,-1]]
const n=nets
export const plan={
  floors:now=>[[-16,8,-12,23,1.6],[-10.2,8,-1,23,1.6],[-12,8,-10.2,23,1.6],[-1,12,14,15,1.6],[1,-4,13,7,.4,now?'stream':'stone'],[-.8,6,1,7,.4,now?'stream':'stone'],
    [-15,-4,-2,3.2,4],[-10,-20,4,-8.8,6.4]],
  stairs:Object.values(steps),
  rocks:[[-20,-1,-26,-10,8,-4],[-10,-1,-26,4,7.6,-20],[-10,-1,-8.8,-4.8,6.3,-4],[-3.2,-1,-8.8,1,6.3,-4],[4,-1,-26,14,5.2,-8.8],[-20,-1,-4,-15,6.2,8],[-15,-1,3.2,-12,3.9,8],[-10.2,-1,3.2,-1.6,3.9,8],[-2,-1,-4,-.8,3.9,3.2],
    [tower.x-2.05,6.4,tower.z-.85,tower.x+2.05,14.3,tower.z+.85],[tower.x-.85,6.4,tower.z-2.05,tower.x+.85,14.3,tower.z+2.05],[tower.x-1.5,6.4,tower.z-1.5,tower.x+1.5,14.3,tower.z+1.5],[ice.x0,1.6,ice.z0,ice.x1,4.6,ice.z1]],
  walls:[[n.x0,4,n.z1-.1,n.door.x0,6.4,n.z1],[n.door.x1,4,n.z1-.1,n.x1,6.4,n.z1],[n.x1-.1,4,n.z0,n.x1,6.4,n.z1],[n.x0,4,n.z0,n.x1,6.4,n.z0+.1]],
  rails:[[-10,-9,-4.8,-8.8,6.4],[-3.2,-9,4,-8.8,6.4],[3.9,-20,4,-8.8,6.4],[-15,3.1,-12,3.2,4],[-10.2,3.1,-2,3.2,4],[-2.1,-4,-2,3.2,4]],
  spots:[[-8,16,1.6],[-14,20,1.6],[-2,9,1.6],[13,13.5,1.6],[5,2,.4],[12,-3,.4],[-7,1,4],[-11.6,-2,4],[-3,-10,6.4],[-9,-18,6.4],[3,-18,6.4]],
  exit:{zone:[-13,21.4,-5,23,1.6]}
}
