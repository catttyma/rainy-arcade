// OWNER: forest-built. Waiting room: timber frame, boards inside and out, shingle roof, windows, stove, benches, boards with writing.
import * as T from 'three/webgpu'
import {drawText,glass,label,paint} from '../kit.js'
import {loadCarved} from './carve-load.js'
import {blot,clad,rects,side} from './tea-house-mesh.js'
import {backing,dryWall,hash,upright} from './tea-terrain-stone.js'
import {station as S} from './forest-plan.js'
import {soil} from './forest-terrain-hill.js'
import {put} from './forest-station-carved.js'
const stove=await loadCarved(['black','copper','iron'].map(k=>'forest-stove-'+k)) // tools/blender/forest-engine.py stove
const V=[0,0,1],SERIF='"DFKai-SB","BiauKai","KaiTi","Microsoft JhengHei",serif',mid=(S.z0+S.z1)/2
export const roofY=z=>S.ridge-Math.abs(z-mid)*.7
const D=S.door,W=S.window,H=S.hatch
export const holes={north:[[D.x0,D.x1,.8,D.y1],[W.x0,W.x1,W.y0,W.y1],[H.x0,H.x1,H.y0,H.y1]],south:[[5.75,6.95,1.85,2.95],[8.45,9.95,1.85,2.95]],west:[[8.5,10.1,1.85,2.95]]}
const gone=(x,z)=>z>mid-.5&&x>8.2&&x<10.6&&z<12?blot(x*1.3,z*1.3)*.9+Math.max(Math.abs(x-9.4)/1.5,Math.abs(z-10.5)/1.6)<1.25:blot(x*1.9+7,z*2.1)>.87

