// Road, gutters, arcade floors, columns, ceilings and their century of damage.
import {paint,label,drawText,random} from '../kit.js'
import {frame,glyph} from './buildings-mesh.js'
import {later as L} from './buildings-ruin.js'

const N=128
function tile(draw,age){return label(N*2,N*2,c=>{c.scale(2,2);draw(c);if(age){c.fillStyle='rgba(88,82,62,.42)';c.fillRect(0,0,N,N);const r=random(5);for(let i=0;i<60;i++){c.fillStyle=`rgba(${40+r()*50},${44+r()*40},${30+r()*20},.28)`;c.beginPath();c.arc(r()*N,r()*N,r()*r()*14,0,7);c.fill()}}},0,age?.85:.34)}
function speckle(c,base,cols,n,seed,x=0,y=0,w=N,h=N){c.fillStyle=base;c.fillRect(x,y,w,h);const r=random(seed);for(let i=0;i<n;i++){c.fillStyle=cols[r()*cols.length|0];c.beginPath();const a=x+r()*w,b=y+r()*h,q=.5+r()*1.6;c.ellipse(a,b,q,q*.7,r()*3,0,7);c.fill()}}
const lines=(c,step,col,w=1)=>{c.fillStyle=col;for(let i=0;i<=N;i+=step){c.fillRect(i-w/2,0,w,N);c.fillRect(0,i-w/2,N,w)}}
// Arcade floors: every lot owner laid their own.
const floors=[
  c=>{speckle(c,'#a69c8c',['#6e6557','#d8cfbd','#8a4a3a','#4d4a45'],1500,3);c.fillStyle='#8d7434';c.fillRect(0,0,N,1.6);c.fillRect(0,0,1.6,N)},
  c=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++)speckle(c,(i+j)%2?'#7e3a2c':'#b9ad92',(i+j)%2?['#94513f','#69291f']:['#cfc5ab','#9d9178'],90,i*7+j,i*32,j*32,32,32);lines(c,32,'#4b4138',.9)},
  c=>{c.fillStyle='#8f8b7e';c.fillRect(0,0,N,N);const r=9.24;for(let j=-1;j<10;j++)for(let i=-1;i<9;i++){const x=(i+(j&1)*.5)*16,y=j*14.2,k=((i%8+8)%8+(j%9+9)%9)%4;c.fillStyle=k===0&&j%3===0?'#2c4a55':'#c9c6b8';c.beginPath();for(let a=0;a<6;a++)c.lineTo(x+Math.sin(a*Math.PI/3)*(r-1),y+Math.cos(a*Math.PI/3)*(r-1));c.fill()}},
  c=>{for(let i=0;i<2;i++)for(let j=0;j<2;j++){c.save();c.translate(i*64+32,j*64+32);c.fillStyle='#b8a983';c.fillRect(-32,-32,64,64);c.fillStyle='#2f5a55';for(let k=0;k<4;k++){c.rotate(Math.PI/2);c.beginPath();c.moveTo(-32,-32);c.quadraticCurveTo(-6,-26,0,-12);c.quadraticCurveTo(-26,-6,-32,-32);c.fill();c.fillStyle='#8e3b2c';c.beginPath();c.ellipse(0,-14,5,10,0,0,7);c.fill();c.fillStyle='#2f5a55';c.beginPath();c.arc(32,-32,11,0,7);c.fill()}c.fillStyle='#d9b45a';c.beginPath();c.arc(0,0,5,0,7);c.fill();c.restore()}lines(c,64,'#4a4336',.8)},
  c=>{speckle(c,'#77776f',['#5f5f59','#92928a','#4b4b47'],1400,9);c.fillStyle='#43433e';c.fillRect(0,0,N,2);c.fillRect(0,64,N,2);c.fillRect(0,0,2,64);c.fillRect(64,64,2,64)},
  c=>{for(let i=0;i<8;i++)for(let j=0;j<8;j++){c.fillStyle=(i+j)%2?'#3f6b5c':'#c4c7b2';if(i%4===0&&j%4===0)c.fillStyle='#a8823c';c.fillRect(i*16+.7,j*16+.7,14.6,14.6)}},
  c=>{c.fillStyle='#4a3b32';c.fillRect(0,0,N,N);const r=random(8);for(let y=-2;y<10;y++)for(let x=-2;x<10;x++){const k=((x-y)%4+4)%4;if(k===0){c.fillStyle=`hsl(${12+r()*8},${32+r()*12}%,${30+r()*9}%)`;c.fillRect(x*16+.6,y*16+.6,30.8,14.8)}if(k===2){c.fillStyle=`hsl(${12+r()*8},${32+r()*12}%,${30+r()*9}%)`;c.fillRect(x*16+.6,y*16+.6,14.8,30.8)}}},
  c=>{speckle(c,'#c4bfae',['#e2ddcd','#8f897a','#47433c'],1100,21);c.fillStyle='#2b2d2d';for(const [x,y] of [[0,0],[N,0],[0,N],[N,N],[64,64]]){c.beginPath();c.moveTo(x-16,y);c.lineTo(x,y-16);c.lineTo(x+16,y);c.lineTo(x,y+16);c.fill()}c.strokeStyle='#8d8878';c.lineWidth=.8;for(let k=-1;k<3;k++){c.beginPath();c.moveTo(k*64,0);c.lineTo(k*64+N,N);c.moveTo(k*64+N,0);c.lineTo(k*64,N);c.stroke()}},
]
const order={'-1':[1,4,3,0,5,7,2,6,0,3,1,7,4,2,5,0,3,6],1:[2,0,6,5,3,1,4,7,2,0,3,6,1,5,7,4,0,2]}
const clads=[0x8a3f33,0xb9b2a0,0x47655f,0xa88f6c,0x6d7c86,0xc6bda8,0x7a5648,0x9aa08c,0x5c4a44]

