// OWNER: engine agent. `?perf`: GPU milliseconds of every pass, by timestamp queries. Costs nothing when absent.
// Prints the median of FRAMES frames to the console (a capture puts it in its log), then starts again.
const FRAMES=24,MAX=128
export function createPerf(renderer){
  const b=renderer.backend,d=b.device
  if(!new URLSearchParams(location.search).has('perf')||!d.features.has('timestamp-query'))return null
  const set=d.createQuerySet({type:'timestamp',count:MAX}),raw=d.createBuffer({size:MAX*8,usage:GPUBufferUsage.QUERY_RESOLVE|GPUBufferUsage.COPY_SRC}),rows=new Map()
  let label='',names=[],on=false,busy=false,skip=20,seen=0
  b.initTimestampQuery=(type,uid,o)=>{
    if(!on||names.length*2>=MAX){o.timestampWrites=undefined;return}
    const i=names.length*2;names.push(label);o.timestampWrites={querySet:set,beginningOfPassWriteIndex:i,endOfPassWriteIndex:i+1}
  }
  const print=()=>{
    const mid=a=>a.sort((x,y)=>x-y)[a.length>>1],all=[...rows].map(([k,a])=>[k,mid(a)]).sort((x,y)=>y[1]-x[1])
    console.warn('perf '+all.map(([k,v])=>k+' '+v.toFixed(2)).join('  '));rows.clear();seen=0
  }
  return{
    name(k){label=k},
    begin(){names=[];on=!busy&&--skip<0},
    end(){
      if(!on||!names.length)return
      on=false;busy=true
      const mine=names,n=mine.length*16,read=d.createBuffer({size:n,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ}),e=d.createCommandEncoder()
      e.resolveQuerySet(set,0,mine.length*2,raw,0);e.copyBufferToBuffer(raw,0,read,0,n);d.queue.submit([e.finish()])
      read.mapAsync(GPUMapMode.READ).then(()=>{
        const t=new BigInt64Array(read.getMappedRange()),sum=new Map(),add=(k,v)=>sum.set(k,(sum.get(k)||0)+v)
        let lo=t[0],hi=t[0];mine.forEach((k,i)=>{const v=Number(t[i*2+1]-t[i*2])/1e6;add(k,v);if(t[i*2]<lo)lo=t[i*2];if(t[i*2+1]>hi)hi=t[i*2+1]});add('TOTAL',Number(hi-lo)/1e6)
        for(const [k,v] of sum){if(!rows.has(k))rows.set(k,[]);rows.get(k).push(v)}
        read.destroy();busy=false;if(++seen>=FRAMES)print()
      }).catch(()=>busy=false)
    }
  }
}
