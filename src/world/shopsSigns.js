// Shops: street sign artwork, sign hardware, neon, LED boards and flickering tubes.
import * as T from 'three/webgpu'
import {attribute,uniform,vec2,vec3,float,texture,uv,mix,step,sin,fract,floor,smoothstep,length,fwidth,normalView,max,hash} from 'three/tsl'
import {Builder,Sheet,rect,line,circle,text,fill,column,gradient,icon,random,HEI,KAI,MING,LAT} from './shopsKit.js'

// n name, k trade, s services, t phone, i icon, b/f/a background, lettering, accent, l layout, y typeface
const F={h:HEI,k:KAI,m:MING}
export const shops={
  E:[
    {r:'moto',n:'順風機車行',k:'機車修理',s:'換機油・補胎・電瓶',t:'02-0000-4471',i:'wheel',b:'#f6f3ea',f:'#c9151b',a:'#173a8c',l:'panel'},
    {r:'shut',n:'萬事興印刷',k:'印刷',s:'名片・喜帖・傳單',t:'02-0000-1027',i:'book',b:'#e8e2cf',f:'#24407c',a:'#b8242a',l:'plain',off:1},
    {r:'incense',n:'瑞雲香燭金紙',k:'香燭金紙',s:'神桌・佛具・蓮花',t:'02-0000-6638',i:'incense',b:'#b5140e',f:'#ffdf7a',a:'#ffdf7a',l:'gold',y:'k'},
    {r:'noodle',n:'巷口滷肉飯',k:'滷肉飯',s:'魚湯・小菜・便當',t:'02-0000-3525',i:'bowl',b:'#ffcf1f',f:'#c0130f',a:'#7c0b08',l:'block',y:'k',v:1},
    {r:'ktv',n:'夜鶯ＫＴＶ',k:'歡唱包廂',s:'24H・宵夜・停車',t:'02-0000-8899',i:'mic',b:'#4b0f7a',f:'#ffffff',a:'#ff4fb0',l:'night'},
    {r:'pawn',n:'通寶當鋪',k:'當',s:'汽機車・黃金・名錶',t:'02-0000-5168',i:'coin',b:'#c4120f',f:'#ffffff',a:'#ffd84a',l:'pawn'},
    {r:'shut',n:'金鶴西服號',k:'西服',s:'量身訂製・修改',t:'02-0000-2093',i:'scissors',b:'#20304a',f:'#e9ddbd',a:'#c49a4a',l:'plain',y:'m',off:1},
    {r:'betel',n:'翠青檳榔',k:'檳榔',s:'涼水・飲料・香菸',t:'02-0000-7117',i:'nut',b:'#0b8a3a',f:'#fff31a',a:'#ff3a8c',l:'block'},
    {r:'optic',n:'明窗眼鏡',k:'眼鏡',s:'驗光・配鏡・隱形眼鏡',t:'02-0000-2020',i:'glasses',b:'#f8fbff',f:'#0b4fae',a:'#e53a2a',l:'panel'},
    {r:'clock',n:'恆時鐘錶',k:'鐘錶',s:'修理・換電池・錶帶',t:'02-0000-1200',i:'clock',b:'#12264a',f:'#f4e2b0',a:'#d9ab4e',l:'gold',y:'m',e:'EVERTIDE CLOCKS'},
    {r:'tea',n:'半山青茶',k:'手搖飲',s:'青茶・奶茶・冰沙',t:'02-0000-3535',i:'leaf',b:'#0c6156',f:'#fbf6e2',a:'#f3b84a',l:'modern',y:'m',e:'HALFHILL TEA'},
    {r:'claw',n:'夾一下娃娃屋',k:'夾娃娃',s:'保證取物・24H',t:'02-0000-1010',i:'claw',b:'#ff2f92',f:'#ffffff',a:'#38e4f2',l:'night'},
    {r:'herb',n:'霖安堂蔘藥行',k:'中藥',s:'蔘茸・燕窩・漢方調理',t:'02-0000-1368',i:'leaf',b:'#0f4a33',f:'#f2cf74',a:'#c22a1c',l:'gold',y:'k'},
    {r:'noodle',n:'阿霖麵店',k:'牛肉麵',s:'乾麵・湯麵・滷味小菜',t:'02-0000-1688',i:'bowl',b:'#c5160f',f:'#fff3c8',a:'#ffcb2e',l:'block',y:'k',v:0},
    {r:'pharm',n:'晴安藥房',k:'藥',s:'處方箋・奶粉・維他命',t:'02-0000-2580',i:'cross',b:'#fbfffb',f:'#0a8a4c',a:'#e33222',l:'cross'},
    {r:'shut',n:'彩虹沖印',k:'快速沖印',s:'證件照・護貝',t:'02-0000-0350',i:'star',b:'#f4d62a',f:'#1d4aa0',a:'#d9231c',l:'panel',off:1},
    {r:'hard',n:'永泰五金行',k:'五金',s:'水電材料・鎖・油漆',t:'02-0000-6262',i:'gear',b:'#1550a8',f:'#ffffff',a:'#ffd21a',l:'block'},
    {r:'fruit',n:'甜山水果行',k:'水果',s:'禮盒・現切・果汁',t:'02-0000-4343',i:'fruit',b:'#ffffff',f:'#14893b',a:'#f3701c',l:'panel',y:'k'}],
  W:[
    {r:'laundry',n:'白鷺洗衣',k:'洗衣',s:'乾洗・水洗・修改',t:'02-0000-3090',i:'bubble',b:'#eaf7ff',f:'#0e64ad',a:'#29b6d8',l:'panel',v:1},
    {r:'shut',n:'宏成汽車材料',k:'汽車材料',s:'電瓶・輪胎',t:'02-0000-7421',i:'wheel',b:'#e9e4d6',f:'#a3201b',a:'#333333',l:'plain',off:1},
    {r:'moto',n:'國勝車業',k:'機車',s:'保養・檢驗・道路救援',t:'02-0000-8181',i:'wheel',b:'#ffcc12',f:'#17181c',a:'#d3211b',l:'block'},
    {r:'barber',n:'阿娥美髮',k:'家庭美髮',s:'洗・剪・燙・染',t:'02-0000-4569',i:'scissors',b:'#ffdce9',f:'#b0165a',a:'#6b2c91',l:'panel',v:1},
    {r:'claw',n:'夜貓夾物所',k:'夾娃娃',s:'公仔・盲盒・24H',t:'02-0000-9191',i:'claw',b:'#3417a8',f:'#fff45c',a:'#ff57c2',l:'night',v:1},
    {r:'incense',n:'福氣佛具',k:'佛具',s:'神像・香爐・金紙',t:'02-0000-7788',i:'incense',b:'#8f0f0c',f:'#ffd66b',a:'#ffd66b',l:'gold',y:'k',v:1},
    {r:'shut',n:'新月唱片行',k:'唱片',s:'錄音帶・ＣＤ・海報',t:'02-0000-3300',i:'moon',b:'#1a1a22',f:'#f0f0e8',a:'#e7452e',l:'plain',off:1},
    {r:'tea',n:'厚奶小舖',k:'鮮奶茶',s:'珍珠・芋頭・黑糖',t:'02-0000-6565',i:'cup',b:'#f7e3c3',f:'#6a3212',a:'#e8703a',l:'modern',e:'THICK MILK STAND',v:1},
    {r:'laundry',n:'泡泡自助洗衣',k:'自助洗衣',s:'24H・投幣・烘乾',t:'02-0000-2424',i:'bubble',b:'#0693c4',f:'#ffffff',a:'#fff06a',l:'block'},
    {r:'barber',n:'新美理髮廳',k:'理髮',s:'剪髮・修面・掏耳',t:'02-0000-5151',i:'scissors',b:'#f9f6ec',f:'#1b3f94',a:'#d01f26',l:'panel'},
    {r:'conv',n:'鄰光便利商店',k:'24H',s:'咖啡・影印・繳費',t:'02-0000-2400',i:'star',b:'#ffffff',f:'#0b6b7c',a:'#ff8a1e',l:'conv',e:'LINLIGHT'},
    {r:'hard',n:'金永發五金行',k:'五金百貨',s:'工具・燈具・配鑰匙',t:'02-0000-5757',i:'gear',b:'#ffd400',f:'#b3120f',a:'#173f94',l:'block'},
    {r:'fruit',n:'阿滿水果行',k:'水果',s:'產地直送・禮盒',t:'02-0000-8080',i:'fruit',b:'#0f7a35',f:'#fffbe0',a:'#ffb21f',l:'block',y:'k'},
    {r:'book',n:'青燈書局',k:'書局',s:'文具・參考書・影印',t:'02-0000-2618',i:'book',b:'#163a6e',f:'#ffffff',a:'#f0b13c',l:'gold',y:'m',e:'GREEN LAMP BOOKS'},
    {r:'shut',n:'鈴蘭花店',k:'花店',s:'花籃・盆栽・會場',t:'02-0000-5201',i:'leaf',b:'#f8dfe5',f:'#a81f56',a:'#3a8a4a',l:'panel',off:1},
    {r:'betel',n:'小月檳榔',k:'菁仔',s:'包葉・涼水',t:'02-0000-6969',i:'moon',b:'#1a1147',f:'#ffe93a',a:'#29e07a',l:'night',v:1},
    {r:'pawn',n:'永祥當鋪',k:'當',s:'機車借款・免留車',t:'02-0000-3999',i:'coin',b:'#f7c81a',f:'#b70f12',a:'#b70f12',l:'pawn'},
    {r:'incense',n:'長興香舖',k:'香舖',s:'手工線香・金紙',t:'02-0000-1919',i:'incense',b:'#f4e3b9',f:'#9a1510',a:'#c98f27',l:'panel',y:'k'}]}
