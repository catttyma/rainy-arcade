// Shops: packaging, plush faces, books, posters, menus. Every product and brand is invented.
import {Sheet,rect,line,circle,text,fill,column,gradient,icon,random,HEI,KAI,MING,LAT} from './shopsKit.js'
const pick=(r,a)=>a[r()*a.length|0]
const hsl=(h,s,l)=>`hsl(${h} ${s}% ${l}%)`

// Fruit on the stands, laid by shopsParts.js; props.js puts the carved ones there.
export const fruits=[]
export function makeGoods(later){
  const S=new Sheet(2032,1280,0,.42,'#8a857a',true),K={}
  const add=(k,w,h,d,shape,cell)=>(K[k]??=[]).push({cell,w,h,d,shape})
  const bar=(c,x,y,w,h)=>{rect(c,'#fff',x,y,w,h);const r=random(x*7+y);for(let i=2;i<w-2;i+=2+r()*2)rect(c,'#111',i+x,y+1,r()>.5?1:2,h-3)}
  // Medicine cartons
  const med=[['綜合感冒錠','#e9f1f4','#0b62a8','#f0a41c'],['維他命Ｃ','#ffb21a','#a32b00','#fff4cf'],['顧胃散','#f6f2e6','#127a4a','#d8322b'],['酸痛貼布','#0f8a6a','#ffffff','#f5d437'],['葉黃素','#2a2356','#ffc94d','#7f66d9'],['益生菌','#fdf6fa','#c43c7a','#58b8a0'],['眼藥水','#cfeaf6','#0a4c94','#ffffff'],['退熱貼','#59b7ea','#ffffff','#ffd34f'],['痱子膏','#f5e7c5','#9a3a17','#2f7a4e'],['醫用口罩','#7fd0cf','#ffffff','#0c6d78'],['防水貼布','#e33d35','#ffffff','#ffe08a'],['潤喉糖','#133f36','#e7d08a','#5fae7f'],['高鈣錠','#f7f7f2','#5b2d8c','#f2a7c3'],['深海魚油','#0c3a69','#ffdf82','#e6a521'],['護手霜','#f7d9dd','#8b2840','#ffffff'],['蚊蟲涼膏','#28713c','#fff0b8','#e4462f']]
  med.forEach(([n,bg,fg,ac],i)=>add('med',.095+.012*(i%3),.06+.01*(i%2),.04,'box',S.cell('med'+i,128,80,(c,w,h)=>{
    rect(c,bg,0,0,w,h)
    if(i%4===0){rect(c,fg,0,0,w,20);rect(c,ac,0,20,w,4);text(c,'第二類 指示用藥',64,10,10,'#fff')}
    else if(i%4===1){circle(c,ac,106,64,34);rect(c,fg,0,72,w,8)}
    else if(i%4===2){c.fillStyle=ac;c.beginPath();c.moveTo(0,80);c.lineTo(70,80);c.lineTo(128,40);c.lineTo(128,56);c.lineTo(90,80);c.fill()}
    else{rect(c,ac,0,0,14,h);rect(c,ac,18,0,3,h)}
    text(c,n,66,42,26,fg,{w:900,max:104});text(c,['60 TABLETS','EXTRA CARE','30 粒裝','NEW FORMULA'][i%4],66,63,10,fg,{w:500})
    if(i%4!==0)text(c,'每日一粒・溫和配方',64,13,10,fg,{w:500})
  })))
  // Crisps and sweets, pillow bags
  const snack=[['海苔洋芋片','#1f7a3b','#fff','#ffd94a'],['蝦味薄片','#f0492e','#fff','#ffd8b0'],['蜂蜜蛋捲','#f7c531','#7c2d09','#fff6d6'],['魷魚絲','#1e3f8f','#fff','#f49a2d'],['牛奶糖','#f8ead0','#a3271c','#e3a94c'],['梅子乾','#7b1f49','#ffe7ef','#e96a92'],['花生酥','#d98b27','#fff7df','#7a3b0e'],['辣味豆乾','#c1121f','#ffe14d','#2b0505'],['起司玉米脆','#ff8b1f','#fff','#ffe15a'],['黑糖麻糬','#4b2a1a','#f1d3a2','#b8743c'],['爆米花','#d7263d','#fff','#fff0c9'],['綜合堅果','#5b7f3a','#fff','#e2c58b']]
  snack.forEach(([n,bg,fg,ac],i)=>add('snack',.15,.2,.055,'bag',S.cell('sn'+i,112,144,(c,w,h)=>{
    c.fillStyle=gradient(c,0,0,0,h,bg,bg,ac);c.fillRect(0,0,w,h)
    circle(c,ac,56,96,34);const r=random(i+5);for(let k=0;k<11;k++){c.save();c.translate(28+r()*56,80+r()*42);c.rotate(r()*6);c.fillStyle=hsl(28+r()*16,75,45+r()*25);c.beginPath();c.ellipse(0,0,13,8+r()*3,0,0,7);c.fill();c.restore()}
    fill(c,n,8,26,96,28,fg,{w:900});text(c,['CRISPY','ORIGINAL','台灣好味','SPICY!'][i%4],56,64,12,fg);rect(c,'#d9dde055',0,0,w,9);rect(c,'#d9dde055',0,136,w,8)
    c.fillStyle=gradient(c,0,0,w,0,'#0004','#fff4','#0000','#fff3','#0004');c.fillRect(0,0,w,h)
  })))
  // Bottles and cans
  const drink=[['烏龍茶','#7d8f2c','#fff','#50400d'],['冬瓜茶','#5a3115','#ffe5ab','#a05a22'],['麥　茶','#c8862b','#fff','#6d3c0c'],['檸檬紅茶','#f6da28','#9d2a10','#fff'],['蘋果汁','#e3362c','#fff','#ffce4d'],['無糖豆漿','#f3ead6','#2e6b3f','#9ec36e'],['沙　士','#2a1512','#e8c06a','#b8231b'],['芭樂汁','#ee8297','#fff','#4a9a4c'],['礦泉水','#d5ecf7','#0b5ba6','#67b7e6'],['黑咖啡','#17161a','#d9b26a','#7a4c22'],['鮮　乳','#f6f8fa','#1b56a5','#7db7e6'],['乳酸飲','#fbe3e6','#d02e4c','#fff']]
  drink.forEach(([n,bg,fg,ac],i)=>{const cell=S.cell('dr'+i,112,144,(c,w,h)=>{
    rect(c,bg,0,0,w,h);rect(c,ac,0,0,w,14);rect(c,ac,0,124,w,20);circle(c,ac+'99',56,70,42);column(c,n.replace('　',''),38,20,36,98,fg,{f:i%3?HEI:KAI});text(c,'600 ml',56,134,12,'#fff')
    rect(c,fg,16,30,3,60);rect(c,fg,92,54,3,60);c.fillStyle=gradient(c,0,0,w,0,'#0006','#0000','#fff5','#0000','#0006');c.fillRect(0,0,w,h)});add('drink',.066,i%4===2?.12:.2,.066,i%4===2?'can':'bottle',cell)})
  // Instant noodles
  ;[['紅燒牛肉麵','#a81414','#ffdf4e'],['蔥燒雞湯麵','#3b8a3a','#fff'],['泡菜鍋麵','#e2471b','#fff'],['麻油雞麵','#3a1e12','#f0c169'],['鮮蝦海鮮麵','#1a74b5','#fff'],['肉燥米粉','#d8a21c','#7a1205']].forEach(([n,bg,fg],i)=>add('cup',.11,.095,.11,'cup',S.cell('cup'+i,224,96,(c,w,h)=>{
    rect(c,bg,0,0,w,h);for(const x of[56,168]){circle(c,fg,x,84,34);circle(c,'#c9712c',x,84,29)};for(let k=0;k<26;k++)line(c,'#f7dc93',3,30+k*7,96,36+k*7,72+(k%3)*4)
    fill(c,n,62,10,100,36,fg);rect(c,'#fff4',0,0,w,5)})))
  // Household and hardware blister cards
  ;['螺絲起子','鯉魚鉗','捲　尺','燈　泡','電　池','絕緣膠帶','無痕掛鉤','水龍頭','喇叭鎖','插　座','油漆刷','美工刀'].forEach((n,i)=>add('tool',.13,.2,.02,'card',S.cell('to'+i,112,160,(c,w,h)=>{
    const bg=['#f3c200','#d8281f','#1456a0','#2c8a45','#f0742a','#23272b'][i%6];rect(c,'#efece2',0,0,w,h);rect(c,bg,0,0,w,38);rect(c,bg,0,148,w,12);circle(c,'#8a867b',56,7,5)
    text(c,n,56,24,20,i%6?'#fff':'#222',{w:900,max:100});rect(c,'#d9dcdc',10,46,92,92,9);c.lineCap='round'
    const M='#6e7678',D='#30363a',Y=['#e33','#fb0','#27c','#292'][i%4]
    if(i===0){line(c,M,7,56,54,56,94);line(c,Y,17,56,104,56,126)}
    else if(i===1){line(c,M,9,48,56,58,86);line(c,M,9,64,56,54,86);line(c,Y,11,54,90,38,130);line(c,Y,11,58,90,74,130)}
    else if(i===2){rect(c,Y,28,66,56,54,14);circle(c,'#fff',56,93,17);rect(c,'#fe3',78,112,24,6)}
    else if(i===3){circle(c,'#fff8d8',56,80,24,'#bba',2);rect(c,M,46,102,20,24,4)}
    else if(i===4){for(const x of[24,42,60,78]){rect(c,D,x,66,13,58,3);rect(c,'#d9a13b',x,66,13,17,3)}}
    else if(i===5){for(const y of[72,92,112]){rect(c,[D,'#c22','#26a'][y%3],30,y-9,52,18,4);rect(c,'#0004',30,y+3,52,3)}}
    else if(i===6){for(const x of[34,56,78]){rect(c,'#fff',x-8,62,16,24,4);line(c,M,4,x,84,x,104,x+7,108)}}
    else if(i===7){line(c,M,11,30,78,72,78,76,104);line(c,M,9,48,78,48,60);line(c,M,8,36,60,60,60)}
    else if(i===8){circle(c,M,56,88,24);circle(c,'#c9ced0',52,84,14);rect(c,D,53,86,6,12)}
    else if(i===9){rect(c,'#fff',30,58,52,68,5);for(const y of[76,106]){rect(c,D,46,y-8,4,14);rect(c,D,62,y-8,4,14)}}
    else if(i===10){rect(c,'#b98244',49,96,14,34,4);rect(c,M,36,80,40,17);rect(c,'#efe6cf',37,54,38,27)}
    else{c.save();c.translate(56,92);c.rotate(.5);rect(c,Y,-10,-14,20,54,4);rect(c,'#d5dadb',-6,-42,12,30);c.restore()}
    c.fillStyle=gradient(c,10,46,102,138,'#fff8','#fff0','#fff0','#fff5');c.fillRect(10,46,92,92);text(c,'NT$'+[69,150,99,45,59,25,39,280,350,75,60,35][i],56,154,10,'#fff')})))
  // Book spines, face-out covers
  const words=['雨中散步','島嶼植物誌','國語辭典','夜行列車','家常小菜','微積分','舊城地圖','貓與巷弄','茶的歷史','木工入門','遠方來信','星空觀測','海風與鹽','日語五十音','攝影筆記','三餐四季','歷史地理','物理習題','老屋再生','月台之間','昆蟲圖鑑','毛筆字帖']
  for(let j=0;j<5;j++)add('spine',.52,.215,.15,'box',S.cell('sp'+j,256,104,(c,w,h)=>{const r=random(j*91+4);rect(c,'#191512',0,0,w,h);let x=0;while(x<w){const t=9+r()*9,H=h*(.76+r()*.24),l=22+r()*62,hu=pick(r,[6,18,30,42,205,215,150,350]);c.fillStyle=gradient(c,x,0,x+t,0,hsl(hu,14+r()*30,l-6),hsl(hu,24,l+6),hsl(hu,28,l-9));c.fillRect(x,h-H,t-.7,H)
    const ink=l>55?'#2a1c14':'#f7ecd2',n=pick(r,words),k=Math.min(t*.86,(H*.74)/n.length);if(r()>.35)rect(c,ink,x,h-H+4,t-1,1.5);[...n].forEach((q,i)=>text(c,q,x+t/2-.4,h-H+11+k*(i+.5),k,ink,{f:r()>.5?HEI:MING}));if(r()>.4)rect(c,r()>.5?'#d23b2c':'#e8c860',x,h-13,t-1,7);x+=t}}))
  ;['雨中散步','島嶼植物誌','夜行列車','家常小菜','貓與巷弄','月台之間','老屋再生','星空觀測'].forEach((n,i)=>add('cover',.15,.21,.018,'box',S.cell('co'+i,112,152,(c,w,h)=>{
    const [b,f,g]=[['#28485a','#f1ead6','#7eb2bb'],['#e9e2c9','#24583a','#5b9a5d'],['#141a38','#f5d36c','#5468b4'],['#f0c14a','#8a2415','#fff3cf'],['#e98466','#fff8ea','#3a2b36'],['#d9dfdc','#263a4c','#e04b34'],['#7b2f2a','#f1dfbe','#c98548'],['#0b1024','#e7ecff','#6a77d8']][i];rect(c,b,0,0,w,h);const r=random(i+77)
    if(i===0)for(let k=0;k<46;k++){const x=r()*w,y=r()*h;line(c,g,1.3,x,y,x-4,y+15)}
    else if(i===1)for(let k=0;k<9;k++){c.save();c.translate(56+(r()-.5)*66,104);c.rotate((r()-.5)*1.8);c.fillStyle=k%2?g:f;c.beginPath();c.ellipse(0,-18,8,34,0,0,7);c.fill();c.restore()}
    else if(i===2||i===5){rect(c,g,0,96,w,34);for(let k=0;k<5;k++)rect(c,f,8+k*22,102,15,12,2);line(c,f,2,0,136,w,136)}
    else if(i===3){circle(c,g,56,104,34);icon(c,'bowl',56,102,24,f,g)}
    else if(i===4){circle(c,g,56,112,25);c.fillStyle=g;for(const s of[-1,1]){c.beginPath();c.moveTo(56+s*24,112);c.lineTo(56+s*22,74);c.lineTo(56+s*3,92);c.fill()}circle(c,f,47,108,4);circle(c,f,65,108,4)}
    else if(i===6)for(let k=0;k<4;k++)rect(c,k%2?g:f,18+k*20,136-34-k%3*13,18,34+k%3*13)
    else for(let k=0;k<60;k++)circle(c,r()>.8?f:g,r()*w,58+r()*90,r()*1.7)
    fill(c,n,10,16,92,24,f,{f:MING});text(c,['林見雨','方塘','高未眠','蔡一匙','周小弄','程遠','吳磚','許望'][i]+' 著',56,52,11,f)})))
  // Stationery, incense, joss paper, herb jars, soap boxes
  ;[['沉　香','#5c1712','#f0c766'],['檀　香','#c22719','#ffe28a'],['貢　香','#e0a71d','#a11508'],['淨　香','#1f4a34','#e9d190']].forEach(([n,b,f],i)=>add('incense',.09,.34,.05,'box',S.cell('in'+i,64,224,(c,w,h)=>{rect(c,b,0,0,w,h);c.strokeStyle=f;c.lineWidth=2;c.strokeRect(5,5,w-10,h-10);column(c,n.replace('　',''),14,20,36,92,f,{f:KAI});circle(c,null,32,146,18,f,2);icon(c,'incense',32,146,13,f,b);text(c,'一斤裝',32,192,12,f)})))
  ;[0,1,2].forEach(i=>add('joss',.24,.13,.17,'box',S.cell('jo'+i,160,88,(c,w,h)=>{const r=random(i+3);rect(c,'#d9a840',0,0,w,h);for(let y=0;y<h;y+=1.5)rect(c,hsl(40+r()*7,60+r()*15,48+r()*20),0,y,w,1);rect(c,i===1?'#f0ce5a':'#c4271b',46,0,68,h);if(i===1){rect(c,'#c4271b',52,12,56,64);text(c,'福',80,44,46,'#ffd95e',{f:KAI})}else{text(c,['大吉','','平安'][i],80,44,28,'#ffe08a',{f:KAI})}line(c,'#c33',3,20,0,20,h);line(c,'#c33',3,140,0,140,h)})))
  ;['枸杞','紅棗','黃耆','人蔘','陳皮','菊花','桂圓','甘草'].forEach((n,i)=>add('jar',.13,.2,.13,'jar',S.cell('ja'+i,192,96,(c,w,h)=>{const r=random(i*5+1),k=['#b3271e','#7a1f16','#d9b878','#c9a56a','#a45a1f','#eadb9d','#5e3118','#b98a46'][i];rect(c,k,0,0,w,h);for(let j=0;j<260;j++){c.save();c.translate(r()*w,r()*h);c.rotate(r()*6);c.fillStyle=r()>.5?'#0003':'#fff3';c.fillRect(-4,-1.5,4+r()*7,3);c.restore()}rect(c,'#c4161c',68,18,56,60);rect(c,'#fff6e0',71,21,50,54);column(c,n,80,23,32,50,'#a01212',{f:KAI})})))
  K.drawers=S.cell('drawers',960,512,(c,w,h)=>{const n='當歸黃耆枸杞川芎熟地白芍甘草茯苓紅棗人蔘陳皮桂枝白朮杜仲黨參菊花半夏麥冬天麻遠志山藥蓮子防風荊芥柴胡黃芩黃連薄荷牛膝細辛五味玉竹百合桔梗連翹金銀丹參紅花桃仁澤瀉豬苓車前木香砂仁沉香肉桂附子乾薑',N=n.length/2,r=random(12);rect(c,'#2d150b',0,0,w,h);let k=0
    for(let j=0;j<5;j++)for(let i=0;i<12;i++){const x=i*80,y=j*64;c.fillStyle=gradient(c,x,y,x+20,y+64,hsl(17+r()*5,56,25+r()*6),hsl(18,55,20+r()*5));c.fillRect(x+2,y+2,76,60);for(let g=0;g<7;g++)line(c,'#1d0c0630',1,x+3,y+6+g*8+r()*4,x+40,y+5+g*8+r()*6,x+77,y+6+g*8+r()*4);line(c,'#a8643a66',1.5,x+3,y+3,x+77,y+3)
      for(const u of[0,1]){const z=k++%N;const X=x+(u?63:17);[...n.slice(z*2,z*2+2)].forEach((q,a)=>text(c,q,X,y+20+a*25,23,'#e8bf5b',{f:KAI}))}}const t=c.getTransform();c.drawImage(c.canvas,t.e,t.f+64,960,192,0,320,960,192)})
  // Plush faces: the front half of a toy's head
  K.face=[['bear','#b9773f','#f1d4a6'],['cat','#f3efe6','#f3efe6'],['frog','#58b947','#58b947'],['pig','#f59ab0','#f7bccb'],['panda','#f4f4f0','#f4f4f0'],['chick','#ffd42e','#ffd42e'],['seal','#8fb7d3','#e8f2f7'],['fox','#ef7d2d','#fff3e0'],['dino','#5fc9b4','#5fc9b4'],['rabbit','#f8cfe0','#f8cfe0']].map(([n,b,m],i)=>({n,b,cell:S.cell('fa'+i,80,80,(c,w)=>{
    rect(c,b,0,0,w,w);const r=random(i);for(let k=0;k<240;k++)rect(c,r()>.5?'#ffffff16':'#00000012',r()*80,r()*80,2,3)
    if(n==='panda')for(const x of[25,55]){c.save();c.translate(x,36);c.rotate(x<40?.5:-.5);c.fillStyle='#26262a';c.beginPath();c.ellipse(0,0,9,12,0,0,7);c.fill();c.restore()}
    c.fillStyle=m;c.beginPath();c.ellipse(40,52,17,12,0,0,7);c.fill();for(const x of[26,54]){circle(c,'#17120f',x,37,5.4);circle(c,'#fff',x+1.6,35,1.8);circle(c,'#ff6a7a66',x+(x<40?-7:7),49,5)}
    if(n==='chick')rect(c,'#f07b19',33,44,14,8,4);else if(n==='pig'){c.fillStyle='#e0708c';c.beginPath();c.ellipse(40,50,11,8,0,0,7);c.fill();circle(c,'#8c3049',36,50,2);circle(c,'#8c3049',44,50,2)}else{rect(c,'#2a1a16',36,45,8,5,2.5);line(c,'#2a1a16',1.7,33,54,37,57,40,53,43,57,47,54)}})}))
  // Fruit skins and slices
  K.fruit=Object.fromEntries([['orange','#f58a12','#d96d05'],['apple','#c8202a','#8d0f19'],['guava','#9cc54b','#6f9f2d'],['melon','#1f6a2c','#0f3b17'],['dragon','#d9276f','#6fae38'],['mango','#f4a62a','#d9482b'],['banana','#f5cf34','#8f7a18'],['pine','#c98b23','#6d5315'],['waxapple','#b8142c','#e05a5a'],['papaya','#e79a2c','#6e9b3b']].map(([n,a,b],i)=>[n,S.cell('fr'+n,64,64,(c,w)=>{const r=random(i+31);c.fillStyle=gradient(c,0,0,0,w,a,a,b);c.fillRect(0,0,w,w)
    if(n==='melon')for(let k=0;k<8;k++){c.strokeStyle=k%2?'#7fbf4a':'#0d3514';c.lineWidth=3;c.beginPath();for(let y=0;y<=64;y+=8)c.lineTo(4+k*8+(r()-.5)*5,y);c.stroke()}
    else if(n==='pine')for(let y=0;y<64;y+=8)for(let x=y/8%2*4;x<64;x+=8){circle(c,b,x,y,3.6);circle(c,'#f0c24e',x,y-1,1.5)}
    else for(let k=0;k<90;k++)rect(c,r()>.5?'#ffffff26':'#00000020',r()*64,r()*64,1.6,1.6)})]))
  K.slice=S.cell('slice',64,64,(c)=>{rect(c,'#2a7a34',0,0,64,64);circle(c,'#e9f2c8',32,32,30);circle(c,'#e5313a',32,32,26);const r=random(3);for(let k=0;k<16;k++){const g=r()*6.3,R=8+r()*15;rect(c,'#1c0f0c',32+R*Math.cos(g),32+R*Math.sin(g),2.5,4)}})
  // Handwritten card price tags, shelf price strips, clock dials
  K.tag=[['柳丁','３斤100'],['蘋果','４顆100'],['芭樂','１斤45'],['西瓜','１斤25'],['火龍果','１斤60'],['芒果','３斤150'],['香蕉','１把40'],['鳳梨','１顆70'],['蓮霧','１斤80'],['木瓜','１顆55']].map(([n,p],i)=>S.cell('tag'+i,144,88,(c,w,h)=>{rect(c,i%3===1?'#fff27a':'#f8f4e8',0,0,w,h);c.strokeStyle='#d3201b';c.lineWidth=4;c.strokeRect(5,5,w-10,h-10);text(c,n,72,28,31,'#1d1a18',{f:KAI,max:120});text(c,p,72,63,34,'#d3201b',{w:900,max:128})}))
  K.strip=S.cell('strip',512,20,(c,w,h)=>{rect(c,'#e9e7df',0,0,w,h);const r=random(8);for(let i=0;i<11;i++){const x=4+i*46;rect(c,i%4===2?'#ffe93b':'#fff',x,1,40,18);text(c,'$'+pick(r,[19,25,35,49,59,79,99,120]),x+24,10,14,i%4===2?'#d11':'#222',{w:900});bar(c,x+2,4,9,12)}})
  K.dial=[0,1,2,3,4,5].map(i=>S.cell('di'+i,112,112,(c,w)=>{const [b,f]=[['#f6f3e8','#1b1b1b'],['#17324d','#f1e2b2'],['#fff','#b3161c'],['#efe0bb','#51301a'],['#0f0f11','#e9e9e9'],['#d9ebe5','#1d4a45']][i];rect(c,b,0,0,w,w);c.translate(56,56);for(let k=0;k<60;k++){c.save();c.rotate(k*Math.PI/30);rect(c,f,-1,-52,k%5?1:3,k%5?4:8);c.restore()}for(let k=1;k<=12;k++)text(c,i===3||i===1?['Ⅰ','Ⅱ','Ⅲ','Ⅳ','Ⅴ','Ⅵ','Ⅶ','Ⅷ','Ⅸ','Ⅹ','Ⅺ','Ⅻ'][k-1]:k+'',35*Math.sin(k*Math.PI/6),-35*Math.cos(k*Math.PI/6),12,f,{f:i%2?MING:HEI});text(c,['恆時','晨昏','QUARTZ','恆時','NOCTURNE','晨昏'][i],0,16,8,f)}))
  S.pack()
  if(later)S.wash((c,w,h)=>{c.globalCompositeOperation='saturation';c.fillStyle='#808080';c.globalAlpha=.55;c.fillRect(0,0,w,h);c.globalCompositeOperation='multiply';c.globalAlpha=1;c.fillStyle='#a59a82';c.fillRect(0,0,w,h);c.globalCompositeOperation='source-over';const r=random(9);for(let i=0;i<2600;i++){c.globalAlpha=.1+r()*.3;c.fillStyle=pick(r,['#4c4a35','#6d6a50','#33301f','#8f8a72']);c.beginPath();c.ellipse(r()*w,r()*h,2+r()*12,2+r()*7,r()*3,0,7);c.fill()}})
  return K
}

