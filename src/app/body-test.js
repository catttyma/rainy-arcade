// Checks of the camera's body motion, part of uitest in every place.
import {createBody} from './body.js'
export function bodyChecks(check){
  const run=(fps,setup,seconds=2)=>{const b=createBody(),m={vx:0,vz:0,lostX:0,lostZ:0},dt=1/fps,log=[];for(let i=0;i<seconds*fps;i++){const o=setup(m,i,dt)||{};b.update(dt,m,o.knock,0,o.phase||0,o.fast||0,o.pace||0,o.gain??1);m.lostX=m.lostZ=0;log.push({f:b.f,r:b.r,u:b.u,pitch:b.pitch,roll:b.roll,jolt:b.jolt})}return log}
  const top=(l,k)=>Math.max(...l.map(o=>Math.abs(o[k]))),turns=(l,k)=>{let n=0;for(let i=1;i<l.length;i++)if(l[i][k]*l[i-1][k]<0)n++;return n}
  const wall=v=>(m,i)=>{m.vz=0;if(i===1)m.lostZ=-v;if(i>1)m.lostZ=-v*.2}
  const slow=run(60,wall(1.8)),hard=run(60,wall(4)),end=hard.slice(-20)
  check('walking into a wall throws the head forward',top(slow,'f')>.008&&slow.reduce((a,o)=>Math.abs(o.f)>Math.abs(a)?o.f:a,0)>0&&top(slow,'pitch')>.004,JSON.stringify([top(slow,'f'),top(slow,'pitch')]))
  check('running into it is stronger, within bounds',top(hard,'f')>top(slow,'f')*1.4&&top(hard,'f')<.071&&top(hard,'pitch')<.056,JSON.stringify([top(hard,'f'),top(hard,'pitch')]))
  check('it swings back and comes to rest',turns(hard,'f')>=2&&top(end,'f')<.0015&&top(end,'pitch')<.0015,top(end,'f'))
  check('one jolt per arrival, not one per frame',hard.filter(o=>o.jolt>.05).length===1)
  const a=run(30,wall(4)),c=run(144,wall(4));check('the same at 30 and 144 frames',Math.abs(top(a,'f')-top(c,'f'))<.012,[top(a,'f'),top(c,'f')].join())
  const kick=J=>run(60,(m,i)=>({knock:i===1?{x:0,z:J}:null}));const tin=kick(.3),crate=kick(20)
  check('a tin is felt, a crate more',top(tin,'f')>.0008&&top(crate,'f')>top(tin,'f')*3&&top(crate,'f')<.07,[top(tin,'f'),top(crate,'f')].join())
  const side=run(60,(m,i)=>{if(i===1)m.lostX=2});check('a blow from the side tilts',top(side,'roll')>.008&&top(side,'roll')<.051,top(side,'roll'))
  const walk=(fast,pace,gain)=>run(60,(m,i,dt)=>({phase:i*dt*(fast?3.3:2.4),fast,pace,gain}),4).slice(120),w=walk(0,1,1),r=walk(1,1,1)
  check('steps carry the head',top(w,'u')>.015&&top(w,'u')<.03&&top(r,'u')>top(w,'u')&&top(r,'u')<.06&&top(w,'roll')<.006,[top(w,'u'),top(r,'u'),top(w,'roll')].join())
  check('off means still',['f','r','u','pitch','roll'].every(k=>top(walk(1,1,0),k)<1e-9&&top(run(60,(m,i)=>{if(i===1)m.lostZ=-4;return{gain:0}}),k)<1e-9))
}