// House numbers on 榕蔭街: even on the east side, odd on the west.
shops.E.forEach((o,i)=>o.no=2*i+2);shops.W.forEach((o,i)=>o.no=2*i+1)
export const address=o=>`榕蔭街 ${o.no} 號`
// Tenants of the upper floors.
export const tenants=[
  {n:'微笑牙醫',k:'2F',s:'植牙・矯正',t:'02-0000-3232',i:'tooth',b:'#ffffff',f:'#0a7fb8',a:'#13b38a',l:'cross'},
  {n:'月光音樂教室',k:'3F',s:'鋼琴・提琴',t:'02-0000-8800',i:'moon',b:'#241a52',f:'#fff2c4',a:'#f7c948',l:'gold',y:'m'},
  {n:'青松旅社',k:'住宿',s:'休息・冷氣',t:'02-0000-7070',i:'moon',b:'#d6181f',f:'#ffffff',a:'#ffe04a',l:'night'},
  {n:'大熊數學',k:'補習班',s:'國小・國中',t:'02-0000-6100',i:'book',b:'#ffd91c',f:'#0d3f9a',a:'#d92a1e',l:'block'},
  {n:'鐵口命理',k:'算命',s:'八字・擇日',t:'02-0000-9988',i:'star',b:'#f3e4b5',f:'#8c120e',a:'#8c120e',l:'panel',y:'k'},
  {n:'深海網咖',k:'24H',s:'包台・電競',t:'02-0000-4040',i:'star',b:'#07222f',f:'#3ff0ff',a:'#ff4fa3',l:'night'},
  {n:'舒活足體',k:'按摩',s:'腳底・全身',t:'02-0000-5858',i:'star',b:'#128a55',f:'#ffffff',a:'#ffe14a',l:'block'},
  {n:'珠算速讀',k:'招生中',s:'心算・作文',t:'02-0000-6767',i:'book',b:'#fdfdf8',f:'#d22118',a:'#1d55a8',l:'panel'},
  {n:'皓月撞球館',k:'B1',s:'球桌・飛鏢',t:'02-0000-1470',i:'moon',b:'#0c4f3a',f:'#f6f3e2',a:'#ff6a3a',l:'night'},
  {n:'安心代書',k:'2F',s:'過戶・繼承',t:'02-0000-2266',i:'book',b:'#f6f8f2',f:'#143b7a',a:'#b8241f',l:'plain'},
  {n:'日出英語',k:'兒童美語',s:'試聽免費',t:'02-0000-1234',i:'star',b:'#1c63c9',f:'#ffffff',a:'#ffd42a',l:'block'},
  {n:'紅豆歌廳',k:'3F',s:'懷舊金曲',t:'02-0000-7575',i:'mic',b:'#7a0f3c',f:'#ffd9a0',a:'#ff5fa8',l:'night',y:'k'}]