// Painted motorcycle bays [side, first z, stalls]: stalls 1 m wide, 2 m deep to the kerb face, gutter included. They leave out
// the kerb ramps, poles and tree planters. props.js parks by the same list.
export const bays=[[1,12,8],[-1,14.4,5],[-1,-2,5],[1,-14,7],[-1,-26,5],[1,24.2,5],[1,30.6,4],[1,-35,5]],bayFront=1.95

export function buildStreet(B,ctx,M){
  const {now,later}=ctx,rnd=random(4021),R=(a,b)=>a+(b-a)*rnd()
  const asphalt=paint(later?0x46473f:0x26272a,later?.95:.8,0,{finish:'asphalt'}),dark=paint(later?0x3b3c36:0x1c1d20,later?.95:.72,0,{finish:'asphalt'}),pale=paint(later?0x55554b:0x34353a,.88,0,{finish:'asphalt'})
  const white=paint(later?0x8f8f80:0xc9c8be,later?.9:.55),yellow=paint(later?0x8a7a48:0xc79a2b,.6),red=paint(later?0x6f4038:0x9c2a22,.62)
  const conc=M.concrete,cover=paint(later?0x6c6b5f:0x77776f,.86,0,{finish:'concrete'}),iron=paint(later?0x5b3a28:0x3a3b3d,later?.95:.46,later?.2:.8,later?{finish:'rust'}:{}),ironHi=paint(later?0x6b452f:0x5c5e60,later?.95:.38,later?.2:.85)
  const Y=.006
  B.box(paint(0x1b1a18,.95),0,-.45,-40,420,.6,420)
  for(let z=-46;z<46;z+=4)B.flat(asphalt,-3.52,z,3.52,Math.min(46,z+4),0)
  // Utility trench repairs: long narrow cuts and square patches with sealed seams.
  const patches=[[-2.9,-44,-2.1,-19],[-2.1,-19,-1.35,3],[1.9,-12,2.75,31],[-3.1,14,-1.2,17.4],[.3,24,2.9,26.1],[-.9,-33,1.6,-29.8],[-3.2,33,-2.35,44],[.6,6.2,1.75,8.9],[2.2,-41,3.2,-30]]
  patches.forEach(([a,b,c,d],i)=>{
    for(let z=b;z<d;z+=5)B.flat(i%3===1?pale:dark,a,z,c,Math.min(d,z+5),Y*.55)
    for(const x of [a,c])for(let z=b;z<d;z+=5)B.flat(paint(0x141416,.35),x-.018,z,x+.018,Math.min(d,z+5),Y*.8)
    for(const z of [b,d])B.flat(paint(0x141416,.35),a,z-.018,c,z+.018,Y*.8)
  })
  for(let i=0;i<26;i++){ // tar-sealed cracks
    let x=R(-3.2,3.2),z=R(-44,44),a=R(0,6.3);for(let k=0;k<7;k++){const l=R(.2,.55),x2=x+Math.cos(a)*l,z2=z+Math.sin(a)*l;if(Math.abs(x2)<3.4)B.bar(paint(0x121214,.4),x,Y*.4,z,x2,Y*.4,z2,later?.05:.022,.004);x=x2;z=z2;a+=R(-.7,.7)}
  }
  // Paint: broken centre line, no-parking red, motorcycle bays, stop lines, crossings, lettering. Worn in chips.
  const worn=(m,x0,z0,x1,z1,keep=.93)=>{const nx=Math.max(1,Math.round((x1-x0)/.32)),nz=Math.max(1,Math.round((z1-z0)/.32)),k=later?.6:keep;for(let i=0;i<nx;i++){let s=-1;for(let j=0;j<=nz;j++){const on=j<nz&&rnd()<k;if(on&&s<0)s=j;if(!on&&s>=0){B.flat(m,x0+(x1-x0)*i/nx,z0+(z1-z0)*s/nz,x0+(x1-x0)*(i+1)/nx,z0+(z1-z0)*j/nz,Y);s=-1}}}}
  for(let z=-39;z<39;z+=5)worn(yellow,-.055,z,.055,z+2.6,.95)
  for(const s of [-1,1]){
    let z=-45;for(const [,a,n] of [...bays.filter(b=>b[0]===s).sort((a,b)=>a[1]-b[1]),[s,45,0]]){
      if(a-z>.3)worn(red,s*3.42-.05,z,s*3.42+.05,a-.1,.96);z=a+n+.1
      for(let k=0;k<=n&&n;k++)worn(white,s>0?bayFront:-3.5,a+k-.03,s>0?3.5:-bayFront,a+k+.03,.95)
      if(n)worn(white,s*bayFront-.035,a-.03,s*bayFront+.035,a+n+.03)
    }
  }
  for(const z of [-43.6,41]){for(let x=-3.3;x<3.2;x+=.86)worn(white,x,z,x+.44,z+2.6,.94);}
  worn(white,.12,-40.2,3.3,-39.8);worn(white,-3.3,40.1,-.12,39.7)
  const letter=(ch,x,z,dir,w=1.7,l=3.1)=>{for(const [a,b,c,d] of glyph(ch,40,64)){if(rnd()<(later?.45:.05))continue
    const p=[(a-.5)*w*dir,(b-.5)*l*dir,(c-.5)*w*dir,(d-.5)*l*dir];B.flat(white,x+Math.min(p[0],p[2]),z+Math.min(p[1],p[3]),x+Math.max(p[0],p[2]),z+Math.max(p[1],p[3]),Y)}}
  letter('慢',1.3,10.4,1);letter('慢',-1.45,-14,-1);letter('慢',1.3,-24,1);letter('停',1.6,-36.6,1);letter('停',-1.6,36.2,-1)
  // Manholes: round sewer lids in a concrete collar, square telecom lids.
  const lid=(x,z,r)=>{
    B.flat(cover,x-r-.14,z-r-.14,x+r+.14,z+r+.14,Y*.9);B.disc(iron,x,Y*1.5,z,r,24)
    for(const q of [.94,.62,.3])for(let i=0;i<24;i++){const a=i/24*6.2832,b=(i+1)/24*6.2832;B.bar(ironHi,x+Math.cos(a)*r*q,.011,z+Math.sin(a)*r*q,x+Math.cos(b)*r*q,.011,z+Math.sin(b)*r*q,.014,.008)}
    for(let i=0;i<16;i++){const a=i/16*6.2832+.1,k=i%2?.4:.7;B.bar(ironHi,x+Math.cos(a)*r*k,.011,z+Math.sin(a)*r*k,x+Math.cos(a)*r*(k+.17),.011,z+Math.sin(a)*r*(k+.17),.03,.008)}
  }
  for(const [x,z,r] of [[.7,14.6,.34],[-1.7,4.8,.36],[1.2,-7.5,.34],[-.8,-26,.36],[.2,33.5,.34],[2.6,-20,.24],[-2.6,24.2,.24]])lid(x,z,r)
  for(const [x,z] of [[-1.9,20.4],[2.2,2],[-2.2,-37]]){B.box(iron,x,.004,z,1.3,.012,.72);for(let i=0;i<9;i++)for(let j=0;j<5;j++)B.box(ironHi,x-.56+i*.14,.012,z-.27+j*.135,.075,.006,.022);B.box(cover,x,.012,z,.012,.007,.72)}
  // Covered gutters: precast slabs, every fourth one a steel grating over running water.
  const water=paint(0x0b0f10,.08)
  for(const s of [-1,1])for(let k=0;k<153;k++){
    const z=-46+k*.6+.3,x=s*3.74
    if(k%5===2){
      B.box(water,x,-.1,z,.4,.02,.58);for(const e of [-1,1])B.box(iron,x+e*.205,-.03,z,.025,.07,.59);for(let j=0;j<12;j++)B.box(iron,x,-.022,z-.27+j*.049,.39,.045,.012,8);B.box(ironHi,x,-.018,z,.012,.05,.58)
    }else{
      const drop=later&&rnd()<.12;if(drop){B.rbox(cover,x,-.06,z,.44,.09,.56,R(-.15,.15),0,R(-.25,.25));continue}
      B.box(cover,x,-.045+R(-.004,.003),z,.43,.09,.588);for(const e of [-1,1])B.box(water,x+e*.1,.0015,z,.09,.002,.022)
    }
  }
  // Granite kerbs; ramps where scooters mount the arcade.
  const kerb=[paint(later?0x7a786a:0x7d7a73,.75,0,{finish:'stone'}),paint(later?0x6e6d61:0x6a6863,.8,0,{finish:'stone'})]
  for(const s of [-1,1])for(let k=0;k<92;k++){
    const z=-45.5+k,ramp=((k+s*3+184)%23)<2
    if(later&&rnd()<.07){B.rbox(kerb[0],s*3.86,.02,z,.2,.18,.94,0,R(-.2,.2),R(-.5,.5));continue}
    B.box(kerb[k*7%3?0:1],s*4.05,.05,z,.18,.2,.985)
    if(ramp){const a=[s*3.52,.008,z-.5],b=[s*3.98,.148,z-.5],c=[s*3.98,.148,z+.5],d=[s*3.52,.008,z+.5];s>0?B.quad(cover,a,d,c,b):B.quad(cover,d,a,b,c);for(let j=0;j<5;j++)B.box(yellow,s*(3.58+j*.09),.03+j*.027,z,.02,.006,.96)}
  }
  arcades(B,ctx,M,rnd,conc,iron,cover)
}

