// Facade parts: windows, iron grilles, balconies, laundry, awnings, breeze blocks, roof clutter.
import {paint,random} from '../kit.js'
import {later as L} from './buildings-ruin.js'
import * as T from 'three/webgpu'
import {Builder,frame} from './buildings-mesh.js'
import {breeze} from './breeze.js'
const TAU=Math.PI*2
const arc=(x,y,r,a,b,n,ry=r)=>Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return[x+Math.cos(t)*r,y+Math.sin(t)*ry]})
const spiral=(x,y,r,a,turn,n=11)=>Array.from({length:n+1},(_,i)=>{const t=i/n,q=r*(1-t*.82);return[x+Math.cos(a+turn*t)*q,y+Math.sin(a+turn*t)*q]})

// Ironwork patterns of the 1960s-80s, drawn in a unit-independent rectangle.
export const patterns={
  bars(l,a,b,c,d){const n=Math.round((b-a)/.115);for(let i=1;i<n;i++)l([[a+(b-a)*i/n,c],[a+(b-a)*i/n,d]]);const m=c+(d-c)*.62;l([[a,m],[b,m]]);l([[a,m-.2],[b,m-.2]]);const k=Math.round((b-a)/.2);for(let i=0;i<k;i++)l(arc(a+(b-a)*(i+.5)/k,m-.1,.092,0,TAU,8))},
  diamond(l,a,b,c,d){const w=b-a,h=d-c,s=.3,n=Math.ceil((w+h)/s);for(let i=1;i<n;i++){const t=i*s;l([[a+Math.max(0,t-h),c+Math.min(h,t)],[a+Math.min(w,t),c+Math.max(0,t-w)]]);l([[a+Math.max(0,t-h),d-Math.min(h,t)],[a+Math.min(w,t),d-Math.max(0,t-w)]])}},
  plum(l,a,b,c,d){const x=(a+b)/2,y=(c+d)/2,r=Math.min(b-a,d-c)*.2;for(let i=0;i<5;i++){const t=Math.PI/2+i*TAU/5;l(arc(x+Math.cos(t)*r*.95,y+Math.sin(t)*r*.95,r*.62,t-1.9,t+1.9,9));l([[x+Math.cos(t)*r*.3,y+Math.sin(t)*r*.3],[x+Math.cos(t)*r*.95,y+Math.sin(t)*r*.95]])}l(arc(x,y,r*.3,0,TAU,8));l(arc(x,y,r*1.72,0,TAU,18))
    const q=r*1.72;for(const [u,v] of [[a,c],[b,c],[a,d],[b,d]]){const t=Math.atan2(v-y,u-x);l([[u,v],[x+Math.cos(t)*q,y+Math.sin(t)*q]])}
    for(let i=1,n=Math.round((b-a)/.16);i<n;i++){const u=a+(b-a)*i/n,z=Math.abs(u-x)<q?Math.sqrt(q*q-(u-x)**2):0;if(z){l([[u,c],[u,y-z]]);l([[u,y+z],[u,d]])}else l([[u,c],[u,d]])}},
  scroll(l,a,b,c,d){const n=Math.max(2,Math.round((b-a)/.42)),w=(b-a)/n,m=Math.max(2,Math.round((d-c)/.5)),h=(d-c)/m;for(let i=0;i<=n;i++)if(i&&i<n)l([[a+i*w,c],[a+i*w,d]]);for(let i=0;i<n;i++)for(let j=0;j<m;j++){const x=a+(i+.5)*w,y=c+(j+.5)*h,q=h*.24;l([...spiral(x+w*.2,y+q,w*.2,Math.PI,-7).reverse(),...spiral(x-w*.2,y-q,w*.2,0,-7)]);if(j)l([[a+i*w,c+j*h],[a+(i+1)*w,c+j*h]])}},
  fret(l,a,b,c,d){const n=Math.max(2,Math.round((b-a)/.46)),m=Math.max(2,Math.round((d-c)/.46)),w=(b-a)/n,h=(d-c)/m;for(let i=0;i<n;i++)for(let j=0;j<m;j++){const x=a+i*w,y=c+j*h;l([[x,y],[x+w,y],[x+w,y+h]]);for(const k of [.17,.33])if((i+j)%2||k<.2)l([[x+w*k,y+h*k],[x+w*(1-k),y+h*k],[x+w*(1-k),y+h*(1-k)],[x+w*k,y+h*(1-k)],[x+w*k,y+h*k]]);else l([[x,y],[x+w*.5,y+h*.5],[x+w,y]])}},
  plain(l,a,b,c,d){const n=Math.round((b-a)/.17);for(let i=1;i<n;i++)l([[a+(b-a)*i/n,c],[a+(b-a)*i/n,d]]);for(const q of [.33,.66])l([[a,c+(d-c)*q],[b,c+(d-c)*q]])}, // upper storeys
  sun(l,a,b,c,d){const x=(a+b)/2,w=(b-a)/2,h=d-c;for(const q of [.3,.62,.96])l(arc(x,c,w*q,0,Math.PI,14,Math.min(h*.86,w*1.25)*q));for(let i=1;i<10;i++){const t=i/10*Math.PI,e=Math.min(w/Math.max(.01,Math.abs(Math.cos(t))),h/Math.max(.01,Math.sin(t)));l([[x+Math.cos(t)*w*.3,c+Math.sin(t)*Math.min(h*.86,w*1.25)*.3],[x+Math.cos(t)*e,c+Math.sin(t)*e]])}},
  hills(l,a,b,c,d){const w=b-a,h=d-c,P=(f)=>Array.from({length:19},(_,i)=>[a+w*i/18,c+h*f(i/18)]);l(P(t=>.18+.42*Math.exp(-(((t-.34)/.13)**2))));l(P(t=>.1+.3*Math.exp(-(((t-.68)/.15)**2))));for(const q of [.05,.11])l(P(t=>q+Math.sin(t*26)*.02));l(arc(a+w*.72,c+h*.73,Math.min(w,h)*.12,0,TAU,12));for(let i=1,n=Math.round(w/.17);i<n;i++)l([[a+w*i/n,c],[a+w*i/n,d]])},
  rings(l,a,b,c,d){const n=Math.max(3,Math.round((b-a)/.3)),m=Math.max(2,Math.round((d-c)/.3)),w=(b-a)/n,h=(d-c)/m;for(let i=0;i<n;i++)for(let j=0;j<m;j++)l(arc(a+(i+.5)*w,c+(j+.5)*h,w*.5,0,TAU,10,h*.5));for(let j=1;j<m;j++)l([[a,c+j*h],[b,c+j*h]])},
}
const names=Object.keys(patterns).filter(k=>k!=='plain'),high=10

