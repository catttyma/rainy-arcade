// Pigeons. Two bodies, one draw each: standing (head and neck move on their own) and flying (each wing bends at the shoulder and at
// the wrist). Everything about one bird is a few numbers per instance; the vertex shader does the anatomy.
import * as T from 'three/webgpu'
import {Fn,abs,attribute,cos,float,frontFacing,max,min,mix,normalGeometry,normalize,positionGeometry,select,sign,sin,smoothstep,step,transformNormalToView,vec3} from 'three/tsl'
import {model} from './roofs-carved.js'

const clip=t=>t<0?0:t>1?1:t
// One geometry of Blender figures with colour and weight per vertex. Weight in tint.w: 0 body, 1 wing, 2..3 neck to head.
function bird(list){
  let n=0,m=0;for(const [g] of list){n+=g.attributes.position.count;m+=g.index.count}
  const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*4),I=new Uint32Array(m);let v=0,w=0
  for(const [g,side,weigh] of list){const p=g.attributes.position.array,q=g.attributes.normal.array,c=g.attributes.tint.array,s=g.attributes.shade.array,l=s.length,x=g.index.array
    for(let i=0;i<l;i++){const o=(v+i)*3,k=(v+i)*4;for(let e=0;e<3;e++){P[o+e]=p[i*3+e]*(e?1:side);N[o+e]=q[i*3+e]*(e?1:side);C[k+e]=c[i*3+e]*(c[i*3]>.4?1:s[i])}C[k+3]=weigh(p[i*3],p[i*3+1],p[i*3+2])}
    for(let i=0;i<x.length;i+=3){I[w++]=x[i]+v;I[w++]=x[i+(side<0?2:1)]+v;I[w++]=x[i+(side<0?1:2)]+v}v+=l}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('tint',new T.BufferAttribute(C,4));g.setIndex(new T.BufferAttribute(I,1));return g
}
const flying=()=>bird([[model('pigeon-fly'),1,()=>0],[model('pigeon-wing'),1,()=>1],[model('pigeon-wing'),-1,()=>1]])
// The neck begins above the shoulders in front of the wings; from there the weight grows without a step.
const standing=()=>bird([[model('pigeon'),1,(x,y,z)=>{const k=clip((y-.146-Math.max(0,z+.05)*1.1)/.058)*clip((-.012-z)/.022);return k>0?2+k:0}]]) // feet at the origin, looking to -Z

const rot=(v,e)=>{ // yaw about y after pitch about x after roll about z
  const cz=cos(e.z),sz=sin(e.z),cx=cos(e.y),sx=sin(e.y),cy=cos(e.x),sy=sin(e.x),a=vec3(v.x.mul(cz).sub(v.y.mul(sz)),v.x.mul(sz).add(v.y.mul(cz)),v.z),b=vec3(a.x,a.y.mul(cx).sub(a.z.mul(sx)),a.y.mul(sx).add(a.z.mul(cx)));return vec3(b.x.mul(cy).add(b.z.mul(sy)),b.y,b.z.mul(cy).sub(b.x.mul(sy)))}