const wear=(c,w,h,seed,later)=>{ // sun fade, drip stains, dead insects and tube banding of an acrylic lightbox
  const r=random(seed);c.fillStyle=gradient(c,0,0,0,h,'#00000030','#0000','#0000','#2a180028');c.fillRect(0,0,w,h);c.fillStyle=gradient(c,0,0,w,0,'#00000038','#0000','#0000','#00000038');c.fillRect(0,0,w,h)
  for(let i=0;i<7;i++){const x=r()*w,l=h*(.05+r()*.2);c.fillStyle=gradient(c,0,0,0,l,'#3a240033','#3a240000');c.fillRect(x,0,1+r()*3,l)}
  for(let i=0;i<16;i++)rect(c,'#20120055',r()*w,h-2-r()*r()*h*.12,1.6,1.6)
  if(later)ageing(c,w,h,seed)
}
export const ageing=(c,w,h,seed)=>{const r=random(seed+77)
  c.globalCompositeOperation='saturation';c.globalAlpha=.55+r()*.2;c.fillStyle='#888';c.fillRect(0,0,w,h);c.globalCompositeOperation='source-over';c.globalAlpha=.3;c.fillStyle='#93886c';c.fillRect(0,0,w,h);c.globalAlpha=1
  for(let i=0;i<w*h/420;i++){c.globalAlpha=.1+r()*.3;c.fillStyle=['#4a4a33','#7a5a3a','#b9ad90','#39402a'][r()*4|0];c.beginPath();const y=r();c.ellipse(r()*w,(1-y*y)*h,2+r()*9,1+r()*6,r()*3,0,7);c.fill()}c.globalAlpha=1
  if(r()<.62){let x=r()*w,y=r()*h*.8;const P=[[x,y]];const n=5+(r()*3|0),R=Math.min(w,h)*(.18+r()*.3);c.beginPath();for(let i=0;i<n;i++){const g=i/n*6.28,q=R*(.5+r()*.7);c.lineTo(x+q*Math.cos(g),y+q*Math.sin(g))}c.closePath();c.fillStyle='#16150f';c.fill();c.strokeStyle='#d8d2bd';c.lineWidth=1.2;c.stroke();for(let i=0;i<6;i++){const g=r()*6.28;line(c,'#2b281c',1,x+R*.5*Math.cos(g),y+R*.5*Math.sin(g),x+R*2*Math.cos(g+.2),y+R*2*Math.sin(g+.2))}}
  for(let i=0;i<4;i++){const x=r()*w,l=h*(.2+r()*.5);c.fillStyle=gradient(c,0,0,0,l,'#6b371699','#6b371600');c.fillRect(x,0,3+r()*7,l)}
}
// Portrait face (projecting lightbox)
export function tall(c,w,h,o,seed,later){
  const f=F[o.y||'h'],{b,f:g,a}=o,u=w/100,H=h/u;c.save();c.scale(u,u) // work in units of 1/100 width
  rect(c,b,0,0,100,H);const tel=o.t.slice(3)
  if(o.l==='block'){rect(c,a,0,0,100,86);icon(c,o.i,50,43,32,b,a);column(c,o.n,9,94,82,H-160,g,{f});rect(c,a,0,H-60,100,60);text(c,o.s.split('・').slice(0,2).join('・'),50,H-43,17,b,{max:92,w:900});text(c,tel,50,H-18,20,b,{w:900,max:92})}
  else if(o.l==='panel'){c.strokeStyle=a;c.lineWidth=6;c.strokeRect(5,5,90,H-10);circle(c,a,50,52,35);icon(c,o.i,50,52,25,b,a);column(c,o.n,13,96,74,H-166,g,{f});rect(c,g,5,H-62,90,57);text(c,o.k,50,H-44,21,b,{max:82,w:900});text(c,tel,50,H-19,19,b,{w:900,max:84})}
  else if(o.l==='gold'){c.strokeStyle=a;c.lineWidth=3;c.strokeRect(7,7,86,H-14);c.lineWidth=1.2;c.strokeRect(12,12,76,H-24);icon(c,o.i,50,50,26,a,b);column(c,o.n,18,88,64,H-164,g,{f});line(c,a,2,22,H-66,78,H-66);text(c,o.k,50,H-48,20,a,{f,max:70});text(c,tel,50,H-24,17,g,{max:70})}
  else if(o.l==='night'){c.fillStyle=gradient(c,0,0,100,H,b,b,a);c.fillRect(0,0,100,H);for(let i=0;i<12;i++)circle(c,'#ffffff1c',(i*37)%100,(i*83)%H,5+i%4*4);circle(c,g,50,48,34);icon(c,o.i,50,48,25,b,g);column(c,o.n,12,92,76,H-150,g,{f});rect(c,a,8,H-52,84,42,21);text(c,o.k,50,H-31,24,'#16071f',{max:72,w:900})}
  else if(o.l==='pawn'){circle(c,g,50,50,43);circle(c,b,50,50,37);text(c,'當',50,50,56,g,{f:KAI});column(c,o.n.replace('當鋪',''),12,104,76,H*.36,g);rect(c,a===g?g:a,0,104+H*.36+8,100,H*.64-172);column(c,'免留車',22,104+H*.36+14,56,H*.64-184,b);text(c,'當鋪',50,H-40,34,g,{w:900});text(c,tel,50,H-14,17,g)}
  else if(o.l==='cross'){rect(c,g,0,0,100,92);icon(c,o.i,50,46,34,b,g);column(c,o.n,11,98,78,H-164,g,{f});rect(c,a,0,H-58,100,58);text(c,o.s.split('・')[0],50,H-41,22,'#fff',{max:88,w:900});text(c,tel,50,H-17,19,'#fff',{max:90})}
  else if(o.l==='modern'){icon(c,o.i,50,54,30,a,b);column(c,o.n,20,104,60,H-190,g,{f});c.save();c.translate(50,H-70);text(c,o.e.split(' ')[0],0,0,17,g,{f:LAT,max:86,ls:1});text(c,o.e.split(' ').slice(1).join(' '),0,20,14,a,{f:LAT,max:84,ls:1});c.restore();rect(c,a,30,H-32,40,3)}
  else if(o.l==='conv'){rect(c,g,0,0,100,H);rect(c,'#fff',0,92,100,H-170);rect(c,a,0,78,100,14);rect(c,a,0,H-92,100,14);icon(c,'star',50,40,30,'#fff',g);column(c,'鄰光商店',14,98,72,H-196,g);text(c,'24H',50,H-40,42,'#fff',{w:900,max:84})}
  else{c.strokeStyle=g;c.lineWidth=2;c.strokeRect(6,6,88,H-12);text(c,o.k,50,34,30,a,{max:78,w:900});line(c,g,2,14,58,86,58);column(c,o.n,16,66,68,H-120,g,{f});text(c,tel,50,H-28,18,a,{max:78})}
  if(h>w*3.2)for(const y of[H*.36,H*.7])line(c,'#0000003a',1.1,0,y,100,y)
  c.restore();wear(c,w,h,seed,later)
}
// Landscape face (fascia over the arcade, header, hanging sign)
export function wide(c,w,h,o,seed,later){
  const f=F[o.y||'h'],{b,f:g,a}=o,u=h/100,W=w/u,tel=o.t;c.save();c.scale(u,u);rect(c,b,0,0,W,100)
  if(o.l==='conv'){rect(c,g,0,0,W,100);rect(c,'#fff',0,20,W,60);rect(c,a,0,14,W,8);rect(c,a,0,78,W,8);icon(c,'star',44,50,24,a,'#fff');text(c,o.e,76,50,36,g,{a:'left',w:900,ls:1,max:W*.29});fill(c,o.n,W*.47,27,W*.36,46,g);rect(c,g,W-74,26,64,48,10);text(c,'24H',W-42,50,29,'#fff',{w:900})}
  else if(o.l==='modern'){icon(c,o.i,60,50,36,a,b);fill(c,o.n,112,16,W*.42,68,g,{f,ls:6});line(c,a,2,W*.42+150,22,W*.42+150,78);text(c,o.e,W*.42+168,36,24,g,{f:LAT,a:'left',max:W*.58-190,ls:1});text(c,o.s,W*.42+168,68,19,a,{a:'left',max:W*.58-190})}
  else if(o.l==='pawn'){circle(c,g,56,50,42);text(c,'當',56,50,60,b,{f:KAI});fill(c,o.n,112,14,W*.46,72,g);rect(c,a===g?g:a,W*.46+130,10,W*.54-142,46,5);text(c,o.s,W*.73+59,33,25,b,{max:W*.54-156,w:900});text(c,tel,W*.73+59,76,30,g,{w:900,max:W*.54-150})}
  else if(o.l==='night'){c.fillStyle=gradient(c,0,0,W,0,b,b,a);c.fillRect(0,0,W,100);for(let i=0;i<18;i++)circle(c,'#ffffff20',(i*97)%W,(i*53)%100,4+i%5*5);circle(c,g,54,50,38);icon(c,o.i,54,50,28,b,g);fill(c,o.n,106,13,W*.54,74,g,{f});rect(c,g,W*.54+122,14,W*.46-136,38,19);text(c,o.s,W*.77+54,33,22,b,{max:W*.46-160,w:900});text(c,tel,W*.77+54,75,26,'#fff',{max:W*.46-140,w:900})}
  else{
    if(o.l==='gold'){c.strokeStyle=a;c.lineWidth=2.4;c.strokeRect(6,6,W-12,88);c.lineWidth=1;c.strokeRect(10,10,W-20,80)}
    else if(o.l==='block'){rect(c,a,0,0,104,100);rect(c,a,0,92,W,8)}
    else if(o.l==='panel'){rect(c,a,0,0,W,9);rect(c,a,0,91,W,9)}
    else if(o.l==='cross')rect(c,g,0,0,104,100)
    const ic=o.l==='block'?b:o.l==='cross'?b:a,ib=o.l==='block'?a:o.l==='cross'?g:b
    icon(c,o.i,54,50,34,ic,ib);const x=o.l==='block'||o.l==='cross'?118:102,nw=Math.min(W*.5,[...o.n].length*96);fill(c,o.n,x,15,nw,70,g,{f});const X=x+nw+16,R=W-X-14
    if(R>40){rect(c,o.l==='gold'?a:o.l==='cross'?a:g,X,14,R,30,4);text(c,o.s,X+R/2,29,21,o.l==='cross'?'#fff':b,{max:R-12,w:900});const q=o.l==='gold'||o.l==='block'?g:a;text(c,tel,X+R/2,58,25,q,{max:R,w:900});if(o.no)text(c,address(o),X+R/2,79,13,q,{max:R})}
  }
  c.restore();wear(c,w,h,seed,later)
}
export function hangFace(c,w,h,o,seed,later){
  const f=F[o.y||'h'],{b,f:g,a}=o,neon=o.l==='night';rect(c,b,0,0,w,h);if(neon){c.fillStyle=gradient(c,0,0,w,h,b,a);c.fillRect(0,0,w,h)}
  rect(c,a,0,0,w*.3,h);icon(c,o.i,w*.15,h*.36,h*.24,b,a);text(c,o.k,w*.15,h*.8,h*.2,b,{max:w*.26,w:900});fill(c,o.n,w*.34,h*.12,w*.62,h*.46,g,{f});text(c,o.s,w*.65,h*.8,h*.19,g,{max:w*.6});wear(c,w,h,seed,later)
}

