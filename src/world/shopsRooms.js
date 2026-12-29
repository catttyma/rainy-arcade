// Shops: one builder per trade. See shopsParts.js for the local frame of a lot.
import {FL,TOP,X,Z,TAU,shell,front,put,stock,shelf,counter,vitrine,pic,litPanel,stool,table,fan,cal,tubes,clawMachine,crate,fruitOf,dial,watches,jewels,specs,washer} from './shopsParts.js'
import {neonText} from './shopsSigns.js'

export const rooms={
  shut(S){ // rolled-down steel shutter with housing, guide rails, pasted ads
    const {b,M,p,r}=S,c=[0x8d9698,0x7c8a80,0xa39a86,0x6f8196][S.i%4],m=M(S.later?0x7a5a42:c,.5,.35,0,S.later?'rust':'plain'),gap=S.later?.35+S.d()*.9:0
    b.box(M(0x15171a,.9),0,1.6,-.24,X*2,2.9,.02);for(let y=.17+gap;y<2.78;y+=.095){const t=S.later&&y<1.1+gap?(S.d()-.5)*.05:0;b.cyl(m,-X,y+.045,-.03,X,y+.045+t,-.03,.047,6,.047,false)}
    b.box(M(0x5e6668,.4,.6),0,.2+gap,0,X*2,.07,.05);for(const s of[-1,1])b.box(M(0x6d7678,.4,.6),s*(X+.01),1.45,0,.07,2.65,.09);b.box(M(c,.5,.3),0,2.9,.02,X*2+.1,.26,.24)
    b.box(M(0x24282a,.5),X-.3,.62+gap,.03,.09,.05,.02);b.box(M(0xb9a24a,.4,.7),0,.24+gap,.035,.12,.035,.02)
    b.box(M(0xd7d7ce,.5),X,1.35,.07,.09,.15,.05);b.cyl(M(0x28a04a,.4),X,1.38,.095,X,1.38,.102,.014,8);b.cyl(M(0xc0281f,.4),X,1.33,.095,X,1.33,.102,.014,8)
    const z=.024;if(S.i%2)b.quad(p.graf,-.9,1.0+gap,z,1.7,1.0);for(let i=0;i<9;i++)pic(S,p['ad'+(r()*6|0)],(r()-.5)*3.9,.7+gap+r()*1.4,z+.001+i*.0012,.1+r()*.05,0,(r()-.5)*.22)
    pic(S,p.pRent,1.1,1.66,z+.014,.5,0,.02);pic(S,p.nopark,-1.75,1.85,z+.014,.24);if(S.near)pic(S,p.pCat,1.95,1.4,z+.015,.36,0,-.03);pic(S,p.pTemple,.15,1.6,z+.013,.55,0,-.015)
    S.solid(0,1.6,-.1,X*2,3,.12)
  },
  pharm(S){const {b,M,g,p}=S;shell(S,{wall:0xeef3ee,floor:0xd8d8cf,color:0xf4fbff,warm:0xf4faff,tubes:3,power:1.9})
    front(S,[[-X,-.55],[.62,X]],{color:0xc9cfcf});for(const x of[-1.75,-.62,.52,1.68])shelf(S,x,Z+.32,1.05,2.45,.3,8,g.med,{lit:1.6})
    counter(S,.3,-1.55,2.6,.5,.92,M(0xf7f8f4,.35),M(0x9ed8bf,.25),(z,h)=>{b.box(M(0x0a9a5c,.4),0,h*.55,z-.004,2.6,.1,.012);b.quad(p.pharm,.7,.42,z+.006,.7,.55);b.quad(p.pHealth,-.8,.45,z+.006,.46,.64)})
    for(let i=0;i<10;i++)put(S,g.med[(i*5+2)%16],-.75+i*.125,FL+.96,-1.42);b.box(M(0x23282b,.4),1.2,1.27,-1.6,.38,.26,.03,-.15,-.3);b.box(M(0xd8dcda,.4),1.2,1.12,-1.6,.12,.06,.1)
    for(const [a,c] of[[-1.45,1.6],[1.48,1.6]]){b.box(M(0xf4f5f0,.4),a,.42,-.3,c,.5,.42);for(let k=0;k<3;k++){b.box(M(0xe4e8e2,.4),a,.68+k*.13,-.2-k*.11,c,.02,.13);b.box(M(0xe4e8e2,.4),a,.61+k*.13,-.145-k*.11,c,.14,.01);stock(S,g.med,a-c/2+.04,a+c/2-.04,.69+k*.13,-.15-k*.11,{min:3})}}
    pic(S,p.pHealth,-1.98,1.72,.012,.62);litPanel(S,p.pharm,1.55,1.98,-.05,.56);pic(S,p.hours,.86,1.3,.034,.15)
    tubes(S,0x35ff8c,(N,c)=>{for(const [k,R] of[[0,.19],[1,.14],[2,.09]]){const t=R*.36,q=[[-t,R],[t,R],[t,t],[R,t],[R,-t],[t,-t],[t,-R],[-t,-R],[-t,-t],[-R,-t],[-R,t],[-t,t],[-t,R]];N.fx=[k*.3,1];N.wire(c,q.map(([u,v])=>[u-2.05,v+2.3,.16]),.0085)}});b.box(M(0x173024,.5),-2.05,2.3,.09,.46,.46,.08)
    S.lamp(-2,2.2,.5,0x35ff8c,.35,{range:4})
  },
  herb(S){const {b,M,g,p,r}=S,wd=M(0x55280f,.42,0,0,'wood'),br=M(0xd2a23f,.3,.85);shell(S,{wall:0x5a3017,side:0x6a3a1c,wfin:'wood',floor:0x8d6b4e,ceil:0x6b4a30,color:0xffc887,warm:0xffe2b0,power:1.75})
    b.box(wd,0,1.02,Z+.17,4.5,1.75,.3);b.quad(g.drawers,0,1.03,Z+.325,4.4,1.66)
    for(let i=0;i<=12;i++)b.box(wd,-2.2+i*.3667,1.03,Z+.33,.022,1.68,.02);for(let j=0;j<=8;j++)b.box(wd,0,.2+j*.2075,Z+.33,4.42,.02,.022)
    for(let i=0;i<12;i++)for(let j=0;j<8;j++){const open=S.later&&S.d()<.13,x=-2.017+i*.3667,y=.27+j*.2075;if(open)b.box(wd,x,y+.03,Z+.42,.33,.16,.2);b.ring(br,x,y,Z+.345+(open?.19:0),.018,.0035,8)}
    b.box(wd,0,1.95,Z+.17,4.5,.05,.34);stock(S,g.jar,-2.15,2.15,1.98,Z+.32,{min:1});b.box(wd,0,2.3,Z+.15,4.5,.03,.28);stock(S,g.jar,-2.1,2.1,2.32,Z+.28,{min:1})
    b.box(M(0x1c120c,.5),0,2.76,Z+.3,2.3,.42,.05);b.quad(S.fas,0,2.76,Z+.33,2.2,.4)
    counter(S,.55,-1.35,3.2,.55,.95,M(0x4a200c,.35,0,0,'wood'),M(0xe6e0d2,.2),(z,h)=>{for(let i=0;i<5;i++)b.box(M(0x76401c,.4,0,0,'wood'),-1.25+i*.625,h*.52,z,.52,.62,.018);b.quad(p.fu,0,h*.52,z+.012,.36,.36,0,0,Math.PI/4)})
    const y=FL+.99;b.cyl(br,-.4,y,-1.35,-.4,y+.34,-1.35,.01,6);b.cyl(br,-.62,y+.33,-1.35,-.18,y+.33,-1.35,.006,5);for(const u of[-1,1]){b.cyl(br,-.4+u*.21,y+.1,-1.35,-.4+u*.21,y+.12,-1.35,.03,12,.075);for(const k of[-1,1])b.cyl(br,-.4+u*.21+k*.07,y+.12,-1.35,-.4+u*.21,y+.33,-1.35,.0015,3)}
    for(let i=0;i<4;i++){const x=.05+i*.21;b.box(M(0xf1e6cc,.8),x,y+.03,-1.25,.17,.05,.17,0,.1*i);b.box(M(0xc22a20,.7),x,y+.057,-1.25,.174,.004,.02,0,.1*i)}
    b.box(M(0x3a1c0c,.4),1.35,y+.02,-1.3,.42,.03,.2);for(let i=0;i<9;i++)for(let k=0;k<5;k++)b.ball(M(0x1c0f0a,.3),1.18+i*.043,y+.045,-1.37+k*.026+(k>3?.02:0),.017,.011,.012,6,4)
    // open sacks at the entrance
    ;[[0,0xb3271e],[1,0x74180f],[2,0xd9b878],[5,0xeadb9d]].forEach(([n,c],i)=>{const x=-2.0+i*.44,z=-.32;b.cyl(M(0xb99a6a,.95),x,FL,z,x,FL+.44,z,.17,12,.19,false);b.ring(M(0xc9ab7b,.95),x,FL+.44,z,.185,.022,14,Math.PI/2);if(!S.later){b.ball(M(c,.85),x,FL+.42,z,.17,.07,.17,12,6);for(let k=0;k<50;k++){const a=r()*TAU,R=Math.sqrt(r())*.15;b.box(M(k%3?c:c-0x0a0806,.8),x+R*Math.cos(a),FL+.485-R*R*2.1,z+R*Math.sin(a),.026,.014,.014,r(),r()*3,r())}}b.quad(g.jar[n].cell,x,FL+.24,z+.19,.26,.13)})
    vitrine(S,1.55,-.42,1.45,1.0,.46,2,(i,y)=>{if(!S.later)for(let k=0;k<5;k++){const x=-.56+k*.28;b.box(M(0xb3141a,.6),x,y+.02,0,.21,.035,.26);b.box(M(0xe8c14e,.5),x,y+.04,0,.18,.006,.23);if(i)for(let q=0;q<3;q++)b.cyl(M(0xd9b27a,.7),x-.05+q*.05,y+.055,-.08,x-.05+q*.05,y+.055,.09,.016,6,.004);else b.ball(M(0xc99b52,.6),x,y+.06,0,.06,.025,.09,7,5)}},{wood:0x4a200c})
    front(S,[],{color:0x4a200c,metal:0});b.box(wd,0,TOP-.12,.02,X*2,.18,.05);cal(S,-X+.02,1.75,-.5,.4,Math.PI/2)
    for(const x of[-1.55,1.55]){b.ball(M(0xd6301f,.6,0,1.2),x,2.38,-.35,.18,.15,.18,14,8);for(const u of[2.52,2.24])b.cyl(M(0xe0b040,.5),x,u-.015,-.35,x,u+.015,-.35,.08,10);b.cyl(M(0xe0b040,.6),x,2.05,-.35,x,2.23,-.35,.02,6,.012);S.lamp(x,2.3,-.1,0xff5a2a,.3,{range:4})}
  },
  noodle(S){const {b,M,g,p,o}=S,st=M(0xb9bfbf,.45,.6),al=M(0x9aa2a2,.3,.8);shell(S,{wall:0xe5ebe6,side:o.v?0xe8dcc0:0xe9e4d6,wfin:'mosaic',floor:0x9a5a44,color:0xffd9a3,warm:0xfff0d0,power:1.9})
    // open kitchen on the left, reaching the shopfront
    const kx=-1.18;b.box(st,kx,.58,-.42,2.2,.85,.7);b.box(al,kx,1.02,-.42,2.24,.03,.76);b.box(M(o.v?0xb5170f:0xc5160f,.4),kx,.56,-.066,2.18,.62,.012);b.quad(S.fas,kx,.58,-.058,1.9,.38)
    for(const [x,R] of[[-1.85,.25],[-1.25,.25]]){b.cyl(st,x,1.03,-.45,x,1.27,-.45,R,18,R,false);b.ring(st,x,1.27,-.45,R,.012,20,Math.PI/2);b.disc(S.later?M(0x3a3323,.9):M(x<-1.5?0x7a3210:0xe9dcae,.12),x,1.255,-.45,R-.01,18,-Math.PI/2)
      if(x>-1.5)for(let k=0;k<4;k++){const a=k*TAU/4+.5,u=x+.12*Math.cos(a),v=-.45+.12*Math.sin(a);b.cyl(al,u,1.2,v,u,1.29,v,.05,8,.055,false);b.cyl(M(0x8a5a30,.7),u,1.29,v+.05,u,1.42,v+.2,.009,5)}}
    // glass topping cabinet with braised food
    b.box(M(0xe8ebe8,.3),-.52,1.08,-.4,.8,.08,.6);b.box(S.glass(.1),-.52,1.36,-.1,.8,.5,.006);b.box(S.glass(.12),-.52,1.61,-.36,.8,.006,.52);b.box(M(0xfff0c4,.4,0,4),-.52,1.59,-.16,.72,.02,.03)
    if(!S.later)[[0xa8481c,.045],[0xf0d9a4,.04],[0x5a2c12,.05],[0x9b2418,.04],[0x3e6b2a,.05],[0x7a3a18,.045]].forEach(([c,s],i)=>{const x=-.77+(i%3)*.25,z=-.28-(i/3|0)*.25;b.box(st,x,1.135,z,.22,.03,.22);for(let k=0;k<9;k++)i===1?b.ball(M(c,.4),x-.06+(k%3)*.06,1.175,z-.06+(k/3|0)*.06,.027,.027,.034,7,5):b.box(M(c,.35),x-.06+(k%3)*.06,1.17+(k%2)*.02,z-.06+(k/3|0)*.06,s*1.3,.03,s,0,k)})
    b.box(st,kx,2.36,-.5,2.2,.36,.72);b.cyl(st,kx,2.5,-.6,kx,3.1,-.6,.14,12);for(const x of[-1.7,-.7])b.ball(M(0xffe2a8,.4,0,5),x,2.17,-.42,.05,.03,.05,8,5)
    for(let k=0;k<4;k++){b.cyl(al,-2.1+k*.17,2.17,-.12,-2.1+k*.17,1.86,-.12,.005,4);b.ball(al,-2.1+k*.17,1.83,-.12,.05,.03,.05,8,5)}
    for(let k=0;k<3;k++)for(let j=0;j<7;j++)b.cyl(M(j%2?0xf4f1e6:0xd4442b,.25),-.75+k*.19,1.63+j*.022,-.42,-.75+k*.19,1.665+j*.022,-.42,.04,9,.075,false)
    // dining side
    for(const [x,z] of[[1.05,-.75],[1.05,-2.05],[-.9,-2.25]]){table(S,x,z,1.0,.6);for(const u of[-.33,.33])for(const v of[-.5,.5])stool(S,x+u,z+v,o.v?0x2a72b8:0xe03a2c)
      if(!S.later){const t=FL+.735;b.cyl(M(0xb8331e,.4),x+.36,t,z+.1,x+.36,t+.125,z+.1,.035,8);for(let k=0;k<8;k++)b.cyl(M(0xd9b98a,.7),x+.36+(k%3-1)*.012,t+.06,z+.1+(k%2)*.014,x+.36+(k%3-1)*.03,t+.245,z+.1,.0035,3);b.cyl(M(0x2a120a,.2),x+.27,t,z+.14,x+.27,t+.145,z+.14,.026,8,.012);b.cyl(M(0xd9271c,.3),x+.2,t,z+.12,x+.2,t+.1,z+.12,.026,8);b.box(M(0xe7b6c4,.6),x-.34,t+.045,z+.1,.12,.08,.2)
        b.cyl(M(0xf3efe2,.25),x-.05,t,z+.05,x-.05,t+.065,z+.05,.05,12,.1,false);b.disc(M(0x8a3a14,.15),x-.05,t+.05,z+.05,.088,14,-Math.PI/2);for(let k=0;k<5;k++)b.box(M(k%2?0x5a2a14:0x5fa03a,.5),x-.05+.04*Math.cos(k*1.3),t+.057,z+.05+.04*Math.sin(k*1.3),.04,.012,.025,0,k)}}
    const m=o.v?p.mRice:p.mNoodle;litPanel(S,m,.95,2.28,Z+.08,.8);litPanel(S,m,-1.18,2.38,-.1,.36)
    cal(S,-.15,1.75,Z+.02);pic(S,p.pJob,2.05,1.55,Z+.02,.32);pic(S,p.pTemple,X-.005,1.8,-1.4,.66,-Math.PI/2);pic(S,p.pBand,X-.005,1.75,-2.2,.6,-Math.PI/2);fan(S,.15,2.5,-1.5,.2)
    b.box(M(0xd6dcdc,.4),-1.95,1.02,Z+.32,.7,1.75,.55);b.box(M(0xeaf6ff,.4,0,1.2),-1.95,1.05,Z+.6,.6,1.5,.01);for(let k=0;k<4;k++){b.box(M(0xb8c0c0,.4),-1.95,.38+k*.36,Z+.66,.6,.015,.1);stock(S,g.drink,-2.23,-1.66,.39+k*.36,Z+.7)}
    front(S,[],{color:0x8f9a98});for(const s of[0,1])pic(S,p[s?'spring2':'spring'],s?X-.12:.1,1.75,.052,.8);S.lamp(-1.1,2.0,.1,0xffc479,.8,{dir:[0,-.6,.8],range:6})
  },
  tea(S){const {b,M,g,p,o,r}=S,main=o.v?0xe8703a:0x0c6156,cream=M(0xf4eddc,.4),st=M(0xc4caca,.22,.85);shell(S,{wall:o.v?0xf3dfc2:0xe6e2d2,side:0xe9e4d6,floor:0xa9a498,color:0xffe6c0,warm:0xfff0d8,power:1.7})
    counter(S,0,-.36,4.5,.6,.98,M(main,.35),M(0xf3efe6,.2),z=>{for(let i=0;i<38;i++)b.box(M(o.v?0xf6d2a2:0x1c7d70,.4),-2.2+i*.119,.52,z,.05,.8,.018);b.box(cream,0,.56,z+.012,1.7,.4,.02);b.quad(S.fas,0,.56,z+.024,1.6,.32)})
    for(let i=0;i<3;i++)litPanel(S,p.mTea,-1.5+i*1.5,2.22,-1.02,.84);b.box(M(0x2c2f2e,.5),0,2.22,-1.1,4.6,.95,.05)
    const y=FL+1.02;// sealing machine, tea urns, cup towers, toppings
    b.box(M(0xe9ecea,.3,.2),-1.75,y+.22,-.42,.3,.44,.36);b.box(M(0x23282b,.4),-1.75,y+.33,-.235,.2,.1,.01);b.box(M(0x49ffd0,.4,0,1.8),-1.75,y+.33,-.228,.12,.04,.004);b.box(st,-1.75,y+.08,-.21,.18,.03,.12)
    for(let k=0;k<4;k++){const x=-1.25+k*.3;b.cyl(st,x,y,-.47,x,y+.36,-.47,.115,16);b.cyl(M(0x59605f,.3,.7),x,y+.36,-.47,x,y+.4,-.47,.118,16,.05);b.cyl(M(0x2a2d2d,.4),x,y+.07,-.36,x,y+.07,-.3,.012,6);b.box(M([0x4f8f3a,0xb5652b,0x7a3a18,0xc9a02c][k],.4),x,y+.22,-.357,.1,.07,.006)}
    for(let k=0;k<6;k++)for(let j=0;j<11;j++)b.cyl(M(j%2?0xfafaf4:o.v?0xf2b27a:0xcfe6da,.35),.12+k*.115,y+j*.03,-.52,.12+k*.115,y+.06+j*.03,-.52,.034,8,.046,false)
    for(let k=0;k<4;k++){const x=1.0+k*.24;b.box(st,x,y+.03,-.44,.2,.06,.3);b.box(M([0x1b1210,0x8c5a32,0xe8d7a8,0x6b2f86][k],.3),x,y+.06,-.44,.17,.02,.26);if(!k)for(let q=0;q<50;q++)b.ball(M(0x1a100d,.15),x-.07+r()*.14,y+.073,-.55+r()*.22,.011,.011,.011,5,4)}
    if(!S.later)[0xc98a4a,0xe9d18a,0x8fbb4a].forEach((c,k)=>{const x=.35+k*.19,z=-.16;b.cyl(M(c,.2),x,y,z,x,y+.14,z,.032,10,.044);b.cyl(M(0xf6f3ea,.3),x,y+.14,z,x,y+.15,z,.046,10);b.cyl(M([0xee3344,0xff33aa,0x22aa77][k],.4),x,y+.06,z,x+.02,y+.23,z,.006,5);if(!k)for(let q=0;q<12;q++)b.ball(M(0x140c0a,.2),x+.03*Math.cos(q*2.4),y+.012+q*.002,z+.03*Math.sin(q*2.4),.009,.009,.009,5,4)})
    b.box(M(0x1c2022,.4),2.05,y+.17,-.2,.3,.22,.02,-.2);b.box(M(0xbfe8ff,.4,0,1.2),2.05,y+.17,-.187,.26,.17,.004,-.2)
    shelf(S,-1.3,Z+.3,1.9,2.0,.28,5,g.jar,{y0:.4,c:0xc9a36b,strip:false});if(!S.later)for(let k=0;k<14;k++)b.ball(M(k%3?0xf2d02c:0x9ccc3a,.4),2.0+(r()-.5)*.24,y+.03+(k>8?.05:0),-.52+(r()-.5)*.14,.034,.03,.03,7,5)
    b.box(M(0xd8dedd,.3,.4),1.1,1.05,Z+.36,1.5,1.8,.6);for(const u of[-1,1])b.box(M(0x7a8282,.3,.7),1.1+u*.06,1.2,Z+.67,.02,.5,.03)
    front(S,[],{color:main,metal:.1});tubes(S,o.v?0xffa43a:0x5dffc4,(N,c)=>{const q=(a,k)=>N.wire(k||c,a.map(([u,v])=>[u-2.0,v+2.25,.12]),.008);q([[-.11,.13],[.11,.13],[.08,-.19],[-.08,-.19],[-.11,.13]]);q([[-.14,.16],[.14,.16]]);q([[.02,.16],[.06,.29]],S.dyn.color(0xff5f8a));for(const[u,v]of[[-.04,-.14],[.02,-.15],[.05,-.1],[-.015,-.09]])N.ring(S.dyn.color(0xffc46a),u-2,v+2.25,.12,.016,.005,8)})
    pic(S,p.pJob,X-.02,1.7,-.95,.3,-Math.PI/2);S.lamp(0,2.3,-.6,0xffe2b0,.7,{dir:[0,-.4,.9],size:[4,.8],range:6})
  },
  conv(S){const {b,M,g,p}=S;shell(S,{wall:0xf6f8f6,floor:0xdfe2de,color:0xf2fbff,warm:0xffffff,tubes:4,power:2.6});front(S,[[-X,-.5],[.5,X]],{color:0xcfd5d5,mull:.95,op:.09})
    // chilled cabinet along the back
    b.box(M(0xf4f6f6,.3),-.75,1.35,Z+.3,3.1,2.4,.55);b.box(M(0xf2fbff,.4,0,1.5),-.75,1.28,Z+.585,2.96,1.98,.01);b.quad(p.cold,-.75,2.42,Z+.6,3.0,.3);for(let k=0;k<6;k++){b.box(M(0xd4dada,.3,.4),-.75,.34+k*.32,Z+.68,2.96,.018,.17);for(let q=0;q<5;q++)b.quad(g.strip,-1.94+q*.593,.337+k*.32,Z+.768,.58,.026);stock(S,g.drink,-2.2,.7,.35+k*.32,Z+.75,{min:3})}
    for(const s of[0,1])shelf(S,-1.15,s?-1.84:-1.18,1.9,1.35,.32,4,[g.cup,g.snack,g.snack,g.med],{ry:s?Math.PI:0,c:0xf0f0ea,min:3})
    shelf(S,-X+.3,-1.0,1.3,1.95,.28,5,[g.snack,g.cup,g.snack,g.med,g.snack],{ry:Math.PI/2,c:0xf0f0ea,min:3})
    counter(S,1.62,-1.5,1.3,.55,.95,M(0xffffff,.35),M(0xe8ebe8,.25),z=>{b.box(M(0xff8a1e,.4),0,.88,z,1.3,.05,.006);b.box(M(0x0b6b7c,.4),0,.81,z,1.3,.06,.006);b.quad(p.coffee,-.36,.42,z+.006,.45,.56);b.quad(p.pTrain,.3,.42,z+.006,.38,.54)})
    shelf(S,1.6,Z+.28,1.4,2.05,.24,6,g.med,{lit:1.6,y0:1.05});litPanel(S,p.coffee,1.15,2.5,Z+.32,.62);litPanel(S,p.coffee,2.0,2.5,Z+.32,.62)
    const y=FL+.99;b.box(M(0x2a2d30,.3,.3),1.2,y+.2,-1.55,.3,.4,.36);b.box(M(0x9fe8ff,.3,0,1.6),1.2,y+.3,-1.365,.18,.1,.004);b.box(M(0xb5bcbc,.3,.8),1.95,y+.12,-1.5,.34,.24,.3);b.cyl(M(0x5a3218,.3),1.95,y+.2,-1.5,1.95,y+.25,-1.5,.13,12);if(!S.later)for(let k=0;k<7;k++)b.ball(M(0x8a5a36,.4),1.95+.08*Math.cos(k),y+.26,-1.5+.08*Math.sin(k*1.7),.026,.026,.032,6,5)
    b.box(M(0x1f2427,.4),1.6,y+.2,-1.5,.3,.22,.02,-.15);b.box(M(0xbfe8ff,.4,0,1.2),1.6,y+.2,-1.487,.26,.17,.004,-.15)
    // magazine rack behind the right pane, umbrellas by the door
    for(let k=0;k<3;k++){b.box(M(0xb8c0c0,.3,.6),1.5,.42+k*.33,-.23-k*.07,1.5,.02,.09);for(let q=0;q<9;q++){if(S.later&&S.d()<.8)continue;const c=g.cover[(q*3+k*5)%8].cell;b.box(c,.83+q*.17,.56+k*.33,-.2-k*.07,.15,.24,.012,-.2)}}
    b.box(M(0x9aa1a1,.4,.5),.66,.33,-.2,.2,.34,.24);if(!S.later)for(let k=0;k<6;k++)b.cyl(M([0x2a62c8,0xf6f6f2,0xe23a3a,0x222831][k%4],.3),.6+(k%3)*.06,.22,-.24+(k>2?.09:0),.6+(k%3)*.06,.98,-.26+(k>2?.09:0),.024,6,.012)
    pic(S,p.coffee,-1.9,1.55,.012,.6);pic(S,p.pTrain,-1.18,1.55,.012,.58);
    for(const [c,y,h] of[[0xff8a1e,1.13,.05],[0x0b6b7c,1.05,.09]])for(const x of[-1.42,1.42])b.box(M(c,.4),x,y,.008,1.8,h,.002)
  },
  claw(S){const {b,M,p,o}=S,V=o.v;shell(S,{wall:V?0x2a1a5c:0x6a1c58,side:V?0x35207a:0x8a2570,floor:0x2f2c3d,ceil:0x2a2438,color:V?0xb48cff:0xff9ad6,warm:V?0xd9c4ff:0xffd3ee,power:1.8});let i=0
    for(const x of[-1.64,-.82,0,.82,1.64])clawMachine(S,x,Z+.46,0,i++);for(const z of[-1.42,-.55])for(const s of[-1,1])clawMachine(S,s*(X-.45),z,-s*Math.PI/2,i++);for(const s of[-1,1])clawMachine(S,s*.42,-.95,0,i++)
    front(S,[],{color:0x2a2a33,metal:.4});b.box(M(0xcfd3d6,.4,.3),0,.6,-.36,.34,.85,.3);b.quad(p.claw1,0,.95,-.205,.32,.09);b.box(M(0x1c1c22,.5),0,.72,-.205,.2,.1,.01);b.box(M(0xff4a2a,.4,0,2),0,.72,-.198,.12,.05,.004)
    tubes(S,0xff3fb4,(N,c)=>{const c2=S.dyn.color(0x39e6ff);for(let k=0;k<16;k++){N.fx=[k/8,1];N.cyl(k%2?c:c2,-2.25+k*.282,2.62,.07,-2.02+k*.282,2.62,.07,.011,6)}N.fx=[0,0];for(const s of[-1,1])N.wire(c2,[[s*2.27,.3,.07],[s*2.27,2.56,.07]],.011)})
    S.lamp(0,2.3,.35,V?0x8d5bff:0xff4fb8,1.1,{dir:[0,-.5,.85],size:[4,.6],range:7});S.lamp(0,1.4,-1.6,0xffe6ff,.8,{range:5})
  },
  hard(S){const {b,M,g,p,r}=S,al=M(0xa8adb0,.3,.8);shell(S,{wall:0xcfc6ae,floor:0x8f8b82,ffin:'concrete',color:0xf4f1e2,power:1.6})
    for(const x of[-1.55,0,1.55])shelf(S,x,Z+.3,1.5,2.5,.28,7,[g.tool,g.med,g.tool,g.jar],{c:0x7a8f98,y0:.3});for(const s of[-1,1])shelf(S,s*(X-.27),-1.55,1.7,2.3,.26,6,[g.tool],{ry:-s*Math.PI/2,c:0x7a8f98})
    // pegboards facing the street with tool cards at eye height, screw bins under them
    for(const x of[-1.35,1.35]){const w=1.6;b.box(M(0xb58a52,.8),x,1.32,-.62,w,1.45,.02);for(let j=0;j<5;j++)for(let i=0;i<9;i++){if(S.later&&S.d()<.75)continue;const u=x-w/2+.1+i*.175;b.box(g.tool[(i*7+j*5+(x>0?3:0))%12].cell,u,1.88-j*.25,-.6,.13,.2,.012,0,0,0,true);b.cyl(al,u,1.97-j*.25,-.61,u,1.975-j*.25,-.54,.0025,4)}
      b.box(M(0x6a727a,.5,.3),x,.42,-.45,w,.5,.4);for(let i=0;i<6;i++){const q=x-w/2+.14+i*.265;b.box(M([0xd23a2a,0x2a63b8,0xe0a81c][i%3],.5),q,.72,-.42,.24,.12,.34);b.box(M([0x9aa0a2,0xb48a3a,0x6b7072][i%3],.4,.7),q,.775,-.42,.21,.02,.3);for(let k=0;k<22;k++)b.cyl(al,q+(r()-.5)*.18,.79,-.42+(r()-.5)*.26,q+(r()-.5)*.18,.79+r()*.012,-.42+(r()-.5)*.26,.004,4)}b.quad(g.strip,x,.72,-.247,w,.05)}
    // buckets and hoses on a rail, brooms, key desk
    b.cyl(M(0x9aa1a4,.4,.7),-2.3,2.58,-.2,2.3,2.58,-.2,.012,6);for(let i=0;i<8;i++){const x=-2.0+i*.36+(i>3?1.45:0),c=[0xe23a2e,0x2f7fd0,0xf2c52a,0x39a05a][i%4];if(i%2){b.cyl(M(c,.4),x,2.16,-.2,x,2.38,-.2,.1,12,.14);b.ring(al,x,2.46,-.2,.1,.004,12)}else for(let k=0;k<4;k++)b.ring(M(c,.4),x,2.38,-.23+k*.018,.15+k*.004,.012,18)}
    for(let k=0;k<5;k++){const x=-.24+k*.075;b.cyl(M(0xb58b52,.7),x,.18,-.35,x,1.6,-.45,.012,6);b.box(M([0xd23a2a,0x2a63b8,0x2f8f4a][k%3],.8),x,.27,-.34,.07,.2,.14)}
    b.at(.32,FL,-.55,0,()=>{b.box(M(0x30363a,.5),0,.4,0,.4,.8,.3);b.quad(p.locks,0,.55,.153,.36,.25);b.box(M(0x3f7d5a,.4,.3),0,.88,0,.3,.14,.2);for(let k=0;k<24;k++)b.box(M(k%2?0xd2b050:0xb9bfc2,.3,.8),-.17+(k%8)*.049,1.35-(k/8|0)*.11,-.1,.02,.055,.004)})
    pic(S,p.locks,.1,2.05,-.6,.34);front(S,[],{color:0x59656c});pic(S,p.spring,X-.12,1.5,.052,.7);S.lamp(0,2.4,-.25,0xfff0cc,.6,{range:5})
  },
  clock(S){const {b,M,g,p}=S,gd=M(0xd2a23f,.3,.85),wd=M(0x4a2010,.35,0,0,'wood');shell(S,{wall:0x24324a,side:0x2c3a52,floor:0x6e5a48,ffin:'wood',color:0xffdcae,warm:0xffe9c6,tubes:1,power:1.5})
    // wall of clocks, all at slightly different times
    let k=0;for(let j=0;j<4;j++)for(let i=0;i<9;i++){k++;const x=-2.05+i*.49+(j%2)*.1,y=1.2+j*.42,R=.1+((i*5+j*3)%4)*.025,sq=(i+j)%4===0;if(S.later&&S.d()<.4)continue
      if(sq){b.box(wd,x,y-.06,Z+.06,R*2.4,R*3.2,.1);b.disc(gd,x,y-R*1.35,Z+.116,.03,12)}else b.cyl(M([0xb88a3a,0x3a2015,0xd9dcdc,0x8a1f1c,0x1c1c20][k%5],.35,k%5===0||k%5===2?.6:0),x,y,Z,x,y,Z+.045,R+.015,20)
      dial(S,g.dial[k%6],x,y,Z+(sq?.115:.05),R,k)}
    for(const [x,n] of[[-1.42,0],[1.42,2]])vitrine(S,x,-.55,1.7,1.12,.5,2,(i,y)=>watches(S,y,i+n,1.55));vitrine(S,0,-1.7,2.9,1.0,.5,2,(i,y)=>watches(S,y,i+4,2.7),{cloth:0x7a1a22})
    b.at(2.05,FL,Z+.5,-.3,()=>{b.box(wd,0,.95,0,.42,1.9,.28);b.box(wd,0,1.95,0,.5,.1,.34);dial(S,g.dial[3],0,1.58,.15,.15,5);b.cyl(gd,0,1.3,.15,.05,.6,.15,.005,4);b.disc(gd,.055,.55,.155,.07,18)})
    front(S,[[-X,-.55],[.55,X]],{color:0x8f7340});b.box(M(0x12264a,.4),0,2.5,0,X*2,.26,.05);b.quad(S.fas,0,2.5,.03,1.25,.23);pic(S,p.hours,.8,1.42,.034,.15);pic(S,p.month,-X+.01,1.8,-1.4,.5,Math.PI/2)
    for(const x of[-1.4,1.4])S.lamp(x,1.2,-.4,0xffe2a8,.45,{range:4})
    b.box(gd,-2.12,2.2,.09,.03,.03,.18);b.cyl(gd,-2.12,2.2,.145,-2.12,2.2,.2,.19,24);dial(S,g.dial[0],-2.12,2.2,.203,.175,3)
  },
  optic(S){const {b,M,p}=S;shell(S,{wall:0xf4f6f8,floor:0xc9c6bd,color:0xeef7ff,warm:0xf4faff,tubes:3,power:2.0});const f=(y,n,w,z)=>{for(let i=0;i<n;i++)if(!S.later||S.d()<.25)specs(S,-w/2+(i+.5)*w/n,y,z,(i*7+y*10)|0)}
    for(let j=0;j<5;j++){b.box(M(0xffffff,.4,0,1.3),0,1.2+j*.33,Z+.03,4.5,.012,.03);b.box(S.glass(.2),0,.95+j*.33,Z+.12,4.5,.01,.18);f(1.0+j*.33,20,4.4,Z+.17)}
    for(const x of[-1.42,1.42])vitrine(S,x,-.5,1.6,1.05,.46,2,(i,y)=>{f(y+.045,8,1.5,.14);f(y+.045,8,1.5,-.04)},{wood:0xdfe4e8,frame:0xb9c0c4})
    pic(S,p.eye,X-.01,1.75,-1.6,.9,-Math.PI/2);b.box(M(0xe8ebec,.4),0,.5,-1.7,.12,.8,.12);b.box(M(0x23282c,.4),0,.9,-1.7,.5,.05,.4);b.box(M(0x2f353a,.3,.4),0,1.2,-1.72,.34,.24,.1);for(const u of[-1,1])b.cyl(M(0x11161a,.2,.5),u*.09,1.2,-1.66,u*.09,1.2,-1.6,.06,14)
    front(S,[[-X,-.6],[.6,X]],{color:0xd9dddf});pic(S,p.eye,-2.05,1.6,.012,.5);specs(S,1.6,2.1,.06,3,5.5);tubes(S,0x4fc3ff,(N,c)=>{for(const u of[-1,1]){N.ring(c,-1.35+u*.19,2.3,.1,.14,.009,20);N.wire(c,[[-1.35+u*.33,2.33,.1],[-1.35+u*.41,2.38,.1]],.009)}N.wire(c,[[-1.4,2.32,.1],[-1.3,2.32,.1]],.009)})
  },
  barber(S){const {b,M,g,p,o}=S,cr=M(0xcfd4d4,.2,.9),red=M(o.v?0xd94f7c:0x9c1c1c,.3);shell(S,{wall:o.v?0xf3cfd9:0xb9d2cf,side:o.v?0xf6dce2:0xc7dad6,floor:0xd9d4c4,ffin:'mosaic',color:0xfff0dc,power:1.7})
    for(let i=0;i<9;i++)for(let j=0;j<5;j++)if((i+j)%2)b.box(M(o.v?0xb5607a:0x20343c,.3),-2.08+i*.52,FL-.003,-.3-j*.52,.52,.006,.52)
    for(const x of[-1.35,0,1.35]){b.box(M(0x6a4326,.4,0,0,'wood'),x,1.6,Z+.03,1.05,1.3,.04);b.box(M(0x9fb7bd,.06,.95),x,1.62,Z+.06,.95,1.18,.01);b.box(M(0xfff6e2,.4,0,3.5),x,2.32,Z+.09,.9,.05,.05);b.box(M(0xeae6da,.3),x,.98,Z+.2,1.1,.04,.32);for(let k=0;k<7;k++)put(S,k%2?g.drink[(k*3)%12]:g.jar[k%8],x-.42+k*.13,1.0,Z+.2)
      b.at(x,FL,-1.75,Math.PI+x*.2,()=>{b.cyl(cr,0,0,0,0,.04,0,.28,20);b.cyl(cr,0,.04,0,0,.4,0,.055,12);b.box(red,0,.48,0,.52,.14,.52);b.box(red,0,.85,-.27,.5,.66,.12,-.18);b.box(red,0,1.28,-.36,.26,.16,.09,-.18);for(const s of[-1,1]){b.box(cr,s*.3,.62,0,.03,.24,.05);b.box(red,s*.3,.75,.02,.08,.06,.42)}b.box(cr,0,.16,.42,.36,.03,.14,.3);b.cyl(cr,0,.3,.24,0,.16,.42,.015,6)})}
    front(S,[[-X,-.5],[.5,X]],{color:0xc4b9a0,kick:.75,panel:o.v?0xf3b7c8:0x2f5e8f});pic(S,p.cuts,-1.42,1.95,.012,.5);pic(S,p.cuts,1.45,1.4,.012,.36);cal(S,X-.02,1.7,-.8,.36,-Math.PI/2);fan(S,-2.05,2.5,-1.2,.8)
    b.box(M(0x7a3a2a,.5),-1.4,.48,-.38,1.5,.1,.4);b.box(M(0x7a3a2a,.5),-1.4,.72,-.2,1.5,.36,.06);if(!S.later)for(let k=0;k<4;k++)b.box(g.cover[k+1].cell,-1.9+k*.3,.54,-.42,.15,.21,.012,-Math.PI/2,0,k)
    for(const x of o.v?[2.1]:[-2.1,2.1]){const P=S.dyn.pole,old=P.m;b.box(M(0x8c9294,.4,.7),x,2.02,.07,.05,.05,.14);for(const y of[1.62,2.36]){b.cyl(cr,x,y,.21,x,y+.09,.21,.085,16);b.ball(cr,x,y+(y<2?0:.09),.21,.08,.05,.08,12,6)}P.m=b.m;P.cyl('pole',x,1.71,.21,x,2.36,.21,.066,18,.066,false);P.m=old;S.lamp(x,2.0,.5,0xffd9d0,.25,{range:3})}
  },
  book(S){const {b,M,g,p}=S,w=0x7a5230,wd=M(w,.5,0,0,'wood');shell(S,{wall:0xd9c9a6,floor:0x8a6a48,ffin:'wood',color:0xffe3b4,warm:0xffeac8,tubes:3,power:1.8})
    for(const x of[-1.55,0,1.55])shelf(S,x,Z+.28,1.62,2.6,.24,8,g.spine,{c:w,back:0x4a321e,strip:false,min:1});for(const s of[-1,1])shelf(S,s*(X-.25),-1.45,1.9,2.3,.24,7,g.spine,{ry:-s*Math.PI/2,c:w,back:0x4a321e,strip:false,min:1})
    for(const x of[-1.15,1.15]){b.box(wd,x,.5,-1.5,1.5,.62,.8);for(let i=0;i<7;i++)for(let j=0;j<3;j++){if(S.later&&S.d()<.8)continue;const n=1+(i*5+j*3)%5,u=x-.62+i*.205,v=-1.75+j*.25;for(let k=0;k<n;k++)b.box(M(0xeee6d2,.8),u,.823+k*.02,v,.15,.018,.21,0,(k%2-.5)*.05);b.quad(g.cover[(i*3+j)%8].cell,u,.834+(n-1)*.02,v,.15,.21,-Math.PI/2)}}
    for(const x of[-1.45,1.45]){b.box(M(0x59636a,.5,.3),x,.75,-.4,1.6,1.3,.03,-.2);for(let j=0;j<4;j++){b.box(M(0xaab2b4,.3,.7),x,.33+j*.3,-.1-j*.075,1.6,.02,.06);for(let i=0;i<9;i++){if(S.later&&S.d()<.75)continue;b.box(g.cover[(i*3+j*2+(x>0?5:0))%8].cell,x-.69+i*.172,.45+j*.3,-.13-j*.075,.15,.21,.014,-.22,0,0,true)}}}
    b.at(0,FL,-.95,0,()=>{b.box(wd,0,.45,0,.9,.9,.5);b.cyl(M(0xc9a24a,.3,.8),-.22,.9,0,-.22,1.2,0,.012,8);b.cyl(M(0x1f8a56,.25,0,.9),-.38,1.22,.02,-.06,1.22,.02,.07,12);b.box(M(0xfff0b8,.4,0,4),-.22,1.145,.02,.28,.01,.05);b.quad(p.pJob,.1,.55,.255,.32,.23);put(S,g.cover[4],.2,.9,.05,.2);for(let k=0;k<8;k++)b.cyl(M([0xee2233,0x2266cc,0x22aa44,0xffbb00][k%4],.4),.36+(k%3)*.02,.9,.1+(k%2)*.02,.36+(k%3)*.035,1.07,.1+(k%2)*.03,.004,4)})
    front(S,[],{color:0x6a4a2c,metal:0});pic(S,p.month,X-.14,2.0,.052,.36);S.lamp(-.2,1.3,-.8,0x9dffb0,.3,{range:3})
  },
  betel(S){const {b,M,g,p,o}=S,G=o.v?0x1a1147:0x0d5a2c,al=M(0xd9dedd,.3,.7);shell(S,{wall:0xdfeae0,side:G,floor:0xb5b9b2,color:0xf2fff2,warm:0xffffff,power:1.9})
    // glass booth at the shopfront, high stool, fridges, prep table
    b.box(M(G,.4),0,.42,-.06,2.5,.54,.08);b.box(al,0,.7,-.08,2.54,.03,.14);for(const x of[-1.25,-.42,.42,1.25])b.box(al,x,1.65,-.05,.03,1.9,.03);for(const x of[-.83,0,.83])if(!S.later||S.d()<.4)b.box(S.glass(.09),x,1.65,-.05,.8,1.88,.006);for(const s of[-1,1])b.box(S.glass(.09),s*1.25,1.45,-.75,.006,2.3,1.35)
    b.quad(S.fas,0,.44,-.018,2.2,.44);counter(S,-.25,-.55,1.5,.45,.72,M(0xf2f3ee,.4),M(0xcfd6d4,.25,.5));const y=FL+.76
    if(!S.later)for(let i=0;i<5;i++)for(let k=0;k<12;k++){const x=-.86+i*.27;if(!k)b.box(M(0xf2f2ee,.4),x,y+.012,-.5,.24,.02,.3);b.ball(M(k%3?0x4f8f2f:0x6aa53a,.4),x-.08+(k%4)*.053,y+.045+(k>7?.02:0),-.6+(k/4|0)*.075,.019,.019,.031,6,5)}
    for(let i=0;i<4;i++)for(let k=0;k<3;k++)b.box(M([0xd9261c,0xf5e9c8,0x1f8a44][(i+k)%3],.5),.2+i*.09,y+.05+k*.045,-.42,.08,.04,.1)
    b.cyl(al,.8,FL,-1.0,.8,FL+.62,-1.0,.02,8);b.cyl(M(0xff3a8c,.35),.8,FL+.62,-1.0,.8,FL+.69,-1.0,.18,18);b.cyl(al,.8,FL,-1.0,.8,FL+.02,-1.0,.2,18)
    for(const x of[-1.75,1.75]){b.box(M(0xf4f6f6,.35),x,1.1,Z+.4,1.05,1.95,.65);b.box(M(0xeaf8ff,.4,0,1.5),x,1.1,Z+.73,.95,1.65,.01);b.quad(p.cold,x,2.0,Z+.75,1.0,.13);for(let k=0;k<5;k++){b.box(M(0xc7cfcf,.3,.4),x,.36+k*.31,Z+.8,.95,.014,.13);stock(S,g.drink,x-.46,x+.46,.37+k*.31,Z+.85)}}
    for(const x of[-1.78,1.78])litPanel(S,p.mBetel,x,1.6,-.02,.66)
    // peacock-tail neon fans
    const H=[0xff2f5e,0xff7a1e,0xffe01e,0x5cff3a,0x20e8c0,0x2aa4ff,0x8b4dff,0xff3ad0];tubes(S,0,N=>{for(const s of[-1,1]){const cx=s*1.77,cy=2.12,v=[];for(let i=0;i<15;i++){const a=i/14*Math.PI;N.fx=[Math.abs(i-7)/8,1];N.cyl(S.dyn.color(H[i%8]),cx+.12*Math.cos(a),cy+.12*Math.sin(a),.1,cx+.44*Math.cos(a),cy+.44*Math.sin(a),.1,.0095,6);v.push([cx+.085*Math.cos(a),cy+.085*Math.sin(a),.1])}N.fx=[0,0];N.wire(S.dyn.color(0xffffff),v,.008)}
      for(const [y,c,ph] of[[2.66,0xff2f8f,0],[2.71,0x36ff7a,.5]])for(let i=0;i<10;i++){N.fx=[i/5+ph,1];N.cyl(S.dyn.color(c),-2.2+i*.445,y,.1,-1.8+i*.445,y,.1,.01,6)}})
    front(S,[],{color:0xb9c0c0});S.lamp(-1.7,2.3,.45,0x7dff5a,.6,{range:5});S.lamp(1.7,2.3,.45,0xff4fa8,.7,{range:5})
  },
  pawn(S){const {b,M,p}=S,wd=M(0x4a1f10,.35,0,0,'wood'),gd=M(0xcaa14a,.3,.85);shell(S,{wall:0x7a1512,side:0x8c1c18,floor:0x6b5340,ceil:0xc9b48a,color:0xffcf94,warm:0xffe6bd,power:1.5})
    counter(S,0,-1.6,4.6,.5,1.1,wd,M(0x2a1009,.25,0,0,'wood'),(z,h)=>{for(let i=0;i<6;i++)b.box(M(0x6a3018,.4,0,0,'wood'),-1.9+i*.76,h*.5,z,.64,.8,.02)});for(let i=0;i<=30;i++)if(Math.abs(i-15)>2)b.cyl(gd,-2.25+i*.15,1.3,-1.4,-2.25+i*.15,2.4,-1.4,.011,6);b.box(gd,0,2.42,-1.4,4.6,.05,.05)
    for(const x of[-1.4,1.4])vitrine(S,x,-.42,1.5,1.1,.44,2,(i,y)=>i?watches(S,y,i+7,1.4):jewels(S,y),{wood:0x6b1a14,cloth:0x3a0c14});b.cyl(M(0x9c1412,.45),0,1.95,Z+.02,0,1.95,Z+.06,.52,32);b.ring(gd,0,1.95,Z+.07,.5,.02,32);b.disc(S.dang,0,1.95,Z+.075,.47,32)
    for(const x of[-1.62,1.62])litPanel(S,p.mPawn,x,2.05,-.06,.62);front(S,[[-X,-.6],[.6,X]],{color:0x9a7a3a});for(const s of[-1,1])pic(S,p[s<0?'spring':'spring2'],s*.76,1.5,.034,.8);S.lamp(0,2.2,.3,0xff7a4a,.5,{range:5})
  },
  laundry(S){const {b,M,p,o,r}=S,V=o.v,al=M(0xb5bcbc,.3,.8);shell(S,{wall:V?0xe9e6da:0xd6f0f8,side:V?0xe2dfd2:0xbfe6f2,floor:0xcfd8d8,color:0xeefaff,warm:0xf6fdff,tubes:3,power:2.2})
    if(!V){for(let j=0;j<2;j++)for(let i=0;i<5;i++)washer(S,-1.52+i*.76,FL+j*.92,Z+.42,0,i+j*5);for(const s of[-1,1])for(let j=0;j<2;j++)washer(S,s*(X-.38),FL+j*.92,-1.5,-s*Math.PI/2,20+j+s)
      litPanel(S,p.mWash,1.6,1.7,-.06,.7);b.box(M(0xf0a23a,.5),0,.6,-1.05,1.8,.06,.42);for(const u of[-.8,.8])b.box(al,u,.38,-1.05,.05,.42,.36)
      if(!S.later){b.cyl(M(0x3aa6d8,.5),.5,.63,-1.05,.5,.92,-1.05,.17,14,.22,false);for(let k=0;k<7;k++)b.ball(M([0xf2f2ee,0xe0605a,0x4a6fb0,0xf0d060][k%4],.95),.5+(r()-.5)*.22,.92,-1.05+(r()-.5)*.2,.09,.05,.08,7,5)}}
    else{for(const z of[-1.6,-2.3]){b.cyl(al,-2.2,2.42,z,2.2,2.42,z,.018,8);for(let i=0;i<20;i++){if(S.later&&S.d()<.7)continue;const x=-2.1+i*.22,c=M([0x2a3346,0xe9e6dc,0x6a2a2a,0x8a94a0,0x35513f,0xc9b48a][(i*5+(z<-2?2:0))%6],.85);b.cyl(al,x,2.36,z,x,2.44,z,.004,4);b.box(c,x,2.0,z,.05,.72,.44);b.box(c,x,2.3,z,.045,.1,.3);b.box(S.glass(.16),x,1.95,z,.085,.9,.5)}}
      counter(S,0,-.72,3.6,.5,.92,M(0x2f6f9a,.45),M(0xe9e6da,.3),z=>b.quad(p.fares,-1.0,.46,z+.005,.84,.72));b.box(M(0xe5e2d8,.7),1.0,FL+1.0,-.72,.9,.05,.34);b.box(M(0x3a6fb8,.3,.3),1.2,FL+1.06,-.72,.1,.06,.2);if(!S.later)for(let k=0;k<5;k++)b.box(M([0xf4f4f0,0xbdd2e6,0xf1dfe0][k%3],.9),-1.1,FL+.98+k*.035,-.72,.3,.03,.24);for(const x of[-1.95,-1.2])washer(S,x,FL,Z+.42,0,1);cal(S,1.6,1.5,Z+.02)}
    front(S,V?[[-X,-.6],[.6,X]]:[[-X,-.9],[.9,X]],{color:0xbfc6c8});if(!V)tubes(S,0x4fe4ff,(N,c)=>{for(const [x,y,R] of[[-1.9,2.3,.13],[-1.66,2.42,.07],[-1.7,2.18,.05],[2.05,2.3,.13],[1.85,2.45,.06]])N.ring(c,x,y,.09,R,.008,18)})
    S.lamp(0,2.3,.2,0x9fe9ff,.5,{dir:[0,-.5,.85],size:[4,.6],range:5})
  },
  incense(S){const {b,M,g,p,r}=S,gold=M(0xd9a83a,.35,.75);shell(S,{wall:0x8a1a12,side:0x7a1a12,floor:0x8f7a5e,color:0xffc27a,warm:0xffd9a0,power:1.7})
    shelf(S,-1.55,Z+.3,1.4,2.3,.28,5,g.incense,{c:0x6a2412,back:0x4a1008,strip:false,min:3});shelf(S,1.55,Z+.3,1.4,2.3,.28,5,[g.joss,g.incense],{c:0x6a2412,back:0x4a1008,strip:false})
    // altar: red lamps, censer, gilt screen
    b.box(M(0x6a1a0e,.3,0,0,'wood'),0,.62,Z+.35,1.5,.95,.5);b.box(gold,0,1.08,Z+.6,1.5,.05,.02);b.box(M(0x5a0f0a,.4),0,1.75,Z+.08,1.4,1.25,.06);for(let i=0;i<9;i++)b.box(gold,-.6+i*.15,2.32,Z+.13,.09,.09,.02,0,0,.78);b.disc(gold,0,1.75,Z+.12,.36,28);b.disc(M(0x7a0f0a,.4),0,1.75,Z+.125,.3,28);b.quad(p.fu,0,1.75,Z+.13,.36,.36)
    b.cyl(gold,0,1.12,Z+.4,0,1.24,Z+.4,.09,14,.13);for(let i=0;i<9;i++)b.cyl(M(0xb8401f,.8),(i-4)*.014,1.22,Z+.4,(i-4)*.02,1.46,Z+.4,.0025,3);for(const s of[-.45,.45]){b.cyl(gold,s,1.1,Z+.4,s,1.22,Z+.4,.05,10,.03);b.cyl(M(0xff2a1a,.4,0,3),s,1.22,Z+.4,s,1.42,Z+.4,.035,10,.045);b.ball(M(0xffb060,.4,0,6),s,1.46,Z+.4,.014,.03,.014,6,5)}
    for(let i=0;i<8;i++){const x=(i>3?1.2:-2.05)+(i%4)*.27;for(let k=0;k<4+(i*3)%3;k++){if(S.later&&S.d()<.7)continue;b.box(g.joss[(i+(k>3))%3].cell,x,FL+.075+k*.135,-.35,.245,.13,.3,0,(r()-.5)*.06)}}
    for(let i=0;i<4;i++){const x=-.55+i*.36;b.cyl(M(0x8a2a1a,.5),x,FL,-.95,x,FL+.4,-.95,.13,12);if(!S.later)for(let k=0;k<26;k++){const a=r()*TAU,q=Math.sqrt(r())*.11;b.cyl(M(k%4?0xb8301f:0xe0b23a,.8),x+q*Math.cos(a),FL+.35,-.95+q*Math.sin(a),x+q*1.3*Math.cos(a),FL+.8+r()*.1,-.95+q*1.3*Math.sin(a),.004,3)}}
    for(const x of[-1.5,-.5,.5,1.5])if(!S.later||S.d()>.5)for(let k=0;k<6;k++)b.ring(M(0xc09a3a,.9),x,2.5-k*.045,-.75,.05+k*.035,.005,18,Math.PI/2)
    for(const x of[-2.0,2.0]){b.ball(M(0xe02a18,.6,0,1.4),x,2.32,.14,.17,.15,.17,14,8);for(const y of[2.46,2.18])b.cyl(gold,x,y-.015,.14,x,y+.015,.14,.075,12);b.cyl(M(0xe0b040,.7),x,2.0,.14,x,2.17,.14,.012,6,.02);S.lamp(x,2.25,.4,0xff4a22,.5,{range:5})}
    front(S,[],{color:0x6a2412,metal:0});for(const s of[-1,1])pic(S,p[s<0?'spring':'spring2'],s*(X-.14),1.35,.052,.85);pic(S,p.pTemple,-X+.01,1.7,-1.4,.7,Math.PI/2)
  },
  fruit(S){const {b,M,g,p,r}=S,wd=M(0x8a6a42,.7,0,0,'wood');shell(S,{wall:0xd9e6c9,floor:0x9a9a8e,ffin:'concrete',color:0xffe9c0,warm:0xfff6e0,power:1.8});const K=['orange','apple','guava','melon','dragon','mango','banana','pine','waxapple','papaya']
    // stepped display reaching to the shopfront; two terraces with a gap to walk in
    for(const [cx,o0] of[[-1.25,0],[1.25,4]])for(let row=0;row<4;row++){const z=-.25-row*.36,y=.48+row*.19;b.box(wd,cx,y/2+.05,z,2.06,y-.1,.35);b.box(M(0x2f8a45,.9),cx,y+.004,z,2.04,.012,.35)
      for(let i=0;i<4;i++){const k=K[(i*3+row*4+o0)%10],x=cx+(i-1.5)*.5;crate(S,x,y+.01,z,.46,.32,.09,[0xd9c7a0,0x3a78b8,0xc9483a,0xe9e6da][(i+row)%4])
        if(!S.later){const st={melon:.21,banana:.17,papaya:.15,pine:.14,dragon:.115,mango:.105}[k]||.088,one=st>.13;for(let lay=0;lay<(one?1:2);lay++)for(let u=-.18+lay*st/2;u<=.19-lay*st/2;u+=st)for(let v=-.1+lay*st/2;v<=.11-lay*st/2;v+=k==='banana'?.3:st)fruitOf(S,k,x+u+(r()-.5)*.012,y+.035+lay*.062,z+v+(r()-.5)*.012,!one&&!lay||row>1)}
        const t=g.tag[K.indexOf(k)],a=(r()-.5)*.1;if(!S.later||S.d()<.3){b.box(t,x,y+.17,z+.16,.17,.104,.004,-.12,a,0,true);b.cyl(M(0xb98a52,.8),x,y+.04,z+.158,x,y+.13,z+.158,.004,4)}}}
    if(!S.later)for(let i=0;i<8;i++){const x=-1.9+i*.54;b.box(M(0xb3141a,.4),x,1.62,Z+.25,.42,.3,.3);b.box(M(0xe9bd4a,.4),x,1.62,Z+.402,.1,.3,.004);b.disc(g.fruit[K[i%6]],x+.13,1.62,Z+.404,.06,14)}for(const y of[1.44,1.96])b.box(wd,0,y,Z+.25,4.4,.04,.4);stock(S,g.drink,-2.1,2.1,1.98,Z+.4,{min:3})
    for(let i=0;i<6;i++){const x=-2+i*.8;b.cyl(M(0x222222,.6),x,2.45,-.3,x,2.68,-.3,.004,4);b.cyl(M(0xd9402a,.5),x,2.38,-.3,x,2.46,-.3,.15,14,.03,false);if(!S.later||S.d()<.3)b.ball(M(0xffe6b0,.4,0,6),x,2.36,-.3,.035,.042,.035,8,6)}
    for(let i=0;i<3;i++)if(!S.later)b.disc(g.slice,1.25+(i-1)*.27,.42,-.066,.11,20);front(S,[],{color:0x4a7a50});b.box(M(0x1f8a3c,.8),0,2.6,.06,X*2,.16,.02);for(const x of[-1.2,1.2])S.lamp(x,2.2,.1,0xffd896,.8,{dir:[0,-.9,.2],size:[2,.3],range:5})
  },
  moto(S){const {b,M,g,p,o,r}=S,rb=M(0x17181a,.85),al=M(0xb5bcbe,.3,.85),tr=M(0xc22a20,.5,.3);shell(S,{wall:0xb9b6aa,floor:0x5f5e5a,ffin:'concrete',color:0xe8f2ff,warm:0xf2f8ff,power:1.7})
    for(let j=0;j<3;j++){b.box(tr,-1.0,.62+j*.72,Z+.28,2.6,.04,.4);for(let i=0;i<7;i++)if(!S.later||S.d()<.5)b.ring(rb,-2.1+i*.36,.9+j*.72,Z+.28,.2,.052,16,0,1.2)}
    shelf(S,1.45,Z+.3,1.5,2.4,.28,7,[g.tool,g.drink,g.med],{c:0xc0392b});b.box(tr,X-.015,1.6,-1.0,.01,1.0,1.4);for(let k=0;k<30;k++)b.box(al,X-.03,1.25+(k%5)*.17,-.5-(k/5|0)*.2,.012,.13,.018+.004*(k%3))
    // scooter on the lift
    b.at(-.35,0,-1.35,Math.PI/2+.25,()=>{const c=M(o.a==='#173a8c'?0x2a62b8:0xd23028,.25,.2);b.box(tr,0,.34,0,.5,.06,1.5);b.box(M(0x4a4d50,.5,.5),0,.24,0,.3,.16,.6);for(const z of[-.62,.6]){b.ring(rb,0,.62,z,.2,.055,18,0,Math.PI/2);b.cyl(al,-.05,.62,z,.05,.62,z,.13,14)}b.box(c,0,.74,.02,.3,.1,.62);b.box(c,0,.98,-.42,.36,.34,.62,.1);b.box(M(0x1c1c1f,.7),0,1.2,-.42,.3,.1,.68);b.box(c,0,1.08,.45,.4,.62,.1,-.32);b.cyl(al,0,.62,.62,0,1.38,.36,.025,8);b.cyl(rb,-.32,1.42,.33,.32,1.42,.33,.018,8);b.box(c,0,1.38,.4,.26,.18,.16);b.disc(M(0xfff3d0,.2,0,.8),0,1.38,.49,.07,16);b.box(M(0xe02a1a,.3,0,.8),0,1.04,-.74,.2,.08,.02);for(const u of[-1,1]){b.cyl(al,u*.25,1.45,.32,u*.34,1.68,.28,.006,5);b.ball(M(0x22262a,.2,.5),u*.36,1.72,.28,.075,.05,.012,10,6)}})
    b.box(tr,1.2,.55,-.6,.62,.78,.42);for(let k=0;k<5;k++)b.box(al,1.2,.28+k*.15,-.385,.5,.018,.02);for(let k=0;k<4;k++)b.cyl(M([0xd9a21c,0x1c3f8a,0x222222,0xcc2222][k],.4),1.98,FL,-.35-k*.25,1.98,FL+.3,-.35-k*.25,.085,12);b.ball(M(0x1d1c1a,.15),.2,FL,-.7,.4,.003,.26,12,4)
    front(S,[],{color:0x59636a});pic(S,p.pTrain,-X+.01,1.9,-1.1,.6,Math.PI/2);cal(S,-X+.02,1.8,-.45,.36,Math.PI/2);S.lamp(-.3,2.4,-.6,0xeaf4ff,.6,{range:5})
  },
  ktv(S){const {b,M,p}=S;shell(S,{wall:0x1d1030,side:0x2a1442,floor:0x7a1030,ffin:'plain',ceil:0x120a1e,color:0xc07aff,tubes:0,power:1.4,rough:.25})
    for(let i=0;i<9;i++){const z=-.75-i*.24;b.box(M(0x30203f,.3),0,FL+.085+i*.17,z,2.1,.17,.26);b.box(M(0x9c1238,.95),0,FL+.173+i*.17,z,1.5,.008,.26);b.box(M(0xff4fd0,.4,0,2.5),0,FL+.155+i*.17,z+.132,2.06,.012,.006)}
    for(const s of[-1,1]){b.box(M(0x8a90a8,.05,.95),s*1.12,1.65,Z/2,.02,2.9,-Z);b.cyl(M(0xd9b04a,.2,.9),s*1.0,1.1,-.6,s*1.0,2.6,-2.8,.022,8);b.box(M(0x3a1552,.4),s*1.73,1.5,-.2,1.16,2.6,.06);litPanel(S,p.mKtv,s*1.72,1.35,-.1,1.05)}
    tubes(S,0xff3fc0,(N,c)=>{const C=S.dyn.color(0x46d9ff),Y=S.dyn.color(0xffe24a);for(let k=0;k<5;k++){const z=-.15-k*.52,v=[[-1.08,.2,z],[-1.08,1.9,z]];for(let i=1;i<=10;i++){const a=Math.PI-i/10*Math.PI;v.push([1.08*Math.cos(a),1.9+.72*Math.sin(a),z])}v.push([1.08,.2,z]);N.fx=[1-k/5,1];N.wire(k%2?C:c,v,.012)}N.fx=[.3,0];for(const x of[-2.12,1.3])neonText(N,'KTV',x,2.12,.05,.36,Y,.012)})
    front(S,[],{color:0xb08a3a,metal:.9});S.lamp(0,1.8,.2,0xff4fc8,1.2,{dir:[0,-.3,.95],size:[2,1.6],range:7});S.lamp(0,1.6,-1.4,0x4ac8ff,.7,{range:5})
  }
}
