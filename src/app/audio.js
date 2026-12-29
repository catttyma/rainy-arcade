// OWNER: atmosphere agent. Everything heard is synthesised here; nothing is created before start().
// Rain follows two field recordings (measured in tools/rain-lab.html): thousands of drops a second fuse into smooth noise
// that is strongest from 500 Hz to 3 kHz and falls steeply above 5 kHz. Single drops only shimmer faintly inside it.
import {random} from '../kit.js'

const {PI,sin,cos,exp,abs,min,max,floor,hypot,random:any}=Math
const clamp=(v,a=0,b=1)=>min(b,max(a,v)),ease=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)},midi=n=>440*2**((n-69)/12)
const LEVEL=.5
// Places that make sound (metres). Shops may move; these are only bearings.
const shopTune=[-8.6,2.5],claws=[[8.4,12.5],[-8.4,-22.5]],hums=[[-5.6,14],[5.6,-2],[-5.6,-22],[5.6,30]],spouts=[[4,-39.8],[-4,-29.8],[4,-19.8],[-4,-9.8],[4,.2],[-4,10.2],[4,20.2],[-4,30.2],[4,35.2]]

export class Soundscape{
  constructor(ctx,destination=ctx.destination,seed=5){
    this.ctx=ctx;this.R=random(seed);this.beds={};this.foot=0;this.next={tune:.6,claw:5,drip:.2,bird:1.5,score:3,car:4,insect:2,plink:1};this.last={trainX:null}
    const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-9;limiter.knee.value=6;limiter.ratio.value=18;limiter.attack.value=.003;limiter.release.value=.18
    // A soft clipper after the limiter guarantees headroom for the first milliseconds of a transient.
    const clip=ctx.createWaveShaper(),curve=new Float32Array(2049);for(let i=0;i<2049;i++){const x=i/1024-1;curve[i]=Math.tanh(x*1.15)*.86}clip.curve=curve
    this.master=this.gain(0);this.master.connect(limiter);limiter.connect(clip);clip.connect(destination)
    this.now=this.gain(0,this.master);this.later=this.gain(0,this.master);this.rush=this.gain(0,this.master);this.steps=this.gain(2.9,this.master)
  }
  // Rendering the beds takes a few hundred milliseconds in all; `pause` spreads it over frames.
  async init(pause=()=>{}){for(const f of this.buffers()){f();await pause()}this.build();this.ready=true;return this}
  gain(v,to){const g=this.ctx.createGain();g.gain.value=v;if(to)g.connect(to);return g}
  filter(type,f,q=.7,to){const n=this.ctx.createBiquadFilter();n.type=type;n.frequency.value=f;n.Q.value=q;if(to)n.connect(to);return n}
  pan(v,to){const p=this.ctx.createStereoPanner();p.pan.value=v;p.connect(to);return p}
  to(p,v,k=.08){p.setTargetAtTime(v,this.ctx.currentTime,k)}
  // Seamless loop: grains wrap around the end of the buffer.
  loop(seconds,fill){
    const hz=this.ctx.sampleRate,n=floor(seconds*hz),b=this.ctx.createBuffer(2,n,hz),l=b.getChannelData(0),r=b.getChannelData(1);fill(l,r,n,hz)
    let m=0;for(let i=0;i<n;i+=3)m+=l[i]*l[i];const k=.16/Math.sqrt(m/(n/3)+1e-12);for(let i=0;i<n;i++){l[i]=Math.tanh(l[i]*k*1.6)*.62;r[i]=Math.tanh(r[i]*k*1.6)*.62}
    return b
  }
  // Smooth rain: noise shaped by filters, given as [type, Hz], with soft drops of similar loudness mixed in underneath.
  shower(seconds,shape,drops,mix){
    const hz=this.ctx.sampleRate,n=floor(seconds*hz),R=this.R,b=this.ctx.createBuffer(2,n,hz),fade=floor(hz*.25)
    for(let c=0;c<2;c++){
      const a=new Float32Array(n+fade),d=new Float32Array(n+fade)
      for(let i=0;i<a.length;i++)a[i]=R()+R()+R()-1.5
      for(const [type,f]of shape){const k=1-exp(-2*PI*f/hz);let y=0;for(let i=0;i<a.length;i++){y+=(a[i]-y)*k;a[i]=type==='low'?y:a[i]-y}}
      // A drop: a rounded thud into the water film, then a short falling-off ring.
      for(let k=0;k<drops.rate*seconds;k++){
        const at=floor(R()*(n+fade)),f=drops.f[0]*(drops.f[1]/drops.f[0])**R(),len=floor((drops.len[0]+R()*(drops.len[1]-drops.len[0]))*hz),v=.6+.4*R(),rise=max(8,floor(hz*.0012)),w=2*PI*f/hz,dec=exp(-5/len);let e=v
        for(let i=0;i<len&&at+i<d.length;i++){d[at+i]+=sin(w*i*(1+.25*i/len))*e*(i<rise?.5-.5*cos(PI*i/rise):1);e*=dec}
      }
      const rms=q=>{let m=0;for(let i=0;i<q.length;i+=3)m+=q[i]*q[i];return Math.sqrt(m/(q.length/3))+1e-9},ka=.16/rms(a),kd=.16*mix/rms(d),o=b.getChannelData(c)
      for(let i=0;i<n+fade;i++)a[i]=a[i]*ka+d[i]*kd
      // Equal-power crossfade of the tail into the head, so that the loop has no seam.
      for(let i=0;i<n;i++){if(i<fade){const t=i/fade*PI/2;o[i]=a[i]*sin(t)+a[n+i]*cos(t)}else o[i]=a[i]}
    }
    return b
  }
  buffers(){
    const R=this.R,ctx=this.ctx,hz=ctx.sampleRate
    const noise=ctx.createBuffer(1,hz*4,hz),d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R()*2-1;this.noise=noise
    const grains=(count,make)=>(l,r,n)=>{for(let k=0;k<count;k++){const g=make(),at=floor(R()*n),len=floor(g.len*hz),p=g.pan??R();const gl=cos(p*PI/2)*g.a,gr=sin(p*PI/2)*g.a
      let ph=0,lp=0;const w=2*PI*g.f/hz,dec=exp(-6/len);let e=1
      for(let i=0;i<len;i++){ph+=w*(1+(g.bend||0)*i/len);const nz=R()*2-1;lp+=(nz-lp)*g.tone;const v=(sin(ph)*g.ring+lp*(1-g.ring))*e*min(1,i/6);e*=dec;const j=(at+i)%n;l[j]+=v*gl;r[j]+=v*gr}}}
    const vol=()=>.05+R()**5
    return[()=>{this.beds.asphalt=this.shower(7.3,[['high',90],['low',1400],['low',5200],['low',6800]],{rate:2600,f:[500,2600],len:[.006,.018]},.3)},
    // Sheet roof heard from below: the same shower through a panel, darker and rounder.
    ()=>{this.beds.roof=this.shower(6.1,[['high',150],['low',420],['low',1500],['low',4000]],{rate:700,f:[210,760],len:[.018,.05]},.38)},
    ()=>{this.beds.gurgle=this.loop(3.9,(l,r,n)=>grains(520,()=>({a:vol(),len:.02+R()*.06,f:350+R()*900,ring:.93,bend:.9*R(),tone:.2}))(l,r,n))},
    // Standing water, 2126: a thin clear trickle. Many small bubbles of similar loudness, high enough not to sound boxed in.
    ()=>{this.beds.lap=this.shower(9.1,[['high',420],['high',300],['low',2600],['low',7000]],{rate:420,f:[850,3600],len:[.012,.045]},.42)},
    ()=>{const len=floor(hz*2.6),ir=ctx.createBuffer(2,len,hz);for(let c=0;c<2;c++){const a=ir.getChannelData(c);let lp=0;for(let i=0;i<len;i++){const t=i/hz;lp+=((R()*2-1)-lp)*(.5*exp(-t*1.1)+.05);a[i]=lp*exp(-t*2.4)*min(1,t*90)}}
    this.hall=ctx.createConvolver();this.hall.buffer=ir;this.hallIn=this.gain(1,this.hall);this.hall.connect(this.gain(.5,this.master))}]
  }
  play(buffer,to,{rate=1,at=0,loop=true}={}){const s=this.ctx.createBufferSource();s.buffer=buffer;s.loop=loop;s.playbackRate.value=rate;s.connect(to);s.start(0,at);return s}
  // Band of moving air.
  air(f,q,level,bus,rate=.1,drift=.2){
    const g=this.gain(level,bus),b=this.filter('bandpass',f,q,g),o=this.ctx.createOscillator(),a=this.gain(f*drift,b.frequency);o.frequency.value=rate;o.connect(a);o.start();this.play(this.noise,b,{at:this.R()*3.5});return g
  }
  build(){
    const c=this.ctx,N=this.now,L=this.later
    // now: rain
    this.rainRoad=this.gain(0,N);this.rainGust=this.gain(1,this.rainRoad);this.roadTone=this.filter('lowpass',9000,.4,this.rainGust);this.play(this.beds.asphalt,this.roadTone);this.play(this.beds.asphalt,this.gain(.5,this.roadTone),{rate:.87,at:3})
    // Gusts: the whole shower breathes slowly by a decibel or two.
    for(const [f,v]of[[.061,.09],[.137,.05]]){const o=c.createOscillator();o.frequency.value=f;o.connect(this.gain(v,this.rainGust.gain));o.start()}
    this.rainRoof=this.gain(0,N);this.play(this.beds.roof,this.rainRoof);this.play(this.beds.roof,this.gain(.6,this.rainRoof),{rate:.71,at:1.7})
    this.air(900,.5,.03,N,.05,.2)
    // now: city floor, tyres on a wet avenue somewhere
    this.air(78,.8,.5,N,.031,.2);this.air(230,.7,.11,N,.043,.3)
    this.avenue=this.gain(0,N);this.avenuePan=this.pan(-.3,this.avenue);this.air(1100,.6,.32,this.avenuePan,.03,.2)
    // now: fluorescent ballast
    this.hum=this.gain(0,N);this.humPan=this.pan(0,this.hum);const hb=this.filter('lowpass',1400,.6,this.humPan);for(const [f,v]of[[120,.5],[240.4,.3],[360,.16],[479.4,.1],[961,.05]]){const o=c.createOscillator();o.type=f<200?'triangle':'sine';o.frequency.value=f;o.connect(this.gain(v,hb));o.start()}
    this.spout=this.gain(0,N);this.spoutPan=this.pan(0,this.spout);this.play(this.beds.gurgle,this.spoutPan);this.play(this.beds.asphalt,this.filter('bandpass',1700,.6,this.gain(.3,this.spoutPan)),{rate:1.1})
    // now: shop radio behind glass, and the claw arcade
    this.tune=this.gain(0,N);this.tunePan=this.pan(0,this.tune);this.tuneTone=this.filter('lowpass',700,.8,this.tunePan);this.tuneIn=this.filter('highpass',190,.6,this.tuneTone);const box=this.filter('peaking',520,1.4,this.tuneIn);box.gain.value=6;this.radio=box
    this.claw=this.gain(0,N);this.clawPan=this.pan(0,this.claw);this.clawTone=this.filter('lowpass',2200,.6,this.clawPan)
    // train
    this.train=this.gain(0,N);this.trainPan=this.pan(0,this.train);this.air(52,1.1,1.5,this.trainPan,.21,.08);this.air(120,.9,.9,this.trainPan,.33,.1);this.air(410,.9,.3,this.trainPan,.27,.1);this.air(1700,.8,.1,this.trainPan,.4,.1)
    this.whine=this.gain(.02,this.trainPan);this.motor=[1,1.503,2.01].map(k=>{const o=c.createOscillator();o.frequency.value=412*k;o.connect(this.gain(.4/k,this.whine));o.start();return[o,k]})
    // later: wind in leaves, water
    this.air(190,.7,.13,L,.045,.3);this.leaves=this.air(1900,.5,.075,this.filter('lowpass',4200,.5,L),.06,.25);this.air(900,.6,.06,L,.083,.3);this.breath=c.createOscillator();this.breath.frequency.value=.071;this.breath.connect(this.gain(.035,this.leaves.gain));this.breath.start()
    this.lap=this.gain(.2,L);this.play(this.beds.lap,this.lap);this.play(this.beds.lap,this.pan(.4,this.gain(.5,this.lap)),{rate:.86,at:3})
    // The water swells and settles instead of ticking.
    for(const [f,v]of[[.083,.05],[.19,.03]]){const o=c.createOscillator();o.frequency.value=f;o.connect(this.gain(v,this.lap.gain));o.start()}
    // crossing: deep pressure, a tearing band and reversed shimmer
    this.rushBand=this.filter('bandpass',300,.8,this.rush);this.play(this.noise,this.rushBand);this.air(60,1.6,1.7,this.rush,.6,.2);this.rushHigh=this.filter('bandpass',2600,3,this.gain(.3,this.rush));this.play(this.noise,this.rushHigh,{at:2})
  }
  // One enveloped voice. attack/decay in seconds; exponential tails, always stopped.
  tone(bus,at,f,level,{attack=.005,decay=.3,type='sine',to=f,pan=null,hall=0}={}){
    const c=this.ctx,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,at);if(to!==f)o.frequency.exponentialRampToValueAtTime(to,at+attack+decay*.7)
    g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(level,at+attack);g.gain.setTargetAtTime(0,at+attack,decay/4.5)
    o.connect(g);let out=g;if(pan!==null){out=c.createStereoPanner();out.pan.value=pan;g.connect(out)}out.connect(bus);if(hall)out.connect(this.gain(hall,this.hallIn));o.start(at);o.stop(at+attack+decay*1.7);return o
  }
  burst(bus,at,f,level,decay,{q=.8,type='bandpass',to=f,attack=.003,pan=null}={}){
    const c=this.ctx,s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();s.buffer=this.noise;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,at);if(to!==f)b.frequency.exponentialRampToValueAtTime(to,at+decay)
    g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(level,at+attack);g.gain.setTargetAtTime(0,at+attack,decay/4.5)
    s.connect(b);b.connect(g);let out=g;if(pan!==null){out=c.createStereoPanner();out.pan.value=pan;g.connect(out)}out.connect(bus);s.start(at,any()*3);s.stop(at+attack+decay*1.7)
  }
  drop(bus,at,f,level,pan){this.tone(bus,at,f,level,{attack:.004,decay:.08,to:f*1.5,pan,hall:.25});this.burst(bus,at,min(3200,f*2.2),level*.22,.025,{pan,attack:.004})}
  // A drop into still water: a faint tick, then the bubble it traps rings clear and rises slightly.
  plink(at,f,level,pan){
    this.tone(this.later,at,f,level,{attack:.003,decay:.11,to:f*1.22,pan,hall:.5});this.tone(this.later,at+.002,f*2.02,level*.16,{attack:.002,decay:.05,to:f*2.4,pan,hall:.3})
    if(this.R()<.35)this.tone(this.later,at+.07+this.R()*.05,f*1.35,level*.35,{attack:.003,decay:.07,to:f*1.6,pan,hall:.5})
  }
  bearing([x,z],s){const dx=x-s.x,dz=z-s.z,d=hypot(dx,dz)+.001;return{d,pan:clamp((dx*cos(s.yaw)-dz*sin(s.yaw))/max(d,1.2),-1,1)}}

  // Shop radio: an original slow tune in D pentatonic, eight bars of four, with a walking bass and a brushed beat.
  radioBar(at){
    const lead=[[62,0,1.5],[66,1.5,.5],[69,2,2]],B=this.bar=(this.bar??-1)+1
    const bars=[[[69,0,1],[71,1,.5],[74,1.5,1.5],[71,3,1]],[[66,0,1.5],[64,1.5,.5],[62,2,2]],[[64,0,.5],[66,.5,.5],[69,1,1.5],[66,2.5,.5],[64,3,1]],[[59,0,1],[62,1,.5],[64,1.5,2.5]],[[74,0,1.5],[76,1.5,.5],[71,2,1],[69,3,1]],[[71,0,.5],[69,.5,.5],[66,1,1],[62,2,2]],[[59,0,1],[62,1,1],[66,2,.5],[64,2.5,1.5]],lead]
    const roots=[38,43,45,43,38,47,45,38],chord=[[62,66,69],[59,62,67],[61,64,69],[59,62,67],[62,66,69],[59,62,66],[61,64,69],[62,66,69]],beat=60/82,k=B%8
    if(floor(B/8)%3!==2)for(const [n,s,d]of bars[k]){const f=midi(n+12),t=at+s*beat+this.R()*.012;for(const q of[-1,1])this.tone(this.radio,t,f*(1+q*.0025),.13,{attack:.03,decay:d*beat*1.15,type:'triangle'})}
    for(const s of[0,2])this.tone(this.radio,at+s*beat,midi(roots[k]+(s?7:0)+12),.3,{attack:.01,decay:.8,type:'triangle'})
    for(const s of[1,2.5,3])for(const n of chord[k])this.tone(this.radio,at+s*beat,midi(n),.05,{attack:.006,decay:.32,type:'triangle'})
    for(let s=0;s<4;s+=.5)this.burst(this.radio,at+(s+(s%1?.08:0))*beat,5200,s%1?.05:.09,.06)
    return beat*4
  }
  clawJingle(at){
    const R=this.R,root=[72,74,77][R()*3|0],steps=[[0,4,7,12,16,12,19],[12,7,9,4,7,0],[0,0,7,7,12,16,14,12]][R()*3|0]
    steps.forEach((n,i)=>{const f=midi(root+n);this.tone(this.clawTone,at+i*.115,f,.09,{attack:.003,decay:.12,type:'square'});this.tone(this.clawTone,at+i*.115,f*2,.03,{attack:.003,decay:.09})})
  }
  // 2126: slow bells from a D lydian set; long silences are part of it.
  scoreNote(at){
    const R=this.R,set=[50,57,62,64,66,68,69,73,76,78],i=R()*set.length|0,n=set[i],f=midi(n),v=.034+.02*R(),pan=R()*1.2-.6
    this.tone(this.later,at,f,v,{attack:.02+R()*.03,decay:5.5,pan,hall:1.1});this.tone(this.later,at,f*2.003,v*.35,{attack:.01,decay:2.8,pan,hall:.9});this.tone(this.later,at+.004,f*3.01,v*.1,{attack:.004,decay:1.1,pan,hall:.6})
    if(R()<.4){const m=set[(i+2+R()*3|0)%set.length];this.tone(this.later,at+.7+R()*.9,midi(m),v*.7,{attack:.04,decay:5,pan:-pan,hall:1.2})}
    if(R()<.3)for(const q of[-1,1])this.tone(this.later,at,midi(38)*(1+q*.002),.035,{attack:3,decay:8,pan:q*.5,hall:.5})
  }
  bird(at){
    const R=this.R,p=R()*1.8-.9,v=.012+R()*.022,kind=R()
    if(kind<.45){const f=2300+R()*1200,n=2+R()*4|0;for(let i=0;i<n;i++)this.tone(this.later,at+i*.17,f*(1+.16*sin(i*2.1)),v,{attack:.02,decay:.12,to:f*(i%2?1.22:.86),pan:p,hall:.4})}
    else if(kind<.8){const f=3600+R()*1400;for(let i=0;i<9;i++)this.tone(this.later,at+i*.062,f*(1-.02*i),v*.6*(1-i*.07),{attack:.006,decay:.045,to:f*.9,pan:p,hall:.3})}
    else for(let i=0;i<3;i++)this.tone(this.later,at+i*.62,[520,520,455][i],v*1.3,{attack:.07,decay:.42,to:[495,500,430][i],pan:p,hall:.7}) // dove
  }
  insect(at){const f=4300+this.R()*900,p=this.R()*1.6-.8,n=16+this.R()*20|0;for(let i=0;i<n;i++)this.tone(this.later,at+i*.047,f,.0055*sin(PI*(i+.5)/n),{attack:.006,decay:.028,pan:p})}

  step(surface='wet',speed=1.4){
    const at=this.ctx.currentTime+.004,v=clamp(.35+speed*.28,.3,1.25),s=this.foot^=1,pan=s?.1:-.1,r=.92+any()*.16,B=this.steps
    if(surface==='water'||surface==='wade'){
      this.burst(B,at,700*r,.20*v,.32,{q:.5,to:1700*r,attack:.04,pan});this.burst(B,at+.07,3000*r,.085*v,.3,{q:.5,to:1500,attack:.035,pan})
      for(let i=0;i<6;i++){const f=800+any()*1300;this.tone(B,at+.05+any()*.32,f,.014*v,{attack:.004,decay:.06,to:f*1.35,pan})};return
    }
    this.burst(B,at,170*r,.55*v,.09,{type:'lowpass',q:1.2,pan});this.burst(B,at+.075,surface==='wet'?900*r:1500*r,.08*v,.07,{pan})
    if(surface==='wet'){this.burst(B,at+.012,3400*r,.10*v,.13,{q:.5,to:1700,attack:.008,pan});this.burst(B,at+.11,4200*r,.018*v,.1,{q:.6,attack:.015,pan});for(let i=0;i<2;i++)this.tone(B,at+.05+any()*.12,700+any()*900,.012*v,{attack:.002,decay:.035,to:1900,pan})}
    else this.burst(B,at+.004,2600*r,.07*v,.035,{q:.9,pan})
  }
  // Hollow plastic knocked over or against something.
  knock(kind,force,pan=0,near=1){
    const at=this.ctx.currentTime+.004,v=clamp(force*.22,.05,.6)*near,r=.94+any()*.12,B=this.steps
    const [low,modes,tail]=kind==='cone'?[95,[210,390,640],.09]:[150,[430,910,1480],.055]
    this.burst(B,at,low*r,.5*v,.07,{type:'lowpass',q:1.4,pan});this.burst(B,at,modes[2]*1.6*r,.10*v,.02,{pan,attack:.002})
    modes.forEach((f,i)=>this.tone(B,at,f*r,.13*v/(i+1),{attack:.002,decay:tail*(1.6-i*.35),to:f*r*.96,pan}))
  }
  travel(later){
    const at=this.ctx.currentTime+.01
    this.tone(this.master,at,later?92:58,.42,{attack:.02,decay:2.4,to:later?31:88});this.burst(this.master,at,240,.3,1.4,{to:60,attack:.02})
    for(const [i,n]of(later?[50,57,64,69,76]:[76,69,66,57,50]).entries())this.tone(this.master,at+.5+i*.42,midi(n),.045,{attack:.35,decay:3.6,pan:i*.3-.6,hall:1.2})
  }
  update(dt,s){
    const c=this.ctx,t=c.currentTime,R=this.R,age=s.age||0,fade=ease(.12,.88,age),pulse=sin(PI*clamp(age))**2,n=1-fade
    this.to(this.now.gain,n,.1);this.to(this.later.gain,fade*.62,.12);this.to(this.rush.gain,pulse*.42,.06);if(pulse>.001||this.rushing){this.to(this.rushBand.frequency,180+1500*pulse,.08);this.to(this.rushHigh.frequency,1200+5200*age,.1);this.rushing=pulse>.001}
    const ahead=(k,gap,f)=>{if(t+.25<this.next[k])return;const at=max(t+.02,this.next[k]);this.next[k]=at+gap(f(at))}
    if(n>.02){
      const cover=ease(3.7,4.7,abs(s.x)),b=(p)=>this.bearing(p,s)
      this.to(this.rainRoad.gain,.27-.13*cover,.15);this.to(this.roadTone.frequency,9500-6300*cover,.15);this.to(this.rainRoof.gain,.02+.24*cover,.15)
      const h=hums.map(b).sort((p,q)=>p.d-q.d)[0];this.to(this.hum.gain,.022/(1+h.d*h.d*.25),.2);this.to(this.humPan.pan,h.pan*.7,.1)
      const w=spouts.map(b).sort((p,q)=>p.d-q.d)[0];this.to(this.spout.gain,.34/(1+w.d*w.d*.35),.15);this.to(this.spoutPan.pan,w.pan*.8,.1)
      const m=b(shopTune),near=1/(1+m.d*m.d*.018);this.to(this.tune.gain,.5*near,.2);this.to(this.tunePan.pan,m.pan*.8,.1);this.to(this.tuneTone.frequency,420+1500*near*near,.2)
      const k=claws.map(b).sort((p,q)=>p.d-q.d)[0],kn=1/(1+k.d*k.d*.03);this.to(this.claw.gain,1.5*kn,.2);this.to(this.clawPan.pan,k.pan*.85,.1);this.to(this.clawTone.frequency,900+3200*kn,.2)
      ahead('tune',d=>d,at=>this.radioBar(at))
      ahead('claw',()=>7+R()*11,at=>this.clawJingle(at))
      ahead('drip',()=>.12+R()*R()*.9,at=>this.drop(this.now,at,650+R()*1500,(.012+R()*.03)*(.35+cover*.65),R()*1.6-.8))
      ahead('car',()=>9+R()*14,at=>{const g=this.avenue.gain;g.setTargetAtTime(.1+R()*.12,at,1.3);g.setTargetAtTime(.012,at+3.4,1.5);this.avenuePan.pan.setTargetAtTime(R()*1.4-.7,at,1.8)})
      this.trainSound(t,s)
    }else{this.next.tune=max(this.next.tune,t);this.last.trainX=null}
    if(fade>.05){
      ahead('bird',()=>2.2+R()*6.5,at=>this.bird(at));ahead('insect',()=>3+R()*7,at=>this.insect(at));ahead('score',()=>4.5+R()*7.5,at=>this.scoreNote(at))
      ahead('plink',()=>1.1+R()*4,at=>this.plink(at,1150+R()*1350,.012+R()*.012,R()*1.6-.8))
    }
  }
  trainSound(t,s){
    const x=s.trainX,old=this.last.trainX;this.last.trainX=x
    if(x===null||x===undefined){this.to(this.train.gain,0,.5);return}
    const along=max(0,abs(x-s.x)-49),nearest=clamp(s.x,x-49,x+49),d=hypot(nearest-s.x,s.z+52,7),p=this.bearing([nearest,-52],s)
    this.to(this.train.gain,.95*52/(12+d)*exp(-along/42),.12);this.to(this.trainPan.pan,p.pan*.8,.08)
    if(old===null||old===undefined||abs(x-old)>4)return
    const v=clamp(s.x-x,-60,60)*Math.sign(x-old)/60;for(const [o,k]of this.motor)this.to(o.frequency,412*k*(1+.045*v),.1)
    // Wheels over the expansion joints: four axles per car, joints every 12.5 m.
    const dir=Math.sign(x-old);for(let car=-2;car<=2;car++)for(const a of[-7.85,-5.75,5.75,7.85]){
      const p0=old+car*20.1+a,p1=x+car*20.1+a,j=dir>0?floor(p1/12.5):Math.ceil(p1/12.5)
      if((dir>0?p0<j*12.5&&p1>=j*12.5:p0>j*12.5&&p1<=j*12.5)&&abs(j*12.5-s.x)<40){const g=.5/(1+abs(j*12.5-s.x)*.05);this.burst(this.trainPan,t+.005,150,g,.12,{type:'lowpass',q:3});this.burst(this.trainPan,t+.007,950,g*.16,.06,{q:3})}
    }
  }
}