export function signSheets(later){const g=later?0:1.55;return[new Sheet(2032,1472,g,.38,'#777'),new Sheet(2032,1136,g,.38,'#777')]}
export const fit=(sheets,name,w,h,draw)=>{const s=sheets.find(s=>s.cells.has(name))||sheets.find(s=>s.find(w,h))||sheets[0];return s.cell(name,w,h,draw)}

// Projecting box sign. Local space: +z out over the road, faces look along the street (±x).
export function boxSign(S,cell,x,y,z,h,{t=.2,frame=0xb8bcb8,arms=2,tilt=0,neon,side}={}){
  const {b,M,later}=S,w=h*cell.asp,c=z+w/2;b.at(x,y,c,0,()=>{
    const fr=M(frame,.38,.6),st=M(0x6d7270,.5,.6),dk=M(0x24282a,.6,.3)
    b.box(side||M(0xd9d6cb,.5,0,.25),0,0,0,t-.03,h-.03,w-.03)
    for(const s of[-1,1]){b.quad(cell,s*(t/2-.012),0,0,w-.05,h-.05,0,s*Math.PI/2)
      for(const u of[-1,1]){b.box(fr,s*(t/2-.012),0,u*(w/2-.016),.034,h,.034);b.box(fr,s*(t/2-.012),u*(h/2-.016),0,.034,.034,w)
        if(S.near)for(const q of[-1,0,1])b.cyl(dk,s*(t/2+.004),q*(h/2-.06),u*(w/2-.016),s*(t/2+.009),q*(h/2-.06),u*(w/2-.016),.007,6)}
      if(h>1.9)for(const q of[-.14,.2])b.box(fr,s*(t/2-.01),q*h,0,.018,.016,w-.04)}
    for(let i=0;i<arms;i++){const yy=(i/(arms-1||1)-.5)*h*.78,L=c-3.5-w/2;if(L<.02)continue
      b.box(st,0,yy,-w/2-L/2,.05,.05,L+.04);b.box(st,0,yy,-w/2-L+.012,.17,.17,.02);b.cyl(st,0,yy+.3,-w/2-L,0,yy+.02,-w/2+.02,.009,5)
      for(const s of[-1,1])b.cyl(dk,s*.055,yy+.055,-w/2-L+.022,s*.055,yy+.055,-w/2-L+.036,.012,6)}
    b.tube(M(0x17181a,.7),[[.03,h*.3,-w/2+.01],[.06,h*.22,-w/2-.06],[.05,h*.3,-w/2-(c-3.5-w/2)*.8],[.09,h*.42,-c+3.51]],.009,8,4)
    if(later)for(let i=0;i<3;i++)b.box(M(0x6b3b1e,.9,0,0,'rust'),(i%2?1:-1)*(t/2+.002),h/2-.02-i*.02,(i-1)*w*.3,.006,.05,.09)
  },tilt)
}

