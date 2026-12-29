// OWNER: forest-living. Sound of the firefly halt. 2026: night insects, wind high in the crowns, the brook, frogs far off, an owl.
// 2126: the same brook, morning birds. Tools and room logic come from the tea house (audio-tea.js); beds and voices are this wood's own.
import {Soundscape} from './audio.js'
import {TeaScape} from './audio-tea.js'
import {brook} from '../world/forest-brook.js'
import {car,giant,lamps,station} from '../world/forest-plan.js'

const {PI,sin,exp,min,max,hypot,random:any}=Math
const clamp=(v,a=0,b=1)=>min(b,max(a,v)),ease=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t,midi=n=>440*2**((n-69)/12)
const within=(b,x,z,m=.35)=>ease(b.x0-m,b.x0+m,x)*ease(-b.x1-m,-b.x1+m,-x)*ease(b.z0-m,b.z0+m,z)*ease(-b.z1-m,-b.z1+m,-z)
const doorway=[(station.door.x0+station.door.x1)/2,2,station.z0],step=[(car.door.x0+car.door.x1)/2,2.2,car.z1]
const bank=brook.slice(0,5),lower=brook.slice(4),fall=brook[3]     // quick water on the bank, slow water past the yard
const frogs=[[-13,-.4,12,392],[-12,-.7,24,330],[-17,.2,2,440],[-15,-1,30,294]],trees=[[-6,8,-12],[9,9,-9],[giant.x,9,giant.z],[-14,8,9],[13,8,6]]
// Motif of the halt: notes over D F G A C, as from a small music box under a coat; long silences between. [note, seconds]
const cells=[[[69,0],[74,1.2],[72,2.6]],[[65,0],[67,1.4],[62,3.4]],[[77,0],[74,1.6]],[[60,0],[67,1.5],[69,2.9],[65,4.8]],[[72,0],[69,1.3],[67,2.4],[62,4.4]]]
const lasts={bell:3,lever:1.4,match:1.8,lantern:1.4,door:1.2,window:1.4,stamp:1,tag:1.6}

