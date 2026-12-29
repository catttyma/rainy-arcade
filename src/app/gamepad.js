// Gamepad: read once a frame, silent until it is touched. `read` can be replaced, so that ui-test.js can play one.
const {hypot,min,max,abs}=Math
const names={plain:['A','B','X','Y'],shapes:['✕','○','□','△'],swapped:['B','A','Y','X']}
// Round dead zone and a curve: small movements are fine, the edge is full speed, no jump where the dead zone ends.
export function shape(x,y,dead=.14,curve=1.6){
  const d=hypot(x,y);if(!(d>dead))return[0,0]
  const t=min(1,(d-dead)/(.95-dead))**curve;return[x/d*t,y/d*t]
}
// Asking the browser costs time, so nobody asks before it has announced a gamepad (it does so at the first button).
let plugged=0;addEventListener('gamepadconnected',()=>plugged++);addEventListener('gamepaddisconnected',()=>plugged--)
export function createPad(on,read=()=>plugged>0?navigator.getGamepads():[]){
  const pad={x:0,y:0,lookX:0,lookY:0,run:false,zoom:0,active:false,letters:names.plain,device:null,update}
  let was=[],keep=false,last=null
  const still=()=>{pad.x=pad.y=pad.lookX=pad.lookY=pad.zoom=0;pad.run=keep=false}
  function update(){
    let p=null;for(const g of read())if(g?.connected!==false&&g?.axes?.length>=4&&(!p||g.timestamp>p.timestamp))p=g
    pad.active=false;if(!p){if(pad.device){pad.device=null;was=[];still()}return}
    if(p.id!==last){last=p.id;was=p.buttons.map(b=>b.pressed);pad.letters=/054c|dual(shock|sense)|playstation/i.test(p.id)?names.shapes:/057e|nintendo|joy-con/i.test(p.id)?names.swapped:names.plain}
    pad.device=p
    const now=p.buttons.map(b=>b.pressed),hit=i=>now[i]&&!was[i],value=i=>p.buttons[i]?.value||0;
    [pad.x,pad.y]=shape(p.axes[0],-p.axes[1],.16,1.25);[pad.lookX,pad.lookY]=shape(p.axes[2],p.axes[3],.12,1.8)
    if(hit(10))keep=!keep;if(hypot(pad.x,pad.y)<.3)keep=false        // pressing the stick keeps running until it is let go
    pad.run=keep||!!now[5]||value(7)>.3;pad.zoom=max(0,value(6)-.05)/.95
    pad.active=abs(pad.x)+abs(pad.y)+abs(pad.lookX)+abs(pad.lookY)>.05||now.some((v,i)=>v&&!was[i])
    const keys={0:'use',1:'crouch',2:'photo',3:'travel',9:'help',12:'up',13:'down',14:'left',15:'right'}
    if(pad.active)on('input')
    for(const i in keys)if(hit(i))on(keys[i])
    was=now
  }
  return pad
}
// Small pulses in the hand: [milliseconds, strength]. Only on the device in use, never with reduced motion.
const pulses={use:[18,.22],door:[34,.42],bell:[70,.3],bump:[60,.45],crossing:[240,.2]}
export function createHaptics({input,pad,calm=matchMedia('(prefers-reduced-motion: reduce)'),phone=ms=>navigator.vibrate?.(ms)}){
  return(kind,force=1)=>{
    const p=pulses[kind];if(!p||calm.matches)return false
    const [ms,a]=p,k=min(1,max(.25,force))
    if(input()==='pad'){const v=pad.device?.vibrationActuator;if(!v?.playEffect)return false;v.playEffect('dual-rumble',{duration:ms,weakMagnitude:a*k,strongMagnitude:kind==='use'?0:a*k*.6})?.catch?.(()=>{});return true}
    if(input()==='touch'){phone(Math.max(8,Math.round(ms*(kind==='crossing'?.25:.6)*k)));return true}
    return false
  }
}