export function parts(B,ctx,M){
  const {now,later}=ctx,fade=c=>L.fade(later,c),P={}
  const alu=[paint(fade(0x8f9496),later?.7:.35,.75),paint(fade(0x5b4a3a),.45,.5),paint(fade(0xc9ccc8),.4,.2),paint(fade(0x3c4a48),.5,.4)]
  const dark=[0x0c1216,0x11191c,0x0e1518].map(c=>paint(later?0x23292a:c,.07,.1)),dirty=paint(0x565b52,.55,.1),frost=[0xffc778,0xdfeaff,0xffe2b0].map((c,i)=>paint(c,.4,0,{glow:[.75,.6,.65][i]}))
  const cloth=[0x8d8371,0x6f3d3a,0x4d6070,0xa79a78,0x64705a,0x8a7c86,0x3f5550,0xb7afa0].map(c=>paint(fade(c),.95))
  const lit=[0xffcf8c,0xfff0d2,0xffd7a0,0xcfe0ff].map(c=>({wall:paint(c,.9,0,{glow:.42}),dim:paint(c,.9,0,{glow:.2}),lamp:paint(c,.4,0,{glow:7}),drape:paint(c,.95,0,{glow:.62}),hex:c}))
  const iron=[0xb9beb8,0x4d6f63,0x5c7f94,0x2f3133,0x9aa19a,0x7b4030].map((c,i)=>paint(later?[0x6e4a33,0x5b3b2a,0x74573f][i%3]:c,later?.95:.5,later?.15:.4,later?{finish:'rust'}:{}))
  const sill=paint(fade(0x9a978c),.85,0,{finish:'concrete'}),hollow=paint(later?0x3a3a33:0x17181a,.95),hollow2=paint(later?0x55544a:0x24262a,.95,0,{finish:'plaster'}),shade=paint(0x141312,.9)
  const sheets=[0x55786a,0x4a6a80,0x8c4a38,0x8a8d88,0x9c8a5a].map((c,i)=>paint(later?[0x7a5138,0x6b5a44,0x82583c][i%3]:c,later?.95:.5,later?.1:.35,{finish:'corrugated'}))
  const steel=paint(later?0x7c6a58:0xb6babc,later?.7:.22,later?.4:.95),pvc=paint(fade(0x9da39c),.6),wire=paint(0x17181a,.7),pot=paint(fade(0x8c4a33),.85),pot2=paint(fade(0x5f7f8a),.4)
  Object.assign(P,{alu,iron,cloth,sheets,steel,pvc,sill,wire,hollow,hollow2,lit})

  // Fabric hung in folds.
  P.drape=(F,m,u0,u1,v0,v1,d,amp=.035,phase=0)=>{const n=Math.max(4,Math.round((u1-u0)/.07));F.B.surf(m,n,1,(a,b)=>{const u=F.s>0?u1-(u1-u0)*(1-a):u1-(u1-u0)*a;return F.P(u,v0+(v1-v0)*b,d+Math.sin(u*46+phase)*amp*(1-.3*b))},true)}
  // A room behind glass: shallow box with furniture silhouettes and a ceiling lamp.
  const room=(F,r,u0,u1,v0,v1,h)=>{
    const q=lit[r()*lit.length|0],e=1.7,a=u0-.35,b=u1+.35,c=v0-.5,t=v1+.25;F.span(q.wall,a,b,c,t,e,e+.03);F.span(q.dim,a-.03,a,c,t,.3,e);F.span(q.dim,b,b+.03,c,t,.3,e);F.span(q.wall,a,b,t,t+.03,.3,e)
    F.box(q.lamp,(a+b)/2,t-.12,1,.34,.05,.34);const w=.4+r()*.5;F.span(shade,a+.05,a+.05+w,c,v0+.5+r()*.6,1.2,1.66);if(r()<.6)F.span(cloth[r()*8|0],b-.5,b-.1,v0+.45,v0+.95,1.62,1.68)
    return q
  }
  /* Window: opening u0..u1 x v0..v1 in a wall 0..0.2 deep. o.lit 0 dark, 1 lit. o.n sashes. */
  P.window=(F,r,u0,u1,v0,v1,o={})=>{
    const m=alu[o.frame??0],n=o.n||Math.max(1,Math.round((u1-u0)/.75)),w=(u1-u0)/n,D=o.d??.1,t=.045,on=o.lit&&now,sag=later&&r()<.3?(r()-.5)*.1:0
    if(o.sill!==0)F.span(sill,u0-.07,u1+.07,v0-.075,v0,-.07,D+.05)
    for(const [a,b,c,d] of [[u0,u1,v0,v0+t],[u0,u1,v1-t,v1],[u0,u0+t,v0,v1],[u1-t,u1,v0,v1]])F.span(m,a,b,c,d,D-.03,D+.05,1)
    const tr=v1-v0>1.35&&o.transom!==0?v1-.42:0;if(tr)F.span(m,u0,u1,tr-.025,tr+.025,D-.03,D+.05,1)
    const top=tr||v1,fabric=cloth[(r()*8)|0],open=r(),q=on?(o.frost?null:room(F,r,u0,u1,v0,v1)):null,fm=frost[r()*3|0]
    if(!on)F.span(hollow,u0,u1,v0,v1,D+.5,D+.52)
    for(let k=0;k<n;k++){
      const a=u0+k*w,b=a+w,e=D+(k%2)*.022,gone=later&&r()<.55,shard=later&&!gone&&r()<.4,z=k%2&&!later&&r()<.25?-w*.55:0
      if(!gone||r()<.5){for(const x of [a+.02+z,b-.02+z])F.rbox(m,x+sag*(k%2),(v0+top)/2,e,.036,top-v0-.03,.03,0,0,sag);F.span(m,a+z,b+z,v0+.03,v0+.075,e-.015,e+.015,1);F.span(m,a+z,b+z,top-.06,top-.02,e-.015,e+.015,1)}
      if(gone)continue
      if(shard){const poly=r()<.5?[[a+.03,v0+.06],[b-.03,v0+.06],[b-.03,v0+.3+r()*.5],[a+w*.6,v0+.2],[a+w*.4,v0+.5+r()*.3],[a+w*.25,v0+.25],[a+.03,v0+.45]]:[[a+.03,top-.06],[a+.03,v0+.2],[a+w*.3,v0+.7],[a+w*.45,top-.5],[b-.03,top-.25],[b-.03,top-.06]];F.prism(dirty,poly,e,e+.004,true);continue}
      const pane=(x,y,c,d,mat)=>F.span(mat,x,y,c,d,e-.002,e+.002,1)
      if(on&&o.frost)pane(a+.03+z,b-.03+z,v0+.06,top-.05,fm)
      else if(on)F.sheet(M.glass,(a+b)/2+z,(v0+top)/2,e,w-.06,top-v0-.1)
      else pane(a+.03+z,b-.03+z,v0+.06,top-.05,later?(r()<.6?dirty:dark[0]):dark[(k+(u0*7|0))%3])
    }
    if(tr)for(let k=0;k<n;k++){const a=u0+k*w,b=a+w;if(k)F.span(m,a-.02,a+.02,tr,v1,D-.02,D+.03,1);if(later&&r()<.5)continue;if(on&&!o.frost)F.sheet(M.glass,(a+b)/2,(tr+v1)/2,D,w-.05,.36);else F.span(on?fm:later?dirty:dark[k%3],a+.02,b-.02,tr+.02,v1-.04,D-.002,D+.002,1)}
    // Curtains: backlit in lit rooms, faded cloth behind unlit glass, rags in later.
    if(on&&!o.frost){const c=.12+open*.32;P.drape(F,r()<.6?q.drape:fabric,u0+.03,u0+(u1-u0)*c,v0+.03,v1-.05,.3);P.drape(F,r()<.6?q.drape:fabric,u1-(u1-u0)*c*(.4+r()),u1-.03,v0+.03,v1-.05,.3)}
    else if(later&&r()<.45){const x=u0+r()*(u1-u0)*.5;P.drape(F,fabric,x,x+.35+r()*.3,v0+(.1+r()*.6)*(v1-v0),v1-.05,.24,.05,r()*6)}
    else if(!later&&!o.frost&&open<.62){const c=.3+open;P.drape(F,fabric,u0+.03,u0+(u1-u0)*Math.min(.97,c),v0+.05,v1-.05,D-.012-.0,.006)}
  }
  // Grille set in the opening (cage=0) or a projecting cage with a plant tray.
  P.grille=(F,r,u0,u1,v0,v1,kind,mi,cage=0)=>{
    const m=iron[mi%iron.length],pat=patterns[v0>high?'plain':names[kind%names.length]],w=.015,d=cage?-cage:-.03
    if(later&&r()<.18)return
    const lean=later&&r()<.4?.08+r()*.22:0,push=v=>d-lean*(v-v0)/(v1-v0)
    const l=p=>{for(let i=1;i<p.length;i++)if(!later||r()>.05)F.bar(m,p[i-1][0],p[i-1][1],push(p[i-1][1]),p[i][0],p[i][1],push(p[i][1]),w,.012)}
    for(const [a,b,c,e] of [[u0,v0,u1,v0],[u0,v1,u1,v1],[u0,v0,u0,v1],[u1,v0,u1,v1]])F.bar(m,a,b,push(b),c,e,push(e),.034,.03)
    pat(l,u0+.015,u1-.015,v0+.015,v1-.015)
    if(!cage)return
    for(const u of [u0,u1]){for(const v of [v0,(v0+v1)/2,v1])F.bar(m,u,v,push(v),u,v,0,.026,.026);for(let k=1;k<cage/.11;k++)F.bar(m,u,v0,-k*.11,u,v1,-k*.11,w,w)}
    for(let k=1,q=v0>high?.3:.14;k<(u1-u0)/q;k++)F.bar(m,u0+k*q,v0,d,u0+k*q,v0,0,w,w)
    if(r()<.7){const c=sheets[(kind+mi)%5];F.rbox(c,(u0+u1)/2,v1+.1,-cage*.55,u1-u0+.16,.018,cage*1.35,-.28)}
    const n=r()*4|0;for(let k=0;k<n;k++)P.pot(F,r,u0+.2+r()*(u1-u0-.4),v0+.02,-cage*.5)
  }
  P.pot=(F,r,u,v,d)=>{
    const q=.06+r()*.04,h=q*1.7,x=F.P(u,v,d);F.B.lathe(r()<.6?pot:pot2,...x,[[q*.7,0],[q,h],[q*1.12,h],[q*1.12,h*1.12],[q*.85,h*1.1],[.001,h]],8)
    if(later)return;const g=M.leaf[r()*3|0],n=7+r()*7|0;for(let k=0;k<n;k++){const a=r()*TAU,l=.1+r()*.2,c=Math.cos(a)*l*.6,s=Math.sin(a)*l*.6;F.bar(g,u,v+h,d,u+c*.5,v+h+l,d+s*.5,.03,.004);F.bar(g,u+c*.5,v+h+l,d+s*.5,u+c,v+h+l*.8,d+s,.022,.004)}
  }
  P.awning=(F,r,u0,u1,v,o={})=>{
    const m=sheets[((o.c??r()*5)|0)%5],out=o.out||.6;if(later&&r()<.35){F.rbox(m,(u0+u1)/2+.2,v-.5,-.12,u1-u0,.02,out,-1.25,0,.35);return}
    F.rbox(m,(u0+u1)/2,v-.05,-out/2,u1-u0,.02,out*1.06,-.3+(later?r()*.2-.1:0));for(const u of [u0+.1,u1-.1]){F.bar(steel,u,v-.42,-.01,u,v-.14,-out+.05,.02);F.bar(steel,u,v+.03,-.01,u,v-.14,-out+.05,.02)}
  }
  P.air=breeze(ctx)
  P.laundry=(F,r,u0,u1,v,d)=>{
    F.rod(steel,u0,v,d,u1,v,d,.014,6);if(later)return
    const line=new Builder(),g=new T.Group();F=frame(line,F.s,F.z0,Math.abs(F.P(0,0,0)[0])) // washing moves in the wind
    let u=u0+.15;while(u<u1-.4){
      const k=r(),m=cloth[r()*8|0],sway=(r()-.5)*.1,w=.3+r()*.18
      if(k<.45){const y=v-.07;F.bar(wire,u,y,d,u+w/2,v-.01,d,.008);F.bar(wire,u+w/2,v-.01,d,u+w,y,d,.008);F.prism(m,[[u+.06,y-.62],[u+w-.06,y-.62],[u+w-.06,y-.2],[u+w+.06,y-.26],[u+w+.1,y-.14],[u+w*.7,y],[u+w*.3,y],[u-.1,y-.14],[u-.06,y-.26],[u+.06,y-.2]],d-.012,d+.012)}
      else if(k<.72)P.drape(F,m,u,u+w*1.3,v-.7-r()*.35,v,d,.02,r()*6)
      else{F.prism(m,[[u,v-.05],[u+w*.9,v-.05],[u+w*.95,v-.85],[u+w*.55,v-.85],[u+w*.45,v-.3],[u+w*.35,v-.85],[u-.05,v-.85]],d-.012,d+.012)}
      u+=w*(k<.72&&k>=.45?1.3:1)+.14+r()*.35
    }
    line.flush(g);P.air.add(g,.2,{cloth:true,top:v,cast:false})
  }
  P.breeze=(F,r,m,u0,u1,v0,v1,d,kind)=>{
    const q=v0>high?.36:.24,n=Math.round((u1-u0)/q),k=Math.max(1,Math.round((v1-v0)/q)),w=(u1-u0)/n,h=(v1-v0)/k
    for(let i=0;i<=n;i++)F.span(m,u0+i*w-.018,u0+i*w+.018,v0,v1,d,d+.1,0);for(let j=0;j<=k;j++)F.span(m,u0,u1,v0+j*h-.018,v0+j*h+.018,d,d+.1)
    for(let i=0;i<n;i++)for(let j=0;j<k;j++){if(later&&r()<.15)continue;const x=u0+(i+.5)*w,y=v0+(j+.5)*h;if(kind===0){F.bar(m,x-w/2,y-h/2,d+.05,x+w/2,y+h/2,d+.05,.026,.08);F.bar(m,x-w/2,y+h/2,d+.05,x+w/2,y-h/2,d+.05,.026,.08)}else if(kind===1){const p=arc(x,y,w*.33,0,TAU,8);F.line(m,p,d+.05,.03,.08)}else for(const s of [-1,1]){F.line(m,arc(x+s*w/2,y,w*.44,s>0?Math.PI*.5:-Math.PI*.5,s>0?Math.PI*1.5:Math.PI*.5,5),d+.05,.028,.08)}}
  }
  P.railing=(F,r,u0,u1,v0,v1,d,kind,mi)=>{
    const m=iron[mi%6],l=p=>{for(let i=1;i<p.length;i++)if(!later||r()>.08)F.bar(m,p[i-1][0],p[i-1][1],d,p[i][0],p[i][1],d,.016,.014)}
    F.rod(steel,u0,v1,d,u1,v1,d,.024,8);F.bar(m,u0,v0,d,u1,v0,d,.03,.03);F.bar(m,u0,v1-.1,d,u1,v1-.1,d,.02,.02);patterns[v0>high?'plain':names[kind%names.length]](l,u0,u1,v0,v1-.1)
    for(let u=u0;u<=u1+.01;u+=(u1-u0)/4)F.bar(m,u,v0-.08,d,u,v1,d,.035,.035)
  }
  P.drain=(F,r,u,v0,v1,m=pvc)=>{
    if(later&&r()<.3){F.rod(m,u,(v0+v1)*.55,-.07,u,v1,-.07,.045,8);F.rod(m,u+.05,v0,-.08,u+.35,(v0+v1)*.52,-.2,.045,8);return}
    F.rod(m,u,v0,-.07,u,v1,-.07,.045,8);for(let v=v0+.4;v<v1;v+=1.45){F.rod(m,u,v,-.07,u,v+.07,-.07,.054,8);F.box(steel,u,v+.3,-.05,.13,.025,.1)}F.tube(m,[[u,v1,-.07],[u,v1+.08,-.05],[u,v1+.12,.1]],.045,8)
  }
  // Stainless water tower: ribbed tank on an angle-iron stand.
  P.tower=(B2,F,r,u,v,d,q=.62,h=1.5)=>{
    const lean=later&&r()<.6,c=F.P(u,v,d),st=.9+r()*.9
    if(lean){F.B.tube(steel,[F.P(u-.5,v+.55,d-.1),F.P(u-.1,v+.6,d),F.P(u+h-.5,v+.7,d+.1)],14,q,true);for(const a of [-.4,.4])F.bar(iron[3],u+a,v,d,u+a+.5,v+.8,d+.3,.05,.05);return}
    for(const a of [-1,1])for(const b of [-1,1])F.bar(iron[3],u+a*q*.72,v,d+b*q*.72,u+a*q*.72,v+st,d+b*q*.72,.05,.05)
    for(const a of [-1,1]){F.bar(iron[3],u-q*.72,v+.1,d+a*q*.72,u+q*.72,v+st-.1,d+a*q*.72,.03,.03);F.bar(iron[3],u+a*q*.72,v+.1,d-q*.72,u+a*q*.72,v+st-.1,d+q*.72,.03,.03);F.bar(iron[3],u-q*.8,v+st,d+a*q*.72,u+q*.8,v+st,d+a*q*.72,.06,.06)}
    const p=[[.001,0],[q*.96,0]];for(let k=0;k<=12;k++)p.push([q*(k%4===0?1.025:1),k/12*h]);p.push([q*.8,h+.1],[q*.4,h+.2],[q*.22,h+.21],[q*.22,h+.27],[.001,h+.28]);F.B.lathe(steel,c[0],c[1]+st+.02,c[2],p,18)
    F.rod(pvc,u+q*.7,v+st,d-q*.75,u+q*.7,v,d-q*.75,.025,6);F.rod(pvc,u+q*1.06,v+st+h*.9,d,u+q*1.06,v,d,.02,6)
  }
  P.shed=(F,r,u0,u1,v,h,d0,d1,c)=>{ // corrugated rooftop room
    const m=sheets[c%5],tr=sheets[(c+3)%5],bent=later&&r()<.65
    if(bent){for(const u of [u0+.06,(u0+u1)/2,u1-.06]){F.bar(iron[3],u,v,d0+.1,u+(r()-.5)*.3,v+h*(.5+r()*.6),d0+.1,.06,.06);F.bar(iron[3],u,v,d1,u,v+h*.8,d1,.06,.06)}
      F.rbox(m,(u0+u1)/2-.3,v+h*.45,d0+.35,(u1-u0)*.6,h*.9,.025,.35,.1,.22);F.rbox(tr,(u0+u1)/2+.3,v+h*.6,(d0+d1)/2,(u1-u0)*.95,.025,(d1-d0)*.9,.42,.1,-.16);F.rbox(tr,u1-.7,v+.02,d0-.25,.95,.02,1.5,-.9,.3,.3);return}
    F.span(m,u0,u1,v,v+.95,d0,d0+.04);F.span(m,u0,u1,v+h-.35,v+h,d0,d0+.04);for(const u of [u0,u1-.04])F.span(m,u,u+.04,v,v+h,d0+.04,d1)
    const n=3;for(let k=0;k<n;k++){const a=u0+(u1-u0)*k/n,b=u0+(u1-u0)*(k+1)/n;if((k+c)%3===1){F.span(m,a,b,v+.95,v+h-.35,d0,d0+.04)}else P.window(F,r,a+.02,b-.02,v+.95,v+h-.35,{d:d0+.02,n:2,lit:r()<.3,sill:0,frost:1,transom:0})}
    F.rbox(tr,(u0+u1)/2,v+h+.12,(d0+d1)/2-.12,u1-u0+.36,.03,d1-d0+.6,-.07);F.rod(pvc,u0-.1,v+h+.0,d0-.32,u1+.1,v+h-.04,d0-.32,.045,6)
    if(c%2)F.rod(steel,u0+.4,v+h,d0+.8,u0+.4,v+h+1.1,d0+.8,.08,8)
  }
  P.antenna=(F,r,u,v,d)=>{const t=later?(r()-.5)*.9:0,h=1.8+r()*.9,X=u+t,Y=v+h;F.rod(steel,u,v,d,X,Y,d,.018,5);for(const [y,l] of [[.96,.9],[.8,.7]]){const w=v+h*y,x=u+t*y;F.rod(steel,x-l*.5,w,d-.3,x+l*.5,w,d+.3,.01,4);for(let k=0;k<7;k++){const q=(k/6-.5)*l;F.rod(steel,x+q-.15,w,d+q*.66+.24,x+q+.15,w,d+q*.66-.24,.006,3)}}}
  return P
}