export class ForestScape extends TeaScape{
  constructor(ctx,destination=ctx.destination,seed=23){super(ctx,destination,seed);this.next={frog:3,owl:14,creak:6,motif:8,bird:1,plink:1.2,cone:9};this.ear={x:0,y:1.62,z:17,yaw:0}}
  buffers(){
    const hall=Soundscape.prototype.buffers.call(this).at(-1),R=this.R,c=this.ctx,hz=c.sampleRate,bed=(k,...a)=>()=>{this.beds[k]=this.shower(...a)}
    return[hall,
      bed('trickle',6.7,[['high',430],['high',300],['low',2500],['low',6200]],{rate:360,f:[820,3000],len:[.014,.05]},.42),
      bed('rush',7.9,[['high',250],['high',170],['low',1900],['low',4600],['low',6500]],{rate:900,f:[520,2300],len:[.01,.035]},.24),
      // Night insects: nine singers, each with its own place, pitch and patience. Rounded pulses about 2 to 3 kHz: silver, never sharp.
      ()=>{this.beds.night=this.loop(13.7,(l,r,n)=>{for(let k=0;k<9;k++){
        const f=1950+R()*1050,p=R(),gl=Math.cos(p*PI/2),gr=sin(p*PI/2),a=.25+R()*.75,rate=13+R()*9,sing=k%3?.5+R()*.8:2.4+R()*1.6,rest=k%3?.5+R()*1.3:1+R()*2;let at=R()*3
        while(at<13.7){const len=sing*(.8+R()*.4)*hz|0,o=at*hz|0;for(let i=0;i<len;i++){const u=i/len,e=sin(PI*u)**.7*(.5-.5*Math.cos(2*PI*rate*i/hz))**1.5*a,v=(sin(2*PI*f*i/hz)+.12*sin(4*PI*f*i/hz))*e,j=(o+i)%n;l[j]+=v*gl;r[j]+=v*gr}at+=len/hz+rest*(.7+R()*.6)}}})},
      ()=>{ // the timber rooms, station and carriage: short, warm, a few near boards
        const len=hz*.36|0,ir=c.createBuffer(2,len,hz);for(let k=0;k<2;k++){const a=ir.getChannelData(k);let lp=0;for(let i=0;i<len;i++){const t=i/hz;lp+=((R()*2-1)-lp)*(.2*exp(-t*9)+.05);a[i]=lp*exp(-t*17)*min(1,t*260)}}
        this.timber=c.createConvolver();this.timber.buffer=ir;this.timberIn=this.gain(0,this.timber);this.timber.connect(this.gain(.6,this.master));this.slope=this.gain(0,this.hallIn)
        for(const b of[this.hands,this.steps])for(const r of[this.timberIn,this.slope])b.connect(r)}]
  }
  // Rooms: 0 waiting room, 1 carriage, 2 none, 3 the wood. Their doorways are the only openings.
  rooms(x,z){const a=within(station,x,z),b=within(car,x,z);return[a,b,0,clamp(1-a-b)]}
  free(s){
    const a=s.room,b=this.room,e=this.ear;let same=0,best=0;for(let i=0;i<4;i++)same+=a[i]*b[i]
    for(const [i,p]of[[0,doorway],[1,step]]){const w=a[i]*b[3]+a[3]*b[i];if(w<.001)continue;const [x,y,z]=s.at,way=hypot(x-p[0],y-p[1],z-p[2])+hypot(e.x-p[0],e.y-p[1],e.z-p[2])-hypot(x-e.x,y-e.y,z-e.z);best=max(best,w*.85*exp(-max(0,way-.3)/3))}
    return clamp(same+(1-same)*best)
  }
  build(){
    const N=this.now,L=this.later;this.water=[N,L].map(b=>({quick:this.place(b,this.beds.rush,{second:.55,rate:.82}),slow:this.place(b,this.beds.trickle,{rate:.85,at:3})}))
    for(const w of this.water){this.breathe(w.quick.body,[[.11,.07],[.23,.05]]);this.breathe(w.slow.body,[[.083,.16],[.19,.1]])}
    this.choir=this.gain(0,N);this.choirTone=this.filter('lowpass',4200,.4,this.choir);this.play(this.beds.night,this.choirTone);this.play(this.beds.night,this.gain(.4,this.choirTone),{rate:.79,at:5});this.breathe(this.choir.gain,[[.037,.012],[.071,.008]])
    this.frogs=this.gain(1,N);this.frogTone=this.filter('lowpass',1300,.4,this.frogs)
    // Wind passes through needles as one long breath: low body, a soft hiss left and right that swell apart.
    this.winds=[N,L].map((b,i)=>{const g=this.gain(0,b);this.air(190,.7,.11,g,.041,.3);for(const [p,f,q]of[[-.8,.061,.027],[.8,.047,.033]]){const side=this.pan(p,g),s=this.air(1150,.45,i?.075:.085,this.filter('lowpass',2900,.5,side),f*.9,.3);this.air(520,.6,.07,side,f*1.3,.3);this.breathe(s.gain,[[f,.034],[q,.026]])}return g})
    this.rushBand=this.filter('bandpass',300,.8,this.rush);this.play(this.noise,this.rushBand);this.air(60,1.6,1.7,this.rush,.6,.2);this.rushHigh=this.filter('bandpass',2600,3,this.gain(.3,this.rush));this.play(this.noise,this.rushHigh,{at:2})
  }
  update(dt,s){
    const t=this.ctx.currentTime,R=this.R,e=this.ear,age=s.age||0,fade=ease(.12,.88,age),pulse=sin(PI*clamp(age))**2,n=1-fade
    this.damp=n>.5?false:0;this.shared=s.shared||{};this.dawn=fade;e.x=s.x;e.y=s.y??1.62;e.z=s.z;e.yaw=s.yaw||0
    const busy=t<this.near,hush=busy?.68:1,pace=pulse>.001?.1:busy?.14:.55;this.to(this.now.gain,n*hush,pace);this.to(this.later.gain,fade*.7*hush,pace);this.to(this.rush.gain,pulse*.42,.06)
    if(pulse>.001||this.rushing){this.to(this.rushBand.frequency,180+1500*pulse,.08);this.to(this.rushHigh.frequency,1200+5200*age,.1);this.rushing=pulse>.001}
    this.room=this.rooms(e.x,e.z);const open=this.room[3],inside=1-open;this.listen();this.to(this.timberIn.gain,.32*inside,.2);this.to(this.slope.gain,.07*open,.3)
    this.spots=this.spots.filter(q=>{if(t>q.end){q.p.disconnect();return false}const k=this.pass(q);this.to(q.level.gain,k.v,.16);this.to(q.tone.frequency,k.f,.16);return true})
    const quick=this.toward(...bank),slow=this.toward(...lower),high=ease(1,7,e.y)
    this.water.forEach((w,i)=>{if((i?fade:n)<.02)return;const k=1-.45*inside
      this.set(w.quick,.17*k/(1+(quick.d/6.5)**1.5),(1500+4200/(1+(quick.d/7)**2))*(1-.45*inside),quick.pan*.65);this.set(w.slow,.19*k/(1+slow.d*slow.d*.035),6000-3300*inside,slow.pan*.65)})
    this.winds.forEach((g,i)=>this.to(g.gain,(i?.9:1)*(1+.3*high)*(1-.5*inside),.3))
    const ahead=(k,gap,f)=>{if(t+.25<this.next[k])return;const at=max(t+.02,this.next[k]);this.next[k]=at+gap(f(at))}
    if(n>.02){
      this.to(this.choir.gain,.055*(1-.55*inside)*(1-.25*high),.4);this.to(this.choirTone.frequency,4200-2300*inside,.3)
      ahead('frog',()=>8+R()*14,at=>this.pond(at,n*(1-.5*inside)));ahead('owl',()=>38+R()*45,at=>this.owl(at,n*(1-.4*inside)))
      if(n>fade)ahead('motif',()=>30+R()*30,at=>this.motif(at,this.now,.85*n))
    }
    ahead('creak',()=>11+R()*19,at=>this.creak(at,(1-.5*inside)*(n>.5?1:.7)))
    if(fade>.05){
      ahead('bird',()=>2.4+R()*6,at=>this.bird(at,fade*(1-.4*inside)*1.05));ahead('plink',()=>1.6+R()*4.5,at=>this.plink(at,950+R()*1100,(.003+.014/(1+slow.d*slow.d*.15))*fade,slow.pan*.7))
      if(fade>=n)ahead('motif',()=>15+R()*16,at=>this.motif(at,this.later,fade*1.2))
    }
  }
  pond(at,v){const i=R4(this.R),a=frogs[i],b=frogs[(i+1+this.R()*2|0)%4];let t=at;for(let k=0,n=1+this.R()*4|0;k<=n;k++){const [x,y,z,f]=k%2?b:a,w=this.toward([x,y,z]),len=.4+this.R()*.35;this.frog(t,f*(.985+this.R()*.03),len,.15*v/(1+w.d*.09),w.pan*.8);t+=len+.6+this.R()*1.2}}
  owl(at,v){const p=this.R()*1.4-.7,f=338+this.R()*30,say=(s,l,k,a)=>{this.tone(this.now,at+s,f*k,.055*v*a,{attack:.09,decay:l,to:f*k*.95,pan:p,hall:1.3});this.tone(this.now,at+s,f*k*2,.004*v*a,{attack:.1,decay:l*.7,to:f*k*1.9,pan:p,hall:.8})};say(0,.42,1,1);say(.95,.2,1.04,.6);say(1.28,.8,.97,1.1)}
  // Two stems lean on each other somewhere up the slope.
  creak(at,v){const p=trees[this.R()*trees.length|0],w=this.toward(p),f=170+this.R()*120,bus=this.dawn>.5?this.later:this.now,a=.5*v/(1+w.d*.05);for(const [s,l,k]of[[0,.7,1],[.95,.45,1.12]])this.sweep(bus,at+s,{q:7,sweep:[[0,f*k],[l*.6,f*k*1.25],[l,f*k*1.08]],env:[[l*.3,a],[l*.7,a*.6],[l,0]],am:26+this.R()*12,pan:w.pan*.7,hall:.6})}
  motif(at,bus,v){
    let i=this.R()*cells.length|0;if(i===this.cell)i=(i+1)%cells.length;this.cell=i;const slow=1+this.R()*.25,side=this.R()*.8-.4
    cells[i].forEach(([m,s],k)=>{const f=midi(m),t=at+s*slow+this.R()*.05,a=(.032-.003*k)*v,pan=side*(k%2?-1:1);this.tone(bus,t,f,a,{attack:.012,decay:4.6,pan,hall:1.2});this.tone(bus,t,f*1.003,a*.45,{attack:.02,decay:4,pan:-pan,hall:.6});this.tone(bus,t,f*3.02,a*.09,{attack:.008,decay:.9,pan,hall:.6})})
  }
  use(kind,o={},at={}){
    if(kind==='door'||kind==='window'||kind==='match'||kind==='knock'){super.use(kind,o,at);if(kind==='door')this.iron(o,at,.5,.62);return}
    const e=this.ear,t=this.ctx.currentTime+.006,d=hypot(at.d||0,(o.y??e.y)-e.y),fixed=o.x!==undefined,spot=fixed&&this.spot([o.x,o.y??e.y,o.z],this.hands,kind==='bell'?16:6),B=spot?spot.in:this.hands,pan=spot?0:clamp((at.pan||0)*.6,-1,1),far=spot?this.pass(spot).k:1,r=.96+any()*.08
    const w=o.force??1,v=kind==='bell'?1.5/(1+d*d*.005):2.4/(1+d*d*.045);if(v>.3)this.near=max(this.near,t+(lasts[kind]||0)*(kind==='bell'?.4+.6*w:1))
    if(kind==='bell'){ // platform bell: small, brass, struck by its clapper; the wood gives it back once
      const f=698*(.998+any()*.004);this.burst(B,t,900,.05*v*w,.04,{attack:.004,pan});for(const [k,a,l,b]of[[.5,.05,7,.4],[1,.075,5.5,.7],[1.2,.03,4,1],[1.5,.02,3,.8],[2,.03,2.8,1.4],[2.75,.008,1.4,1.8]].slice(0,w<.5?3:6))for(const q of[-.5,.5])this.tone(B,t,f*k+b*q,a*v*w*(q>0?.6:.45),{attack:.005,decay:w<.5?l*.6:l,pan:clamp(pan+q*.3,-1,1),hall:.6*mix(.2,1,far)})
      this.tone(this.hallIn,t+.42,f*.998,.03*v*w,{attack:.03,decay:2})
    }else if(kind==='lever'){ // points: a long iron stroke, then the weight drops home; far down the rod something answers
      this.sweep(B,t,{q:3,sweep:[[0,260*r],[.5,340*r]],env:[[.1,.10*v],[.42,.07*v],[.55,0]],am:19,pan});this.clank(B,t+.52,.30*v,pan,[172*r,418*r,655*r,1040*r]);this.clank(B,t+.66,.13*v,pan,[205*r,490*r,770*r]);this.clank(this.hallIn,t+.95,.05*v,pan,[150*r,360*r])
    }else if(kind==='lantern'){ // glass lifted, wick, a breath of flame; or blown out
      this.tone(B,t,1320*r,.016*v,{attack:.004,decay:.22,pan});if(o.on===false)this.sweep(B,t+.1,{type:'lowpass',q:.5,sweep:[[0,900],[.4,320]],env:[[.08,.10*v],[.4,0]],pan});else this.sweep(B,t+.12,{type:'lowpass',q:.5,sweep:[[0,380],[.25,1300],[1.1,380]],env:[[.18,.12*v],[.5,.05*v],[1.2,0]],pan});this.tone(B,t+.55,1210*r,.012*v,{attack:.004,decay:.2,pan})
    }else if(kind==='stamp'){ // ink pad, then the rubber on paper on wood
      this.burst(B,t,300*r,.07*v,.07,{type:'lowpass',attack:.008,pan});this.wood(B,t+.34,.42*v,pan,[182*r,318*r,520*r],120);this.sweep(B,t+.5,{q:.6,sweep:[[0,800],[.12,560]],env:[[.03,.025*v],[.13,0]],pan})
    }else if(kind==='tag'){ // a string drawn tight, then small wooden tags touching one another
      this.sweep(B,t,{q:.7,sweep:[[0,700],[.3,1050]],env:[[.1,.025*v],[.3,0]],pan});for(let i=0;i<6;i++)this.wood(B,t+.34+i*(.09+i*.03)+any()*.03,.10*v*(1-i*.14),clamp(pan+(any()-.5)*.3,-1,1),[(620+any()*260)*r,(1180+any()*300)*r],420)
    }
  }
  clank(B,t,v,pan,list){this.burst(B,t,190,v*.8,.08,{type:'lowpass',q:1.1,attack:.005,pan});list.forEach((f,i)=>this.tone(B,t,f,v*.22/(i+1),{attack:.004,decay:.34/(1+i*.5),pan,hall:.1}))}
  iron(o,at,v,delay){const spot=o.x!==undefined&&this.spot([o.x,o.y??this.ear.y,o.z],this.hands,8,true);this.clank(spot?spot.in:this.hands,this.ctx.currentTime+delay,v/(1+(at.d||0)**2*.05),0,[330,790])}
  // The ground of the wood is needles: every step on earth gets a dry, soft brush over it.
  step(surface='earth',speed=1.4){super.step(surface,speed);if(surface==='earth'){const v=clamp(.35+speed*.28,.3,1.25),p=this.foot?.1:-.1;this.sweep(this.steps,this.ctx.currentTime+.012,{q:.5,sweep:[[0,1250+any()*350],[.17,800]],env:[[.05,.028*v],[.18,0]],pan:p})}}
}
const R4=r=>r()*4|0
