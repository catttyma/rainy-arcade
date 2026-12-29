// Air of the hillside for things that fly: the common gust in metres a second, bent by the place. Walls make a dead zone in
// front and a roller behind, corners and stair heads make small whirls, the passage and open rooms draw, a walker pushes air.
import {gust,windDir} from '../engine/wind.js'
import {bridge,doors,house,stairs,windows} from './tea-plan.js'

const clip=(a,b,x)=>{const t=(x-a)/(b-a);return t<0?0:t>1?1:t},soft=(a,b,x)=>{const t=clip(a,b,x);return t*t*(3-2*t)}
// Upright whirls: x, y, z, radius of the fastest ring, share of the wind, sense.
const whirls=[
  [-2.5,3.2,16.3,.6,1.05,1],[2.7,3.2,16.2,.6,1,-1],[.2,3.2,20.4,.75,.95,1],[7.6,3.2,16.4,.65,.9,-1],                       // lane: beside the passage, over the stair head, east
  [-2.7,6.4,3.3,.7,1.05,-1],[7.4,6.4,3.2,.7,1,1],[1.7,6.4,3.5,.5,.85,1],[-5.8,6.4,-1.9,.65,.9,1],[.2,6.4,-2.1,.6,.85,-1],     // forecourt: corners, stair heads
  [3.7,9.6,-15.7,.7,1,1],[-3.6,9.6,-15.6,.7,1,-1],[3,0,29.3,.7,1,-1],[-3,0,29.4,.65,.9,1]]                                    // lookout, foot
// Draught from the front door through the tea room and out of the big window. x, z of its bends.
const way=[[3.7,3.9],[3.7,7.4],[1.9,12.4],[0,13.6],[0,15.8]],D=doors.front,W=windows.big
export const inside=(x,y,z)=>x>house.x0&&x<house.x1&&z>house.z0&&z<house.z1&&y<house.eaves+.6||x>bridge.x0&&x<bridge.x1&&z>bridge.z0&&z<bridge.z1&&y>bridge.under&&y<bridge.ridge-.6

// speed: metres a second at gust strength 1. Returns blow(x,y,z,t,above,out): `above` is the height over the ground.
export function airflow(ctx,speed){
  const later=ctx.later,now=ctx.now
  return(x,y,z,t,above,out)=>{
    const g=gust(t,x,z),s=speed*g
    let a=windDir[0]*s,b=0,c=windDir[1]*s,k=1
    const room=inside(x,y,z),trench=!room&&x>-1.5&&x<1.5&&z>4.6&&z<15&&y<8.4
    if(room){k=now?.03:y>house.floor?.34:.12
      const p=ctx.shared.doors,f=now?p?.front?.open||0:.8,w=now?ctx.shared.windowOpen||0:1,through=f*w,pull=through+.22*Math.max(f,w)*(1-through)
      a*=k;c*=k
      if(pull>.02&&y>house.floor&&y<W.y1)for(let i=0;i<4;i++){
        const p0=way[i],p1=way[i+1],dx=p1[0]-p0[0],dz=p1[1]-p0[1],l=Math.hypot(dx,dz),u=((x-p0[0])*dx+(z-p0[1])*dz)/(l*l);if(u<0||u>1)continue
        const d=((x-p0[0])*dz-(z-p0[1])*dx)/l,v=s*pull*1.05*Math.exp(-d*d/.9)*(through>.3?1:i<2?f:w);a+=dx/l*v-dz/l*d*v*.3;c+=dz/l*v+dx/l*d*v*.3
        if(z>14.2&&y<W.y0+.3)b+=v*.5}
    }else if(trench){ // the hill breathes out through the passage and down the stair
      const v=s*(z>11?1.05:.8);c=v;a=-x*.35*v;b=z<11?-v*.42:0
    }else{
      if(z<4.6&&z>1.6&&y<9.2&&y>6){const q=clip(1.9,4.5,z)*soft(9.6,8.2,y);if(Math.abs(x)>1.3){c*=1-q*1.12;a*=1-q*.25;b+=s*q*.28*clip(6.6,8,y)}else b-=s*q*.2}    // dead zone in front of the house
      if(z>=15&&z<21&&y>3&&y<9.4&&(x>1.5||x<-1.5)){                                             // roller behind the house and the great wall
        const v=clip(3.4,8.4,y),n=soft(21,16.5,z);c*=1-n*(1.55-1.5*v);a*=1-n*.35;b+=s*n*(soft(17.2,15.2,z)*.42-soft(17.2,19.4,z)*.3)*(1-Math.abs(v*2-1))}
      if(z>21.6&&z<28.6&&y<5){a*=.62;c*=.85}
      if(z>-5&&z<-1&&y<7.6&&Math.abs(x)>1){c*=1-.6*soft(-1,-3,z)}
      if(y>9.4&&z<-9){a*=1.12;c*=1.12}
      if(z>28){a*=.85;c*=.8}
    }
    // Slope of the ground: air follows the flights down.
    if(!room&&above<1.6&&x>-1.3&&x<1.3&&(z<stairs.one.z&&z>stairs.one.z-6.4||z<stairs.three.z&&z>stairs.three.z-6.4))b-=c*.42*(1-above/1.6)
    if(!room||later)for(let i=0;i<whirls.length;i++){const w=whirls[i],h=y-w[1];if(h<-.4||h>2.4)continue
      const dx=x-w[0]-.28*Math.sin(t*.31+i*2),dz=z-w[2]-.24*Math.cos(t*.27+i),r2=(dx*dx+dz*dz)/(w[3]*w[3]);if(r2>6)continue
      const r=Math.sqrt(r2),v=s*w[4]*r*Math.exp(.5-.5*r2)*(1-clip(1,2.4,h)),n=1/(r*w[3]+.02);a+=-dz*n*v*w[5]-dx*n*v*.32;c+=dx*n*v*w[5]-dz*n*v*.32;b+=s*w[4]*.5*Math.exp(-r2*1.2)*(1-clip(.6,2.2,h))}
    // Eddies carried along with the wind.
    const e=(.1+s*.26)*(room?k:1),p=x*1.9,q=z*2.1
    a+=e*Math.sin(p+t*2.3+q*.6);b+=e*.55*Math.sin(p*.8-q+t*2.9+y*1.7);c+=e*Math.cos(q-t*2+p*.5+y)
    // Slower close to the ground, but never up into it.
    const low=.52+.48*clip(0,.9,above);a*=low;c*=low;if(above<.5)b*=.35+above*1.3
    // The walker: air parts in front, closes behind and is dragged along for a step or two.
    const m=ctx.shared.walker
    if(m){const dx=x-m.x,dz=z-m.z,r2=dx*dx+dz*dz,h=y-(m.floor??m.y??0);if(r2<3.2&&h>-.5&&h<2){
      const vx=Math.max(-2.6,Math.min(2.6,m.vx||0)),vz=Math.max(-2.6,Math.min(2.6,m.vz||0)),v=Math.hypot(vx,vz);if(v>.15){
        const r=Math.sqrt(r2)+.05,ux=dx/r,uz=dz/r,f=Math.min(1,.16/r2),along=ux*vx+uz*vz,back=along<0?.5*Math.exp(-r2*.9)*(1+along/v*-.2):0
        a+=(2*along*ux-vx)*f*.8+vx*back;c+=(2*along*uz-vz)*f*.8+vz*back;b+=v*.42*Math.exp(-r2*2.2)}}}
    out.x=a;out.y=b;out.z=c;return g
  }
}
