// Pigeons. Two bodies, one draw each: standing (head and neck move on their own) and flying (each wing bends at the shoulder and at
// the wrist). Everything about one bird is a few numbers per instance; the vertex shader does the anatomy.
import * as T from 'three/webgpu'
import {Fn,abs,attribute,cos,dFdx,dFdy,max,min,mix,normalGeometry,normalize,positionGeometry,positionView,sign,sin,smoothstep,step,transformNormalToView,vec2,vec3} from 'three/tsl'
import {Mesher,lerp,white} from './nature-parts.js'

const grey=[.095,.112,.145],dark=[.026,.030,.040],pale=[.165,.185,.22],red=[.42,.09,.07],eye=[.75,.22,.03]
const mixc=(a,b,t)=>{t=Math.min(1,Math.max(0,t));return a.map((v,i)=>v+(b[i]-v)*t)}
const neck=(t,x)=>mixc([.020,.095,.060],[.095,.034,.090],.5+.5*Math.sin(t*30+x*60)) // green and violet, side by side
const solid={flute:0,solid:true}
// Weight in tint.w: 0 body, 1 wing, 2..3 neck to head.
function wings(m){ // one surface per side, four rows from the leading to the trailing edge, dark bars across the inner half
  const n=12,span=.325;for(const s of[-1,1]){const o=m.count;for(let i=0;i<=n;i++){const t=i/n,x=t*span,lead=-.045-.045*Math.sin(Math.min(1,t/.45)*1.57)+.15*Math.max(0,t-.45)**1.6*2,chord=lerp(.135,.10,Math.min(1,t/.45))*(1-Math.max(0,t-.72)/.28*.72)
    for(let j=0;j<4;j++){const v=j/3,ragged=j===3&&t>.35?(i%2?.012:-.004):0,c=j===3?(t>.4?dark:pale):v>.3&&t<.5?mixc(grey,dark,.85):mixc(mixc(pale,grey,t*2),dark,(t-.62)*2.2);m.v(s*(x+.02),.012*Math.sin(v*3)*(1-t*.6)+.022,lead+chord*v+ragged,0,1,0,...white,...c,1)}
    if(i)for(let j=0;j<3;j++){const a=o+(i-1)*4+j,b=a+4;m.i.push(a,b,a+1,a+1,b,b+1)}}}
}
function fan(m,z,y,len,w,tilt=0){const o=m.count,n=6;for(let i=0;i<=n;i++){const a=(i/n-.5)*2,x=a*w;for(let j=0;j<3;j++){const v=j/2;m.v(x*(.35+.65*v),y+tilt*v,z+len*v*(1-.12*a*a),0,1,0,...white,...(j===2?dark:mixc(pale,grey,.6)),0)}if(i)for(let j=0;j<2;j++){const p=o+(i-1)*3+j;m.i.push(p,p+3,p+1,p+1,p+3,p+4)}}}
const head=(m,x,y,z,w)=>{m.tube([[x,y-.012,z+.022,.008],[x,y,z+.014,.0195],[x,y+.004,z-.002,.0215],[x,y,z-.016,.015],[x,y-.003,z-.024,.007]],8,()=>[...mixc(grey,dark,.35),w],solid)
  m.tube([[x,y-.003,z-.020,.0062],[x,y-.006,z-.034,.0042],[x,y-.011,z-.043,.0008]],5,()=>[.10,.09,.085,w],solid);m.tube([[x,y+.002,z-.021,.0045],[x,y,z-.028,.0038],[x,y-.002,z-.030,.0005]],5,()=>[.5,.5,.47,w],solid)
  for(const s of[-1,1])m.tube([[x+s*.0165,y+.004,z-.007,.0052],[x+s*.0212,y+.004,z-.0075,.0040],[x+s*.0222,y+.004,z-.0078,.0005]],6,t=>[...(t>.75?[.01,.01,.01]:eye),w],solid)}
const flying=()=>{const m=new Mesher()
  m.tube([[0,.006,.17,.012],[0,.004,.10,.032],[0,0,.03,.050],[0,-.002,-.04,.054],[0,.004,-.09,.043],[0,.012,-.125,.029],[0,.018,-.15,.021]],10,(t,w,x,y)=>[...(t>.72?neck(t,x):t<.25?pale:mixc(grey,pale,y<0?.35:0)),0],solid)
  head(m,0,.020,-.165,0);fan(m,.14,.008,.135,.062);wings(m);return m.geometry()}
const standing=()=>{const m=new Mesher() // feet at the origin, looking to -Z
  m.tube([[0,.088,.135,.010],[0,.098,.085,.032],[0,.112,.035,.050],[0,.130,-.015,.056],[0,.152,-.052,.047],[0,.176,-.072,.033],[0,.200,-.080,.024],[0,.217,-.083,.018]],10,(t,w,x,y)=>[...(t>.60?neck(t,x):y>.12&&t<.4?pale:mixc(grey,pale,.15)),t>.62?2+Math.min(1,(t-.62)/.3):0],solid)
  head(m,0,.226,-.088,3)
  for(const s of[-1,1]){ // folded wing with its two bars, its tip over the tail
    m.tube([[s*.030,.150,-.045,.012],[s*.043,.140,-.012,.027],[s*.043,.126,.040,.030],[s*.032,.110,.095,.020],[s*.014,.094,.170,.004]],8,t=>[...(t>.72?dark:(t>.42&&t<.50)||(t>.58&&t<.66)?dark:mixc(pale,grey,.35)),0],solid)
    m.tube([[s*.020,.075,.004,.011],[s*.021,.045,.002,.0052],[s*.022,.006,.004,.0042]],5,t=>[...(t<.25?grey:red),0],solid)
    for(const a of[-.55,0,.55])m.tube([[s*.022,.005,.003,.0042],[s*.022+Math.sin(a)*.030,.003,-Math.cos(a)*.030,.0022]],4,()=>[...red,0],solid);m.tube([[s*.022,.005,.003,.004],[s*.022,.003,.020,.0018]],4,()=>[...red,0],solid)}
  fan(m,.120,.092,.100,.030,-.022);return m.geometry()}