// Feather colours: blue bar, chequered dark, red, white, pied.
const coats=[[1,1,1],[.95,.97,1],[.55,.56,.60],[2.1,1.15,.75],[3.6,3.3,2.9],[1.05,1.05,1.08],[.72,.72,.76]]
function herd(ctx,geo,n,flies){
  const g=new T.InstancedBufferGeometry();g.index=geo.index;for(const k of['position','normal','tint'])g.setAttribute(k,geo.attributes[k])
  const data={};for(const [k,s] of[['site',4],['turn',3],['act',3],['coat',3]]){const a=new T.InstancedBufferAttribute(new Float32Array(n*s),s);a.setUsage(T.DynamicDrawUsage);g.setAttribute(k,data[k]=a)}
  for(let i=0;i<n;i++)data.coat.setXYZ(i,...coats[(i*5+(i/7|0))%coats.length]);g.instanceCount=n
  const m=new T.MeshStandardNodeMaterial({roughness:.62,side:T.DoubleSide}),site=attribute('site','vec4'),turn=attribute('turn','vec3'),act=attribute('act','vec3'),w=attribute('tint','vec4').w,N=vec3().toVarying('vBirdN'+flies)
  m.positionNode=Fn(()=>{
    const p=positionGeometry.toVar(),n=normalGeometry.toVar()
    if(flies){ // act: shoulder angle, wrist angle, how far the hand is swept back
      const L=.125,sh=.02,s=sign(p.x),u=abs(p.x).sub(sh),i=min(u,L),o=max(u.sub(L),0),A=act.x,B=act.x.add(act.y)
      const q=vec3(s.mul(cos(A).mul(i).add(cos(B).mul(o)).add(sh)),p.y.add(sin(A).mul(i)).add(sin(B).mul(o)),p.z.add(o.mul(act.z)));p.assign(mix(p,q,step(.5,w)))
      const g=mix(A,B,smoothstep(-.02,.02,u.sub(L))).mul(s).mul(step(.5,w)),c=cos(g),d=sin(g);n.assign(vec3(n.x.mul(c).sub(n.y.mul(d)),n.x.mul(d).add(n.y.mul(c)),n.z))
    }else{ // act: head forward, head turned, head drawn in for sleep
      const k=smoothstep(2,3,w).mul(step(1.5,w)).toVar(),c=cos(act.y.mul(k)),s=sin(act.y.mul(k)),z=p.z.add(.083);const q=vec3(p.x.mul(c).add(z.mul(s)),p.y.sub(act.z.mul(k).mul(.032)).sub(max(act.x.sub(1),0).mul(k).mul(.19)),z.mul(c).sub(p.x.mul(s)).sub(.083).sub(min(act.x,1).mul(k).mul(.022)).add(act.z.mul(k).mul(.018)).sub(max(act.x.sub(1),0).mul(k).mul(.05)));p.assign(q)
    }
    N.assign(rot(n,turn));return rot(p,turn).mul(site.w).add(site.xyz)
  })()
  m.normalNode=normalize(transformNormalToView(N)).mul(select(frontFacing,float(1),float(-1)));m.colorNode=attribute('tint','vec4').rgb.mul(attribute('coat','vec3').mul(step(attribute('tint','vec4').r,.4)).add(step(.4,attribute('tint','vec4').r))).min(.8)
  const o=new T.Mesh(g,m);o.frustumCulled=false;o.castShadow=false;o.receiveShadow=true;o.matrixAutoUpdate=false;o.userData.noReflect=true;o.name=flies?'pigeons flying':'pigeons standing';ctx.scene.add(o)
  // Only the birds that are out are sent: each keeps its numbers here and flush() writes them without gaps. One slot always stays, far below.
  const {site:S,turn:R,act:P,coat:H}=data,keep=new Float32Array(n*10),out=new Uint8Array(n),hue=H.array.slice()
  const flush=()=>{let k=0;for(let i=0;i<n;i++)if(out[i]){const q=i*10;S.setXYZW(k,keep[q],keep[q+1],keep[q+2],keep[q+3]);R.setXYZ(k,keep[q+4],keep[q+5],keep[q+6]);P.setXYZ(k,keep[q+7],keep[q+8],keep[q+9]);H.setXYZ(k,hue[i*3],hue[i*3+1],hue[i*3+2]);k++}
    if(!k)S.setXYZW(k++,0,-60,0,0);g.instanceCount=k;S.needsUpdate=R.needsUpdate=P.needsUpdate=H.needsUpdate=true}
  flush();return{n,set(i,x,y,z,yaw,pitch,roll,a,b,c,s=1.08){const q=i*10;out[i]=1;keep[q]=x;keep[q+1]=y;keep[q+2]=z;keep[q+3]=s;keep[q+4]=yaw;keep[q+5]=pitch;keep[q+6]=roll;keep[q+7]=a;keep[q+8]=b;keep[q+9]=c},hide(i){out[i]=0},flush}
}
export const pigeons=(ctx,n)=>({stand:herd(ctx,standing(),n.stand,0),fly:herd(ctx,flying(),n.fly,1)})