function arcades(B,ctx,M,rnd,conc,iron,cover){
  const {now,later}=ctx,R=(a,b)=>a+(b-a)*rnd(),art=floors.map(f=>tile(f,later)),fair=paint(later?0x77756a:0x8d8a82,.9,0,{finish:'concrete'})
  const tube=paint(0xe6f2ff,.3,0,{glow:9}),warm=paint(0xffd9a0,.3,0,{glow:7}),dead=paint(0xa8a89e,.5),batten=paint(later?0x8b8878:0xc9c9c2,.5),steel=paint(later?0x7a5236:0x9aa0a2,later?.9:.32,later?.2:.85,later?{finish:'rust'}:{})
  const pvc=paint(later?0x8b887a:0x9b9d98,.6),cable=paint(0x1b1b1c,.6),orange=paint(later?0x86563a:0xb4592a,.6),rebar=M.rebar,grout=paint(0x57544c,.9)
  for(const s of [-1,1]){
    B.box(cover,s*5.75,-.02,45.65,3.5,.34,1.3);B.box(cover,s*5.75,-.02,-45.65,3.5,.34,1.3)
    for(let i=0;i<18;i++){
      const z0=-45+i*5,F=frame(B,s,z0),r=random(9100+i*17+(s>0?500:0)),k=order[s][i],hole=L.ceiling(s,i)
      // Floor: 5 x 4 square panels, a border strip and a threshold where the owners meet.
      F.box(conc,2.5,-.03,1.75,5,.34,3.42);F.box(fair,2.5,.055,5.05,5,.17,3.1)
      for(let a=0;a<5;a++)for(let b=0;b<3;b++){
        if(later&&r()<.1){F.rbox(fair,a+.5,.12,.8+b*1.02,.9,.05,.9,r()*.16-.08,r()*.3,r()*.16-.08);continue}
        const x0=.3+b*1.02,p=[F.P(a+.004,.1515,x0),F.P(a+.996,.1515,x0),F.P(a+.996,.1515,x0+1.02),F.P(a+.004,.1515,x0+1.02)];s>0?B.quad(art[k],p[0],p[1],p[2],p[3]):B.quad(art[k],p[1],p[0],p[3],p[2])
      }
      const border=clads[(i*5+(s>0?3:0))%clads.length],bm=paint(L.fade(later,border),.45,0,{finish:'terrazzo'})
      F.box(bm,2.5,.0785,.2,4.98,.15,.195);F.box(bm,2.5,.0785,3.43,4.98,.15,.14)
      F.box(i%3?steel:bm,0,.0815,1.75,i%3?.05:.16,.15,3.42)
      // Party walls, back wall and shop ceiling.
      F.span(M.plaster,-.075,.075,.1,3.5,3.5,6.5);if(i===17)F.span(M.plaster,4.925,5,.1,3.5,3.5,10.5)
      if(!i)F.span(M.plaster,0,.09,.1,3.5,6.5,10.5)
      F.span(M.plaster,0,5,.1,3.5,6.5,6.65)
      column(F,r,s,i,0);if(i===17)column(F,r,s,18,5)
      ceiling(F,r,s,i,hole)
    }
  }
  function column(F,r,s,i,u){
    const c=clads[(i*4+(s>0?2:0))%clads.length],m=paint(L.fade(later,c),.4,0,{finish:'mosaic'}),up=paint(L.fade(later,[0xb8b2a2,0xa8a698,0x97a09a,0xc0b49a][i%4]),.8,0,{finish:'plaster'}),d=.3,style=i%5
    ctx.block(s*4.3,F.z0+u,.5,.5)
    const hurt=later&&r()<.4,top=style===3?3.2:style===1?2.35:1.45
    F.box(up,u,1.82,d,.43,3.36,.43);F.box(m,u,(top+.1)/2,d,.46,top-.1,.46);F.box(style===2?up:m,u,top+.02,d,.485,.055,.485)
    F.box(paint(L.fade(later,0x3a3936),.6,0,{finish:'terrazzo'}),u,.22,d,.49,.17,.49)
    if(style===0||style===3)for(const a of [-1,1])for(const b of [-1,1]){F.box(steel,u+a*.232,.78,d+b*.2,.008,1.0,.07);F.box(steel,u+a*.2,.78,d+b*.232,.07,1.0,.008)}
    if(style===4)for(let k=0;k<6;k++)F.box(paint(L.fade(later,k%2?0xd8b02c:0x222222),.5),u,.38+k*.14,d,.476,.14,.476)
    if(i%4===1&&!later){F.box(iron,u,1.5,d-.25,.3,.42,.06);F.box(batten,u,1.5,d-.285,.27,.39,.015)}
    // Conduits, a meter box and a drop of loose cable on some.
    if(i%2){for(let k=0;k<2;k++){F.rod(pvc,u-.13+k*.06,.2,d+.25,u-.13+k*.06,3.3,d+.25,k?.014:.022,6);for(const y of [.7,1.9,2.9])F.box(steel,u-.1,y,d+.25,.15,.022,.06)}F.box(batten,u+.09,1.62,d+.26,.17,.26,.1);F.box(paint(0x23282a,.2),u+.09,1.66,d+.313,.1,.1,.008)}
    if(hurt){ // spalled corner: rough core and exposed bars
      const h=.6+r()*1.8,a=r()<.5?-1:1;for(let k=0;k<5;k++)F.rbox(fair,u+a*.2,h+k*.11,d-.21,.1+r()*.06,.13,.09,r(),r(),r())
      for(const e of [.17,.09])F.bar(rebar,u+a*(e+.05),h-.25,d-.255,u+a*(e+.05+r()*.03),h+.75,d-.265,.018);for(let k=0;k<4;k++)F.bar(rebar,u+a*.1,h-.1+k*.2,d-.262,u+a*.27,h-.1+k*.2,d-.262,.01)
    }
    if(i<18)plate(F,u,d,s,i)
  }
  function plate(F,u,d,s,i){
    const no=(i*2+(s>0?1:2));const p=label(112,72,c=>{c.fillStyle=later?'#5c776c':'#1c6a52';c.fillRect(0,0,112,72);c.strokeStyle='#dfe8df';c.lineWidth=3;c.strokeRect(4,4,104,64);drawText(c,'榕蔭街',56,20,18,'#e8efe8');drawText(c,String(no),56,48,32,'#f2f6ee')},0,.4)
    F.sheet(p,u,2.0+(i%3)*.05,d-.236,.2,.13)
  }
  function ceiling(F,r,s,i,hole){
    const kind=i*3%5,paintC=paint(L.fade(later,[0xa9a498,0xb5b3a6,0x9aa39d,0xb0a48e,0xc2bfb2][(i+(s>0?2:0))%5]),.85,0,{finish:kind===2?'concrete':'plaster'})
    if(hole){ // slab punched through: ragged edge, bars, rubble under the kerb side
      F.span(paintC,0,5,3.5,3.72,2.1,3.5);F.span(paintC,0,.9,3.5,3.72,.1,2.1);F.span(paintC,3.9,5,3.5,3.72,.1,2.1)
      for(let k=0;k<26;k++){const t=k/26,a=k<13;const u=a?.9+t*6:(k%2?.9:3.9),d=a?2.1:.2+(t-.5)*3.8;F.rbox(fair,u+R(-.1,.1),3.6,d+R(-.12,.12),R(.2,.5),.19,R(.15,.45),R(-.2,.2),R(0,1),R(-.2,.2))}
      for(let k=0;k<11;k++){const u=1+k*.28;F.tube(rebar,[[u,3.6,2.15],[u+R(-.05,.05),3.52,1.7],[u+R(-.15,.15),3.2-r()*.4,1.35-r()*.3],[u+R(-.3,.3),2.7-r()*.7,1.2]],.009,4)}
      for(let k=0;k<4;k++)F.tube(rebar,[[.8,3.6,.5+k*.4],[1.5,3.45,.5+k*.4],[2.1+r()*.6,3.05,.55+k*.4]],.009,4)
      L.rubble(B,F.P(2.4,.05,.25),1.5,.55,46,r,[fair,conc,M.brick],rebar)
      ctx.block(s*4.1,F.z0+2.4,1.3,2.2)
    }else F.span(paintC,0,5,3.5,3.72,0,3.5)
    F.span(conc,0,5,3.5,3.72,3.5,6.65)
    // Beams on the column lines and along both edges; plaster is lost from some in later.
    const beam=paint(L.fade(later,[0x9a978c,0x8c9089,0xa39a88][i%3]),.85,0,{finish:'concrete'})
    F.span(beam,-.16,.16,3.17,3.5,.52,3.5);F.span(beam,.2,4.8,3.2,3.5,.09,.4);F.span(beam,0,5,3.28,3.5,3.32,3.5)
    if(later)for(let k=0;k<3;k++)if(r()<.5){const u=.6+r()*3.6;F.box(fair,u,3.2,.25,.5+r()*.7,.02,.24);for(const e of [.16,.32])F.bar(rebar,u-.5,3.185,e,u+.5,3.185-r()*.05,e,.014)}
    if(kind===1)for(let k=0;k<15&&!hole;k++)F.box(paint(L.fade(later,k%2?0xb9b5a4:0xaaa695),.6),2.5,3.488,.55+k*.185,4.66,.02,.172)
    if(kind===3&&!hole){for(let k=1;k<8;k++)F.box(batten,k*.6+.1,3.47,1.9,.022,.03,2.8);for(let k=0;k<5;k++)F.box(batten,2.5,3.47,.62+k*.62,4.66,.03,.022);if(later)for(let k=0;k<3;k++)F.rbox(paint(0x8a8574,.9),1+k*1.3,3.3-r()*.5,1.4+r(),.58,.015,.58,r()-.5,r(),r()-.5)}
    // Services running from house to house.
    const run=(m,d,y,rad,sag=0)=>{if(later&&r()<.35){F.tube(m,[[0,y,d],[.8,y-.1,d+.02],[1.5+r(),y-.9-r()*.8,d+.08],[1.9+r(),y-1.5,d+.1]],rad,5);return}F.tube(m,sag?[[0,y,d],[1.2,y-sag*.8,d],[2.5,y-sag,d],[3.8,y-sag*.8,d],[5,y,d]]:[[0,y,d],[5,y,d]],rad,6)}
    run(pvc,.62,3.11,.03);run(steel,.72,3.13,.018);run(cable,.86,3.13,.012,.05);run(cable,.88,3.12,.009,.12);run(orange,3.12,3.12,.02);run(pvc,3.2,3.1,.036)
    for(let k=0;k<3;k++){F.box(steel,.17+k*2.33,3.3,.7,.03,.36,.012);F.box(steel,.17+k*2.33,3.14,.75,.03,.014,.36)}
    F.box(batten,.42,3.28,.72,.24,.2,.11)
    if(i%3===0){F.rod(pvc,.34,.18,.62,.34,3.5,.62,.055,8);for(const y of [.8,2,3])F.rod(steel,.34,y,.62,.34,y+.03,.62,.066,8)}
    if(i%4===2)F.tube(cable,[[1.1,3.1,.86],[1.16,2.75,.9],[1.3,2.6,.9],[1.42,2.8,.88],[1.4,3.1,.86]],.008,5)
    // Lamps: twin fluorescent battens, single tubes, bare globes.
    const L0=(i*2+(s>0?1:0))%7,w=1.22,on=now&&L0!==3,u=2.5+(i%2?.5:-.35),d=2.0,y=3.42
    if(hole)return
    if(L0===2||L0===5){F.box(batten,u,3.47,d,.3,.05,.3);F.ball(on?warm:dead,u,3.39,d,.15,.08,.15);if(on)ctx.lamp(...F.P(u,3.2,d),0xffc98a,.55,{range:6})}
    else{
      const tilt=later&&r()<.6?r()*.5-.2:0,yy=y-(tilt?Math.abs(tilt)*.6:0),two=L0%2===0
      const n=two?[-.05,.05]:[0];F.rbox(batten,u,yy,d,w+.06,.045,two?.2:.09,0,0,tilt)
      if(!later||r()<.35)for(const e of n)F.bar(on?tube:dead,u-w/2,yy-.045+tilt*w/2,d+e,u+w/2,yy-.045-tilt*w/2,d+e,.03)
      if(tilt)F.tube(cable,[[u-.4,3.5,d],[u-.45,yy+.2,d+.05],[u-.3,yy,d]],.006,4)
      if(on)ctx.lamp(...F.P(u,3.25,d),L0===4?0xffe6c0:0xdcecff,two?.8:.55,{dir:[0,-1,0],size:[1.2,.2],range:7})
    }
  }
  if(later)silt(B,ctx,M)
}
// Mud, gravel and leaf litter left by a hundred monsoons: low banks above the water along walls and columns.
function silt(B,ctx,M){
  const mud=[paint(0x6a5b40,.95,0,{finish:'plaster'}),paint(0x57563a,.95,0,{finish:'plaster'})],n=(x,z)=>Math.sin(x*1.7+z*.43)*.5+Math.sin(z*.91+x*.6)*.55+Math.sin(z*2.3-x*2.1)*.22+Math.sin(z*.17+1)*.7
  for(const s of [-1,1])for(let k=0;k<12;k++){
    const z0=-45+k*7.5
    B.surf(mud[k%2],14,24,(a,b)=>{const x=3.9+a*3.6,z=z0+(s>0?1-b:b)*7.5,w=Math.pow(Math.abs(a-.45)*2,2)*.2;return[s*x,.06+w+n(x*s,z)*.085,z]},false,(p,q)=>Math.max(p[1],q[1])>.02)
    B.surf(mud[(k+1)%2],10,20,(a,b)=>{const x=1.6+a*2.4,z=z0+(s>0?1-b:b)*7.5;return[s*x,-.16+a*a*.34+n(x*s+4,z*1.1)*.1,z]},false,(p,q)=>Math.max(p[1],q[1])>-.12)
  }
  const r=random(77);for(let i=0;i<240;i++){const s=r()<.5?-1:1,x=s*(2.6+r()*1.5),z=-44+r()*88,q=.03+r()*r()*.13;B.rbox(r()<.3?M.brick:M.chunk,x,.1+r()*.13,z,q*1.5,q,q*1.2,r(),r()*3,r())}
}
