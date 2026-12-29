// The firefly halt 螢火車站 in numbers (metres, Y up). The line runs along X at z 0..3; the wood climbs towards -Z.
// 2126: a young cedar has come up through the platform. y .9 platform, 2.4 trail, 4.8 deck under the old giant.
export const level={yard:0,platform:.9,car:1.1,trail:2.4,deck:4.8}
export const yard={x0:-9,x1:9,z0:8.4,z1:19},platform={x0:-14,x1:14,z0:3,z1:7}
export const station={x0:4,x1:11,z0:7,z1:11.6,floor:.9,eaves:3.6,ridge:5.2,door:{x0:6.4,x1:8,y1:3},window:{x0:8.7,x1:10.3,y0:1.75,y1:2.8},hatch:{x0:4.6,x1:5.7,y0:1.85,y1:2.7}} // waiting room; door, window and ticket hatch in the wall z = 7
export const track={x0:-19,x1:19,z0:-1.6,z1:3,rails:[1.42,2.18],bed:0}   // narrow gauge, .762 m
// A timber carriage and its little engine stand at the platform. Doorway to the platform at x -1.6..-.4.
export const car={x0:-5.4,x1:3,z0:.95,z1:2.65,floor:1.1,roof:3.35,door:{x0:-1.6,x1:-.4}},engine={x0:3.7,x1:8.4,z0:.95,z1:2.65,top:3.3}
export const cab={x0:3.7,x1:5.4,z0:.95,z1:2.65,door:{x0:4.2,x1:5.05}} // the driver's stand at the rear of the engine: one may step in
export const trail={x0:-12,x1:12,z0:-9.5,z1:-6.4},deck={x0:-3,x1:13,z0:-18.5,z1:-14.3}
export const giant={x:1.6,z:-17.4,r:2.1}                     // the old cedar at the deck; a hollow faces +Z
export const sapling={x:-9.6,z:5.4,r:.75}                    // 2126, through the platform
export const steps={yard:[-2,2,9.8,7,0,.9],track:[-13.6,-12.2,3,4.5,0,.9],trail:[-9.2,-7.8,-1.6,-6.4,0,2.4],deck:[6,7.4,-9.5,-14.3,2.4,4.8]}
export const bell={x:-3.4,y:2.75,z:6.6},lever={x:11.8,y:1.8,z:4},lamps=[[-6.5,3.2,6.6],[2.6,3.2,6.6],[12.6,3.2,6.6]] // points for what one uses
const s=station,c=car
export const plan={
  floors:now=>[[-9,9.8,9,19,0,'earth'],[-9,8.4,-2,9.8,0,'earth'],[2,8.4,3.9,9.8,0,'earth'],
    [-12.2,3,14,7,.9,'wood'],[-14,4.5,-12.2,7,.9,'wood'],[-14,3,-13.6,4.5,.9,'wood'],
    [-19,-1.6,19,.8,0,'earth'],[-19,.8,-5.6,3,0,'earth'],[8.6,.8,19,3,0,'earth'],
    [s.x0+.1,s.z0,s.x1-.1,s.z1-.1,.9,'wood'],[c.x0+.1,c.z0+.1,c.x1-.1,c.z1,c.floor,'wood'],[c.door.x0,c.z1,c.door.x1,3,c.floor,'wood'],
    [cab.x0+.1,cab.z0+.1,cab.x1,cab.z1,c.floor,'wood'],[cab.door.x0,cab.z1-.1,cab.door.x1,3,c.floor,'wood'],
    [-12,-9.5,12,-6.4,2.4,'earth'],[-3,-18.5,13,-14.3,4.8,'wood']],
  stairs:Object.values(steps).map((v,i)=>[...v,i<2?'stone':'wood']),
  // The ground beside the floors stops only the walker here; forest-terrain.js registers what it hides from the light.
  rocks:now=>[[giant.x-1.7,4.8,giant.z-1.1,giant.x+1.7,14,giant.z+1.3],...(now?[]:[[sapling.x-.6,.9,sapling.z-.6,sapling.x+.6,13,sapling.z+.6]])],
  walls:[[-22,-1,-22,22,8,-18.5],[-22,-1,-18.5,-3,6.4,-9.5],[-3,-1,-14.3,6,4.7,-9.5],[7.4,-1,-14.3,22,4.7,-9.5],[13,-1,-18.5,22,6.4,-14.3],
    [-22,-1,-9.5,-12,3.6,-1.6],[12,-1,-9.5,22,3.6,-1.6],[-12,-1,-6.4,-9.2,2.3,-1.6],[-7.8,-1,-6.4,12,2.3,-1.6],
    [s.x0,.9,7,s.door.x0,3.6,7.1],[s.door.x1,.9,7,s.x1,3.6,7.1],[s.x0,.9,s.z1-.1,s.x1,3.6,s.z1],[s.x0,.9,7,s.x0+.1,3.6,s.z1],[s.x1-.1,.9,7,s.x1,3.6,s.z1],
    [c.x0,1.1,c.z0,c.x1,3.3,c.z0+.1],[c.x0,1.1,c.z0,c.x0+.1,3.3,c.z1],[c.x1-.1,1.1,c.z0,c.x1,3.3,c.z1],[c.x0,1.1,c.z1-.1,c.door.x0,3.3,c.z1],[c.door.x1,1.1,c.z1-.1,c.x1,3.3,c.z1],
    [c.x0-.2,0,c.z0,engine.x1+.2,1,c.z1],
    [cab.x1,1,cab.z0,engine.x1,3.3,cab.z1],[cab.x0,1,cab.z0,cab.x0+.1,3.3,cab.z1],[cab.x0,1,cab.z0,cab.x1,3.3,cab.z0+.1],[cab.x0,1,cab.z1-.1,cab.door.x0,3.3,cab.z1],[cab.door.x1,1,cab.z1-.1,cab.x1,3.3,cab.z1]],
  rails:[[-12,-6.5,-9.2,-6.4,2.4],[-7.8,-6.5,12,-6.4,2.4],[-3,-14.4,6,-14.3,4.8],[7.4,-14.4,13,-14.3,4.8]],
  // Every spot must be reachable on foot from the start (place-test.js). [x,z,y]
  spots:[[0,14,0],[0,5,.9],[-13,3.6,.4],[13,5,.9],[8,9.5,.9],[-3,1.8,1.1],[4.6,1.8,1.1],[-15,0,0],[15,0,0],[0,-8,2.4],[-11,-8,2.4],[5,-15.5,4.8],[-2,-16,4.8],[12,-16,4.8]],
  exit:{zone:[-4,17.6,4,19.2,0]}
}
