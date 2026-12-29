// Physics checks for both places, driven without DOM or pictures: run by ui-test.js and tea-test.js with ?uitest=1.
import {kind} from './things-shapes.js'
export function physicsChecks(check,{world,shared,era,walker,spots,later}){
  const w=world(),ph=w.physics,set=shared.things?.[era],lines=[];if(!set){check('physics: things exist',false);return''}
  const {items}=set,was={walker:shared.walker,audio:shared.audio},heard=[];shared.audio={knock:(k,s)=>heard.push([k,s]),use(){}}
  let t=1e3;const D=1/60,m=walker();shared.walker=m
  const step=(x=0,z=0,pace=0)=>{t+=D;m.step(D,x,z,pace,later);ph.update(t,D,m);set.tick(t,D)},run=(s,f)=>{for(let i=0;i<s*60;i++){step();if(f?.())return}}
  const far=()=>m.place(...spots.away),dist=b=>Math.hypot(b.x-b.x0,b.z-b.z0),of=k=>items.find(b=>b.name===k),still=b=>b.h.rb.isSleeping()
  const reset=()=>{far();set.reset();step()}
  // At rest: nothing wakes, and what is woken stays where it was put.
  reset();run(3);const awake=items.filter(b=>!b.drift&&!still(b));check('physics: asleep when untouched',!awake.length,awake.map(b=>{const l=[];for(let i=0;i<b.h.rb.numColliders();i++)ph.world.contactPairsWith(b.h.rb.collider(i),c=>{const q=c.parent(),p=c.translation(),o=items.find(e=>e.h.rb.handle===q?.handle);l.push(o?o.name:[p.x,p.y,p.z].map(v=>v.toFixed(2))+' '+JSON.stringify(c.halfExtents?.()||0))});return b.name+' touches '+l.join(' & ')}).join())
  for(const b of items)if(!b.drift)b.h.rb.wakeUp();for(let i=0;i<300;i++)step()
  const slid=items.filter(b=>!b.drift&&(dist(b)>.03||b.tilt>.05||Math.abs(b.h.pos.y-b.pos[1])>.02));check('physics: start poses are at rest',!slid.length,slid.map(b=>`${b.name}#${b.i} ${b.pos.map(v=>v.toFixed(3))},${b.q.map(v=>v.toFixed(3))} tilt ${b.tilt.toFixed(3)} -> ${[...b.h.pos,...b.h.quat].map(v=>+v.toFixed(3))}`).join(' | '))
  const restless=items.filter(b=>!b.drift&&!still(b));check('physics: they fall asleep again',!restless.length,restless.map(b=>`${b.name}#${b.i} v ${Math.hypot(...Object.values(b.h.rb.linvel())).toFixed(3)}`).join())
  // Pushed at a walk and at a run, by hand from one open spot.
  let open=spots.open;if(!open){const g=(x,z)=>{for(let k=0;k<26;k++)for(const s of [-.4,0,.4])if(!m.free(x+s,z+1.6-k*.25))return 0;return Math.min(...items.map(b=>Math.hypot(b.x0-x,b.z0-z+1.5)))};let best=0;for(let z=38;z>-34;z--)for(const x of [-1,0,1]){const v=g(x,z);if(v>best){best=v;open=[x,z]}}}
  const [cx,cz,cy=0]=open,put=(b,dz=0,o={})=>{const r=b.h.rb;reset();r.setTranslation({x:cx+(o.dx||0),y:cy+b.pos[1]-(b.base??b.pos[1])+(o.y??0),z:cz+dz},true);r.setRotation({x:0,y:o.yaw||0,z:0,w:Math.sqrt(1-(o.yaw||0)**2)},true);b.h.pos.copy(r.translation());b.h.quat.copy(r.rotation())}
  lines.push('open '+open)
  const kicked=new Set();for(const name of spots.kick){const b=of(name);if(!b)continue;kicked.add(name)
    for(const pace of [1.8,4]){
      put(b,0,{y:.004});m.place(cx,cz+1.4,cy);let top=0,high=0;run(.3);const z0=b.h.pos.z,x0=b.h.pos.x,y0=b.h.pos.y
      for(let i=0;i<60*2.2/pace*(m.wade>.5?2:1);i++){step(.04,-1,pace);const v=b.h.rb.linvel();top=Math.max(top,Math.hypot(v.x,v.y,v.z));high=Math.max(high,b.h.pos.y-y0)}
      let end=0;run(9,()=>{high=Math.max(high,b.h.pos.y-y0);return still(b)||(end+=D)>8.9});const d=Math.hypot(b.h.pos.x-x0,b.h.pos.z-z0),low=b.h.pos.y
      lines.push(`${name}@${pace} ${d.toFixed(2)}m top ${top.toFixed(1)}m/s up ${high.toFixed(2)} tilt ${(b.tilt*57.3).toFixed(0)} v ${still(b)?0:Object.values({...b.h.rb.linvel()}).map(v=>v.toFixed(3))+'/'+Object.values({...b.h.rb.angvel()}).map(v=>v.toFixed(3))} rest ${end.toFixed(1)}s`)
      check(`physics: ${name} pushed at ${pace}`,d>.15&&d<(b.k.r<.08?9:4.2)&&top<pace*1.5+1&&high<.75&&still(b)&&low>cy-.06,lines.at(-1))
    }}
  check('physics: knocks are heard',heard.length>2&&heard.every(h=>h[1]>0&&h[1]<=3),JSON.stringify(heard.slice(0,8)));lines.push('knocks '+heard.length+' max '+Math.max(...heard.map(h=>h[1])).toFixed(2))
  // Wedged against a wall: the walker is held, nothing goes through it, and he gets past in the end.
  if(spots.wall){const [x,z,dx,dz,y=0]=spots.wall,b=of(spots.kick[0]);put(b);b.h.rb.setTranslation({x,y:y+.01,z},true);m.place(x-dx*1.1,z-dz*1.1,y);let through=0,closest=9
    for(let i=0;i<40;i++){step(dx,dz,1.8);if(i>25)closest=Math.min(closest,Math.hypot(m.x-b.h.pos.x,m.z-b.h.pos.z));through=Math.max(through,(b.h.pos.x-x)*dx+(b.h.pos.z-z)*dz)}
    check('physics: held by a wedged thing',closest>.2&&through<spots.gap,`closest ${closest.toFixed(2)} pushed ${through.toFixed(2)} stuck ${ph.stuck.toFixed(2)}`)
    for(let i=0;i<150;i++)step(dx,dz,1.8);check('physics: steps over it in the end',(m.x-x)*dx+(m.z-z)*dz>-.35,`${m.x.toFixed(2)},${m.z.toFixed(2)}`)}
  // Everything stirred up at random, twice: nothing leaves the world or sinks into the ground.
  reset();let seed=5;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;let cost=0,n=0,worst=0
  for(let k=0;k<2;k++){for(const b of items){const q=b.k.mass;b.h.rb.applyImpulse({x:(rnd()-.5)*5*q,y:rnd()*2.4*q,z:(rnd()-.5)*5*q},true)}for(let i=0;i<240;i++){const c=performance.now();step();const e=performance.now()-c;cost+=e;n++;worst=Math.max(worst,e)}}
  lines.push(`all awake ${(cost/n).toFixed(2)}ms worst ${worst.toFixed(1)}`);const gone=items.filter(b=>!spots.inside(b.h.pos));check('physics: nothing leaves the world',!gone.length,gone.map(b=>`${b.name} ${[...b.h.pos].map(v=>v.toFixed(2))}`).join(' | '))
  // What did leave comes home.
  {const b=items[0];b.h.rb.setTranslation({x:b.x0,y:-9,z:b.z0},true);far();run(2.5);check('physics: lost things come home',dist(b)<.05&&b.h.pos.y>-1,[...b.h.pos].join())}
  // Afloat: at the surface, slow, and driven aside by the wake.
  const afloat=items.filter(b=>b.drift);if(afloat.length){reset();const b=afloat[0];m.place(b.x0+2.5,b.z0+2.5);let lo=9,hi=-9,v=0
    for(let i=0;i<60*20;i++){step();if(i>120)for(const f of afloat){lo=Math.min(lo,f.h.pos.y);hi=Math.max(hi,f.h.pos.y);const q=f.h.rb.linvel();v=Math.max(v,Math.hypot(q.x,q.z))}}
    lines.push(`afloat y ${lo.toFixed(3)}..${hi.toFixed(3)} v ${v.toFixed(3)} (${afloat.map(b=>b.h.pos.y.toFixed(3))})`);check('physics: floaters stay at the surface',lo>.12&&hi<.26&&v<.12,lines.at(-1))
    const x0=b.h.pos.x,z0=b.h.pos.z;m.place(x0+.45,z0+1.5);for(let i=0;i<80;i++)step(0,-1,1.8);run(1.5);const d=Math.hypot(b.h.pos.x-x0,b.h.pos.z-z0);lines.push(`wake moves it ${d.toFixed(2)}m`);check('physics: the wake moves a floater',d>.05&&d<2.5,d)}
  // Quiet cost.
  reset();far();run(1);let c=performance.now();for(let i=0;i<600;i++)step();lines.push(`quiet ${((performance.now()-c)/600).toFixed(3)}ms`)
  spots.more?.({step,run,m,check,items,ph,lines});reset();shared.walker=was.walker;shared.audio=was.audio
  return 'physics '+lines.join(' | ')
}