// Painted board: planks as ground, worn in 2126.
export function board(w,h,ground,later,draw,glow=0){
  return label(w,h,c=>{c.fillStyle=ground;c.fillRect(0,0,w,h);for(let i=0;i<w*h/2600;i++){c.fillStyle=i%2?'rgba(255,240,210,.05)':'rgba(0,0,0,.07)';c.fillRect(hash(i,1)*w,hash(i,2)*h,30+hash(i,3)*w*.4,1+hash(i,4)*3)}draw(c,w,h)
    if(later)for(let i=0;i<w*h/700;i++){c.fillStyle=`rgba(${86+hash(i,5)*46},${88+hash(i,6)*40},${62+hash(i,7)*24},${.15+hash(i,8)*.55})`;c.beginPath();c.ellipse(hash(i,9)*w,hash(i,10)*h,2+hash(i,11)**3*w*.09,1+hash(i,12)**2*h*.05,0,0,7);c.fill()}},later?0:glow,.6)
}
export function room(K,M,ctx){
  const {now,later}=ctx,r=K.r,spend=n=>{while(n--)r()},solid=(x0,y0,z0,x1,y1,z1)=>ctx.solid((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0),block=(x0,z0,x1,z1,h,y=.9)=>ctx.obstacles.push([x0,z0,x1,z1,y,y+h])
  const alive=later?(u,v)=>blot(u*1.4+3,v*1.7)<.8:()=>true
  // --- footing, floor ---
  for(const [a,b,c,d,s] of [[4,11.62,11,11.62,1],[3.98,8.4,3.98,11.62,2],[11.02,11.62,11.02,7,3]]){const F=upright(a,b,c,d,-.1,.02),bot=t=>Math.min(.7,Math.max(-.1,soil(a+(c-a)*t/F.L,b+(d-b)*t/F.L)))+.05;backing(K,M.dark,F,F.L,()=>.92,bot);dryWall(K,M.stone,F,F.L,{seed:30+s,kind:'course',row:.3,ends:'01',cap:0,top:()=>.93,bot,rough:.7})}
  const n=34;K.skip=(x,y)=>y<-.7;for(let i=0;i<n;i++){const z=7.02+(i+.5)*4.56/n,cut=4.1+hash(i,1,3)*5+1;for(const [a,b] of [[4.05,cut-.003],[cut+.003,10.95]])if(b>a&&!(later&&gone((a+b)/2,z)&&hash(i,2,3)<.35))K.plank(M.floor,[a,.88,z],[b,.88,z],4.56/n-.005,.04)}
  K.skip=null
  // --- frame ---
  const posts=[[4.05,7.05],[10.95,7.05],[4.05,11.55],[10.95,11.55],[D.x0-.06,7.05],[D.x1+.06,7.05],[7.7,11.55]]
  for(const [x,z] of posts)K.plank(M.beam,[x,.85,z],[x,3.48,z],.12,.12,V)
  for(const z of [7.05,11.55])K.plank(M.beam,[3.55,3.42,z],[11.45,3.42,z],.16,.16);for(const x of [4.05,10.95])K.plank(M.beam,[x,3.42,7],[x,3.42,11.6],.15,.16)
  for(const x of [5.9,8.4]){K.timber(M.beam,[x,3.42,7.05],[x,3.42,11.55],.13,.17);K.timber(M.beam,[x,3.45,mid],[x,5.1,mid],.13,.13,V);put(ctx.root,'strap',{black:M.iron},x,3.42,mid);for(const s of [-1,1])K.plank(M.beam,[x,3.6,mid+s*.95],[x,4.75,mid+s*.08],.09,.1)}
  K.quiet(()=>{K.plank(M.beam,[5.95,3.548,mid],[8.35,3.548,mid],.09,.085)
    for(const x of [3.962,4.142,10.858,11.038])for(const s of [-1,1])K.plank(M.beam,[x,roofY(mid)-.2,mid],[x,roofY(mid+2.3)-.2,mid+s*2.3],.03,.2)}) // bearer of the lamp; raking boards over the stepped ends of the gable boards
  K.plank(M.beam,[3.3,5.12,mid],[11.7,5.12-(later?.05:0),mid],.12,.2)
  for(let i=0;i<13;i++){const x=3.42+i*.68;for(const s of [-1,1]){K.skip=(a,b,c)=>!later&&b>.7||c*s<-.7;K.plank(M.beam,[x,roofY(mid)-.1,mid+s*.03],[x,roofY(mid+3.12)-.1,mid+s*3.12],.07,.11,[0,1,0])}}K.skip=null
  // --- boards ---
  const top=u=>roofY(u)-.12,out=[M.wall,M.beam],mats2=[M.cream,M.plat2]
  // Two skins of boards: nobody sees the backs between them, nor the upper edges under the next board, unless a hole is near.
  const whole=(x,a,b)=>{if(now)return true;const i=x?0:2;for(let k=0;k<=8;k++)for(const e of [-.2,0,.2])if(!alive(a[i]+(b[i]-a[i])*k/8,a[1]+e))return false;return alive(a[i]-.25,a[1])&&alive(b[i]+.25,a[1])}
  const face=S=>{const X=S.axis==='x';K.skip=(x,y,z,a,b)=>((X?z:x)*S.out<-.7||y>.7)&&whole(X,a,b);return S}
  clad(K,face(side('x',7,-1)),4,11,.9,3.6,holes.north,out,11,{alive});clad(K,face(side('x',11.6,1)),4,11,.9,3.6,holes.south,out,12,{alive});clad(K,face(side('z',4,-1)),7,11.6,.9,3.6,holes.west,out,13,{alive});clad(K,face(side('z',11,1)),7,11.6,.9,3.6,[],out,14,{alive})
  for(const [x,o,s] of [[4,-1,15],[11,1,16],[4.1,1,17],[10.9,-1,18]])clad(K,face(side('z',x,o)),7,11.6,3.6,5.1,[],o*(x>7?1:-1)>0?out:mats2,s,{alive,top})
  const inner=[[side('x',7.1,1),4.1,10.9,holes.north],[side('x',11.5,-1),4.1,10.9,holes.south],[side('z',4.1,1),7.1,11.5,holes.west],[side('z',10.9,-1),7.1,11.5,[]]]
  inner.forEach(([s,a,b,h],i)=>{face(s);clad(K,s,a,b,.9,1.85,h,[M.trim,M.trim],20+i,{alive,row:.95/6,d:.016});clad(K,s,a,b,1.85,3.6,h,mats2,30+i,{alive,row:.18,d:.012});K.skip=null;for(const v of [.96,1.87])rects(a,b,v-.03,v+.03,h.map(q=>[q[0]-.05,q[1]+.05,q[2]-.1,q[3]]),(p,q)=>K.plank(M.beam,s.P(p,v,.035),s.P(q,v,.035),.03,.08))})
  // --- openings: frames, bars, panes ---
  const pane=glass(0xcfe0dc,later?.3:.12)
  const frame=(axis,at,o,[a,b,c,d],cols,rows,sill=true)=>{
    const f=side(axis,at,o),P=(u,v,k=0)=>f.P(u,v,k),flat=axis==='x'?V:[1,0,0]
    for(const u of [a,b])K.plank(M.beam,P(u,c-.05,-.05),P(u,d+.05,-.05),axis==='x'?.09:.17,axis==='x'?.17:.09,V);for(const v of [c,d])K.plank(M.beam,P(a-.05,v,-.05),P(b+.05,v,-.05),.17,.09)
    if(sill)K.plank(M.beam,P(a-.1,c-.05,.05),P(b+.1,c-.05,.05),.14,.045);if(!cols)return
    for(let i=0;i<=cols;i++)K.plank(M.trim,P(a+.05+(b-a-.1)*i/cols,c+.04,-.05),P(a+.05+(b-a-.1)*i/cols,d-.04,-.05),axis==='x'?.03:.04,axis==='x'?.04:.03,V)
    for(let i=0;i<=rows;i++)K.plank(M.trim,P(a+.04,c+.05+(d-c-.1)*i/rows,-.05),P(b-.04,c+.05+(d-c-.1)*i/rows,-.05),.036,.028)
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){if(later&&hash(i+at*3,j,71)<.55)continue;const u0=a+.05+(b-a-.1)*i/cols,u1=a+.05+(b-a-.1)*(i+1)/cols,v0=c+.05+(d-c-.1)*j/rows,v1=c+.05+(d-c-.1)*(j+1)/rows;K.quad(pane,P(u0,v0,-.05),P(u1,v0,-.05),P(u1,v1,-.05),P(u0,v1,-.05))}
  }
  frame('x',7,-1,holes.north[1],4,2);frame('x',7,-1,holes.north[2],0,0);for(const h of holes.south)frame('x',11.6,1,h,4,3);frame('z',4,-1,holes.west[0],4,3)
  K.plank(M.beam,[D.x0-.12,3.03,7.05],[D.x1+.12,3.03,7.05],.2,.1);K.plank(M.beam,[D.x0,.905,7.05],[D.x1,.905,7.05],.18,.03)
  // The leaf of the door stands open against the wall inside.
  for(let i=0;i<5;i++)K.plank(i===2?M.wall:M.trim,[8.1+i*.15,.95,7.17],[8.1+i*.15,2.95,7.17],.145,.035,V);for(const v of [1.2,2,2.75])K.plank(M.beam,[8.04,v,7.2],[8.76,v,7.2],.03,.1)
  put(ctx.root,'ring',{black:M.iron},8.69,1.84,7.188)
  // --- roof ---
  const rows=16,cols=49,len=3.12/rows
  for(const s of [-1,1]){
    K.skip=(a,b,c)=>!later&&b>.7||c*s<-.7;for(let i=0;i<28;i++){const x=3.3+i*.3+.15;let a=0;for(let j=1;j<=12;j++){const z=mid+s*3.12*(j-.5)/12;if(later&&gone(x,z)){if(j-1>a)K.plank(M.plat,[x,roofY(mid+3.12*a/12)-.025,mid+s*3.12*a/12],[x,roofY(mid+3.12*(j-1)/12)-.025,mid+s*3.12*(j-1)/12],.295,.02);a=j}}if(a<12)K.plank(M.plat,[x,roofY(mid+3.12*a/12)-.025,mid+s*3.12*a/12],[x,roofY(mid+3.12)-.025,mid+s*3.12],.295,.02)}
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const w=8.5/cols,x=3.25+(i+(j%2?.5:0))*w+(hash(i,j,41)-.5)*.02,d=(j+1.12)*len+(hash(i,j,42)-.5)*.03,z1=mid+s*Math.min(3.2,d),z0=mid+s*Math.max(.0,d-len*1.75);if(x>11.72||later&&(gone(x,(z0+z1)/2)||hash(i,j,43)<.1))continue;const t=later?hash(i,j,44)*.025:hash(i,j,44)*.007,open=j===rows-1||later&&[-.16,.16].some(a=>gone(x+a,z0)||gone(x+a,z1));K.skip=(a,b,c)=>c*s<-.7||b<-.7&&!open||s>0&&Math.abs(a)>.7&&j<rows-1&&i>0&&i<cols-1;/* no one can look down on the slope towards the yard */K.plank(hash(i,j,45)<.18?M.wall:M.shingle,[x,roofY(z0)+.012,z0],[x,roofY(z1)+.034+t,z1],w-.012,.016)}
  }
  K.skip=null
  for(let i=0;i<9;i++){if(later&&i>5&&i<8)continue;for(const s of [-1,1])K.plank(M.shingle,[3.25+i*.95,roofY(mid)+.035,mid+s*.09],[4.19+i*.95,roofY(mid)+.035,mid+s*.09],.22,.03,[0,1,s*.6])}
  for(const x of [3.27,11.73])for(const s of [-1,1])K.plank(M.beam,[x,roofY(mid)-.05,mid],[x,roofY(mid+3.15)-.05,mid+s*3.15],.05,.2)
  // --- light stops here ---
  for(const [z,h] of [[7,holes.north],[11.5,holes.south]])rects(4,11,.75,3.75,h,(p,q,a,b)=>later||solid(p,a,z,q,b,z+.25));rects(7,11.75,.75,3.75,holes.west,(p,q,a,b)=>later||solid(4,a,p,4.25,b,q));if(now)solid(10.75,.75,7,11,3.75,11.75);else{solid(4,.75,7,6.3,3.75,7.25);solid(8.1,.75,7,11,1.75,7.25);solid(4,.75,11.5,11,1.75,11.75);solid(10.75,.75,7,11,3.75,11.75);solid(4,.75,7,4.25,3,8.5)}
  for(const s of [-1,1])for(let j=0;j<6;j++){const a=mid+s*j*.52,b=a+s*.52,y=roofY((a+b)/2);for(let x=3.25;x<11.7;x+=1.4125)if(!later||!gone(x+.7,(a+b)/2))solid(x,y-.2,Math.min(a,b),x+1.4125,y+.1,Math.max(a,b))}

  // --- inside ---
  // Counter behind the hatch, with a rack of tickets.
  K.plank(M.bench,[4.12,1.82,7.42],[6.05,1.82,7.42],.6,.05);for(let i=0;i<8;i++)K.plank(M.trim,[4.2+i*.25,.92,7.7],[4.2+i*.25,1.8,7.7],.245,.025,V);K.plank(M.beam,[6.04,.92,7.42],[6.04,1.8,7.42],.03,.55,[1,0,0]);block(4.1,7.1,6.08,7.74,1)
  {const f=side('z',4.1,1);K.span(M.dark,4.1,4.14,2.01,2.84,7.56,8.34);for(let j=0;j<5;j++)K.span(M.beam,4.12,4.215,2+j*.208,2.018+j*.208,7.55,8.35);for(let i=0;i<6;i++)K.span(M.beam,4.12,4.21,2.01,2.84,7.55+i*.1564,7.568+i*.1564) // open pigeon-holes, a bundle of tickets in most of them
    for(let i=0;i<5;i++)for(let j=0;j<4;j++){const z=7.637+i*.1564,y=2.018+j*.208;if(!later||hash(i,j,9)<.3)K.rbox(hash(i,j,8)<.5?M.paper:M.car,4.168,y+.05+hash(i,j,10)*.012,z+(hash(i,j,11)-.5)*.03,.03+hash(i,j,12)*.03,.1+hash(i,j,10)*.024,.062,0,0,0)}}
  const seat=(x0,z0,x1,z1,back)=>{ // slatted bench; `back`: which side the wall is on
    const X=x1-x0>z1-z0,L=X?x1-x0:z1-z0,at=(t,u)=>X?[x0+t,z0+u]:[x0+u,z0+t],wd=X?z1-z0:x1-x0;for(let i=0;i<4;i++){const u=wd*(i+.5)/4,a=at(0,u),b=at(L,u);if(later&&i===2&&L>3)continue;K.plank(M.bench,[a[0],1.34,a[1]],[b[0],1.34,b[1]],wd/4-.012,.032)}
    for(let i=0;i<3;i++){const u=back>0?wd-.02:.02,a=at(0,u),b=at(L,u);K.plank(M.bench,[a[0],1.5+i*.12,a[1]],[b[0],1.5+i*.12,b[1]],.026,.095)}
    const n=Math.max(1,Math.round(L/1.5));for(let i=0;i<=n;i++){const t=.08+(L-.16)*i/n;const p=at(t,0);put(ctx.root,'benchleg',{black:M.black},p[0],.903,p[1],X?-Math.PI/2:0);spend(15)}
    block(x0,z0,x1,z1,.95)}
  seat(5.95,11.04,10.1,11.48,1);seat(10.44,8,10.88,10.6,1)
  // Iron stove, its pipe through the roof.
  {const x=4.78,z=10.86;for(const [k,m] of [['black',M.black],['copper',M.copper],['iron',M.iron]]){const o=new T.Mesh(stove['forest-stove-'+k],m);o.position.set(x,.93,z);ctx.root.add(o)}
    K.tube(M.black,[[x,1.7,z],[x,2.6,z],[x,3.4,z],[x,roofY(z)+(later?.25:.75),z]],13,.062,true);for(const y of [2.2,3.1])K.lathe(M.black,x,y,z,[[.063,-.02],[.07,-.01],[.07,.01],[.063,.02]],13);if(now)K.lathe(M.iron,x,roofY(z)+.78,z,[[.13,0],[.1,.05],[.001,.1]],13);K.lathe(M.iron,x,roofY(z)-.03,z,[[.13,-.02],[.12,.04],[.07,.07]],13)
    if(now){for(let i=0;i<4;i++)K.box(M.dim,x+.217,1.215+i*.034,z,.004,.014,.13);ctx.lamp(x+.4,1.25,z,0xff6a24,.7,{range:4.5})}
    K.box(M.stone[1],x,.91,z,.75,.04,.75);block(x-.28,z-.28,x+.28,z+.28,.85)
    for(let i=0;i<6;i++)K.trunk(M,[4.2,.97+(i>2?.11:0),9.62+(i%3)*.13+(i>2?.06:0)],[4.62,.97+(i>2?.11:0),9.62+(i%3)*.13+(i>2?.06:0)],.055,{n:9})}
  // Boards with writing.
  const ink=later?'#4c483a':'#2c2a24',tab=board(560,600,later?'#8c8770':'#e2d8ba',later,(c,w,h)=>{
    drawText(c,'霧杉驛　開車時刻',w/2,48,44,ink,{font:SERIF});c.strokeStyle=ink;c.lineWidth=3;c.strokeRect(14,14,w-28,h-28);c.beginPath();c.moveTo(14,84);c.lineTo(w-14,84);c.moveTo(w/2,84);c.lineTo(w/2,h-80);c.stroke()
    drawText(c,'上山　往雲坪',w*.27,112,30,'#7a2a1c');drawText(c,'下山　往松鳴',w*.73,112,30,'#2a4a5c');const A=['06:10','08:25','11:40','14:55','17:30','21:40'],B=['07:05','09:30','12:50','15:45','18:20','20:15'];for(let i=0;i<6;i++){drawText(c,A[i],w*.27,162+i*58,38,ink);drawText(c,B[i],w*.73,162+i*58,38,ink)}drawText(c,'末班車開出後，請留給螢火蟲',w/2,h-46,28,ink,{font:SERIF})})
  const map=board(640,420,later?'#7f8570':'#cfd6bf',later,(c,w,h)=>{const st=[['海口',.07,.86],['竹腳',.2,.72],['松鳴',.34,.62],['霧杉',.52,.44],['雲坪',.72,.33],['大木',.9,.16]];for(let k=0;k<5;k++){c.strokeStyle=`rgba(70,96,70,${.22+k*.05})`;c.lineWidth=2;c.beginPath();for(let i=0;i<=20;i++)c.lineTo(w*i/20,h*(.2+k*.13+.09*Math.sin(i*.55+k*1.3)));c.stroke()}
    c.strokeStyle='#5b2b20';c.lineWidth=6;c.beginPath();st.forEach(([,x,y],i)=>i?c.quadraticCurveTo(w*(x+st[i-1][1])/2,h*(st[i-1][2]+.02),w*x,h*y):c.moveTo(w*x,h*y));c.stroke();st.forEach(([t,x,y],i)=>{c.fillStyle=i===3?'#b23a20':'#f1ead3';c.beginPath();c.arc(w*x,h*y,i===3?12:8,0,7);c.fill();c.strokeStyle='#5b2b20';c.lineWidth=3;c.stroke();drawText(c,t,w*x,h*y-30,i===3?34:26,ink,{font:SERIF})});drawText(c,'森林鐵道路線圖',w*.25,38,32,ink,{font:SERIF})})
  {const s=side('x',11.5,-1);K.plank(M.beam,[7.14,2.42,11.468],[8.26,2.42,11.468],.03,1.24);K.pic(tab,s,7.7,2.42,.05,1.06,1.16)}
  {const s=side('z',10.9,-1);K.plank(M.beam,[10.868,2.55,8.42],[10.868,2.55,9.92],.03,1.02);K.pic(map,s,9.17,2.55,.05,1.42,.94)
    // Clock: five past the last train in 2026, stopped long ago in 2126.
    const face=board(256,256,later?'#8f8b78':'#ece4cc',later,(c)=>{for(let i=0;i<60;i++){const a=i*Math.PI/30,q=i%5?108:96;c.strokeStyle=ink;c.lineWidth=i%5?2:7;c.beginPath();c.moveTo(128+Math.sin(a)*q,128-Math.cos(a)*q);c.lineTo(128+Math.sin(a)*114,128-Math.cos(a)*114);c.stroke()}const hand=(a,l,k)=>{c.lineWidth=k;c.lineCap='round';c.beginPath();c.moveTo(128-Math.sin(a)*14,128+Math.cos(a)*14);c.lineTo(128+Math.sin(a)*l,128-Math.cos(a)*l);c.stroke()};hand((9+40/60)*Math.PI/6,58,11);hand(40*Math.PI/30,90,7)})
    const cx=5.15,cy=3.12;put(ctx.root,'clock',{wood:paint(later?0x5d5140:0x4a2413,.5,0,{finish:'wood'}),brass:M.brass},cx,cy,7.112)
    const o=K.at(face,7.16),n=28;o.room(n+1,n*3);const c=o.v(cx,cy,7.163,0,0,1,.5,.5);for(let i=0;i<n;i++){const a=i/n*Math.PI*2,C=Math.cos(a),D=Math.sin(a);o.v(cx+C*.152,cy+D*.152,7.163,0,0,1,.5+.47*C,.5+.47*D)}for(let i=0;i<n;i++)o.f(c,c+1+i,c+1+(i+1)%n)}
  // Name over the door.
  const name=board(720,190,later?'#5f6250':'#23382f',later,(c,w,h)=>{const k=later?'#a49a7c':'#e9dcb4';c.strokeStyle=k;c.lineWidth=4;c.strokeRect(12,12,w-24,h-24);[...'霧杉驛'].forEach((q,i)=>drawText(c,q,w*(.16+i*.2),h*.52,122,k,{font:SERIF}));drawText(c,'WUSHAN',w*.81,h*.38,38,k,{weight:600});drawText(c,'HALT',w*.81,h*.66,38,k,{weight:600})})
  {const y=later?3.2:3.3,t=later?.07:0;K.rbox(M.beam,7.2,y,6.88,1.66,.46,.04,0,0,t);const c=Math.cos(t),s=Math.sin(t),P=(u,v)=>[7.2-(u*c-v*s),y+(-u*s+v*c)*1,6.856];K.quad(name,P(-.79,-.21),P(.79,-.21),P(.79,.21),P(-.79,.21))}
  if(now)ctx.lamp(7.2,2.75,6.5,0xffb066,.35,{range:4})
}