// Posters, notices, plates (unlit) and menus, machine panels (lit from behind).
export function makePrints(later){
  const P=new Sheet(2032,720,later?0:.1,.62,'#d9d2c0',true),L=new Sheet(1200,1040,later?0:1.35,.4,'#ddd',true),k={}
  const poster=(n,w,h,f)=>k[n]=P.cell(n,w,h,f),lit=(n,w,h,f)=>k[n]=L.cell(n,w,h,f)
  const fold=(c,w,h)=>{c.fillStyle=gradient(c,0,0,w,h,'#fff2','#0001','#fff1','#0002');c.fillRect(0,0,w,h);line(c,'#0002',1,0,h/2,w,h/2);line(c,'#0002',1,w/2,0,w/2,h)}
  poster('pBand',256,368,(c,w,h)=>{rect(c,'#141126',0,0,w,h);const r=random(2);for(let i=0;i<13;i++){c.fillStyle=`hsl(${320+i*7} 85% 58% / .8)`;c.beginPath();c.moveTo(128,250);const g=-Math.PI+i*.25;c.lineTo(128+300*Math.cos(g),250+300*Math.sin(g));c.lineTo(128+300*Math.cos(g+.12),250+300*Math.sin(g+.12));c.fill()}circle(c,'#ffcf4a',128,206,58);icon(c,'mic',128,206,40,'#141126','#ffcf4a');fill(c,'騎樓搖滾夜',16,24,224,50,'#fff');text(c,'RAINY NIGHT LIVE',128,92,20,'#7ff3e6',{w:900,ls:2});rect(c,'#ffcf4a',0,286,w,82);text(c,'7.18 SAT　19:30',128,312,25,'#141126',{w:900});text(c,'榕蔭街廟口　免費入場　雨天照常',128,344,14,'#141126');fold(c,w,h)})
  poster('pCat',224,304,(c,w,h)=>{rect(c,'#fbf7ea',0,0,w,h);text(c,'尋　貓',112,32,42,'#c61a1a',{w:900});rect(c,'#6f8a86',22,60,180,130);circle(c,'#e39a4a',112,140,44);c.fillStyle='#e39a4a';for(const s of[-1,1]){c.beginPath();c.moveTo(112+s*43,134);c.lineTo(112+s*40,72);c.lineTo(112+s*8,100);c.fill();circle(c,'#dff06a',112+s*17,132,8);rect(c,'#111',110+s*17,125,4,14,2)}for(const i of[-1,0,1])line(c,'#a55f1d',5,112+i*14,98,112+i*11,114);rect(c,'#513',107,148,10,6,3);text(c,'橘子（公・五歲）',112,208,19,'#222');text(c,'在榕蔭街走失，怕打雷，愛罐頭',112,231,13,'#333');text(c,'02-0000-0713',112,252,21,'#c61a1a',{w:900});for(let i=0;i<8;i++){line(c,'#999',1,i*28,268,i*28,304);c.save();c.translate(i*28+14,286);c.rotate(Math.PI/2);text(c,'0000-0713',0,0,7,'#333');c.restore()}})
  poster('pRent',256,176,(c,w,h)=>{rect(c,'#d5131b',0,0,w,h);rect(c,'#ffe72e',8,8,w-16,h-16);fill(c,'店面出租',22,20,212,62,'#d5131b');text(c,'榕蔭街一樓　25 坪　屋主自租',128,102,16,'#222');text(c,'02-0000-3318',128,136,32,'#111',{w:900});fold(c,w,h)})
  poster('pJob',208,152,(c,w,h)=>{rect(c,'#f5a6b5',0,0,w,h);text(c,'誠徵　工讀生',104,32,30,'#6b0f2a',{f:KAI,max:190});text(c,'晚班 17:00–22:00　供餐',104,72,15,'#3a1520');text(c,'活潑・細心・不怕熱',104,96,15,'#3a1520');text(c,'意者內洽　阿霖',104,126,20,'#6b0f2a',{f:KAI});fold(c,w,h)})
  poster('pTemple',256,368,(c,w,h)=>{rect(c,'#b5150f',0,0,w,h);c.strokeStyle='#f0c454';c.lineWidth=4;c.strokeRect(10,10,w-20,h-20);c.lineWidth=1.5;c.strokeRect(17,17,w-34,h-34);circle(c,'#f0c454',128,70,36);icon(c,'incense',128,70,26,'#b5150f','#f0c454');column(c,'平安遶境',88,116,80,184,'#ffe08a',{f:KAI});column(c,'農曆六月十五',34,130,30,160,'#ffe8b5',{f:KAI});column(c,'闔境平安',192,130,30,160,'#ffe8b5',{f:KAI});text(c,'榕蔭街福安宮　敬邀',128,328,20,'#ffe08a',{f:KAI});fold(c,w,h)})
  poster('pTrain',256,368,(c,w,h)=>{c.fillStyle=gradient(c,0,0,0,h,'#0d2747','#2c7d96','#f3b562');c.fillRect(0,0,w,h);circle(c,'#fff1cf',188,176,26);c.fillStyle='#0d2236';c.beginPath();c.moveTo(0,240);for(let i=0;i<=16;i++)c.lineTo(i*16,212+20*Math.sin(i*1.7)+12*Math.sin(i*.6));c.lineTo(w,h);c.lineTo(0,h);c.fill();rect(c,'#f1ede0',0,258,216,27,9);rect(c,'#d8322b',0,274,216,5);for(let i=0;i<8;i++)rect(c,'#173047',6+i*25,263,18,9,2);line(c,'#f1ede0',2,0,288,w,288);fill(c,'慢車環島',20,24,216,50,'#fff',{f:MING});text(c,'下一站，海邊。',128,96,20,'#fff',{f:MING});text(c,'平快列車懷舊之旅',128,322,20,'#ffe2ad');text(c,'每週六、日發車',128,346,13,'#fff');fold(c,w,h)})
  poster('pHealth',208,288,(c,w,h)=>{rect(c,'#eaf6f1',0,0,w,h);rect(c,'#0f8a63',0,0,w,62);fill(c,'流感疫苗',14,8,180,28,'#fff');text(c,'現正接種中',104,48,15,'#d9ffe9');icon(c,'cross',104,128,42,'#0f8a63');text(c,'戴口罩・勤洗手',104,196,22,'#0d5e47',{w:900});text(c,'請攜帶健保卡',104,224,16,'#333');rect(c,'#ffd23f',14,242,180,32,8);text(c,'榕蔭街 30 號　洽本店藥師',104,258,14,'#333');fold(c,w,h)})
  // Block calendar page and month sheet: 19 June 2026 is a Friday.
  poster('cal',144,208,(c,w,h)=>{rect(c,'#f7f2e3',0,0,w,h);rect(c,'#b8141b',0,0,w,34);text(c,'民國 115 年　6 月',72,18,14,'#fff');text(c,'19',72,94,104,'#b8141b',{w:900,f:MING});text(c,'星期五',72,160,22,'#b8141b');text(c,'端午節　五月初五',72,187,14,'#222',{f:KAI});line(c,'#b8141b',1,8,174,136,174)})
  poster('month',256,320,(c,w,h)=>{rect(c,'#fff',0,0,w,h);c.fillStyle=gradient(c,0,0,w,130,'#a8d8c6','#2f7f86');c.fillRect(0,0,w,134);c.fillStyle='#1c5a55';c.beginPath();c.moveTo(0,134);c.lineTo(0,92);c.lineTo(60,54);c.lineTo(112,100);c.lineTo(168,42);c.lineTo(256,104);c.lineTo(256,134);c.fill();text(c,'6',30,158,40,'#c4161c',{w:900});text(c,'JUNE 2026',150,158,20,'#333',{ls:2});'日一二三四五六'.split('').forEach((d,i)=>text(c,d,24+i*35,190,14,i%6?'#333':'#c4161c'));for(let d=1;d<=30;d++){const i=d%7,y=212+((d-1+1)/7|0)*21;text(c,d+'',24+i*35,y,15,i%6?'#222':'#c4161c');if(d===19)circle(c,null,24+i*35,y,10,'#c4161c',2)}text(c,'晴安藥房　榕蔭街 30 號　敬贈',128,311,11,'#555')})
  // Enamel house number plates, one per lot
  k.plate=no=>P.cell('no'+no,104,56,(c,w,h)=>{rect(c,'#0d6b4f',0,0,w,h,5);c.strokeStyle='#fff';c.lineWidth=2;c.strokeRect(4,4,w-8,h-8);text(c,'榕蔭街',30,28,15,'#fff',{max:42});text(c,no+'',68,29,31,'#fff',{w:900,max:34});text(c,'號',92,36,12,'#fff')})
  poster('hours',176,120,(c,w,h)=>{rect(c,'#23282b',0,0,w,h,8);text(c,'營業時間',88,24,22,'#fff');text(c,'11:00 – 22:00',88,60,24,'#ffd76a',{w:900});text(c,'每週二公休',88,94,17,'#fff')})
  poster('nopark',176,120,(c,w,h)=>{rect(c,'#fff',0,0,w,h);rect(c,'#d3161c',0,0,w,34);text(c,'店面出入　請勿停車',88,18,17,'#fff');circle(c,'#1b4fa0',44,76,28,'#d3161c',7);line(c,'#d3161c',7,25,57,63,95);text(c,'違者拖吊',124,66,21,'#111',{w:900});text(c,'謝謝合作',124,94,16,'#111')})
  poster('closed',176,120,(c,w,h)=>{rect(c,'#fdf6e0',0,0,w,h);text(c,'今日公休',88,48,38,'#c4161c',{f:KAI});text(c,'明天見！',88,94,20,'#333',{f:KAI})})
  poster('spring',96,288,(c,w,h)=>{rect(c,'#c81a12',0,0,w,h);for(let i=0;i<40;i++)rect(c,'#f3c84b55',(i*37)%96,(i*71)%288,2,2);column(c,'生意興隆',14,14,68,260,'#1c0d08',{f:KAI})})
  poster('spring2',96,288,(c,w,h)=>{rect(c,'#c81a12',0,0,w,h);for(let i=0;i<40;i++)rect(c,'#f3c84b55',(i*29)%96,(i*83)%288,2,2);column(c,'財源廣進',14,14,68,260,'#1c0d08',{f:KAI})})
  poster('fu',128,128,(c,w)=>{rect(c,'#c81a12',0,0,w,w);c.strokeStyle='#f3c84b';c.lineWidth=4;c.strokeRect(6,6,116,116);text(c,'春',64,66,88,'#1c0d08',{f:KAI})})
  // Pasted ads that collect on shutters
  ;[['通水管・抽水肥','02-0000-1190','#fff','#1440a0'],['專修鐵捲門','02-0000-7788','#fff200','#c0141a'],['搬家　回頭車','02-0000-5250','#7fe08a','#123'],['冷氣清洗','02-0000-6161','#fff','#0a7aa8'],['開鎖・刻印','02-0000-2424','#ff8d2e','#201008'],['收購舊書古物','02-0000-9090','#f7eed8','#7a1a10']].forEach(([a,b,g,f],i)=>poster('ad'+i,160,72,(c,w,h)=>{rect(c,g,0,0,w,h);rect(c,f,0,48,w,24);text(c,a,80,25,27,f,{w:900,max:148});text(c,b,80,61,19,g,{w:900})}))
  poster('graf',384,224,(c,w,h)=>{c.fillStyle='#8d9290';c.fillRect(0,0,w,h);for(let x=0;x<h;x+=16)rect(c,'#0001',0,x,w,3);c.lineCap=c.lineJoin='round';for(const [s,l] of[['#1a1a2a',38],['#ff5aa5',24],['#ffd1e6',5]]){c.strokeStyle=s;c.lineWidth=l;c.beginPath();c.moveTo(40,150);c.bezierCurveTo(60,40,130,40,110,110);c.bezierCurveTo(90,180,170,190,180,110);c.moveTo(215,60);c.lineTo(215,165);c.moveTo(215,112);c.bezierCurveTo(260,60,300,120,262,166);c.moveTo(310,70);c.lineTo(345,120);c.lineTo(318,170);c.stroke()}line(c,'#1a1a2a',4,40,196,345,186)})
  poster('fares',336,288,(c,w,h)=>{rect(c,'#1f3d31',0,0,w,h);c.strokeStyle='#a87a45';c.lineWidth=12;c.strokeRect(0,0,w,h);text(c,'今日特價',168,40,36,'#ffe48a',{f:KAI});[['修改西裝褲','150'],['乾洗襯衫','90'],['棉被清洗','350'],['球鞋刷洗','200'],['當日快取','+50']].forEach(([a,b],i)=>{text(c,a,40,90+i*38,25,'#f3f1e6',{f:KAI,a:'left'});text(c,b,296,90+i*38,27,'#ffb8a6',{f:KAI,a:'right'})})})
  poster('locks',208,144,(c,w,h)=>{rect(c,'#f6f3e6',0,0,w,h);rect(c,'#194a8d',0,0,w,34);text(c,'換鎖・配鑰匙・裝燈',104,18,17,'#fff');text(c,'代客更換水龍頭',104,60,21,'#222');text(c,'立等可取',104,96,34,'#c4161c',{w:900});text(c,'老店服務　童叟無欺',104,128,13,'#333')})
  poster('eye',160,288,(c,w,h)=>{rect(c,'#fbfbf6',0,0,w,h);const D=(x,y,s,g)=>{c.save();c.translate(x,y);c.rotate(g*Math.PI/2);c.strokeStyle='#111';c.lineWidth=s*.22;c.beginPath();c.arc(0,0,s*.4,.55,5.73);c.stroke();c.restore()};let q=1;[[1,56],[2,42],[3,32],[4,24],[5,18],[6,13],[6,9]].reduce((y,[n,s])=>{for(let i=0;i<n;i++){D(80+(i-(n-1)/2)*Math.max(s*1.3,20),y+s/2,s,q=(q*5+3+i)%4)}return y+s*.72+20},14)})
  poster('cuts',256,176,(c,w,h)=>{rect(c,'#f2ead9',0,0,w,h);[0,1,2].forEach(i=>{const x=46+i*82;rect(c,['#7da7a6','#c9a27a','#8a93b8'][i],x-34,10,68,112);c.fillStyle='#1b1512';c.beginPath();c.ellipse(x,56,27,32,0,0,7);c.fill();c.fillStyle='#e6b48c';c.beginPath();c.ellipse(x,66,20,26,0,0,7);c.fill();rect(c,'#2b3a4a',x-28,102,56,20,8);rect(c,'#1b1512',x-20,38+i*3,40,12-i*2,4);rect(c,'#332',x-11,64,6,3);rect(c,'#332',x+5,64,6,3);text(c,['海軍頭','旁分油頭','學生頭'][i],x,146,17,'#3a2417')})})
  // --- lit
  lit('mTea',512,304,(c,w,h)=>{rect(c,'#f4f0e3',0,0,w,h);rect(c,'#0d5a50',0,0,w,44);text(c,'半山青',66,23,30,'#fff',{f:MING,w:900});text(c,'MENU　全品項可調整甜度冰塊',320,23,17,'#d7f0e2')
    ;[['青茶','高山青茶','35','桂花青茶','40','檸檬青茶','55','翡翠檸綠','60','梅子冰茶','50'],['奶茶','招牌奶茶','50','珍珠奶茶','60','烏龍奶茶','55','芋頭鮮奶','75','黑糖鮮奶','70'],['冰沙','芒果冰沙','80','百香多多','65','冬瓜檸檬','45','仙草凍飲','50','紅豆牛奶','65']].forEach((g,i)=>{const x=12+i*168;rect(c,['#2f8f6b','#b5652b','#d8553f'][i],x,54,158,30,6);text(c,g[0]+'系列',x+79,69,19,'#fff');for(let j=0;j<5;j++){text(c,g[1+j*2],x+4,106+j*30,20,'#2a2622',{a:'left'});text(c,g[2+j*2],x+154,106+j*30,20,'#c53a22',{a:'right',w:900})}})
    rect(c,'#ffd84a',12,254,488,38,8);text(c,'甜度：正常・少糖・半糖・微糖・無糖　｜　冰塊：正常・少冰・去冰・熱飲',256,273,14,'#333')})
  lit('mNoodle',512,256,(c,w,h)=>{rect(c,'#fff5da',0,0,w,h);rect(c,'#b5170f',0,0,w,40);text(c,'阿霖麵店　今日菜單',256,21,25,'#ffe89b',{f:KAI})
    ;['紅燒牛肉麵','150','陽春麵','45','榨菜肉絲麵','70','麻醬乾麵','50','餛飩湯麵','70','滷肉飯','35','燙青菜','40','滷蛋','15','豬頭皮','50','貢丸湯','35','酸辣湯','40','海帶豆干','30'].forEach((t,i,A)=>{if(i%2)return;const n=i/2,x=20+(n%3)*166,y=66+(n/3|0)*42;text(c,t,x,y,22,'#2b140b',{f:KAI,a:'left',max:100});text(c,A[i+1],x+146,y,23,'#c4180f',{a:'right',w:900});line(c,'#c4180f44',1,x,y+17,x+146,y+17)})
    text(c,'加麵 10 元　內用紅茶自取　榕蔭街 28 號',256,238,17,'#7a2a10')})
  lit('mRice',512,256,(c,w,h)=>{rect(c,'#7a140c',0,0,w,h);fill(c,'滷肉飯',18,14,210,80,'#ffe08a',{f:KAI});text(c,'小 35　大 50',124,114,26,'#fff',{w:900});circle(c,'#f7efdf',124,190,56);circle(c,'#fff',124,180,44);const r=random(4);for(let i=0;i<60;i++)rect(c,['#6a2c10','#8d4319','#4a1c08'][i%3],90+r()*62,150+r()*40,9,7,2);circle(c,'#f3c33c',150,176,12);['虱目魚湯　80','赤肉羹　　60','控肉飯　　75','蚵仔湯　　70','筍　絲　　35','油豆腐　　20'].forEach((s,i)=>text(c,s,256,36+i*37,26,i%2?'#ffe9c4':'#fff',{f:KAI,a:'left'}))})
  lit('mKtv',256,320,(c,w,h)=>{c.fillStyle=gradient(c,0,0,w,h,'#3a0a5e','#c2186b');c.fillRect(0,0,w,h);fill(c,'歡唱包廂',20,16,216,44,'#fff');text(c,'平日歡唱 3 小時',128,86,20,'#ffe27a');text(c,'每人 199 起',128,118,31,'#ffe27a',{w:900});['小包　2–4 人','中包　5–8 人','大包　9–15 人','夜貓場　23:00 後 7 折'].forEach((s,i)=>{rect(c,'#0004',18,146+i*34,220,28,6);text(c,s,128,160+i*34,17,'#fff')});text(c,'榕蔭街 10 號 2F　02-0000-8899',128,300,15,'#9ff')})
  ;[['夾一下','再一次就中！','#ff3fa0','#fff'],['夜貓夾物所','保證取物 $390','#5b2bff','#fff36b'],['幸運娃娃屋','每次 10 元','#00b3d8','#fff'],['毛毛總動員','本週新貨到','#ff7a18','#fff']].forEach(([a,b,g,f],i)=>lit('claw'+i,256,72,(c,w,h)=>{c.fillStyle=gradient(c,0,0,w,0,g,'#fff',g);c.fillRect(0,0,w,h);rect(c,g,5,5,w-10,h-10,10);icon(c,'star',28,36,16,f,g);icon(c,'star',228,36,16,f,g);fill(c,a,52,10,152,32,f);text(c,b,128,55,17,f)}))
  lit('cold',512,64,(c,w,h)=>{c.fillStyle=gradient(c,0,0,w,0,'#0a62b8','#28b4e8','#0a62b8');c.fillRect(0,0,w,h);text(c,'冰涼一夏　任選第二件６折',256,33,31,'#fff',{w:900});for(const x of[34,478]){for(let i=0;i<3;i++){c.save();c.translate(x,32);c.rotate(i*Math.PI/3);rect(c,'#fff',-2,-20,4,40);c.restore()}}})
  lit('coffee',256,320,(c,w,h)=>{rect(c,'#f0dfc4',0,0,w,h);circle(c,'#c98a4a',128,190,86);circle(c,'#fff',128,190,64);circle(c,'#5b2e14',128,190,54);c.strokeStyle='#f3dcb4';c.lineWidth=6;for(const r of[14,26,38]){c.beginPath();c.arc(128,186,r,.4,2.75);c.stroke()}fill(c,'鄰光咖啡',26,18,204,46,'#4a2410',{f:MING});text(c,'深焙拿鐵　買一送一',128,84,20,'#c5381f',{w:900});text(c,'大杯 $45',128,294,28,'#4a2410',{w:900})})
  lit('wash',160,96,(c,w,h)=>{rect(c,'#123a5c',0,0,w,h);rect(c,'#0a1a28',10,12,76,36,4);text(c,'0:28',48,31,30,'#7ff',{w:700});circle(c,'#e9eef0',124,32,17);line(c,'#d33',4,124,32,124,18);['標準','溫水','快洗','脫水'].forEach((s,i)=>{rect(c,i===1?'#ffd23f':'#dfe8ee',10+i*36,62,32,22,4);text(c,s,26+i*36,73,12,'#123')})})
  lit('mWash',256,320,(c,w,h)=>{rect(c,'#eafaff',0,0,w,h);rect(c,'#0a86b8',0,0,w,56);fill(c,'自助洗衣價目',14,12,228,32,'#fff');[['小型 12 公斤','50'],['中型 18 公斤','70'],['大型 25 公斤','90'],['烘乾 6 分鐘','10']].forEach(([a,b],i)=>{rect(c,i%2?'#d3eff9':'#fff',10,70+i*46,236,40,6);text(c,a,20,90+i*46,20,'#0b4a66',{a:'left'});text(c,b+' 元',236,90+i*46,24,'#e0522a',{a:'right',w:900})});icon(c,'bubble',60,284,24,'#0a86b8','#fff');text(c,'24 小時營業',160,284,21,'#0a86b8',{w:900})})
  lit('mBetel',256,200,(c,w,h)=>{rect(c,'#0e6b2f',0,0,w,h);fill(c,'菁仔 包葉',16,12,224,54,'#fff200');[['幼齒','50'],['雙子星','100'],['涼水・咖啡','25']].forEach(([a,b],i)=>{text(c,a,26,92+i*37,26,'#fff',{a:'left'});text(c,b,230,92+i*37,28,'#fff200',{a:'right',w:900})})})
  lit('mPawn',256,200,(c,w,h)=>{rect(c,'#fff6df',0,0,w,h);rect(c,'#b01217',0,0,w,46);text(c,'政府立案　免留車',128,24,24,'#ffe28a',{w:900});['黃金・鑽石・名錶','汽機車・３Ｃ・精品','利息依法計算　保密'].forEach((s,i)=>text(c,s,128,78+i*42,23,'#6a0d10',{w:900,max:236}))})
  lit('pharm',256,200,(c,w,h)=>{rect(c,'#fff',0,0,w,h);rect(c,'#0a9a5c',0,0,w,54);fill(c,'處方箋調劑',14,9,228,36,'#fff');text(c,'健保特約　專業諮詢',128,80,21,'#0a6a42');rect(c,'#e8402a',14,104,228,82,10);text(c,'維他命 第 2 件',128,126,21,'#fff');text(c,'5 折',128,160,42,'#fff16b',{w:900})})
  lit('panelW',128,96,(c,w,h)=>{c.fillStyle=gradient(c,0,0,0,h,'#fffef4','#fff','#f0ecd8');c.fillRect(0,0,w,h)})
  for(let n=1;n<=36;n++)k.plate(n)
  P.pack();L.pack()
  if(later)for(const S of[P,L])S.wash((c,w,h)=>{c.globalCompositeOperation='saturation';c.globalAlpha=.6;c.fillStyle='#888';c.fillRect(0,0,w,h);c.globalCompositeOperation='source-over';c.globalAlpha=.36;c.fillStyle='#8a7f63';c.fillRect(0,0,w,h);const r=random(19);for(let i=0;i<1700;i++){c.globalAlpha=.12+r()*.4;c.fillStyle=pick(r,['#4c4a35','#a89c7c','#3b3827','#c9bfa2']);c.beginPath();c.ellipse(r()*w,r()*h,3+r()*18,2+r()*9,r()*3,0,7);c.fill()}})
  k.sheets=[P,L];return k
}
