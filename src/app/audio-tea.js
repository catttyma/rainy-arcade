// OWNER: sound. The mountain tea house, synthesised like the street (audio.js) and sharing its tools, but none of its voices.
// Rain and water follow what the street taught: drops fuse into smooth noise, strongest 500 Hz to 3 kHz, steeply down above 5 kHz.
import {Soundscape} from './audio.js'
import {clearing} from '../engine/shared.js'
import {bridge,doors,fall,harbour,house,stream,table} from '../world/tea-plan.js'

const {PI,sin,cos,exp,abs,min,max,hypot,random:any}=Math
const clamp=(v,a=0,b=1)=>min(b,max(a,v)),ease=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t,midi=n=>440*2**((n-69)/12)
const EYE=1.62,EARS=4                          // at most so many sources get the costly true-to-the-ear direction (HRTF)
// 0..1 inside a rectangle, .5 on its edge: neighbouring rooms always add up to one.
const within=(b,x,z,m=.6)=>ease(b.x0-m,b.x0+m,x)*ease(-b.x1-m,-b.x1+m,-x)*ease(b.z0-m,b.z0+m,z)*ease(-b.z1-m,-b.z1+m,-z)
const lower={...house,z0:house.lowBack}
const drain=[[1.35,6.3,4.8],[1.35,3.2,11],[1.35,3.2,15],[1.35,3.2,21.4],[1.35,.1,28]]   // gutter beside the steps, 2026
const frogs=[[-9,5,24,392],[11,6,19,440],[-8.5,9,-6,349],[9,10,-8,415]]                // on the slope: x, y, z, Hz
const front=[(doors.front.x0+doors.front.x1)/2,7.4,doors.front.z],coal=[doors.coal.x,4.2,(doors.coal.z0+doors.coal.z1)/2]
// Rooms: 0 tea and bridge room, 1 charcoal room, 2 passage, 3 open air. Sound goes from one to another through these openings.
const ways=[[0,3,front,s=>s.doors?.front?.open||0],[0,3,[0,7.7,15],s=>s.windowOpen??0],[1,2,coal,s=>s.doors?.coal?.open||0],[2,3,[0,4.6,15],()=>1],[2,3,[0,4.6,11],()=>1],[0,1,[8.3,6.4,10],()=>1]]
// How long each thing sounds; the beds step back a little meanwhile.
const lasts={door:1,window:1.6,kettle:3.2,pour:3,cup:.6,match:1.8,paper:.4,bell:2.5,purr:5}
// The motif of this place: short cells over E A B D F#, long silences between them. [note, seconds]
const cells=[[[64,0],[71,1.5],[69,3.7]],[[66,0],[69,1.3]],[[62,0],[64,1.8],[71,3.2],[66,5.4]],[[57,0],[64,2.3]],[[74,0],[71,1.4],[66,3.6]]]