const rot=(v,e)=>{ // yaw about y after pitch about x after roll about z
  const cz=cos(e.z),sz=sin(e.z),cx=cos(e.y),sx=sin(e.y),cy=cos(e.x),sy=sin(e.x),a=vec3(v.x.mul(cz).sub(v.y.mul(sz)),v.x.mul(sz).add(v.y.mul(cz)),v.z),b=vec3(a.x,a.y.mul(cx).sub(a.z.mul(sx)),a.y.mul(sx).add(a.z.mul(cx)));return vec3(b.x.mul(cy).add(b.z.mul(sy)),b.y,b.z.mul(cy).sub(b.x.mul(sy)))}
// Feather colours: blue bar, chequered dark, red, white, pied.
const coats=[[1,1,1],[.95,.97,1],[.55,.56,.60],[2.1,1.15,.75],[3.6,3.3,2.9],[1.05,1.05,1.08],[.72,.72,.76]]
function herd(ctx,geo,n,flies){
  const g=new T.InstancedBufferGeometry();g.index=geo.index;for(const k of['position','normal','tint'])g.setAttribute(k,geo.attributes[k])
  const data={};for(const [k,s] of[['site',4],['turn',3],['act',3],['coat',3]]){const a=new T.InstancedBufferAttribute(new Float32Array(n*s),s);if(k!=='coat')a.setUsage(T.DynamicDrawUsage);g.setAttribute(k,data[k]=a)}
  for(let i=0;i<n;i++)data.coat.setXYZ(i,...coats[(i*5+(i/7|0))%coats.length]);g.instanceCount=n
  const m=new T.MeshStandardNodeMaterial({roughness:.62,side:T.DoubleSide}),site=attribute('site','vec4'),turn=attribute('turn','vec3'),act=attribute('act','vec3'),w=attribute('tint','vec4').w,N=vec3().toVarying('vBirdN'+flies),W=w.toVarying('vBirdW'+flies)
  m.positionNode=Fn(()=>{
    const p=positionGeometry.toVar()
    if(flies){ // act: shoulder angle, wrist angle, how far the hand is swept back
      const L=.125,sh=.02,s=sign(p.x),u=abs(p.x).sub(sh),i=min(u,L),o=max(u.sub(L),0),A=act.x,B=act.x.add(act.y)
      const q=vec3(s.mul(cos(A).mul(i).add(cos(B).mul(o)).add(sh)),p.y.add(sin(A).mul(i)).add(sin(B).mul(o)),p.z.add(o.mul(act.z)));p.assign(mix(p,q,step(.5,w)))
    }else{ // act: head forward, head turned, head drawn in for sleep
      const k=smoothstep(2,3,w).mul(step(1.5,w)).toVar(),c=cos(act.y.mul(k)),s=sin(act.y.mul(k)),z=p.z.add(.083);const q=vec3(p.x.mul(c).add(z.mul(s)),p.y.sub(act.z.mul(k).mul(.052)).sub(max(act.x.sub(1),0).mul(k).mul(.19)),z.mul(c).sub(p.x.mul(s)).sub(.083).sub(min(act.x,1).mul(k).mul(.022)).add(act.z.mul(k).mul(.030)).sub(max(act.x.sub(1),0).mul(k).mul(.05)));p.assign(q)
    }
    N.assign(rot(normalGeometry,turn));return rot(p,turn).mul(site.w).add(site.xyz)
  })()
  const round=normalize(transformNormalToView(N)),flat=normalize(dFdx(positionView).cross(dFdy(positionView)))
  m.normalNode=flies?normalize(mix(round,flat,step(.5,W))):round;m.colorNode=attribute('tint','vec4').rgb.mul(attribute('coat','vec3').mul(step(attribute('tint','vec4').r,.4)).add(step(.4,attribute('tint','vec4').r))).min(.8)
  const o=new T.Mesh(g,m);o.frustumCulled=false;o.castShadow=false;o.receiveShadow=true;o.matrixAutoUpdate=false;o.userData.noReflect=true;o.name=flies?'pigeons flying':'pigeons standing';ctx.scene.add(o)
  const {site:S,turn:R,act:P}=data
  return{n,set(i,x,y,z,yaw,pitch,roll,a,b,c,s=1.08){S.setXYZW(i,x,y,z,s);R.setXYZ(i,yaw,pitch,roll);P.setXYZ(i,a,b,c)},hide(i){S.setXYZW(i,0,-60,0,0)},flush(){S.needsUpdate=R.needsUpdate=P.needsUpdate=true}}
}
export const pigeons=(ctx,n)=>({stand:herd(ctx,standing(),n.stand,0),fly:herd(ctx,flying(),n.fly,1)})
