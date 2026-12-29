// Automatic resolution. Resizing the render targets is a hitch of its own, so it steps rarely: down when frames stay slow, up only
// after a long calm stretch, while walking (motion hides it), and never soon again to a level that was too slow.
// Pure, so that ui-test.js can drive it.
export const STEPS=[.5,.625,.75,.875,1]
const SLOW=22,AIM=20.5,FAST=18.5,SPAN=1.5,HOLD=30,RETRY=300
export function createGovernor({level=1,slow=[]}={}){
  level=STEPS.reduce((a,b)=>Math.abs(b-level)<Math.abs(a-level)?b:a)
  let clock=0,wait=4,len=0,times=[],bad=0,good=0,retry=RETRY,from=null,floor=null,trial=-1e9
  const known=new Map(slow.map(l=>[l,0]))   // level -> when it was last seen to be too slow
  const g={level,get slow(){return[...known.keys()]},
    // Something else explains the next frames: loading, a crossing, a hidden tab, a resize.
    ignore(s=1.5){wait=Math.max(wait,s);len=bad=0;times.length=0},
    // A new window size or place: earlier findings no longer hold.
    forget(){known.clear();from=floor=null;retry=RETRY;good=0;g.ignore(2)},
    // One frame of `ms`; moving: the walker is under way. Returns the new level, or 0 to stay.
    frame(ms,moving=true){
      const s=ms/1000;clock+=s
      if(ms>400){g.ignore(1);return 0}
      if((wait-=s)>0)return 0
      times.push(ms);len+=s;if(len<SPAN||times.length<10)return 0
      // The slowest sixth is left out, so that single hitches never count.
      times.sort((a,b)=>a-b);const n=Math.ceil(times.length*.84);let m=0;for(let i=0;i<n;i++)m+=times[i]/n
      len=0;times.length=0
      if(m>SLOW){good=0;bad++}else{bad=0;good=m<FAST?good+SPAN:0;from=null}
      if(bad>1)return down(m)
      const up=STEPS[STEPS.indexOf(g.level)+1]
      if(up&&good>=HOLD&&moving&&!(clock-(known.get(up)??-1e9)<retry)){trial=clock;return to(up)}
      return 0
    }}
  function to(l){g.level=l;good=bad=0;g.ignore(2);return l}
  function down(m){
    bad=0;known.set(g.level,clock)
    if(clock-trial<30){retry*=3;trial=-1e9;const l=STEPS[STEPS.indexOf(g.level)-1];from=null;return to(l)}   // the attempt failed: straight back
    // Fewer pixels did not help, so the processor is the limit: return to the sharper picture and stay there.
    if(from&&m>from.m*.93){const l=from.level;floor={level:l,m};known.clear();from=null;return to(l)}
    if(floor&&g.level<=floor.level&&m<floor.m*1.4)return 0
    const i=STEPS.indexOf(g.level);if(i<1)return 0
    // Straight to the level that should do, two steps at most: about a third of a frame does not depend on the resolution.
    let k=i-1;if(k&&m*(.3+.7*(STEPS[k]/g.level)**2)>AIM)k--
    from={level:g.level,m};return to(STEPS[k])
  }
  return g
}
