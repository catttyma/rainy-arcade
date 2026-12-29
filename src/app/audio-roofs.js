// OWNER: roofs-living. The roofs over the old town: a soft city far below and warm machines at night, birds and grass in the morning.
// Shares the tools of the street (audio.js) and a few hand-made ones of the tea house, but none of their voices.
import {Soundscape} from './audio.js'
import {TeaScape} from './audio-tea.js'
import {loft,sign} from '../world/roofs-plan.js'

const {PI,sin,abs,exp,min,max,hypot,random:any}=Math
const clamp=(v,a=0,b=1)=>min(b,max(a,v)),ease=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)},midi=n=>440*2**((n-69)/12)
const home=[(loft.x0+loft.x1)/2,(loft.z0+loft.z1)/2]
// Condensers on the walls: x, y, z, hum in Hz.
const fans=[[-12,-2,2,98],[1,-1.5,-3,104],[9.4,1.4,-4,92],[-8.4,2.6,-15,100],[13,-3,8,96]]
const lines=[-5.2,3.6,-3.9],chimeAt=[-3.05,6.3,-14.45],signAt=[(sign.x0+sign.x1)/2,7.4,sign.z]
// Short cells over D F G A C E, far apart: [note, seconds]
const cells=[[[62,0],[69,1.6],[67,3.6]],[[65,0],[64,1.4],[57,3.2]],[[69,0],[72,1.2],[67,2.9],[62,5]],[[60,0],[67,2.1]],[[74,0],[69,1.7],[64,3.7]]]

