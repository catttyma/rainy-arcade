// Renders the real soundscape offline in several situations and reports level, peak and errors.
import {Soundscape} from '../app/audio.js'
const cases={
  road:{x:0,z:8,yaw:0,age:0},arcade:{x:5.7,z:8,yaw:0,age:0},claw:{x:5.7,z:12,yaw:1.57,age:0},
  train:{x:0,z:-40,yaw:0,age:0,train:true},walkWet:{x:0,z:20,yaw:0,age:0,step:'wet'},later:{x:0,z:0,yaw:0,age:1},wade:{x:0,z:0,yaw:0,age:1,step:'water'},soloTrain:{x:0,z:0,yaw:0,age:0,train:true,solo:'train'},soloTune:{x:-5.7,z:3,yaw:0,age:0,solo:'tune'},soloClaw:{x:5.7,z:12,yaw:0,age:0,solo:'claw'},soloWet:{x:0,z:0,yaw:0,age:0,step:'wet',solo:'steps'},soloDry:{x:0,z:0,yaw:0,age:0,step:'dry',solo:'steps'},soloWade:{x:0,z:0,yaw:0,age:1,step:'water',solo:'steps'},
  crossing:{x:0,z:0,yaw:0,age:0,travel:true}
}
export async function run(){
  const out=[]
  const pick=new URLSearchParams(location.search).get('cases')?.split(',')
  for(const [name,c]of Object.entries(cases)){
    if(pick&&!pick.includes(name))continue
    const hz=44100,T=8,o=new OfflineAudioContext(2,hz*T,hz),t0=performance.now(),s=await new Soundscape(o).init(),built=performance.now()-t0
    s.master.gain.setTargetAtTime(.5,0,.3)
    if(c.solo){for(const k of['now','later','rush','steps','hall'])s[k].disconnect();s[c.solo].disconnect();s[c.solo].connect(s.master)}
    // Drive update() from the render clock: suspend every 50 ms, as frames would.
    const tick=i=>{const t=i*.05,age=c.travel?Math.min(1,Math.max(0,(t-3)/3.4)):c.age
      if(c.travel&&i===60)s.travel(true);if(c.step&&i%11===5)s.step(c.step,1.5)
      s.update(.05,{x:c.x,z:c.z,yaw:c.yaw,age,trainX:c.train?-70+17.5*t:null})}
    tick(0);for(let i=1;i<T*20;i++)o.suspend(i*.05).then(()=>{tick(i);o.resume()})
    const b=await o.startRendering(),l=b.getChannelData(0),r=b.getChannelData(1)
    let peak=0,bad=0,e=0,jump=0,eL=0,eR=0,sec=[],acc=0
    for(let i=0;i<l.length;i++){const a=l[i],d=r[i];if(!isFinite(a)||!isFinite(d)){bad++;continue}peak=Math.max(peak,Math.abs(a),Math.abs(d));e+=a*a+d*d;eL+=a*a;eR+=d*d;acc+=a*a+d*d
      if(i)jump=Math.max(jump,Math.abs(a-l[i-1]));if(i%hz===hz-1){sec.push((10*Math.log10(acc/hz/2+1e-12))|0);acc=0}}
    const db=v=>(20*Math.log10(v+1e-9)).toFixed(1),rms=Math.sqrt(e/l.length/2)
    out.push(`${bad||peak>=1||rms<.0008?'FAIL':'ok  '} ${name.padEnd(9)} build ${built|0}ms rms ${db(rms)} peak ${db(peak)} L-R ${(10*Math.log10(eL/eR)).toFixed(1)}dB maxstep ${jump.toFixed(3)} nan ${bad} perSec ${sec.join(' ')}`)
  }
  return out.join('\n')
}
export async function post(){
  const shot=new URLSearchParams(location.search).get('shot');let text
  try{text=await run()}catch(e){text='AUDIO CHECK FAILED '+(e.stack||e)}
  console.info(text);if(shot)await fetch('/__log/'+shot,{method:'POST',body:text})
  return text
}
