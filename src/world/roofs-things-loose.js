// Loose things of the roofs: real bodies one can kick or push. Kinds of this place first, then who stands where.
import {box,ball,mesh,paint,rod} from '../kit.js'
import {addKinds,drum,hull,post,ring,wall} from './things-shapes.js'
import {lathe,proto,slab,surf,TAU} from './props_lib.js'
import {roof} from './roofs-plan.js'
import * as T from 'three/webgpu'
const A=0,B=roof.b.y,C=roof.c.y,D=roof.d.y,L=Math.PI/2
addKinds({
  roofsBrick:later=>({geo:proto(g=>slab(g,paint(later?0x7a5646:0x94472f,.92,0,{finish:'stone'}),0,.03,0,.215,.06,.1,.005)),shapes:[{box:[.107,.03,.05],at:[0,.03,0]}],mass:2.3,friction:.7,bounce:.04,sound:'stone',r:.12}),
  roofsFoam:later=>({geo:proto(g=>{const m=paint(later?0xa9a48e:0xdcddd6,.92),q=paint(later?0x84806a:0xb9bab3,.95);box(g,m,0,.015,0,.56,.03,.42);for(const s of [-1,1]){slab(g,m,0,.14,s*.195,.56,.28,.035,.008);slab(g,m,s*.2625,.14,0,.035,.28,.36,.008);box(g,q,s*.281,.2,0,.004,.05,.12)}}),shapes:[{box:[.28,.015,.21],at:[0,.015,0],mass:.12},...[-1,1].flatMap(s=>[{box:[.28,.14,.0175],at:[0,.14,s*.195],mass:.09},{box:[.0175,.14,.18],at:[s*.2625,.14,0],mass:.07}])],mass:.44,friction:.6,bounce:.12,area:.05,sound:'carton',r:.33}),
  roofsTyre:later=>{const m=paint(later?0x34342f:0x1b1b1c,.88),R=.235,w=.07;return{geo:proto(g=>{mesh(g,new T.TorusGeometry(R,w,12,34),m,0,w,0,L);for(let i=0;i<26;i++){const a=i/26*TAU;box(g,m,Math.cos(a)*(R+w-.003),w,Math.sin(a)*(R+w-.003),.012,.085,.03,0,-a,.15)}}),shapes:wall(12,R+w-.012,R+w-.012,.004,w*2-.004,w*1.6,6.5),mass:6.5,friction:.85,bounce:.3,sound:'cone',r:.32}},
  roofsBucket:later=>{const m=paint(later?0x7b7a72:0x3f7ca6,later?.92:.5),iron=paint(later?0x6b4a35:0xa7adad,.5,.5);return{geo:proto(g=>{mesh(g,surf((u,v)=>{const a=u*TAU,k=.105+.035*v;return[Math.cos(a)*k,.004+v*.25,Math.sin(a)*k]},26,3,{two:true,raw:true}),m);mesh(g,lathe([[0,.004],[.105,.004],[.107,0],[.108,.012],[0,.012]],24),m);for(const [y,k] of [[.254,.141],[.215,.137]])mesh(g,new T.TorusGeometry(k,.0055,6,28),m,0,y,0,L);for(let i=0;i<9;i++){const a=i/9*Math.PI,b=(i+1)/9*Math.PI,P=t=>[Math.cos(t)*.14,.235+Math.sin(t)*.045,Math.sin(t)*.136];rod(g,iron,...P(a),...P(b),.0028,5)}}),shapes:[drum(.106,0,.012,.18),...wall(10,.108,.143,0,.256,.01,.5)],mass:.68,friction:.45,bounce:.18,area:.04,sound:'crate',r:.16}},
  roofsChair:later=>{const m=paint(later?0x8f9084:0x3b6f8e,later?.9:.5);return{geo:proto(g=>{mesh(g,surf((u,v)=>[(u-.5)*.42,.43-.018*Math.sin(u*3.14)*Math.sin(v*3.14),(v-.5)*.42],8,8,{two:true,raw:true}),m);mesh(g,surf((u,v)=>[(u-.5)*(.42-.05*v),.47+v*.36,-.2-.09*v-.04*(1-(2*u-1)**2)],10,7,{two:true,raw:true}),m);for(const a of [-1,1]){for(const b of [-1,1])rod(g,m,a*.19,.43,b*.19,a*.225,0,b*.23,.019,8);rod(g,m,a*.2,.43,-.2,a*.185,.83,-.285,.015,7);rod(g,m,a*.21,.43,.19,a*.21,.43,-.2,.012,7);rod(g,m,a*.215,.2,.21,a*.215,.2,-.21,.01,6)}rod(g,m,-.185,.83,-.285,.185,.83,-.285,.014,7)}),shapes:[{box:[.21,.015,.21],at:[0,.425,0],mass:1.1},{box:[.2,.2,.014],at:[0,.64,-.245],mass:.55},...[-1,1].flatMap(a=>[-1,1].map(b=>post([a*.225,0,b*.23],[a*.19,.41,b*.19],.017,.2)))],mass:2.45,friction:.45,bounce:.15,area:.12,sound:'stool',r:.32}},
  roofsPeg:later=>({geo:proto(g=>{const m=paint(later?0x9c9482:0xe0a53a,.7);for(const s of [-1,1])box(g,m,0,.006,s*.005,.075,.011,.007,0,s*.06,0);ball(g,paint(0x8d9191,.4,.6),.012,.007,0,.006,.005,.008)}),shapes:[{box:[.037,.006,.01],at:[0,.006,0]}],mass:.03,friction:.6,bounce:.1,sound:'bamboo',low:true,r:.04})
})
const at=(y,l)=>l.map(([kind,x,z,turn=0,on=0,lie=0])=>({kind,x,z,y:y+on,turn:[lie?L:0,turn,0]}))
export const loose=later=>later?[
  ...at(A,[['stool',-2.35,15.5,.4,0,1],['roofsChair',-4.4,15.4,2.2],['roofsTyre',-10.7,10.9],['crate',-1.75,12.3,1.4],['roofsBucket',-8.0,15.2,0,0,1],['tin',-2.5,16.7],['tin',-4.0,16.5,1,0,1],['plank0',-4.2,7.0,.5],['stone1',-2.0,8.0,1],['stone2',-2.3,7.7,2]]),
  ...at(B,[['roofsFoam',7.2,13.4,.3],['roofsBucket',2.3,12.4,1],['roofsBrick',7.4,9.4,.6],['roofsBrick',7.65,9.6,1.9],['pot',2.5,7.4,1]]),
  ...at(C,[['basket',-9.3,-3.2,1],['blueStool',-1.6,-1.5,2,0,1],['stone3',-1.4,-6.6,1],['plank1',-8.8,-5.3,1.1]]),
  ...at(roof.e.y,[['stone0',4.0,-3.0,.4],['stone2',3.6,-2.8,2]]),
  ...at(D,[['roofsTyre',5.4,-13.1],['redCrate',7.1,-15.2,.5],['woodStool',-2.4,-15.3,1],['tin',-.9,-16.4,0,0,1],['roofsBrick',1.4,-15.4,.4]])
]:[
  ...at(A,[['stool',-2.45,15.5,.4],['blueStool',-3.6,16.75,1.1],['roofsChair',-4.4,15.4,1.9],['crate',-1.65,12.3,1.55],['redCrate',-1.65,12.3,1.6,.27],['bottle',-1.6,12.8,0],['brownBottle',-1.75,12.95,2],['can',-2.35,16.5,1],['roofsTyre',-10.7,10.9],['roofsBucket',-7.95,15.2,1],['carton',-7.9,16.3,1.4]]),
  ...at(B,[['roofsFoam',7.2,13.3,.2],['roofsFoam',7.22,13.32,.32,.285],['roofsBucket',2.3,12.4,.5],['roofsBrick',7.4,9.4,.6],['roofsBrick',7.65,9.6,1.9],['pot',2.5,7.4,1],['pot',2.75,7.55,2.4]]),
  ...at(C,[['stool',-1.6,-1.5,2],['roofsPeg',-4.75,-1.3,.5],['roofsPeg',-3.95,-1.75,2.1],['roofsPeg',-5.9,-3.4,1.2],['basket',-9.3,-3.2,1]]),
  ...at(roof.e.y,[['paleBottle',3.7,-2.9,0],['bottle',3.9,-2.8,0]]),
  ...at(D,[['roofsTyre',5.4,-13.1],['redCrate',7.1,-15.2,.5],['woodStool',-2.4,-15.3,1],['can2',-2.1,-15.6,1],['can',-.9,-16.4,.8,0,1]])
]