export class RoofsScape extends Soundscape{
  constructor(ctx,destination=ctx.destination,seed=23){super(ctx,destination,seed);this.next={coo:4,scooter:7,car:5,motif:6,bird:1,chime:5,cloth:3};this.hands=this.gain(2.2,this.master);this.ear={x:0,y:1.6,z:14,yaw:0};this.near=0}
  buffers(){
    const hall=super.buffers().at(-1),bed=(k,...a)=>()=>{this.beds[k]=this.shower(...a)}   // super also makes this.noise
    return[hall,
      // Dry grass and leaves: only smooth noise, hardly any single grains.
      bed('grass',7.7,[['high',420],['high',260],['low',2600],['low',5200]],{rate:900,f:[900,2600],len:[.008,.03]},.10),
      // The town far below: tyres, fans, people, all melted together. Dark but not muddy: little below 90 Hz.
      bed('town',8.3,[['high',95],['high',70],['low',420],['low',900],['low',2400]],{rate:240,f:[180,520],len:[.03,.09]},.12)]
  }
  build(){
    const c=this.ctx,N=this.now,L=this.later
    this.town=this.place(N,this.beds.town,{second:.6,rate:.83});this.breathe(this.town.body,[[.047,.12],[.113,.07]])
    this.street=this.gain(0,N);this.streetPan=this.pan(0,this.street);this.air(520,.5,.5,this.streetPan,.05,.25)
    this.fans=fans.map(f=>{const g=this.gain(0,N),p=this.pan(0,g),low=this.filter('lowpass',520,.5,p);for(const [k,v]of[[1,.5],[2.004,.32],[3.01,.10]]){const o=c.createOscillator();o.frequency.value=f[3]*k;o.connect(this.gain(v*.16,low));o.start()}this.air(330,.6,.22,p,.07,.08);return{g,p,f}})
    this.neon=this.gain(0,N);this.neonPan=this.pan(0,this.neon);const tube=this.filter('lowpass',900,.6,this.neonPan);for(const [f,v]of[[120,.4],[240.3,.3],[360.5,.12],[480,.06]]){const o=c.createOscillator();o.frequency.value=f;o.connect(this.gain(v,tube));o.start()}
    this.wind=[N,L].map((b,i)=>{const g=this.gain(1,b);this.air(i?240:300,.6,i?.10:.07,g,.045,.3);return g})
    for(const [p,f,g]of[[-.8,.071,.029],[.8,.057,.041]]){const b=this.place(L,this.beds.grass,{first:p<0?1:.91,second:.4,rate:.79,at:p<0?1:4});this.breathe(b.body,[[f,.26],[g,.2]]);this.set(b,.085,4200,p*.8)}
    // crossing, as in the street
    this.rushBand=this.filter('bandpass',300,.8,this.rush);this.play(this.noise,this.rushBand);this.air(60,1.6,1.7,this.rush,.6,.2);this.rushHigh=this.filter('bandpass',2600,3,this.gain(.3,this.rush));this.play(this.noise,this.rushHigh,{at:2})
  }
  to3([x,y,z]){const b=this.bearing([x,z],this.ear);return{d:hypot(b.d,y-this.ear.y),pan:b.pan}}
  update(dt,s){
    const t=this.ctx.currentTime,R=this.R,e=this.ear,sh=s.shared||{},age=s.age||0,fade=ease(.12,.88,age),pulse=sin(PI*clamp(age))**2,n=1-fade
    e.x=s.x;e.y=s.y??1.6;e.z=s.z;e.yaw=s.yaw||0
    const busy=t<this.near,hush=busy?.68:1,pace=pulse>.001?.1:busy?.14:.55;this.to(this.now.gain,n*1.35*hush,pace);this.to(this.later.gain,fade*.82*hush,pace);this.to(this.rush.gain,pulse*.42,.06)
    if(pulse>.001||this.rushing){this.to(this.rushBand.frequency,180+1500*pulse,.08);this.to(this.rushHigh.frequency,1200+5200*age,.1);this.rushing=pulse>.001}
    const ahead=(k,gap,f)=>{if(t+.25<this.next[k])return;const at=max(t+.02,this.next[k]);this.next[k]=at+gap(f(at))},high=ease(1.5,7,e.y),flag=sh.flag??0,open=sh.loftOpen??0
    if(n>.02){
      // Higher roofs hear more of the town; the avenue lies to the north, behind the sign.
      const edge=max(ease(-8,-18,e.z),ease(9,12,e.x)*.6,ease(14,18,e.z)*.5);this.set(this.town,.12+.05*high+.05*edge,1300+900*edge+400*high)
      for(const {g,p,f}of this.fans){const b=this.to3(f);this.to(g.gain,.34/(1+b.d*b.d*.045),.25);this.to(p.pan,b.pan*.7,.12)}
      const q=this.to3(signAt);this.to(this.neon.gain,.05*(sh.neon??1)/(1+q.d*q.d*.05),.25);this.to(this.neonPan.pan,q.pan*.7,.12);this.to(this.wind[0].gain,.8+.5*high,.4)
      ahead('car',()=>7+R()*12,at=>{const g=this.street.gain,v=(.05+.05*R())*(.6+edge);g.setTargetAtTime(v,at,1.6);g.setTargetAtTime(.012,at+3.6,1.9);this.streetPan.pan.setTargetAtTime(R()*1.4-.7,at,2)})
      ahead('scooter',()=>24+R()*30,at=>this.scooter(at,.7+.5*edge))
      ahead('coo',()=>(open>.5?5:13)+R()*14,at=>{const b=this.to3([home[0],1.6,home[1]]);this.coo(this.now,at,.07*(open>.5?1.2:.7)/(1+b.d*.16),b.pan*.7,R()*3|0)})
      if(n>fade)ahead('motif',()=>32+R()*28,at=>this.motif(at,this.now,.9*n))
    }
    if(fade>.05){
      this.to(this.wind[1].gain,.9+.5*high,.4)
      ahead('bird',()=>1.8+R()*5.5,at=>this.bird(at,fade));ahead('coo',()=>4+R()*9,at=>{const b=this.to3([home[0],3.5,home[1]]);this.coo(this.later,at,.10/(1+b.d*.14),b.pan*.7,R()*3|0)})
      if(fade>=n)ahead('motif',()=>13+R()*14,at=>this.motif(at,this.later,fade*1.3))
    }
    // The wind moves what hangs: washing near the lines, the chime near the shed.
    const l=this.to3(lines),k=this.to3(chimeAt);ahead('cloth',()=>2.5+R()*5,at=>{if(l.d<9)this.flap(this.hands,at,.035/(1+l.d*l.d*.06),l.pan*.6,1)});ahead('chime',()=>9+R()*16,at=>{if(k.d<14)this.ring(at,.35/(1+k.d*k.d*.05),k.pan*.6,2)})
  }
  // --- voices of the place ---
  // A small engine passes somewhere below: warm, muffled, gone again.
  scooter(at,v){
    const c=this.ctx,T=6+this.R()*3,o=c.createOscillator(),b=c.createBiquadFilter(),g=c.createGain(),p=c.createStereoPanner(),s=this.R()<.5?-1:1,f=74+this.R()*16;o.type='triangle';o.frequency.setValueAtTime(f*.9,at);o.frequency.linearRampToValueAtTime(f*1.3,at+T*.45);o.frequency.linearRampToValueAtTime(f,at+T)
    b.type='lowpass';b.frequency.value=420;g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(.055*v,at+T*.5);g.gain.linearRampToValueAtTime(0,at+T);p.pan.setValueAtTime(-.7*s,at);p.pan.linearRampToValueAtTime(.7*s,at+T);o.connect(b);b.connect(g);g.connect(p);p.connect(this.now);o.start(at);o.stop(at+T+.05)
    this.sweep(this.now,at,{q:.6,sweep:[[0,420],[T*.5,620],[T,380]],env:[[T*.5,.035*v],[T,0]],pan:-.7*s,panTo:.7*s})
  }
  // Pigeon talk: a rolled swell and two rounder notes after it.
  coo(bus,at,v,pan,kind=0){
    const f=(kind===2?265:300)*(.95+any()*.1),roll=(t,a,b,len,g)=>{const c=this.ctx,o=c.createOscillator(),am=c.createGain(),l=c.createOscillator(),e=c.createGain(),p=c.createStereoPanner(),end=t+len;o.frequency.setValueAtTime(a,t);o.frequency.linearRampToValueAtTime(b,t+len*.55);o.frequency.linearRampToValueAtTime(a*.96,end)
      am.gain.value=.68;l.frequency.value=23;l.connect(this.gain(.3,am.gain));e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v*g,t+len*.35);e.gain.linearRampToValueAtTime(0,end);p.pan.value=pan;o.connect(am);am.connect(e);e.connect(p);p.connect(bus);p.connect(this.gain(.25,this.hallIn));o.start(t);l.start(t);o.stop(end+.02);l.stop(end+.02)
      this.tone(bus,t,a*2.01,v*g*.10,{attack:len*.35,decay:len*.5,to:b*2,pan})}
    roll(at,f,f*1.24,.62,1);roll(at+.70,f*1.12,f*1.18,.30,.8);roll(at+1.06,f*1.08,f*.94,.50,.75);if(kind===1)roll(at+1.75,f,f*1.2,.6,.7)
  }
  wingbeats(bus,at,v,pan,n=9,to=pan){for(let i=0;i<n;i++){const u=i/n;this.sweep(bus,at+i*.105+u*u*.15,{q:.6,sweep:[[0,950],[.08,560]],env:[[.028,v*(1-u*.75)],[.10,0]],pan:clamp(pan+(to-pan)*u,-1,1),hall:.1})}}
  flap(bus,at,v,pan,n=3){for(let i=0;i<n;i++){const a=at+i*(.16+any()*.1);this.sweep(bus,a,{q:.45,sweep:[[0,420+any()*160],[.22,760]],env:[[.07,v],[.15,v*.45],[.30,0]],pan});this.sweep(bus,a,{type:'lowpass',q:.6,sweep:[[0,170]],env:[[.05,v*1.2],[.2,0]],pan})}}
  // Glass and shell on threads.
  ring(at,v,pan,n=5){let t=at;const set=[1046,1175,1397,1568,1760,2093];for(let i=0;i<n;i++){const f=set[any()*6|0]*(.997+any()*.006);for(const [k,a,l]of[[1,.05,1.9],[2.76,.012,.7]])this.tone(this.hands,t,f*k,a*v*(.6+any()*.4),{attack:.004,decay:l,pan:clamp(pan+any()*.3-.15,-1,1),hall:.5});t+=.09+any()*.32}}
  motif(at,bus,v){let i=this.R()*cells.length|0;if(i===this.cell)i=(i+1)%cells.length;this.cell=i;const slow=1+this.R()*.3,side=this.R()*.8-.4
    cells[i].forEach(([n,s],k)=>{const f=midi(n),t=at+s*slow+this.R()*.05,a=(.034-.004*k)*v,pan=side*(k%2?-1:1);this.tone(bus,t,f,a,{attack:.05,decay:5.5,pan,hall:1.1*v});this.tone(bus,t,f*1.0025,a*.5,{attack:.07,decay:5,pan:-pan,hall:.6*v});this.tone(bus,t,f*2,a*.16,{attack:.02,decay:2.4,pan,hall:.6*v})})
    if(this.R()<.35)this.tone(bus,at+.4,midi(38),.028*v,{attack:2.5,decay:7,hall:.4*v})}
  // Morning over the town: bulbuls and white-eyes, invented phrases, below the shrill range.
  bird(at,v=1){
    const R=this.R,p=R()*1.8-.9,a=(.014+R()*.02)*v,k=R(),sing=(t,f,to,len,g=1,h=.7)=>{this.tone(this.later,at+t,f,a*g,{attack:.02+len*.25,decay:len,to,pan:p,hall:h});this.tone(this.later,at+t,f*2,a*g*.07,{attack:.02,decay:len*.6,to:to*2,pan:p})}
    if(k<.4){const f=1900+R()*400;sing(0,f,f*1.12,.14);sing(.2,f*1.26,f*1.05,.2);sing(.46,f*.94,f*1.02,.26)}
    else if(k<.7){const f=2700+R()*400,n=3+R()*4|0;for(let i=0;i<n;i++)sing(i*.15+.02*R(),f*(1-.03*i),f*(i%2?.9:1.06),.08,.6,.5)}
    else{const f=1450+R()*250;for(let i=0;i<2+(R()*2|0);i++)sing(i*.55,f,f*1.17,.24,.9,1)}
  }
  use(kind,o={},at={}){
    const e=this.ear,t=this.ctx.currentTime+.006,B=this.hands,d=hypot(at.d||0,(o.y??e.y)-e.y),pan=clamp((at.pan||0)*.65,-1,1),r=.96+any()*.08,v=1/(1+d*d*(kind==='flag'||kind==='neon'?.006:.04));this.near=max(this.near,t+({coo:2,flag:3,cloth:1.2,water:2.6,neon:1.4,chime:2.4}[kind]||1))
    if(kind==='door'){ // a light wooden hatch on two hinges
      this.sweep(B,t,{q:5,sweep:[[0,290*r],[.35,410*r],[.8,330*r]],env:[[.1,.05*v],[.5,.04*v],[.85,0]],am:38,pan});this.wood(B,t+.02,.12*v,pan,[330*r,540*r]);this.wood(B,t+(o.on===false?.8:.95),.34*v,pan,[215*r,370*r,590*r],145)
      if(o.on!==false)this.coo(B,t+1.4,.07*v,pan,1)
    }else if(kind==='coo')this.coo(B,t,.11*v,pan,any()*3|0)
    else if(kind==='flag'){ // cord through a pulley, then the cloth takes the wind, then wings
      for(let i=0;i<6;i++)this.sweep(B,t+i*.26,{q:.7,sweep:[[0,520*r],[.2,700]],env:[[.06,.05*v],[.14,.03*v],[.23,0]],pan})
      this.flap(B,t+.5,.16*v,pan,6);if(o.on!==false)this.wingbeats(B,t+1.3,.10*max(v,.3),pan,14,-pan)
    }else if(kind==='cloth')this.flap(B,t,.20*v,pan,2)
    else if(kind==='water'){this.water(B,t+.05,2.2,640,520,.55*v,pan);this.sweep(B,t+.1,{q:.4,sweep:[[0,1900],[2.2,1500]],env:[[.3,.075*v],[1.9,.065*v],[2.5,0]],pan});this.sweep(B,t+.2,{type:'lowpass',q:.5,sweep:[[0,420]],env:[[.4,.10*v],[1.9,.08*v],[2.5,0]],pan})}
    else if(kind==='neon'){this.wood(B,t,.30*v,pan,[420*r,760*r],190);this.tone(B,t+.05,o.on===false?120:60,.10*v,{attack:.12,decay:o.on===false?.7:1.3,to:o.on===false?62:120,pan});if(o.on!==false)this.tone(B,t+.1,240,.035*v,{attack:.4,decay:1.1,pan})}
    else if(kind==='chime')this.ring(t,1.1*v,pan,7)
    else this.wood(B,t,.3*v,pan,[240*r,410*r])
  }
  travel(later){
    const at=this.ctx.currentTime+.01;this.tone(this.master,at,later?92:58,.36,{attack:.32,decay:2.4,to:later?31:88});this.burst(this.master,at,240,.26,1.4,{to:60,attack:.28})
    for(const [i,n]of(later?[50,57,60,69,74]:[74,69,60,57,50]).entries())this.tone(this.master,at+.5+i*.42,midi(n),.045,{attack:.35,decay:3.6,pan:i*.3-.6,hall:1.2})
  }
  step(surface='stone',speed=1.4){
    const at=this.ctx.currentTime+.004,v=clamp(.35+speed*.28,.3,1.25)*(.88+any()*.24),s=this.foot^=1,pan=s?.1:-.1,r=.9+any()*.2,B=this.steps
    if(/metal|iron|tin/.test(surface)){this.burst(B,at,150*r,.32*v,.09,{type:'lowpass',q:1.2,attack:.005,pan});for(const [f,a,l]of[[228,.045,.2],[371,.026,.16],[590,.010,.1]])this.tone(B,at,f*r,a*v,{attack:.005,decay:l,pan});this.burst(B,at+.08,620*r,.045*v,.06,{attack:.008,pan});return}
    if(surface==='wood'){this.burst(B,at,135*r,.36*v,.1,{type:'lowpass',q:1.3,attack:.005,pan});for(const [f,a]of[[165,.05],[284,.028],[440,.012]])this.tone(B,at,f*r,a*v,{attack:.005,decay:.1,to:f*r*.95,pan});this.burst(B,at+.085,480*r,.05*v,.07,{attack:.008,pan});return}
    const soft=this.later.gain.value>this.now.gain.value||surface==='earth'
    this.burst(B,at,(soft?125:160)*r,.42*v,.09,{type:'lowpass',q:1,attack:.006,pan})
    if(soft){this.burst(B,at+.012,1500*r,.035*v,.14,{q:.4,to:900,attack:.03,pan});this.burst(B,at+.08,1900*r,.022*v,.12,{q:.4,to:1100,attack:.03,pan})}
    else{this.burst(B,at+.006,1500*r,.04*v,.05,{q:.6,attack:.005,pan});this.burst(B,at+.08,950*r,.04*v,.07,{attack:.008,pan})}
  }
  knock(kind,force,pan=0,near=1){
    const at=this.ctx.currentTime+.004,v=clamp(force*.22,.05,.6)*near,r=.94+any()*.12,B=this.steps
    if(/can|bucket|basin|tin|pot/.test(kind)){this.burst(B,at,190*r,.38*v,.07,{type:'lowpass',q:1.2,attack:.004,pan});for(const [f,a,l]of[[410,.09,.22],[655,.05,.16],[1080,.018,.09]])this.tone(B,at,f*r,a*v,{attack:.004,decay:l,pan})}
    else this.wood(B,at,.6*v,pan,[205*r,372*r,610*r],140)
  }
}
for(const k of['sweep','wood','water','breathe','place','set'])RoofsScape.prototype[k]=TeaScape.prototype[k]