export class TeaScape extends Soundscape{
  constructor(ctx,destination=ctx.destination,seed=11){
    super(ctx,destination,seed)
    this.next={drip:.3,frog:4,horn:19,motif:7,bird:1.2,plink:1.5,heat:0};this.ear={x:0,y:EYE,z:30,yaw:0};this.zone={passage:0};this.heat=0;this.hands=this.gain(2.3,this.master);this.spots=[];this.near=0;this.shared={};this.room=[0,0,0,1]
  }
  buffers(){
    const hall=super.buffers().at(-1),R=this.R,c=this.ctx,hz=c.sampleRate,bed=(k,...a)=>()=>{this.beds[k]=this.shower(...a)}   // super also makes this.noise
    return[hall,
      // Drizzle on leaves and stone: softer on top than the street's asphalt.
      bed('leaves',6.9,[['high',170],['low',1500],['low',4300],['low',5600]],{rate:2200,f:[520,2100],len:[.006,.02]},.24),
      // Tar felt over boards from below: round, without a boom.
      bed('felt',5.9,[['high',230],['high',120],['low',620],['low',1700],['low',3800]],{rate:800,f:[320,980],len:[.014,.036]},.3),
      // The thin clear trickle the user approved, a little brighter for the gutter and lower for the stream.
      bed('trickle',6.7,[['high',460],['high',320],['low',2600],['low',6500]],{rate:380,f:[900,3300],len:[.014,.05]},.42),
      bed('stream',8.9,[['high',380],['high',260],['low',2300],['low',6500]],{rate:420,f:[720,3000],len:[.014,.05]},.4),
      // Falling water is mostly air.
      bed('fall',7.3,[['high',240],['high',170],['low',2100],['low',4400],['low',6000]],{rate:1100,f:[560,2400],len:[.008,.03]},.16),
      ()=>{ // the vaulted dark under the house: short, close, early echoes
        const len=hz*.8|0,ir=c.createBuffer(2,len,hz);for(let k=0;k<2;k++){const a=ir.getChannelData(k);let lp=0;for(let i=0;i<len;i++){const t=i/hz;lp+=((R()*2-1)-lp)*(.42*exp(-t*3)+.06);a[i]=lp*exp(-t*7.5)*min(1,t*160)}}
        this.tunnel=c.createConvolver();this.tunnel.buffer=ir;this.tunnelIn=this.gain(0,this.tunnel);this.tunnel.connect(this.gain(.55,this.master))
      },()=>{ // the timber room: very short and warm, a few near boards, no tail
        const len=hz*.42|0,ir=c.createBuffer(2,len,hz);for(let k=0;k<2;k++){const a=ir.getChannelData(k);let lp=0;for(let i=0;i<len;i++){const t=i/hz;lp+=((R()*2-1)-lp)*(.2*exp(-t*9)+.05);a[i]=lp*exp(-t*15)*min(1,t*260)}
          for(let q=0;q<5;q++){const at=(.004+.023*R())*hz|0,v=.16*(1-q*.15);for(let i=0;i<40;i++)a[at+i]+=v*sin(PI*i/40)**2*(q%2?-1:1)}}
        this.timber=c.createConvolver();this.timber.buffer=ir;this.timberIn=this.gain(0,this.timber);this.timber.connect(this.gain(.6,this.master))
        // Outside only the slope answers, late and faint.
        this.slope=this.gain(0,this.hallIn);for(const b of[this.hands,this.steps])for(const r of[this.tunnelIn,this.timberIn,this.slope])b.connect(r)
      }]
  }
  // Slow irregular swell, so that nothing sounds like a loop.
  breathe(param,list){for(const [f,v]of list){const o=this.ctx.createOscillator();o.frequency.value=f;o.connect(this.gain(v,param));o.start()}}
  // A bed with its own level, tone and place: {level, tone, pan}, two layers of one buffer.
  place(bus,buffer,{second=.5,rate=.87,at=2.6,first=1}={}){const level=this.gain(0,bus),pan=this.pan(0,level),tone=this.filter('lowpass',5000,.4,pan),body=this.gain(1,tone);this.play(buffer,body,{rate:first});this.play(buffer,this.gain(second,body),{rate,at});return{level:level.gain,tone:tone.frequency,pan:pan.pan,body:body.gain,out:level}}
  set(b,level,tone,pan=0,k=.18){this.to(b.level,level,k);this.to(b.tone,tone,k);this.to(b.pan,pan,.1)}
  // Weights of the four rooms at a point; `up` tells the storeys apart.
  rooms(x,z,up,low=1){const b=within(bridge,x,z),h=within(house,x,z),t=clamp(h*up+b*up),l=within(lower,x,z)*(1-up)*low,p=b*(1-up);return[t,l,p,clamp(1-t-l-p)]}
  // How freely a source is heard, 0..1: fully in the same room, else through the best opening and the less the longer the way round.
  // A closed wall muffles, it never silences.
  free(s){
    const a=s.room,b=this.room,e=this.ear;let same=0,best=0;for(let i=0;i<4;i++)same+=a[i]*b[i]
    for(const [i,j,p,open]of ways){const w=a[i]*b[j]+a[j]*b[i];if(w<.001)continue
      const [x,y,z]=s.at,way=hypot(x-p[0],y-p[1],z-p[2])+hypot(e.x-p[0],e.y-p[1],e.z-p[2])-hypot(x-e.x,y-e.y,z-e.z);best=max(best,w*max(open(this.shared),this.dawn||0)*exp(-max(0,way-.3)/2.6))}
    return clamp(same+(1-same)*best)
  }
  // A fixed source: level and tone as the walls allow, then its direction. Things at the same spot share one. seconds: how long it is needed.
  spot(at,bus=this.hands,seconds=Infinity,portal=false){
    const c=this.ctx,end=c.currentTime+seconds,old=this.spots.find(s=>s.bus===bus&&hypot(s.at[0]-at[0],s.at[1]-at[1],s.at[2]-at[2])<.4);if(old){old.end=max(old.end,end);return old}
    const p=c.createPanner();p.panningModel=this.spots.filter(s=>s.true).length<EARS?'HRTF':'equalpower';p.rolloffFactor=0;p.connect(bus)
    if(p.positionX){p.positionX.value=at[0];p.positionY.value=at[1];p.positionZ.value=at[2]}else p.setPosition(...at)
    const tone=this.filter('lowpass',16000,.3,p),level=this.gain(1,tone),s={at,bus,end,p,tone,level,in:level,true:p.panningModel==='HRTF',portal,room:this.rooms(at[0],at[2],ease(5.9,6.5,at[1]))}
    const k=this.pass(s);level.gain.value=k.v;tone.frequency.value=k.f;this.spots.push(s);return s
  }
  pass(s){const e=this.ear,k=s.portal?1:this.free(s),d=hypot(s.at[0]-e.x,s.at[1]-e.y,s.at[2]-e.z);return{k,v:mix(.34,1,k),f:680*(16000/680)**k/(1+d*.02)}}
  listen(){
    const l=this.ctx.listener,e=this.ear,v=[e.x,e.y,e.z,-sin(e.yaw),-cos(e.yaw)],was=this.heard;if(was&&v.every((x,i)=>abs(x-was[i])<1e-3))return;this.heard=v
    if(l.positionX)[l.positionX,l.positionY,l.positionZ,l.forwardX,l.forwardZ].forEach((p,i)=>was?this.to(p,v[i],.025):p.value=v[i]);else{l.setPosition(v[0],v[1],v[2]);l.setOrientation(v[3],0,v[4],0,1,0)}
  }
  build(){
    const c=this.ctx,N=this.now,L=this.later
    // now: rain outside, wide in the open, narrow when it only comes in through a door or the window
    this.wide=this.gain(1,N);this.slit=this.pan(0,N);this.narrow=c.createGain();this.narrow.channelCount=1;this.narrow.channelCountMode='explicit';this.narrow.gain.value=0;this.narrow.connect(this.slit)
    this.rain=this.place(this.wide,this.beds.leaves,{second:.6});this.rain.out.connect(this.narrow);this.breathe(this.rain.body,[[.053,.09],[.127,.05]])
    this.roof=this.place(N,this.beds.felt,{second:.6,rate:.79});this.breathe(this.roof.body,[[.047,.07]])
    this.gutter=this.place(N,this.beds.trickle,{rate:.84});this.breathe(this.gutter.body,[[.09,.12],[.21,.07]])
    this.fire=this.spot([table.x,table.y+table.top,table.z],N);this.simmer=this.place(this.fire.in,this.beds.trickle,{first:.46,rate:.39});this.breathe(this.simmer.body,[[.17,.16],[.41,.1]])
    this.night=this.air(330,.6,.05,N,.041,.3)
    this.sea=this.gain(0,N);this.seaPan=this.pan(0,this.sea);const swell=this.gain(.6,this.seaPan);this.air(420,.5,1,swell,.07,.25);this.breathe(swell.gain,[[.093,.26],[.061,.14]])
    this.frogs=this.gain(0,N);this.frogTone=this.filter('lowpass',1500,.4,this.frogs)
    // later: the fall, the stream, wind in the leaves
    this.drop1=this.place(L,this.beds.fall,{second:.55,rate:.8});this.breathe(this.drop1.body,[[.11,.06],[.23,.05],[.057,.06]])
    this.brook=this.place(L,this.beds.stream,{rate:.86,at:3});this.breathe(this.brook.body,[[.083,.17],[.19,.1]])
    this.wind=this.gain(1,L);this.air(210,.7,.1,this.wind,.045,.3)
    // Leaves left and right move on their own, so the slope sounds wide.
    for(const [p,f,g]of[[-.85,.067,.031],[.85,.053,.037]]){const side=this.pan(p,this.wind),leaves=this.air(1700,.5,.085,this.filter('lowpass',3900,.5,side),f*.9,.25);this.air(850,.6,.06,side,f*1.3,.3);this.breathe(leaves.gain,[[f,.034],[g,.02]])}
    // crossing, as in the street
    this.rushBand=this.filter('bandpass',300,.8,this.rush);this.play(this.noise,this.rushBand);this.air(60,1.6,1.7,this.rush,.6,.2);this.rushHigh=this.filter('bandpass',2600,3,this.gain(.3,this.rush));this.play(this.noise,this.rushHigh,{at:2})
  }
  // Nearest point of a line in space: distance, and how far to the side it is.
  toward(...pts){
    const e=this.ear;let best=null
    for(let i=0;i<max(1,pts.length-1);i++){
      const a=pts[i],b=pts[i+1]||a,u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=u[0]**2+u[1]**2+u[2]**2,t=l?clamp(((e.x-a[0])*u[0]+(e.y-a[1])*u[1]+(e.z-a[2])*u[2])/l):0
      const x=a[0]+u[0]*t,y=a[1]+u[1]*t,z=a[2]+u[2]*t,d=hypot(x-e.x,y-e.y,z-e.z);if(!best||d<best.d)best={d,x,z}
    }
    best.pan=this.bearing([best.x,best.z],e).pan*clamp(hypot(best.x-e.x,best.z-e.z)/1.6);return best
  }
  update(dt,s){
    const c=this.ctx,t=c.currentTime,R=this.R,e=this.ear,sh=s.shared||{},age=s.age||0,fade=ease(.12,.88,age),pulse=sin(PI*clamp(age))**2,n=1-fade
    this.damp=n>.5;this.shared=sh;this.dawn=fade;e.x=s.x;e.y=s.y??EYE;e.z=s.z;e.yaw=s.yaw||0
    // While something is done by hand the beds step back by some decibels, and come back slowly.
    const busy=t<this.near,hush=busy?.66:1,pace=pulse>.001?.1:busy?.14:.55;this.to(this.now.gain,n*hush,pace);this.to(this.later.gain,fade*.62*hush,pace);this.to(this.rush.gain,pulse*.42,.06);if(pulse>.001||this.rushing){this.to(this.rushBand.frequency,180+1500*pulse,.08);this.to(this.rushHigh.frequency,1200+5200*age,.1);this.rushing=pulse>.001}
    // Which room: the bridge room lies right above the passage, so height decides.
    const up=ease(5.6,7.2,e.y),b=within(bridge,e.x,e.z),h=within(house,e.x,e.z),tea=h*up,cellar=within(lower,e.x,e.z)*(1-up)*ease(2.6,3.6,e.y),span=b*up,passage=b*(1-up),open=clamp(1-tea-cellar-span-passage)
    this.room=[clamp(tea+span),cellar,passage,open];this.listen()
    this.zone.passage=passage;this.to(this.tunnelIn.gain,.5*passage+.1*cellar,.2);this.to(this.timberIn.gain,.3*(tea+span)+.12*cellar,.2);this.to(this.slope.gain,.045*open,.3)
    this.spots=this.spots.filter(q=>{if(t>q.end){q.p.disconnect();return false}const k=this.pass(q);this.to(q.level.gain,k.v,.16);this.to(q.tone.frequency,k.f,.16);return true})
    const ahead=(k,gap,f)=>{if(t+.25<this.next[k])return;const at=max(t+.02,this.next[k]);this.next[k]=at+gap(f(at))}
    if(n>.02){
      const w=ease(0,1,sh.windowOpen??sh.doors?.window?.open??0)*exp(-((this.toward([0,7.7,15]).d/5)**2)),near=(p,k)=>k/(1+this.toward(p).d**2*.12)
      const gap=clamp((sh.doors?.front?.open||0)*tea*near(front,1)+(sh.doors?.coal?.open||0)*cellar*near(coal,.6)),mouth=clamp(abs(e.z-13)/2)
      const leak=clamp(gap+(span+tea*.6)*w)
      this.set(this.rain,.218*open+passage*mix(.15,.185,mouth)+.035*tea+.045*span+.09*cellar+.16*leak,6800*open+passage*mix(1900,3400,mouth)+1500*(tea+span)+1300*cellar+4600*leak)
      const wide=clamp(open+.5*passage+.25*(tea+span+cellar)+.75*leak);this.to(this.wide.gain,wide,.2);this.to(this.narrow.gain,(1-wide)*.8,.2)
      this.to(this.slit.pan,(tea+span>.3?this.toward(e.z<8&&e.x>1.5?front:[0,7.7,15]).pan:0)*.6,.15)
      this.set(this.roof,.2*(tea+span)*(1-.3*leak)+.175*cellar+.075*passage,3600*(tea+span)+1300*cellar+1500*passage+3000*open)
      const g=this.toward(...drain);this.set(this.gutter,.18/(1+g.d*g.d*.22)*(1-.85*(tea+span)-.7*cellar),6200-3600*(tea+span+cellar),g.pan*.75)
      this.heat*=exp(-dt/2.4);const k=this.toward([table.x,table.y+table.top,table.z]),floor=ease(5.8,6.9,e.y);this.set(this.simmer,(.15+.12*this.heat)*floor/(1+k.d*k.d*.28),2300+900*this.heat)
      const clear=clamp(max(sh.clearing||0,clearing.value||0)),out=open+.25*passage+.12*(tea+span)+.6*leak,high=ease(2,11,e.y);this.to(this.sea.gain,clear*out*(.14+.17*high),.9);this.to(this.seaPan.pan,this.toward([harbour.x,harbour.y,harbour.z]).pan*.5,.2)
      this.to(this.night.gain,.05*(open+.5*passage),.3)
      this.to(this.frogs.gain,.12+.88*clamp(out),.3);this.to(this.frogTone.frequency,700+1100*clamp(out),.3)
      if(clear>.6&&!this.cleared)this.next.horn=min(this.next.horn,t+2.5);this.cleared=clear>.3
      ahead('drip',()=>passage>.4?.35+R()*1.5:.5+R()*2,at=>this.drip(at,passage,.35*open+.12*(tea+span)))
      ahead('frog',()=>9+R()*15,at=>this.frogTalk(at,n))
      ahead('horn',()=>50+R()*55,at=>this.horn(at,n*(.5+.5*out)*(1+.7*clear)))
      if(n>fade)ahead('motif',()=>30+R()*28,at=>this.motif(at,this.now,.95*n))
    }
    if(fade>.05){
      const f=this.toward([fall.x,fall.yLand,fall.z],[fall.x,fall.yTop,fall.z]),shut=1-.15*tea-.15*span-.15*cellar-.12*passage-.3*open*ease(14,17,e.z)
      this.set(this.drop1,.175*shut/(1+(f.d/9.5)**1.4),(1500+4300/(1+(f.d/8)**2))*mix(.55,1,shut),f.pan*.6)
      const q=this.toward(...stream);this.set(this.brook,.15/(1+q.d*q.d*.05)*(1-.4*(tea+span)-.3*cellar),6500-3000*(tea+span+cellar),q.pan*.6)
      this.to(this.wind.gain,(1.08+.12*ease(4,11,e.y))*(open+.85*(tea+span)+.6*cellar+.35*passage)*(1-.6*exp(-f.d/7)),.3)
      ahead('bird',()=>3+R()*8,at=>this.bird(at,fade*(open+.75*(tea+span)+.4*(passage+cellar))))
      ahead('plink',()=>1.6+R()*4.5,at=>this.plink(at,1000+R()*1200,(.004+.014/(1+q.d*q.d*.15))*fade,R()*1.4-.7))
      if(fade>=n)ahead('motif',()=>12+R()*13,at=>this.motif(at,this.later,fade*1.4))
    }
  }
  // The street's crossing with a gentler onset: it is quieter up here.
  travel(later){
    const at=this.ctx.currentTime+.01
    this.tone(this.master,at,later?92:58,.36,{attack:.32,decay:2.4,to:later?31:88});this.burst(this.master,at,240,.26,1.4,{to:60,attack:.28})
    for(const [i,n]of(later?[50,57,62,69,76]:[76,69,62,57,50]).entries())this.tone(this.master,at+.5+i*.42,midi(n),.045,{attack:.35,decay:3.6,pan:i*.3-.6,hall:1.2})
  }
  // --- voices of the place ---
  drip(at,passage,open){
    const f=560+this.R()*760,p=this.R()*1.4-.7,v=(.017+this.R()*.018)*(passage+open)
    this.tone(this.now,at,f,v,{attack:.005,decay:.1,to:f*1.32,pan:p,hall:.25});if(passage>.2)this.tone(this.tunnelIn,at,f,v*1.6*passage,{attack:.005,decay:.09,to:f*1.32,pan:p})
  }
  // Tree frogs: one low, long, softly pulsed call; another answers from further along the slope.
  frogTalk(at,v){
    const i=this.R()*4|0,one=frogs[i],two=frogs[(i+1+this.R()*3|0)%4];let t=at
    for(let k=0,n=1+this.R()*3|0;k<=n;k++){const [x,y,z,f]=k%2?two:one,w=this.toward([x,y,z]),len=.55+this.R()*.35;this.frog(t,f*(.985+this.R()*.03),len,.1*v/(1+w.d*.07),w.pan*.8);t+=len+.7+this.R()*1.3}
  }
  frog(at,f,len,v,pan){
    const c=this.ctx,g=c.createGain(),am=c.createGain(),p=c.createStereoPanner(),lfo=c.createOscillator(),end=at+len+.25
    g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(v,at+.12);g.gain.linearRampToValueAtTime(v*.8,at+len*.7);g.gain.linearRampToValueAtTime(0,end-.02)
    am.gain.value=.6;lfo.frequency.setValueAtTime(21,at);lfo.frequency.linearRampToValueAtTime(15,end);lfo.connect(this.gain(.36,am.gain));lfo.start(at);lfo.stop(end);p.pan.value=pan
    for(const [k,a]of[[1,1],[2,.3],[3,.09]]){const o=c.createOscillator();o.frequency.setValueAtTime(f*k*.94,at);o.frequency.linearRampToValueAtTime(f*k,at+.16);o.frequency.linearRampToValueAtTime(f*k*.95,end);o.connect(this.gain(a,am));o.start(at);o.stop(end)}
    am.connect(g);g.connect(p);p.connect(this.frogTone);p.connect(this.gain(.45,this.hallIn))
  }
  horn(at,v){const p=this.toward([harbour.x,harbour.y,harbour.z]).pan*.6;for(const [f,a]of[[116.5,.03],[117.1,.022],[174.6,.014],[233.4,.02],[350,.011],[466,.004]])this.tone(this.now,at,f,a*v,{attack:1.1,decay:3.2,to:f*.99,pan:p,hall:1.3})}
  motif(at,bus,v){
    let i=this.R()*cells.length|0;if(i===this.cell)i=(i+1)%cells.length;this.cell=i;const slow=1+this.R()*.3,side=this.R()*.8-.4
    cells[i].forEach(([n,s],k)=>{const f=midi(n),t=at+s*slow+this.R()*.05,a=(.036-.004*k)*v,pan=side*(k%2?-1:1)
      this.tone(bus,t,f,a,{attack:.03,decay:6,pan,hall:1.1*v});this.tone(bus,t,f*1.0025,a*.5,{attack:.05,decay:5,pan:-pan,hall:.6*v});this.tone(bus,t,f*2.41,a*.14,{attack:.012,decay:1.9,pan,hall:.6*v})})
    if(this.R()<.3)this.tone(bus,at+.4,midi(40),.028*v,{attack:2.5,decay:7,hall:.4*v})
  }
  // Dawn on the mountain: invented calls, each sung once and left to the valley.
  bird(at,v=1){
    const R=this.R,p=R()*1.8-.9,a=(.015+R()*.023)*v,k=R(),B=this.later,sing=(t,f,to,len,g=1,h=.9)=>{this.tone(B,at+t,f,a*g,{attack:.03+len*.25,decay:len,to,pan:p,hall:h});this.tone(B,at+t,f*2,a*g*.08,{attack:.03,decay:len*.6,to:to*2,pan:p})}
    if(k<.34){const f=1750+R()*350;sing(0,f,f*.985,.34);sing(.52,f*1.335,f*1.31,.26);sing(.86,f*1.12,f*.99,.6)}       // clear whistle of three notes
    else if(k<.6){const f=2500+R()*600,n=2+R()*3|0;for(let i=0;i<n;i++)sing(i*.29,f,f*(i%2?.88:1.14),.13,.75,.6)}     // small talk in a bush
    else if(k<.82){const f=690+R()*90;for(let i=0;i<2+(R()*2|0);i++)sing(i*.78,f*(i?.94:1),f*.9,.4,1.3,1.1)}           // low, round, far away
    else{const f=2950+R()*500;for(let i=0;i<7;i++)sing(i*.105,f*(1-.045*i),f*(.97-.045*i),.07,.6-.05*i,.6)}         // falling run
  }
  // Shaped noise: env and sweep are [seconds, value]; `am` beats it softly (Hz of the audible pulse).
  sweep(bus,at,{type='bandpass',q=.8,sweep,env,am=0,pan=0,panTo=pan,hall=0}){
    const c=this.ctx,s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain(),p=c.createStereoPanner(),end=at+env.at(-1)[0];s.buffer=this.noise;s.loop=true;b.type=type;b.Q.value=q
    b.frequency.setValueAtTime(sweep[0][1],at);for(const [t,f]of sweep)if(t)b.frequency.exponentialRampToValueAtTime(f,at+t)
    g.gain.setValueAtTime(0,at);for(const [t,v]of env)if(t)g.gain.linearRampToValueAtTime(v,at+t)
    p.pan.setValueAtTime(pan,at);if(panTo!==pan)p.pan.linearRampToValueAtTime(panTo,end)
    s.connect(b);if(am){const m=c.createGain(),o=c.createOscillator();m.gain.value=0;o.frequency.value=am/2;o.connect(m.gain);o.start(at);o.stop(end+.03);b.connect(m);m.connect(g)}else b.connect(g)
    g.connect(p);p.connect(bus);if(hall)p.connect(this.gain(hall,this.hallIn));s.start(at,any()*3);s.stop(end+.03)
  }
  wood(bus,at,v,pan,list,low=130){this.burst(bus,at,low,v,.1,{type:'lowpass',q:1.1,attack:.006,pan});list.forEach((f,i)=>this.tone(bus,at,f,v*.24/(i+1),{attack:.004,decay:.13/(1+i*.4),to:f*.97,pan}))}
  use(kind,o={},at={}){
    const e=this.ear,t=this.ctx.currentTime+.006,dy=(o.y??e.y)-e.y,d=hypot(at.d||0,dy),side=clamp((at.pan||0)*.6,-1,1),r=.96+any()*.08,fixed=kind!=='flock'&&o.x!==undefined,portal=kind==='door'||kind==='window'
    const spot=fixed&&this.spot([o.x,o.y??e.y,o.z],this.hands,kind==='bell'?22:8,portal),B=spot?spot.in:this.hands,pan=spot?0:side,far=spot?this.pass(spot).k:1
    const v=({door:2.5,window:2.2,kettle:3.4,pour:2.7,cup:2.5,match:2.1,paper:4.8,purr:2.7,flock:1.3,bell:.8+.5*(1-(o.force??1))}[kind]||1)*(kind==='bell'||kind==='flock'?1/(1+d*d*.006):1/(1+d*d*.045))*(portal&&abs(dy)>2.6?.35:1)
    if(v>.3)this.near=max(this.near,t+(lasts[kind]||0)*(kind==='bell'?.4+.6*(o.force??1):1))
    if(kind==='door'||kind==='window'){
      // Wood running in a wooden groove, then a soft stop. A window is lighter and slower.
      const w=kind==='window',T=w?1.1:.68,k=o.on?1:.92
      this.sweep(B,t,{q:.7,sweep:[[0,(w?210:150)*k*r],[T,(w?290:215)*k*r]],env:[[.09,.32*v],[T*.6,.26*v],[T,.14*v],[T+.12,0]],am:w?17:22,pan})
      this.sweep(B,t,{q:.6,sweep:[[0,620*r],[T,900*r]],env:[[.12,.085*v],[T*.7,.07*v],[T+.1,0]],pan})
      this.wood(B,t+.01,.1*v,pan,[310*r,505*r]);this.wood(B,t+T,(w?.3:.42)*v,pan,w?[262*r,430*r,700*r]:[196*r,335*r,540*r],w?170:125)
      if(w&&o.on)this.sweep(this.now,t+.3,{q:.4,sweep:[[0,500],[1.6,900]],env:[[.8,.05*v],[2.2,0]],pan:side})   // the first breath of fog
    }else if(kind==='kettle'&&o.part){
      // Iron leaves the rests, or comes back to them.
      const set=o.part==='set';this.heat=1;this.tone(B,t+.03,(set?1040:1180)*r,(set?.022:.028)*v,{attack:.004,decay:.45,pan,hall:.15});this.tone(B,t+.03,1905*r,.012*v,{attack:.004,decay:.3,pan});this.burst(B,t+.03,set?300:420,(set?.12:.07)*v,.09,{attack:.005,pan})
    }else if(kind==='kettle'){
      this.heat=1;this.tone(B,t+.05,1180*r,.028*v,{attack:.004,decay:.5,pan,hall:.15});this.tone(B,t+.05,1905*r,.014*v,{attack:.004,decay:.35,pan});this.burst(B,t+.05,420,.08*v,.09,{attack:.005,pan})
      this.water(B,t+.5,1.7,520,820,.8*v,pan);this.tone(B,t+2.5,1130*r,.02*v,{attack:.005,decay:.45,pan,hall:.15})
    }else if(kind==='pour')this.water(B,t+.05,o.len||2.7,o.f?.[0]||470,o.f?.[1]||1240,v,pan)
    else if(kind==='paper'){
      // A fingertip against oiled paper and a creak of the wire.
      this.sweep(B,t,{q:.6,sweep:[[0,900*r],[.16,560]],env:[[.03,.05*v],[.09,.03*v],[.22,0]],pan});this.burst(B,t,210*r,.09*v,.07,{type:'lowpass',attack:.006,pan});this.tone(B,t+.12,980*r,.0045*v,{attack:.03,decay:.16,to:1060*r,pan})
    }
    else if(kind==='cup'){
      this.burst(B,t,260,.2*v,.07,{type:'lowpass',attack:.004,pan});for(const [f,a,l]of[[1420,.034,.32],[2290,.022,.2],[3480,.008,.1]])this.tone(B,t,f*r,a*v,{attack:.003,decay:l,pan,hall:.12})
      this.tone(B,t+.13,1450*r,.011*v,{attack:.004,decay:.2,pan})
    }else if(kind==='match'){
      this.sweep(B,t,{q:.7,sweep:[[0,1500],[.24,2500]],env:[[.06,.05*v],[.2,.075*v],[.34,0]],pan})
      this.sweep(B,t+.2,{type:'lowpass',q:.5,sweep:[[0,500],[.22,1700],[1.6,420]],env:[[.16,.15*v],[.5,.07*v],[1.7,0]],pan})
    }else if(kind==='bell'){
      // Small cast bronze struck with wood: hum, prime, tierce, quint, nominal, each a slightly mistuned pair that beats.
      const w=o.force??1,f=523*(.998+any()*.004);this.burst(B,t,700,.1*v*w,.05,{attack:.004,pan})
      for(const [k,a,l,b]of[[.5,.07,12,.35],[1,.085,9,.6],[1.19,.045,6.5,.9],[1.51,.026,4.5,.7],[2.01,.04,4.8,1.3],[2.68,.014,2.4,1.7],[4.1,.006,1.1,2]].slice(0,w<.5?4:7))for(const q of[-.5,.5])this.tone(B,t,f*k+b*q,a*v*w*(k>2?w:1)*(q>0?.62:.45),{attack:.005,decay:w<.5?l*.6:l,pan:clamp(pan+q*.3,-1,1),hall:.5*mix(.2,1,far)})
    }else if(kind==='purr'){
      // Breath in, breath out: a soft flutter with enough warmth above the bass to be heard on small speakers.
      let q=t;for(let i=0;i<5;i++){const out=i%2,l=out?1.05:.8,a=(out?.2:.14)*v*(i===4?.6:1),E=k=>[[l*.3,a*k],[l*.75,a*k*.85],[l,0]];this.sweep(B,q,{q:.9,sweep:[[0,out?165:195]],env:E(1.5),am:out?23:26,pan});this.sweep(B,q,{q:.8,sweep:[[0,out?430:520]],env:E(.55),am:out?23:26,pan});q+=l+.06}
    }else if(kind==='flock'){
      // Wings: air in slow pulses, spreading over the valley and away.
      for(let i=0;i<9;i++){const s=any()*.7,l=1.7+any()*1.7,a=(.05+any()*.045)*v,go=clamp(pan+(any()-.5)*2);this.sweep(B,t+s,{q:.7,sweep:[[0,900+any()*500],[l,520]],env:[[.12,a],[l*.4,a*.6],[l,0]],am:8+any()*4,pan:clamp(pan+(any()-.5)*.5,-1,1),panTo:(any()-.5)*1.8+go*.1>0?.85:-.85,hall:.25})}
      for(let i=0;i<4;i++){const f=1900+any()*700;this.tone(B,t+.5+i*.45+any()*.3,f,.011*v,{attack:.03,decay:.14,to:f*.88,pan:any()*1.6-.8,hall:.8})}
    }else if(kind==='knock')this.wood(B,t,.4*v,pan,[230*r,410*r,690*r])
  }
  // Water into a vessel: the hollow note climbs as the air above the water gets shorter. Bubbles are many, small and even.
  water(bus,at,T,f0,f1,v,pan){
    this.sweep(bus,at,{q:2.6,sweep:[[0,f0],[T,f1]],env:[[.22,.15*v],[T*.8,.13*v],[T+.12,0]],pan})
    this.sweep(bus,at,{q:.5,sweep:[[0,1700],[T,2300]],env:[[.25,.034*v],[T*.8,.03*v],[T+.1,0]],pan})
    for(let s=.1;s<T;s+=.05+any()*.05){const f=(f0+(f1-f0)*s/T)*(.9+any()*.5);this.tone(bus,at+s,f,.011*v*(.7+any()*.3),{attack:.008,decay:.06,to:f*1.12,pan})}
  }
  step(surface='stone',speed=1.4){
    const at=this.ctx.currentTime+.004,v=clamp(.35+speed*.28,.3,1.25)*(.88+any()*.24),s=this.foot^=1,pan=s?.1:-.1,r=.9+any()*.2,B=this.steps
    if(surface==='stream'){
      this.burst(B,at,620*r,.13*v,.26,{q:.5,to:1350*r,attack:.035,pan});this.burst(B,at+.06,2200*r,.045*v,.24,{q:.5,to:1300,attack:.035,pan})
      for(let i=0;i<4;i++){const f=700+any()*1000;this.tone(B,at+.05+any()*.26,f,.01*v,{attack:.005,decay:.06,to:f*1.3,pan})}
    }else if(surface==='wood'){
      // Old planks: a hollow heel, a softer toe, now and then a tired joint.
      this.burst(B,at,135*r,.36*v,.1,{type:'lowpass',q:1.3,attack:.005,pan});for(const [f,a]of[[172,.05],[296,.028],[455,.012]])this.tone(B,at,f*r,a*v,{attack:.005,decay:.1,to:f*r*.95,pan});this.burst(B,at+.085,480*r,.05*v,.07,{attack:.008,pan})
      if(any()<.11){const f=250+any()*110;this.sweep(B,at+.05,{q:9,sweep:[[0,f],[.12,f*1.22],[.26,f*1.08]],env:[[.07,.05*v],[.18,.035*v],[.27,0]],am:46,pan})}
    }else if(surface==='earth'){
      this.burst(B,at,120*r,.42*v,.1,{type:'lowpass',q:.8,attack:.007,pan});this.burst(B,at+.02,560*r,.05*v,.1,{q:.5,to:380,attack:.012,pan});this.burst(B,at+.09,820*r,.022*v,.09,{q:.5,attack:.014,pan})
    }else{
      const wet=surface==='dry'?0:surface==='wet'||this.damp!==false?1:.3
      this.burst(B,at,165*r,.42*v,.085,{type:'lowpass',q:1.1,attack:.005,pan});this.burst(B,at+.075,1000*r,.055*v,.07,{attack:.007,pan});this.burst(B,at+.006,1900*r,.035*v,.04,{q:.7,attack:.005,pan})
      if(wet){this.burst(B,at+.014,2700*r,.06*v*wet,.12,{q:.5,to:1500,attack:.01,pan});for(let i=0;i<2;i++)if(any()<wet){const f=650+any()*750;this.tone(B,at+.05+any()*.12,f,.008*v,{attack:.004,decay:.04,to:f*1.7,pan})}}
    }
  }
  // Things pushed over: a hollow wooden stool, a light bamboo basket.
  knock(kind,force,pan=0,near=1){
    const at=this.ctx.currentTime+.004,v=clamp(force*.22,.05,.6)*near,r=.94+any()*.12,B=this.steps
    if(/basket|bamboo/.test(kind)){this.burst(B,at,240*r,.42*v,.08,{type:'lowpass',attack:.005,pan});for(let i=0;i<4;i++)this.burst(B,at+i*.024+any()*.012,(760+any()*620)*r,.17*v*(1-i*.18),.05,{q:1.8,attack:.005,pan});this.tone(B,at,370*r,.07*v,{attack:.004,decay:.08,pan})}
    else this.wood(B,at,.6*v,pan,[205*r,372*r,610*r],140)
  }
}
