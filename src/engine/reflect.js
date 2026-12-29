// One planar mirror per rendered world: the road (y 0) now, the flood (y .22) later.
import * as T from 'three/webgpu'
import {Surface,mirrorLevel,planar,setMirrorView} from './material.js'
import {waterLevel} from './shared.js'
export function createMirror(renderer,scenes){
  const rt=e=>{const t=new T.RenderTarget(4,4,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter});t.texture.name='mirror-'+e;return t}
  const targets={now:rt('now'),later:rt('later')},cam=new T.PerspectiveCamera(),lists={now:null,later:null},plane=new T.Plane(),c4=new T.Vector4(),q4=new T.Vector4(),hidden=[]
  const up=new T.Vector3(0,1,0),pt=new T.Vector3(),nm=new T.Matrix3()
  function list(era){
    const l={swap:[],hide:[],age:0}
    scenes[era].traverse(o=>{if(o.userData.noReflect||o.userData.water||o.material?.userData?.pane)l.hide.push(o);else if(o.isMesh&&o.material instanceof Surface)l.swap.push([o,o.material,o.material.reflection()])})
    return lists[era]=l
  }
  return{targets,
    setSize(w,h){targets.now.setSize(w,h);targets.later.setSize(w,h)},
    refresh(){lists.now=lists.later=null},
    // `job` runs with mirror materials bound (render or compileAsync).
    draw(era,camera,job){
      let l=lists[era];if(!l||++l.age>240)l=list(era)
      const level=era==='now'?0:waterLevel,q=camera.quaternion,p=camera.position
      // Looking up so far that no ground is on screen: nothing would show the mirror.
      const e=camera.matrixWorld.elements,t=Math.tan(camera.fov*Math.PI/360);if(!job&&-e[9]-t*(Math.abs(e[5])+camera.aspect*Math.abs(e[1]))>.02)return
      cam.fov=camera.fov;cam.aspect=camera.aspect;cam.near=camera.near;cam.far=camera.far;cam.coordinateSystem=camera.coordinateSystem;cam.updateProjectionMatrix()
      cam.quaternion.set(-q.x,q.y,-q.z,q.w);cam.position.set(p.x,2*level-p.y,p.z);cam.updateMatrixWorld()
      // Oblique near plane: nothing below the mirror is drawn.
      plane.setFromNormalAndCoplanarPoint(up,pt.set(0,level+.003,0)).applyMatrix4(cam.matrixWorldInverse,nm.getNormalMatrix(cam.matrixWorldInverse))
      const m=cam.projectionMatrix.elements;c4.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant)
      q4.set((Math.sign(c4.x)+m[8])/m[0],(Math.sign(c4.y)+m[9])/m[5],-1,(1+m[10])/m[14]);c4.multiplyScalar(1/c4.dot(q4))
      m[2]=c4.x;m[6]=c4.y;m[10]=c4.z;m[14]=c4.w;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
      hidden.length=0;for(const o of l.hide)if(o.visible){o.visible=false;o.userData.mirrorHidden=true;hidden.push(o)}
      if(!job)for(const [o] of l.swap){const s=o.geometry.boundingSphere;if(o.visible&&s&&Math.abs(s.center.z-p.z)>s.radius+62){o.visible=false;hidden.push(o);continue}
        // Only the front of the index buffer, sorted by forMirror() in bake.js; vertices are what this pass costs.
        const g=o.geometry,u=g.userData,b=g.boundingBox;if(u.far!==undefined)g.setDrawRange(0,Math.max(b.min.z-p.z,p.z-b.max.z)<10?u.near:u.far)}
      for(const s of l.swap)s[0].material=s[2]
      mirrorLevel.value=level;if(!job)renderer.setRenderTarget(targets[era])
      let r;try{r=job?job(scenes[era],cam):renderer.render(scenes[era],cam)}finally{for(const s of l.swap){s[0].material=s[1];s[0].geometry.setDrawRange(0,Infinity)}for(const o of hidden){o.visible=true;o.userData.mirrorHidden=false}}
      if(!job){planar[era].value=targets[era].texture;setMirrorView(era,cam)}
      return r
    }}
}
