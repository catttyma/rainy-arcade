// Reads figures carved in Blender (tools/blender/*.py -> models/*.bin). Attributes: position, normal, uv (zero), shade (dimming of hollows,
// one number) and, for painted figures, tint (linear colour, takes the place of the material's). engine/bake.js understands shade and tint;
// a mesh that moves (not baked) must multiply them in its own material.
import * as T from 'three/webgpu'
async function load(name){
  const a=await fetch(new URL('../../models/'+name+'.bin',import.meta.url));if(!a.ok)throw Error('model '+name+' '+a.status)
  const b=await a.arrayBuffer(),d=new DataView(b),painted=d.getUint8(3)===67,n=d.getUint32(4,true),t=d.getUint32(8,true),box=new Float32Array(b,12,6)
  const q=new Uint16Array(b,36,n*3),at=36+n*6+(n&1)*2,s=new Int8Array(b,at,n*4),u=new Uint8Array(b,at,n*(painted?8:4)),pos=new Float32Array(n*3),nor=new Float32Array(n*3),dim=new Float32Array(n)
  for(let i=0;i<n;i++){for(let k=0;k<3;k++){pos[i*3+k]=box[k]+q[i*3+k]/65535*box[k+3];nor[i*3+k]=s[i*4+k]/127}dim[i]=u[i*4+3]/255}
  const g=new T.BufferGeometry(),set=(k,v,m)=>g.setAttribute(k,new T.BufferAttribute(v,m));set('position',pos,3);set('normal',nor,3);set('uv',new Float32Array(n*2),2);set('shade',dim,1)
  if(painted){const c=new Float32Array(n*3);for(let i=0;i<n;i++)for(let k=0;k<3;k++)c[i*3+k]=(u[(n+i)*4+k]/255)**2;set('tint',c,3)}
  g.setIndex(new T.BufferAttribute(new Uint16Array(b,at+n*(painted?8:4),t*3),1));return g
}
// const {cat,bell}=await loadCarved(['cat','bell'])  Call it at the top of a module that only its place imports: it loads while others build.
export const loadCarved=async names=>Object.fromEntries(await Promise.all(names.map(async k=>[k,await load(k)])))