// Scape: the sound of another place, a subclass of Soundscape (see audio-tea.js).
export function createAudio(Scape=Soundscape){
  let ctx,scape,last,muted=false
  const level=()=>scape&&scape.to(scape.master.gain,muted?0:LEVEL,muted?.05:.5)
  return{
    start(){
      if(ctx){if(ctx.state==='suspended'&&!document.hidden)ctx.resume();return}
      const A=window.AudioContext||window.webkitAudioContext;if(!A)return
      ctx=new A({latencyHint:'interactive'})
      const s=new Scape(ctx);s.init(()=>new Promise(r=>setTimeout(r,30))).then(()=>{scape=s;level()})
      document.addEventListener('visibilitychange',()=>document.hidden?ctx.suspend():ctx.resume())
    },
    toggleMute(){muted=!muted;level();return muted},
    step(surface,speed){if(scape&&!muted&&ctx.state==='running')scape.step(surface,speed)},
    knock(kind,force,x,z){if(scape&&!muted&&ctx.state==='running'&&last){const p=scape.bearing([x,z],last);scape.knock(kind,force,p.pan*.7,1/(1+p.d*p.d*.06))}},
    // Things used by hand, in places that have them: use(kind,{x,y,z,on}).
    use(kind,o={}){if(scape?.use&&!muted&&ctx.state==='running'&&last)scape.use(kind,o,scape.bearing([o.x??last.x,o.z??last.z],last))},
    travel(toLater){if(scape&&!muted&&ctx.state==='running')scape.travel(toLater)},
    update(dt,s){last=s;if(scape&&ctx.state==='running')scape.update(dt,s)}
  }
}
