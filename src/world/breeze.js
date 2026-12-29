// Cloth and hanging things that answer the common wind (engine/wind.js): lanterns, rain capes, awning valances, bags.
// Kit meshes are merged like the static ones, but keep the point they hang from.
import * as T from 'three/webgpu'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {attribute,positionLocal,sin,texture,uv,vec3,vertexColor} from 'three/tsl'
import {seconds} from '../engine/shared.js'
import {gustAt,windDir} from '../engine/wind.js'

const p=new T.Vector3()
// Lean about the point it hangs from. swing: x and z that set the rhythm, drop below that point, flexibility.
const blown=()=>{
  const s=attribute('swing','vec4'),at=vec3(s.x,0,s.y),t=seconds,k=s.x.mul(2.3).add(s.y.mul(1.7)),g=gustAt(at)
  const a=g.mul(sin(t.mul(1.7).add(k)).mul(.35).add(.75)).mul(s.w),b=sin(t.mul(1.25).add(k.mul(1.6))).mul(g.add(.15)).mul(.3).mul(s.w)
  return positionLocal.add(vec3(a.mul(windDir[0]).sub(b.mul(windDir[1])),a.mul(a).add(b.mul(b)).mul(.5),a.mul(windDir[1]).add(b.mul(windDir[0]))).mul(s.z))
}
export function breeze(ctx){
  const bins=new Map()
  return{
    // Everything below `group` (in world space after its parents). flex: lean in radians in a full gust. cloth: the lean grows
    // towards the hem and runs along the cloth. top: height it hangs from, by default its highest point.
    // cast false: high and small, so neither its shadow nor its reflection is worth a draw. mirror false: no reflection only.
    add(group,flex,{cloth=false,top=null,cast=true,mirror=cast}={}){
      group.updateWorldMatrix(true,true);const list=[];let y=-1e9,cx=0,cz=0,n=0
      group.traverse(o=>{if(!o.isMesh)return
        const g=o.geometry.clone().applyMatrix4(o.matrixWorld),P=g.attributes.position;if(!g.index)g.setIndex([...Array(P.count).keys()])
        for(const a of Object.keys(g.attributes))if(!['position','normal','uv'].includes(a))g.deleteAttribute(a)
        g.morphAttributes={};g.userData={};for(let i=0;i<P.count;i++){p.fromBufferAttribute(P,i);y=Math.max(y,p.y);cx+=p.x;cz+=p.z;n++}
        list.push([g,o.material])})
      if(!n)return;cx/=n;cz/=n;y=top??y;let low=1e9;for(const [g] of list){g.computeBoundingBox();low=Math.min(low,g.boundingBox.min.y)}
      for(const [g,m] of list){
        const P=g.attributes.position,c=P.count,s=new Float32Array(c*4),col=new Float32Array(c*3),r=new Float32Array(c*3)
        for(let i=0;i<c;i++){const h=Math.max(0,y-P.getY(i));s.set(cloth?[P.getX(i),P.getZ(i),h,flex*h/Math.max(.01,y-low)]:[cx,cz,h,flex],i*4);m.color.toArray(col,i*3);r.set([m.roughness,m.metalness,m.userData.glow||0],i*3)}
        g.setAttribute('swing',new T.BufferAttribute(s,4));g.setAttribute('color',new T.BufferAttribute(col,3));g.setAttribute('pbr',new T.BufferAttribute(r,3))
        const art=m.userData.kind==='label'?m:null,k=(art?.uuid||'paint')+cast+mirror+(cast?Math.floor(cz/30):'');if(!bins.has(k))bins.set(k,{art,cast,mirror,list:[]});bins.get(k).list.push(g)
      }
      group.removeFromParent()
    },
    finish(){for(const {art,cast,mirror,list} of bins.values()){
      const m=new T.MeshStandardNodeMaterial(),r=attribute('pbr','vec3');let c=vertexColor().rgb
      if(art){const t=new T.CanvasTexture(art.userData.canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;c=texture(t,uv()).rgb}
      m.colorNode=c;m.roughnessNode=r.x;m.metalnessNode=r.y;m.emissiveNode=c.mul(r.z);m.positionNode=blown()
      const o=new T.Mesh(mergeGeometries(list),m);o.geometry.computeBoundingSphere();o.geometry.boundingSphere.radius+=.2;o.castShadow=cast;o.receiveShadow=true;o.userData.noReflect=!mirror;o.name='breeze';ctx.scene.add(o)}}
  }
}
