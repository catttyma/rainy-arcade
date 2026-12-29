// OWNER: harbor-living. The harbour: swell against the wall, wind, ropes and hulls, a bell buoy far out (2026); wide air, thin distant surf,
// gulls (2126). Synthesised like the other places; tools and footsteps are borrowed from the tea house, none of its voices.
import {Soundscape} from './audio.js'
import {TeaScape as Tools} from './audio-tea.js'
import {gust} from '../engine/wind.js'
import {boats,nets,pier,quay,tower} from '../world/harbor-plan.js'

const {PI,sin,exp,min,max,hypot,random:any}=Math
const clamp=(v,a=0,b=1)=>min(b,max(a,v)),ease=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)},midi=n=>440*2**((n-69)/12)
const buoy=[150,70],EYE=1.62
// Where the swell meets stone: along the quay, the pier and the reef.
const shores=[[quay.x1,quay.z1,quay.x1,pier.z1],[quay.x1,pier.z1,pier.x1,pier.z1],[pier.x1,pier.z1,pier.x1,pier.z0],[pier.x1,pier.z0,1,pier.z0],[13,7,13,-4],[13,-4,5,-9],[quay.x0,quay.z1,quay.x1,quay.z1]]
// Short cells over D G A C E, with long silences between. [note, seconds]
const cells=[[[62,0],[69,1.7],[67,4]],[[57,0],[64,2.2]],[[67,0],[64,1.5],[57,3.6]],[[55,0],[62,1.6],[69,3.1],[72,5.2]],[[74,0],[69,2]]]
const lasts={fogbell:4,winch:2.4,squidlamp:1.2,shed:1.2,crank:3,float:.8}