// Neon, lightboxes with a dying ballast, LED text and spinning poles share one clock.
export function dynamics(ctx,later){
  const time=uniform(0),neon=new Builder(),flick=new Builder(),led=new Builder(),pole=new Builder(),cols=new Map();neon.dyn=flick.dyn=led.dyn=pole.dyn=true
  const cv=document.createElement('canvas');cv.width=1024;cv.height=512
  const sheet={c:cv.getContext('2d'),x:0,cell(w,h,draw){const c=this.c,x=this.x;this.x+=w;c.save();c.beginPath();c.rect(x,0,w,h);c.clip();c.translate(x,0);draw(c,w,h);c.restore();return{mat:'f',u0:(x+1)/1024,u1:(x+w-1)/1024,v1:1-1/512,v0:1-(h-1)/512,asp:w/h}}}
  const tx=document.createElement('canvas');tx.width=2048;tx.height=96
  const D={time,neon,flick,led,pole,sheet,
    color(hex){if(!cols.has(hex))cols.set(hex,{isColor:true,hex});return cols.get(hex)},
    messages(list){const c=tx.getContext('2d',{willReadFrequently:true});c.fillStyle='#000';c.fillRect(0,0,2048,96);list.forEach((m,i)=>{let x=0;while(x<2048){c.font='700 22px '+HEI;c.textBaseline='middle';c.textAlign='left';let k=0;for(const [s,col] of m){c.fillStyle=col;c.fillText(s,x+k,i*24+12.5);k+=c.measureText(s).width+16}if(x+k*2>2048+k*.2)break;x+=k}});},
    finish(){
      const add=(g,m,n)=>{const o=new T.Mesh(g,m);o.castShadow=false;o.receiveShadow=false;o.name='shops-'+n;ctx.scene.add(o);return o}
      const merge=B=>{const all={p:[],n:[],u:[],i:[],f:[]},c=[];for(const [m,b] of B.bins){const o=all.p.length/3;for(const k of['p','n','u','f'])for(const v of b[k])all[k].push(v);for(const v of b.i)all.i.push(v+o);if(m.hex!==undefined){const q=new T.Color(m.hex);for(let i=0;i<b.p.length/3;i++)c.push(q.r,q.g,q.b)}}
        const g=Builder.geometry(all);if(c.length)g.setAttribute('color',new T.Float32BufferAttribute(c,3));return g}
      const fx=attribute('fx','vec2')
      // fx = (phase, mode): 0 steady, 1 chase, 2 dying tube, 3 slow blink
// Slow and shallow on purpose: puddles mirror these signs, and anything faster makes the wet road itself seem to flicker.
      const dying=sin(time.mul(1.1).add(fx.x.mul(17))).mul(.09).add(sin(time.mul(2.3).add(fx.x.mul(5))).mul(.04)).add(.8)
      const chase=step(fract(fx.x.sub(time.mul(.7))),.55).mul(.92).add(.1)
      const blink=sin(time.mul(1.4).add(fx.x.mul(6.283))).mul(.16).add(.84)
      const steady=sin(time.mul(47)).mul(.02).add(1)
      const level=mix(mix(steady,chase,step(.5,fx.y)),mix(dying,blink,step(2.5,fx.y)),step(1.5,fx.y))
      if(neon.bins.size){
        if(later){const m=new T.MeshStandardNodeMaterial({color:0x8d8d84,roughness:.5});add(merge(neon),m,'neon')}
        else{const m=new T.MeshBasicNodeMaterial(),nv=max(normalView.z,0),core=nv.mul(nv).mul(.42);m.colorNode=mix(attribute('color','vec3'),vec3(1),core).mul(level).mul(4.4);add(merge(neon),m,'neon').userData.noReflect=false}}
      if(flick.bins.size){const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
        const m=later?new T.MeshStandardNodeMaterial({map:t,roughness:.7}):new T.MeshBasicNodeMaterial();if(!later)m.colorNode=texture(t).rgb.mul(level).mul(1.7);add(merge(flick),m,'flicker')}
      if(led.bins.size&&!later){const t=new T.CanvasTexture(tx);t.colorSpace=T.SRGBColorSpace;t.minFilter=t.magFilter=T.NearestFilter;t.generateMipmaps=false;t.wrapS=T.RepeatWrapping
        // uv.x runs in dot columns, fx = (message row, scroll speed)
        const m=new T.MeshBasicNodeMaterial(),g=vec2(uv().x,uv().y.mul(24)),cell=floor(g),f=fract(g).sub(.5),u=cell.x.add(floor(time.mul(fx.y))).add(.5).div(2048),v=float(1).sub(fx.x.mul(24).add(float(23.5).sub(cell.y)).div(96))
        const s=texture(t,vec2(fract(u),v)).rgb,on=step(.2,max(s.r,max(s.g,s.b))),blur=smoothstep(.25,.9,length(fwidth(g))),dot=mix(smoothstep(.46,.3,length(f)).mul(1.5),float(.62),blur)
        m.colorNode=mix(vec3(.012,.01,.01),s.mul(3.6),on).mul(dot);add(merge(led),m,'led')}
      if(pole.bins.size){const m=later?new T.MeshStandardNodeMaterial({roughness:.5}):new T.MeshBasicNodeMaterial(),k=fract(uv().x.add(uv().y.mul(1.6)).sub(time.mul(later?0:.45)))
        const c=mix(mix(vec3(.75,.02,.03),vec3(.95,.94,.9),step(.25,k)),mix(vec3(.02,.09,.5),vec3(.95,.94,.9),step(.75,k)),step(.5,k));const rim=max(normalView.z,0).mul(.6).add(.4)
        m.colorNode=later?mix(c,vec3(.36,.33,.26),.6).mul(.6):c.mul(rim).mul(1.9);add(merge(pole),m,'pole')}
      ctx.update(t=>{time.value=t})
    }}
  return D
}
// Stroke lettering for neon, unit height, origin bottom left. Returns advance width.
const G={K:[[0,0,0,1],[.55,1,0,.42],[.18,.55,.6,0]],T:[[0,1,.62,1],[.31,1,.31,0]],V:[[0,1,.31,0,.62,1]],O:[[.12,0,0,.15,0,.85,.12,1,.48,1,.6,.85,.6,.15,.48,0,.12,0]],P:[[0,0,0,1,.45,1,.58,.88,.58,.6,.45,.48,0,.48]],E:[[.52,1,0,1,0,0,.52,0],[0,.52,.42,.52]],N:[[0,0,0,1,.58,0,.58,1]],'2':[[0,.8,.1,1,.46,1,.56,.86,.56,.66,0,0,.58,0]],'4':[[.44,0,.44,1,0,.32,.62,.32]],H:[[0,0,0,1],[.58,0,.58,1],[0,.5,.58,.5]],A:[[0,0,.31,1,.62,0],[.12,.36,.5,.36]],
  茶:[[.05,.86,.95,.86],[.32,1,.32,.74],[.68,1,.68,.74],[.5,.78,.05,.42],[.5,.78,.95,.42],[.22,.42,.78,.42],[.5,.56,.5,0,.42,.06],[.36,.28,.14,.08],[.64,.28,.86,.08]],
  冰:[[.06,.78,.2,.66],[.03,.12,.24,.44],[.62,1,.62,.02,.52,.08],[.34,.62,.52,.62,.3,.16],[.92,.8,.68,.58],[.66,.56,.98,.1]]}
export function neonText(B,s,x,y,z,h,skin,r=.011){let k=0;for(const q of s){let m=.3;for(const P of G[q]||[]){const v=[];for(let i=0;i<P.length;i+=2){v.push([x+k+P[i]*h,y+P[i+1]*h,z]);m=Math.max(m,P[i])}B.wire(skin,v,r,7)}k+=(m+.2)*h}return k}
