// What people built at the harbour. -tower: lighthouse and its clockwork. -town: houses, ice house, net shed. -gear: crane, bell, lamps,
// racks. -nets: every fishing net. All static parts go through one Kit; what moves is a `part` of its own.
import {label,glass,paint,random} from '../kit.js'
import {translate} from '../app/ui.js'
import {Kit,grain} from './tea-house-mesh.js'
import {greys} from './harbor-terrain.js'
import {buildTower} from './harbor-buildings-tower.js'
import {town} from './harbor-buildings-town.js'
import {gear} from './harbor-buildings-gear.js'
import {flushNets} from './harbor-buildings-nets.js'
translate({'轉動燈塔的發條':'Wind the clockwork of the light','轉動生鏽的發條':'Turn the rusty clockwork','拉開網寮的門':'Slide the net shed open','拉上網寮的門':'Slide the net shed shut','敲霧鐘':'Ring the fog bell','轉動絞盤':'Turn the winch','點亮集魚燈':'Light the squid lamp','熄掉集魚燈':'Put out the squid lamp','放一顆玻璃浮球':'Leave a glass float','摸摸玻璃浮球':'Touch the glass float','推一下船身':'Nudge the boat'})
const rest=()=>new Promise(r=>setTimeout(r))
// Light behind a curtain, painted: warm in the middle, darker at the edges, a shadow on the sill.
const glowing=(seed,a,b)=>label(128,160,(c,w,h)=>{
  const r=random(seed),g=c.createRadialGradient(w*.5,h*.42,8,w*.5,h*.5,w*.95);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,w,h)
  for(const s of [0,1])for(let i=0;i<9;i++){const x=s?w-i*5:i*5;c.fillStyle=`rgba(${i%2?'90,40,16':'255,214,150'},${.32-i*.025})`;c.fillRect(s?x-5:x,0,5,h)}
  c.fillStyle='rgba(38,18,8,.75)';c.fillRect(w*.24,h*.78,w*.13,h*.22);c.beginPath();c.arc(w*.305,h*.76,w*.075,0,7);c.fill();c.fillRect(w*.58,h*.86,w*.2,h*.14);for(let i=0;i<5;i++){c.beginPath();c.ellipse(w*(.62+i*.03),h*(.8-r()*.08),3,14,(i-2)*.35,0,7);c.fill()}
},1.55)
export async function build(ctx){
  const {now,later,root}=ctx,G=greys(later),P=(c,l,r=.8,m=0,o)=>paint(later?l:c,r,m,o),wood={finish:'wood'}
  const M={...G,back:G.dark,dark:paint(later?0x15140f:0x0b0b0c,.95),frame:P(0x40585c,0x7a7262,.75,0,wood),door:P(0x2f5560,0x807763,.75,0,wood),beam:grain(later?'#6b6458':'#4b3b2c',31,{dark:1}),boards:grain(later?'#7d7566':'#6b5540',32,{wear:1.2,nails:18}),
    tile:(later?[0x6f6155,0x7b6c5c,0x645c50]:[0x57413a,0x664a3e,0x4b3f3c]).map(c=>paint(c,.82,0,{finish:'concrete'})),ridge:P(0x8b877c,0x8a8574,.9,0,{finish:'concrete'}),sheet:paint(later?0x7a4a30:0x6d7c80,.55,later?.2:.55,{finish:later?'rust':'plain'}),
    brass:P(0xa98544,0x5f6f52,.4,.8),enamel:P(0x24473d,0x5c6a58,.3),bulb:paint(0xffc37a,.3,0,{glow:9}),bulbCool:paint(0xdce9ff,.3,0,{glow:9}),deadBulb:paint(0x9a9788,.2),pane:glass(0xbfd6d8,.14),warm:glowing(3,'#ffb862','#8a3d14'),warm2:glowing(4,'#ffca7e','#9a4a18')}
  const K=new Kit(41);buildTower(K,ctx,M);await rest();town(K,ctx,M);await rest();gear(K,ctx,M);flushNets(ctx);K.flush(root)
}