export class HarborScape extends Soundscape{
  constructor(ctx,destination=ctx.destination,seed=23){
    super(ctx,destination,seed);this.next={wave:.4,creak:2.5,rope:4,buoy:3,motif:9,gull:2.5,far:1};this.hands=this.gain(2.3,this.master);this.near=0;this.ear={x:0,y:EYE,z:20,yaw:0}
  }
  buffers(){
    const hall=super.buffers().at(-1),bed=(k,...a)=>()=>{this.beds[k]=this.shower(...a)} // super also makes this.noise
    return[hall,
      bed('sea',8.3,[['high',120],['low',700],['low',1900],['low',3600]],{rate:60,f:[300,900],len:[.02,.06]},.10),   // water as a wide, round noise
      bed('slap',7.1,[['high',230],['high',160],['low',1500],['low',4200]],{rate:150,f:[380,1500],len:[.02,.07]},.36), // small water between stones and hulls
      bed('grass',6.3,[['high',700],['low',2600],['low',4200]],{rate:0,f:[800,900],len:[.01,.02]},0)]
  }
  build(){
    const N=this.now,L=this.later
    this.sea=this.place(N,this.beds.sea,{second:.6,rate:.81});this.breathe(this.sea.body,[[.071,.16],[.043,.12]])
    this.slap=this.place(N,this.beds.slap,{second:.6,rate:.78});this.breathe(this.slap.body,[[.13,.22],[.081,.16]])
    this.windN=this.gain(0,N);this.air(170,.6,.32,this.windN,.05,.3);this.howl=this.air(430,1.1,.10,this.windN,.037,.28)
    this.windL=this.gain(0,L);this.air(200,.6,.17,this.windL,.047,.3);this.air(620,.7,.05,this.windL,.031,.3)
    this.rustle=this.place(L,this.beds.grass,{second:.5,rate:.83});this.breathe(this.rustle.body,[[.09,.25],[.057,.2]])
    this.surf=this.place(L,this.beds.sea,{second:.7,rate:.93});this.breathe(this.surf.body,[[.097,.24],[.061,.2]])
    this.rushBand=this.filter('bandpass',300,.8,this.rush);this.play(this.noise,this.rushBand);this.air(60,1.6,1.7,this.rush,.6,.2);this.rushHigh=this.filter('bandpass',2600,3,this.gain(.3,this.rush));this.play(this.noise,this.rushHigh,{at:2})
  }
  shore(){let b=null;const e=this.ear;for(const [x0,z0,x1,z1] of shores){const u=x1-x0,v=z1-z0,t=clamp(((e.x-x0)*u+(e.z-z0)*v)/(u*u+v*v||1)),x=x0+u*t,z=z0+v*t,d=hypot(x-e.x,z-e.z);if(!b||d<b.d)b={d,x,z}}b.pan=this.bearing([b.x,b.z],e).pan*clamp(b.d/2);return b}
  update(dt,s){
    const t=this.ctx.currentTime,R=this.R,e=this.ear,age=s.age||0,fade=ease(.12,.88,age),pulse=sin(PI*clamp(age))**2,n=1-fade,w=s.shared?.time??t
    e.x=s.x;e.y=s.y??EYE;e.z=s.z;e.yaw=s.yaw||0;this.damp=n>.5
    const busy=t<this.near,hush=busy?.68:1,pace=pulse>.001?.1:busy?.14:.6;this.to(this.now.gain,n*hush,pace);this.to(this.later.gain,fade*1.25*hush,pace);this.to(this.rush.gain,pulse*.42,.06)
    if(pulse>.001||this.rushing){this.to(this.rushBand.frequency,180+1500*pulse,.08);this.to(this.rushHigh.frequency,1200+5200*age,.1);this.rushing=pulse>.001}
    const indoor=e.x>nets.x0&&e.x<nets.x1&&e.z>nets.z0&&e.z<nets.z1-.05?1:0,door=s.shared?.harbor?.door??0,out=1-indoor*(.62-.3*door),high=ease(3,9,e.y),blow=gust(w,e.x,e.z),q=this.shore(),near=1/(1+q.d*q.d*.03)
    const ahead=(k,gap,f)=>{if(t+.25<this.next[k])return;const at=max(t+.02,this.next[k]);this.next[k]=at+gap(f(at))}
    if(n>.02){
      this.set(this.sea,(.15+.06*near)*out,(1500+900*near)*out,q.pan*.35,.4);this.set(this.slap,.16*near*out,2600*out+300,q.pan*.7,.3)
      this.to(this.windN.gain,(.30+.34*blow+.22*high)*out,.9)
      ahead('wave',()=>4.6+R()*3.4,at=>this.wave(at,q,near*out))
      ahead('creak',()=>3.5+R()*6,at=>this.hull(at,out))
      ahead('buoy',()=>8+R()*11,at=>this.buoy(at,out))
      if(n>fade)ahead('motif',()=>32+R()*30,at=>this.motif(at,this.now,.8*n))
    }
    if(fade>.05){
      const sea=this.bearing([70,60],e).pan;this.set(this.surf,(.082+.02*ease(0,20,e.x))*out,900+500*out,sea*.45,.5)
      this.to(this.windL.gain,(.36+.4*blow+.25*high)*out,.9);this.set(this.rustle,(.012+.034*blow)*out,3300,0,.7)
      ahead('gull',()=>5+R()*11,at=>this.gulls(at,fade*out));ahead('far',()=>7+R()*6,at=>this.roller(at,sea,out))
      if(fade>=n)ahead('motif',()=>15+R()*16,at=>this.motif(at,this.later,fade*1.25))
    }
  }
  // One swell reaches the wall: a deep breath of water, a dull push, then it runs off between the stones.
  wave(at,q,v){
    const R=this.R,k=(.6+.4*R())*v,p=clamp(q.pan*.6+(R()-.5)*.5,-1,1),B=this.now
    this.sweep(B,at,{q:.45,sweep:[[0,260],[1.7,620],[4.6,330]],env:[[.9,.10*k],[1.8,.24*k],[2.7,.12*k],[4.8,0]],pan:p*.4,panTo:p})
    this.sweep(B,at+1.35,{type:'lowpass',q:.7,sweep:[[0,150],[1.4,75]],env:[[.35,.34*k],[.8,.18*k],[1.7,0]],pan:p*.5})
    this.sweep(B,at+1.9,{q:.5,sweep:[[0,1500],[2.8,760]],env:[[.5,.055*k],[1.4,.035*k],[3,0]],pan:p,panTo:-p*.3})
  }
  roller(at,pan,v){const k=(.5+.5*this.R())*v;this.sweep(this.later,at,{q:.5,sweep:[[0,300],[2.4,560],[6,320]],env:[[1.8,.035*k],[3,.06*k],[6.2,0]],pan:pan*.6})}
  // Fenders and ropes of the nearest boat: wood that gives, low and slow.
  hull(at,v){
    const e=this.ear,b=boats[this.R()*3|0],w=this.bearing([b.x,b.z],e),k=v/(1+w.d*w.d*.012),f=125+this.R()*85,l=.55+this.R()*.7,p=w.pan*.7
    this.sweep(this.now,at,{q:5,sweep:[[0,f],[l*.55,f*1.28],[l,f*1.1]],env:[[l*.3,.13*k],[l*.7,.10*k],[l,0]],am:15+this.R()*9,pan:p,hall:.15});this.sweep(this.now,at+.04,{q:4,sweep:[[0,f*2.6],[l,f*3]],env:[[l*.35,.032*k],[l*.7,.024*k],[l,0]],am:17,pan:p})
    if(this.R()<.45)this.burst(this.now,at+l+.12,105,.12*k,.16,{type:'lowpass',q:.9,attack:.02,pan:p})
  }
  // The bell buoy: struck by the swell, never in time, always far.
  buoy(at,v){const p=this.bearing(buoy,this.ear).pan*.7;for(let i=0,n=1+(this.R()*2.4|0),t=at;i<n;i++,t+=1.1+this.R()*1.3){const a=(.55+.45*this.R())*v;for(const [k,g,l]of[[1,.018,3.4],[2.02,.009,2.2],[2.74,.004,1.4],[.5,.008,3.8]])this.tone(this.now,t,392*k,g*a,{attack:.02,decay:l,pan:p,hall:1.1})}}
  // Gulls: a falling, rounded mew, some way off; now and then a slow row of them.
  gulls(at,v){
    const R=this.R,p=R()*1.7-.85,far=.45+.55*R(),n=R()<.35?3+(R()*3|0):1+(R()*1.6|0),f=880+R()*200;let t=at
    for(let i=0;i<n;i++){const l=n>2?.30:.5+R()*.25,g=.026*far*v*(1-i*.09),h=f*(1-.02*i);for(const [k,a]of[[1,1],[2,.32],[3,.10]]){this.tone(this.later,t,h*k*.9,g*a,{attack:.07,decay:l*.5,to:h*k*1.12,pan:p,hall:.9});this.tone(this.later,t+l*.3,h*k*1.12,g*a,{attack:.05,decay:l,to:h*k*.80,pan:p,hall:.9})}t+=l+.18+R()*.1}
  }
  motif(at,bus,v){
    let i=this.R()*cells.length|0;if(i===this.cell)i=(i+1)%cells.length;this.cell=i;const slow=1.05+this.R()*.35,side=this.R()*.8-.4
    cells[i].forEach(([n,s],k)=>{const f=midi(n),t=at+s*slow,a=(.030-.003*k)*v,pan=side*(k%2?-1:1);this.tone(bus,t,f,a,{attack:.09,decay:6.5,pan,hall:1.1});this.tone(bus,t,f*1.0025,a*.5,{attack:.14,decay:5.5,pan:-pan,hall:.6});this.tone(bus,t,f*2.003,a*.16,{attack:.05,decay:2.6,pan,hall:.6})})
  }
  travel(later){
    const at=this.ctx.currentTime+.01;this.tone(this.master,at,later?88:55,.36,{attack:.32,decay:2.4,to:later?30:84});this.burst(this.master,at,220,.26,1.4,{to:60,attack:.28})
    for(const [i,n]of(later?[50,57,62,67,74]:[74,67,62,57,50]).entries())this.tone(this.master,at+.5+i*.42,midi(n),.045,{attack:.35,decay:3.6,pan:i*.3-.6,hall:1.2})
  }
  use(kind,o={},at={}){
    const t=this.ctx.currentTime+.006,d=hypot(at.d||0,(o.y??this.ear.y)-this.ear.y),pan=clamp((at.pan||0)*.6,-1,1),r=.97+any()*.06,B=this.hands,loud=kind==='fogbell'
    const v=({fogbell:1.1*(o.force??1),winch:1.9,squidlamp:1.8,shed:2.4,crank:1.9,float:2}[kind]||1.6)/(1+d*d*(loud?.004:.04));this.near=max(this.near,t+(lasts[kind]||.6))
    if(kind==='fogbell'){
      // Big and dark: hum, prime, minor tierce, quint, nominal; each a pair that beats slowly.
      const f=196;this.burst(B,t,420,.10*v,.09,{type:'lowpass',attack:.008,pan});for(const [k,a,l,b]of[[.5,.085,11,.25],[1,.10,9.5,.45],[1.19,.05,7,.6],[1.5,.028,5,.6],[2,.042,5,.9],[2.66,.014,2.6,1.2],[4.1,.005,1.2,1.5]])for(const q of[-.5,.5])this.tone(B,t,f*k+b*q,a*v*(q>0?.62:.45),{attack:.009,decay:l,pan:clamp(pan+q*.3,-1,1),hall:.55})
    }else if(kind==='winch'){
      // Pawl over teeth, slowing down; the rope takes the load.
      const T=o.len??2,n=T*6|0;this.sweep(B,t,{q:1.2,sweep:[[0,120],[T*.4,175],[T,110]],env:[[.2,.16*v],[T*.7,.12*v],[T+.15,0]],am:11,pan})
      for(let i=0;i<n;i++){const s=T*(i/n+.10*(i/n)**2),a=v*(.75+any()*.25)*(1-.35*i/n);this.tone(B,t+.08+s,335*r,.028*a,{attack:.006,decay:.07,pan});this.tone(B,t+.08+s,610*r,.012*a,{attack:.006,decay:.05,pan});this.burst(B,t+.08+s,260,.06*a,.045,{type:'lowpass',attack:.006,pan})}
      this.sweep(B,t+T*.3,{q:5,sweep:[[0,230],[T*.6,300]],env:[[.3,.035*v],[T*.4,.03*v],[T*.65,0]],am:21,pan})
    }else if(kind==='squidlamp'){
      this.burst(B,t,190,.22*v,.08,{type:'lowpass',attack:.006,pan});if(o.on===false)return
      for(const [f,a]of[[120,.05],[240,.028],[360,.010]])this.tone(B,t+.1,f,a*v,{attack:1.1,decay:2.6,pan});this.tone(B,t+.5,1320*r,.006*v,{attack:.06,decay:.9,pan,hall:.4});this.tone(B,t+1.05,1760*r,.004*v,{attack:.08,decay:.8,pan,hall:.4})
    }else if(kind==='shed'){
      // A heavy door on rollers.
      const T=.95,k=o.on===false?.92:1;this.sweep(B,t,{q:.8,sweep:[[0,105*k],[T*.6,165*k],[T,120*k]],env:[[.12,.34*v],[T*.7,.28*v],[T+.12,0]],am:13,pan});this.sweep(B,t+.03,{q:.6,sweep:[[0,480],[T,760]],env:[[.15,.075*v],[T*.7,.06*v],[T+.08,0]],pan});this.wood(B,t+T,.42*v,pan,[150*r,262*r,430*r],110)
    }else if(kind==='crank'){
      const T=o.len??2.6;this.sweep(B,t,{q:1.4,sweep:[[0,170],[T*.5,250],[T,190]],env:[[.3,.12*v],[T*.75,.10*v],[T+.2,0]],am:6.5,pan});for(let i=0;i<9;i++)this.tone(B,t+.12+i*T/9,(i%2?440:392)*r,.016*v,{attack:.012,decay:.12,pan,hall:.1})
      this.tone(B,t+T*.5,98,.05*v,{attack:1.2,decay:3.4,pan,hall:.4});this.tone(B,t+T,784,.012*v,{attack:.02,decay:1.8,pan,hall:.5})
    }else if(kind==='float'){
      this.burst(B,t,240,.16*v,.08,{type:'lowpass',attack:.006,pan});for(const [f,a,l]of[[930,.032,.7],[1495,.016,.45],[2210,.006,.25]])this.tone(B,t+.004,f*r,a*v,{attack:.004,decay:l,pan,hall:.35});this.tone(B,t+.19,945*r,.011*v,{attack:.005,decay:.4,pan,hall:.3})
    }else this.wood(B,t,.36*v,pan,[230*r,410*r,690*r])
  }
  knock(kind,force,pan=0,near=1){
    const at=this.ctx.currentTime+.004,v=clamp(force*.2,.05,.55)*near,r=.94+any()*.12,B=this.steps
    if(/float|glass|buoy/.test(kind)){this.burst(B,at,260*r,.2*v,.07,{type:'lowpass',attack:.005,pan});for(const [f,a,l]of[[880,.09,.45],[1420,.045,.28],[2080,.014,.16]])this.tone(B,at,f*r,a*v,{attack:.004,decay:l,pan,hall:.15})}
    else if(/net|rope|cloth|sack/.test(kind)){this.burst(B,at,170*r,.4*v,.14,{type:'lowpass',q:.7,attack:.012,pan});this.burst(B,at+.02,620*r,.05*v,.12,{q:.5,attack:.015,pan})}
    else if(/metal|can|pail|bucket|drum|lamp|iron/.test(kind)){this.burst(B,at,210*r,.4*v,.09,{type:'lowpass',attack:.005,pan});for(const [f,a,l]of[[318,.10,.24],[572,.06,.2],[905,.025,.14]])this.tone(B,at,f*r,a*v,{attack:.005,decay:l,pan,hall:.1})}
    else if(/stone|shell|coral/.test(kind)){this.burst(B,at,190*r,.45*v,.07,{type:'lowpass',attack:.005,pan});this.burst(B,at,820*r,.10*v,.05,{q:1.2,attack:.005,pan})}
    else Tools.prototype.knock.call(this,kind,force,pan,near)
  }
}
for(const k of['breathe','place','set','sweep','wood','step'])HarborScape.prototype[k]=Tools.prototype[k]
