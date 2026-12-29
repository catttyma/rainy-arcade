// Loose things of the street, along the columns and the kerb; the stools and cones of props.js come on top of these.
const A=.15,L=Math.PI/2 // arcade floor; lying
export const street=later=>later?[
  // Adrift: bottles and wood. The flood stands at .22.
  {kind:'bottle',x:.9,z:14.5,y:.195,turn:[L,.5,0],drift:true,free:true},{kind:'paleBottle',x:-1.3,z:2.4,y:.195,turn:[L,2.1,0],drift:true,free:true},{kind:'brownBottle',x:1.7,z:-9,y:.195,turn:[L,3.4,0],drift:true,free:true},{kind:'bottle',x:-5.6,z:20.5,y:.195,turn:[L,1.2,0],drift:true,free:true},
  {kind:'drift0',x:-1.9,z:12.2,y:.213,turn:[0,.7,0],drift:true,free:true},{kind:'drift1',x:2.2,z:-1.2,y:.213,turn:[0,2.3,0],drift:true,free:true},{kind:'plank0',x:-2.3,z:-12.4,y:.221,turn:[0,1.1,0],drift:true,free:true},{kind:'plank1',x:1.1,z:26.3,y:.221,turn:[0,.3,0],drift:true,free:true},
  // Sunk or standing on the ground.
  {kind:'crate',x:4.86,z:13.15,y:A,turn:[0,1.7,0]},{kind:'redCrate',x:-4.86,z:-15.6,y:A,turn:[0,1.45,0]},
  {kind:'stone0',x:3.55,z:18.9,turn:[0,.4,0]},{kind:'stone1',x:3.2,z:19.25,turn:[0,2,0]},{kind:'stone2',x:3.62,z:19.45,turn:[0,3.1,0]},{kind:'stone3',x:-3.45,z:6.2,turn:[0,1.2,0]},{kind:'stone1',x:-3.3,z:5.6,turn:[0,4,0]},
  {kind:'tin',x:4.72,z:15.9,y:A},{kind:'tin',x:4.86,z:16.08,y:A,turn:[0,2,0]},{kind:'tin',x:-4.75,z:12.6,y:A,turn:[L,.8,0]}
]:[
  // Beside the beer crates, the bins and the stall.
  {exact:true,kind:'crate',x:4.76,z:12.85,y:A,turn:[0,1.62,0]},{exact:true,kind:'redCrate',x:4.76,z:12.85,y:A+.27,turn:[0,1.62,0]},{exact:true,kind:'crate',x:-4.8,z:-15.85,y:A,turn:[0,1.48,0]},
  {exact:true,kind:'bottle',x:4.62,z:13.28,y:A,turn:[0,1,0]},{exact:true,kind:'brownBottle',x:4.74,z:13.36,y:A,turn:[0,2.6,0]},{exact:true,kind:'bottle',x:4.9,z:13.3,y:A,turn:[0,4,0]},{exact:true,kind:'brownBottle',x:3.72,z:6.72,turn:[L,.5,0]},
  {exact:true,kind:'can',x:-4.6,z:12.86,y:A,turn:[0,1.2,0]},{exact:true,kind:'can2',x:-4.78,z:12.8,y:A,turn:[0,.3,0]},{exact:true,kind:'can',x:3.68,z:11.8,q:[.69,.327,-.154,.627]},{exact:true,kind:'can2',x:3.36,z:11.74,q:[.236,.582,-.667,.401]},
  {exact:true,kind:'carton',x:4.8,z:8.3,y:A,turn:[0,1.66,0]},{exact:true,kind:'smallCarton',x:4.8,z:8.27,y:A+.27,turn:[0,1.38,0]},
  {exact:true,kind:'umbrella',x:-4.78,z:15.9,y:A,q:[.704,.002,-.12,.7]},
  {exact:true,kind:'pot',x:4.72,z:20.5,y:A,turn:[0,.4,0]},{exact:true,kind:'pot',x:-4.7,z:9.7,y:A,turn:[0,2.4,0]}
]
