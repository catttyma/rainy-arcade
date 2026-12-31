// Ground of the harbour: quay, pier, slip, terrace, tower rock, the stairs between them, dry walls, rock. Numbers: harbor-plan.js.
// harbor-terrain-rock.js: everything natural; `land(x,z)` is the ground outside the built floors.
import * as T from 'three/webgpu'
import {paint} from '../kit.js'
import {Builder} from './buildings-mesh.js'
import {quay,pier,steps,terrace,rock,tower} from './harbor-plan.js'
import {stand} from './harbor-carved.js'
import {backing,dryWall,ground,hash,noise,pave,stone,upright} from './tea-terrain-stone.js'
import {Carvings,boulders,cliffs,coast,heights,land,reef,shore,stair,tetrapods} from './harbor-terrain-rock.js'
export {land,coast}
const set=(l,rough=.88)=>l.map(c=>paint(c,rough,0,{finish:'concrete'})),rest=()=>new Promise(r=>setTimeout(r))
export const greys=later=>({
  wall:set(later?[0x7d7768,0x6f6a5e,0x8a8270,0x67645a,0x80745f]:[0x7f796c,0x6c6a64,0x8d8572,0x5f605e,0x7b6d58]),
  pave:set(later?[0x807a6b,0x746f63,0x8b8371,0x6d695f]:[0x86806f,0x767167,0x928a77,0x6b6963],.8),
  kerb:set(later?[0x8b8575,0x7e796b]:[0x938c7c,0x827d71],.78),
  crete:set(later?[0x9a9484,0x8a8577,0xa39b88]:[0x83817a,0x74736e,0x8d8a80],.9),
  dark:paint(later?0x3d382c:0x211f1c,1,0,{finish:'concrete'}),bed:paint(later?0x5a5440:0x3a3731,.95,0,{finish:'concrete'}),
  iron:paint(later?0x7a4528:0x3a3f41,.6,later?.2:.5,{finish:later?'rust':'plain'}),rubber:paint(later?0x3a3a36:0x17181a,.85),wood:paint(later?0x857b68:0x57473a,.88,0,{finish:'wood'})
})
export async function build(ctx){
  const {later,root}=ctx,t0=performance.now(),B=new Builder(),N=new Builder(),G=new T.Group(),M=greys(later),m=coast(later)
  heights(N,m);await rest();reef(N,m);await rest();top(N,m);let tris=N.flush(G)
  for(const o of G.children){const n=o.geometry.attributes.position.count;o.geometry.setAttribute('shade',new T.BufferAttribute(new Float32Array(n).fill(1),1))}
  for(const f of [[cliffs],[boulders],[shore],[stair]]){const K=new Carvings();for(const g of f)g(K);const g=K.geometry();tris+=g.index.count/3;G.add(new T.Mesh(g,m));await rest()}
  for(const o of [...G.children]){o.castShadow=o.receiveShadow=true;o.name='coast';root.add(o)}await rest()
  floors(B,M,later);await rest();walls(B,M,later);await rest()
  for(const k in steps)flight(B,M,steps[k],k,later)
  tetrapods(root,M.crete,later);iron(B,M,later,root);tris+=B.flush(root)
  ctx.scene.userData.terrain={tris,ms:performance.now()-t0}
}
// Rock with thin turf around the tower.
function top(N,m){
  const s=.35,{x0,x1,z0,z1}=rock,nx=Math.round((x1-x0+.4)/s),nz=Math.round((z1-z0+.3)/s)
  N.surf(m,nx,nz,(u,v)=>{const x=x0-.3+(x1-x0+.4)*u,z=z1-(z1-z0+.3)*v,path=Math.min(1,Math.max(0,Math.min(Math.abs(x+4)-1,Math.hypot(x-tower.x,z-tower.z)-3)));return[x,6.375+noise(x*.9,z*.9,41)*.03*path+noise(x*3,z*3,42)*.012,z]})
  // Gardens on the walled blocks beside the stair, and the ledge above the gully.
  for(const [a,b,c,d,y] of [[-10.1,3.3,-1.35,7.9,3.84],[-14.95,3.3,-12.1,7.9,3.84],[-2.05,-4.1,-1.35,-1.05,3.86]])N.surf(m,Math.ceil((b-a+20)/2.2),8,(u,v)=>{const x=a+(c-a)*u,z=d+(b-d)*v,e=Math.min(1,Math.min(x-a,c-x,z-b,d-z)/.5);return[x,y+e*(.05+noise(x*.8,z*.8,43)*.09),z]})
}
function floors(B,M,later){
  const s=later?1:0
  pave(B,M.pave,M.bed,{x0:quay.x0,x1:quay.x1-.45,z0:quay.z0,z1:quay.z1-.45,y:1.6},{seed:21,kind:'course',size:.86,shift:s})
  pave(B,M.pave,M.bed,{x0:quay.x1-.45,x1:pier.x1-.45,z0:pier.z0+.45,z1:pier.z1-.45,y:1.6},{seed:22,kind:'course',size:.7,shift:s})
  pave(B,M.pave,M.bed,{...terrace,y:4},{seed:23,size:.92,shift:s})
  // The way to the tower and a ring of slabs around it.
  pave(B,M.pave,M.bed,{x0:-4.9,x1:-3.1,z0:-13.2,z1:rock.z1,y:6.4},{seed:24,kind:'course',size:.62,shift:s})
  const F=ground(6.4);for(let i=0;i<22;i++){const a=i/22*6.283,b=(i+1)/22*6.283,P=(t,r)=>[tower.x+Math.cos(t)*r,-(tower.z+Math.sin(t)*r)],o=3.05+hash(i,1,44)*.16;stone(B,M.pave[i*7%M.pave.length],F,[P(b,1.9),P(b,o),P(a,o),P(a,1.9)],{front:-.004-hash(i,2,44)*.01,bev:.012,gap:.008,deep:.1,swell:0,round:.04})}
  // Bed under the kerbs: no light comes up through their joints.
  for(const [a,b,c,d] of [[quay.x1-.5,quay.z0,quay.x1,pier.z0],[quay.x1-.5,pier.z1,quay.x1,quay.z1],[quay.x0,quay.z1-.5,quay.x1-.5,quay.z1],[quay.x1-.5,pier.z0,pier.x1,pier.z0+.5],[quay.x1-.5,pier.z1-.5,pier.x1,pier.z1],[pier.x1-.5,pier.z0,pier.x1,pier.z1]])B.flat(M.bed,a,b,c,d,1.52)
  // Kerb of the quay and the pier: long blocks, worn by ropes. Outside lies to the left when walking from the first point to the second.
  const kerb=(x0,z0,x1,z1,y,seed)=>{const L=Math.hypot(x1-x0,z1-z0),X=(x1-x0)/L,Z=(z1-z0)/L;let a=0,i=0
    while(a<L-.02){let l=1.05+hash(i,seed,45)*.6;if(L-a-l<.5)l=L-a;const p=(u,v)=>[x0+X*u+Z*v,-(z0+Z*u-X*v)],t=later?(hash(i,seed,46)-.5)*.05:0
      if(!(later&&hash(i,seed,47)<.09))stone(B,M.kerb[i%2],ground(y),[p(a,-.05),p(a+l,-.05),p(a+l,.46),p(a,.46)],{front:.022+hash(i,seed,48)*.010,deep:.42,bev:.035,gap:.007,swell:.004,round:.06,ta:t,tb:t*.6})
      a+=l;i++}}
  kerb(quay.x1,quay.z1,quay.x1,pier.z1,1.6,1);kerb(quay.x1,pier.z0,quay.x1,quay.z0,1.6,2);kerb(quay.x0,quay.z1,quay.x1-.46,quay.z1,1.6,3)
  kerb(pier.x1,pier.z0,quay.x1,pier.z0,1.6,4);kerb(quay.x1,pier.z1,pier.x1,pier.z1,1.6,5);kerb(pier.x1,pier.z1-.46,pier.x1,pier.z0+.46,1.6,6)
}
function walls(B,M,later){
  const lost=later?.02:0,put=(x0,z0,x1,z1,y,h,o={})=>{const F=upright(x0,z0,x1,z1,y,o.lean??.03),t=typeof h==='function'?h:()=>h;backing(B,M.dark,F,F.L,o.under?a=>t(a)-o.under:t,()=>0,-.09);dryWall(B,M.wall,F,F.L,{seed:1,kind:'course',row:.44,cap:0,lost,rough:later?1.3:1,joint:.007,...o,top:t})}
  const q=quay,p=pier
  // Under the kerbs, down to the seabed.
  put(q.x0,q.z1-.02,q.x1,q.z1-.02,-1.6,2.98,{seed:31,row:.52});put(q.x1-.02,q.z1,q.x1-.02,p.z1,-1.6,2.98,{seed:32,row:.52,ends:'0'})
  put(q.x1,p.z1-.02,p.x1,p.z1-.02,-1.6,2.98,{seed:33,row:.52,ends:'1'});put(p.x1-.02,p.z1,p.x1-.02,p.z0,-1.6,2.98,{seed:34,row:.52,ends:'01'});put(p.x1,p.z0+.02,.95,p.z0+.02,-1.6,2.98,{seed:35,row:.52,ends:'0'})
  put(q.x1-.02,12,q.x1-.02,8,.2,1.18,{seed:36})
  // Behind the quay: the wall of the terrace garden, broken by the stair.
  put(-10.2,7.98,-.98,7.98,1.5,a=>2.44+noise(a*.6,3,51)*.06,{seed:37,kind:'tail',cap:.15,ends:'01',row:.46});put(-16,7.98,-12,7.98,1.5,2.4,{seed:38,cap:.15,ends:'1'})
  // Cheeks of the stairs.
  const st=steps.terrace;put(st[0],8,st[0],3.2,1.5,2.44,{seed:39,cap:.14,lean:0,rough:.7,ends:'0'});put(st[1],3.2,st[1],8,1.5,2.44,{seed:40,cap:.14,lean:0,rough:.7,ends:'1'})
  const sr=steps.rock;put(sr[0],-4,sr[0],-8.8,3.9,a=>2.44+noise(a,2,52)*.05,{seed:41,lost:0,under:.11,lean:0,rough:.8,cap:.14,ends:'0'});put(sr[1],-8.8,sr[1],-4,3.9,a=>2.44+noise(a,4,52)*.05,{seed:42,lost:0,under:.11,lean:0,rough:.8,cap:.14,ends:'1'})
  // Low walls against the wind: along the garden, the terrace and the edge of the tower rock (these stop the walker).
  const both=(x0,z0,x1,z1,y,h,seed)=>{const L=Math.hypot(x1-x0,z1-z0),nx=-(z1-z0)/L*.16,nz=(x1-x0)/L*.16,H=a=>h+noise(a*.8,seed,53)*.05-(later?Math.max(0,noise(a*.5,seed,54)-.3)*h:0);for(const s of [1,-1]){const a=[x0+nx*s,z0+nz*s,x1+nx*s,z1+nz*s];if(s<0)a.push(...a.splice(0,2));put(a[0],a[1],a[2],a[3],y,s>0?H:t=>H(L-t),{seed:seed+(s>0?0:3),row:.32,cap:s>0?.13:.12,capDeep:s>0?.36:-.2,ends:'01',lean:.02})}}
  both(-15,3.28,-12.1,3.28,3.95,.78,61);both(-10.1,3.28,-2.05,3.28,3.95,.72,62);both(-1.95,3.3,-1.95,-3.9,3.95,.72,63)
  both(-10,-8.72,-4.95,-8.72,6.35,.74,64);both(-3.05,-8.72,4,-8.72,6.35,.7,65);both(4.02,-8.8,4.02,-20,6.35,.78,66)
}
// Whole treads, as the bodies feel them: rises of about .16.
function flight(B,M,[x0,x1,za,zb,ya,yb],name,later){
  const n=Math.round((yb-ya)/.16),d=(zb-za)/n,s=Math.sign(d),w=x1-x0,seed=name.length*31,S=(i,k)=>hash(i,k,seed)
  for(let i=0;i<n;i++){
    const f=-(za+i*d),b=-(za+(i+1)*d)-s*.07,F=ground(ya+(i+1)*(yb-ya)/n),cuts=[0,...(w>1.65?[.3+S(i,1)*.16,.66+S(i,2)*.12]:[.4+S(i,1)*.2]),1]
    for(let k=1;k<cuts.length;k++){
      const a=x0+w*cuts[k-1],c=x0+w*cuts[k],j=(S(i,k+3)-.5)*.02,lo=Math.min(f+j,b),hi=Math.max(f+j,b),t=later?(S(i,k+7)-.5)*.035:0
      stone(B,M.pave[S(i,k+5)*M.pave.length|0],F,[[a,lo],[c,lo],[c,hi],[a,hi]],{front:-.003-S(i,k+9)*.008-(later?S(i,k+8)*.012:0),deep:.24,bev:.024,gap:.005,swell:-.006,round:.05,ta:t,tb:t*.7})
    }
  }
  const lo=Math.min(za,zb),hi=Math.max(za,zb),yl=(za<zb?ya:yb)-.25,yh=(za<zb?yb:ya)-.25
  B.quad(M.dark,[x0,yh,hi],[x1,yh,hi],[x1,yl,lo],[x0,yl,lo])
}
// Iron and rubber along the water: bollards, mooring rings, a ladder, tyres and timber fenders.
export const bollards=[[-1.45,17.6],[-1.45,22.2],[2.6,14.5],[5.2,12.5],[9.9,12.5],[4.2,14.5],[10.6,14.5],[-7.5,22.5]]
function iron(B,M,later,root){
  const rope=paint(later?0x8f866e:0x9a8450,.95)
  // Those that hold a boat have her line laid round the neck, its end left lying; a century later one still wears it.
  bollards.forEach(([x,z],i)=>{const a=(hash(i,1,62)-.5)*.12;stand(root,'bollard',M.iron,x,1.6,z,a,later?{rx:(hash(i,2,62)-.5)*.05,rz:(hash(i,3,62)-.5)*.05}:{});if(later?i===4:i<7)stand(root,'turns',rope,x,1.6,z,[2.2,1.5,.2,2.9,-2.4,.5,-.4][i])})
  const tyre=(x,y,z,ax,tilt=0)=>stand(root,'tyre',M.rubber,x,y,z,ax==='x'?Math.PI/2:0,{rx:tilt,rz:hash(x*9,z*9,63)*6.28})
  const hang=(x,y,z,ax,o)=>{if(later&&hash(x*10,z*10,58)<.3)return;const d=later?-.18:0;tyre(x,y+d,z,ax,later?.1:0);for(const s of [-1,1]){const e=ax==='x'?[[x,y+d+.24,z+s*.08],[x+o*.03,1.5,z+s*.1],[x-o*.3,1.66,z+s*.11]]:[[x+s*.08,y+d+.24,z],[x+s*.1,1.5,z+o*.03],[x+s*.11,1.66,z-o*.3]];B.tube(later?M.wood:M.iron,e,5,.013)}}
  for(const x of [3.4,6.1,8.7,11.4]){hang(x,.92,15.13,'z',1);hang(x+.4,.92,11.87,'z',-1)}
  for(const z of [16.6,18.9,21.6])hang(-.87,.9,z,'x',1)
  // Fender timbers, black to the tide line.
  for(const x of [2.1,4.9,7.5,10.1,12.8])for(const s of [-1,1])B.rbox(M.wood,x+(s>0?.3:0),.25,s>0?15.1:11.9,.2,2.9,.17,later?(hash(x*7,s,59)-.5)*.08:0,0,later?(hash(x*5,s,60)-.5)*.1:0)
  for(const [x,z] of [[-1.16,19.8],[-1.16,16]]){B.box(M.iron,x,1.66,z,.12,.03,.12);B.tube(M.iron,Array.from({length:15},(_,i)=>{const a=i/14*6.283;return[x-.1+Math.cos(a)*.09,1.672+Math.sin(a)*.012,z+Math.sin(a)*.09]}),6,.013)}
  // Ladder at the end of the pier, on the lee side.
  for(const s of [-.2,.2])B.tube(M.iron,[[12.1+s,-1.2,15.12],[12.1+s,1.5,15.12],[12.1+s,1.95,15.1],[12.1+s,2.05,14.98],[12.1+s,1.95,14.86],[12.1+s,1.62,14.84]],7,.02);for(let i=0;i<9;i++)B.rod(M.iron,11.9,-1+i*.29,15.12,12.3,-1+i*.29,15.12,.013,6)
}
