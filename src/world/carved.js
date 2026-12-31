// The carved figures of the temple in the street, and the pictures that some of them wear (colours seen from the front, laid on by x and y).
import * as T from 'three/webgpu'
import {loadCarved} from './carve-load.js'
import {label} from '../kit.js'
const painted=['temple-guard-a','temple-guard-b','temple-ridge','temple-post','temple-brace','temple-figa','temple-figb']
const picture=async k=>{const a=await fetch(new URL('../../models/'+k+'.webp',import.meta.url));if(!a.ok)throw Error('picture '+k+' '+a.status);return createImageBitmap(new Blob([await a.arrayBuffer()],{type:'image/webp'}))}
const [models,...pictures]=await Promise.all([loadCarved(['lion-male','lion-female','column','column-far',...painted,'temple-burner','temple-burner-dragon','temple-burner-name','temple-foot','temple-drum','temple-pedestal','temple-dado-qilin','temple-dado-vase','temple-dado-crane','temple-window','temple-pearl','temple-flower','temple-spray','temple-fruit','temple-knocker','temple-bracket']),...painted.map(picture)])
export const carved=models
for(const k of painted){const g=carved[k];g.computeBoundingBox();const {min,max}=g.boundingBox,p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)-min.x)/(max.x-min.x),(p.getY(i)-min.y)/(max.y-min.y))}
// The picture as a material; a hundred years take most of its colour and some of the paint.
export function coat(name,later,glow=0){
  const im=pictures[painted.indexOf(name)]
  return label(im.width,im.height,(c,w,h)=>{
    c.drawImage(im,0,0);if(!later)return
    const d=c.getImageData(0,0,w,h),a=d.data,bare=[126,112,94]
    for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
      const n=Math.sin(x*.031+Math.sin(y*.023)*2.1)+Math.sin(y*.047+Math.sin(x*.041+1)*1.7)+.6*Math.sin(x*.13+y*.09)+.4*Math.sin(x*.21-y*.17),off=Math.max(0,Math.min(1,(n-1.55)*5))*.8,g=a[i]*.35+a[i+1]*.5+a[i+2]*.15
      for(let k=0;k<3;k++){const v=(a[i+k]*.52+g*.48)*.9+[20,19,13][k];a[i+k]=v+(bare[k]*(.55+g/400)-v)*off}
    }
    c.putImageData(d,0,0)
  },glow)
}
// The same figure in other colours: f([r,g,b] linear) -> [r,g,b].
export function dyed(name,f){
  const g=carved[name],t=g.attributes.tint.array,o=new Float32Array(t.length),n=new T.BufferGeometry(),seen=new Map()
  for(let i=0;i<t.length;i+=3){const k=(t[i]*255|0)<<16|(t[i+1]*255|0)<<8|t[i+2]*255|0;let c=seen.get(k);if(!c)seen.set(k,c=f([t[i],t[i+1],t[i+2]]));o[i]=c[0];o[i+1]=c[1];o[i+2]=c[2]}
  for(const k of ['position','normal','uv','shade'])n.setAttribute(k,g.attributes[k]);n.setAttribute('tint',new T.BufferAttribute(o,3));n.setIndex(g.index);return n
}
// Only the part whose triangles pass keep(x, y, z).
export function broken(name,keep){
  const g=carved[name],p=g.attributes.position,x=g.index.array,o=[];for(let i=0;i<x.length;i+=3)if([0,1,2].every(k=>keep(p.getX(x[i+k]),p.getY(x[i+k]),p.getZ(x[i+k]))))o.push(x[i],x[i+1],x[i+2])
  const n=new T.BufferGeometry();for(const k in g.attributes)n.setAttribute(k,g.attributes[k]);n.setIndex(o);return n
}
