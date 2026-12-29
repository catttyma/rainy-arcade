// Bakes one era's light volume: direct lamps (or sun and sky), occlusion by an occupancy grid, two coloured bounces.
const H=.25
onmessage=async({data})=>{
  const {now,lamps,solids,grid:G,roof:R,sun,sunE,k0:K0,k1:K1,first,paint,ports}=data,{nx,ny,nz,pitch,ox,oy,oz}=G
  // Final light also covers 3 slabs beyond this part (thin walls borrow from there), and its bounces read 20 more. The
  // direct light of that margin is computed here too; its first bounce comes from the neighbouring worker.
  const M=23,A0=Math.max(0,K0-M),A1=Math.min(nz,K1+M),G0=Math.max(0,K0-3),G1=Math.min(nz,K1+3),slab=nx*ny
  const mx=nx*2,my=ny*2,mz=nz*2,occ=new Uint8Array(mx*my*mz)
  const top=new Float32Array(R.nx*R.nz)
  const lim=(v,n)=>Math.max(0,Math.min(n,v))
  for(const [x0,y0,z0,x1,y1,z1] of solids){
    const f=(a,b,o,n)=>{let i=Math.floor((a-o)/H+.35),j=Math.ceil((b-o)/H-.35);if(j<=i){i=Math.floor(((a+b)/2-o)/H);j=i+1}return[lim(i,n),lim(j,n)]}
    const [i0,i1]=f(x0,x1,ox,mx),[j0,j1]=f(y0,y1,oy,my),[k0,k1]=f(z0,z1,oz,mz)
    for(let k=k0;k<k1;k++)for(let j=j0;j<j1;j++){const r=(k*my+j)*mx;occ.fill(1,r+i0,r+i1)}
    for(let k=k0;k<k1;k++)for(let i=i0;i<i1;i++)top[k*R.nx+i]=Math.max(top[k*R.nx+i],y1)
  }
  // 1 blocked, 0 free, -1 outside
  const at=(x,y,z)=>{const i=Math.floor((x-ox)/H),j=Math.floor((y-oy)/H),k=Math.floor((z-oz)/H);return i<0||k<0||j<0||i>=mx||j>=my||k>=mz?-1:occ[(k*my+j)*mx+i]}
  const n=nx*ny*nz,E=new Float32Array(n*18),solid=new Uint8Array(n),P=new Float32Array(n*3)
  for(let k=A0,c=A0*slab;k<A1;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++,c++){
    let s=0,x=0,y=0,z=0
    for(let q=0;q<8;q++){const a=i*2+(q&1),b=j*2+(q>>1&1),d=k*2+(q>>2);if(!occ[(d*my+b)*mx+a]){s++;x+=a;y+=b;z+=d}}
    if(!s){solid[c]=1;continue}
    x=x/s;y=y/s;z=z/s
    if(occ[(Math.round(z)*my+Math.round(y))*mx+Math.round(x)])for(let q=0;q<8;q++){const a=i*2+(q&1),b=j*2+(q>>1&1),d=k*2+(q>>2);if(!occ[(d*my+b)*mx+a]){x=a;y=b;z=d;break}}
    P[c*3]=ox+(x+.5)*H;P[c*3+1]=oy+(y+.5)*H;P[c*3+2]=oz+(z+.5)*H
  }
  const clear=(x,y,z,dx,dy,dz,len)=>{for(let t=.22;t<len;t+=.23){const v=at(x+dx*t,y+dy*t,z+dz*t);if(v>0)return false;if(v<0&&dy>=0)return true}return true}
  const add=(c,l,r,g,b)=>{const o=c*18;for(let a=0;a<3;a++){const w=l[a];if(w>0){const q=o+a*6;E[q]+=r*w;E[q+1]+=g*w;E[q+2]+=b*w}else{const q=o+a*6+3;E[q]-=r*w;E[q+1]-=g*w;E[q+2]-=b*w}}}
  const l=[0,0,0]
  for(const L of lamps){
    const [px,py,pz]=L.pos,p=L.power,range=L.range||6+4*Math.sqrt(p),w=L.size?.[0]||.3,h=L.size?.[1]||.3,s2=w*h/3+.18,K=8*p*(L.dir?1:.62),d=L.dir
    const dl=d?Math.hypot(...d):1,soft=Math.min(1.2,Math.max(w,h)*.5)+.35
    const a=(v,o,m)=>[lim(Math.floor((v-range-o)/pitch),m),lim(Math.ceil((v+range-o)/pitch),m)],[i0,i1]=a(px,ox,nx),[j0,j1]=a(py,oy,ny),[k0,k1]=a(pz,oz,nz)
    for(let k=Math.max(k0,A0);k<Math.min(k1,A1);k++)for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++){
      const c=(k*ny+j)*nx+i;if(solid[c])continue
      const X=P[c*3],Y=P[c*3+1],Z=P[c*3+2];let x=px-X,y=py-Y,z=pz-Z;const q=x*x+y*y+z*z;if(q>range*range)continue
      const m=Math.sqrt(q)||.01;x/=m;y/=m;z/=m
      let I=K/(q+s2);const win=1-(q/(range*range))**2;I*=win*win
      if(d){const e=-(x*d[0]+y*d[1]+z*d[2])/dl;I*=Math.max(0,e)*.94+.06}
      if(I<.002||!clear(X,Y,Z,x,y,z,m-soft))continue
      l[0]=x;l[1]=y;l[2]=z;add(c,l,L.color[0]*I,L.color[1]*I,L.color[2]*I)
    }
  }
  const lit=now?null:new Uint8Array(n)
  if(!now)for(let c=A0*slab;c<A1*slab;c++)if(!solid[c])lit[c]=clear(P[c*3],P[c*3+1],P[c*3+2],...sun,90)?1:0
  // What the bounces see: the paint around each spot, smoothed over a metre. Hue is kept, brightness only half.
  const shade=c=>{
    const k=c/slab|0,j=(c-k*slab)/nx|0,i=c-k*slab-j*nx;let r=0,g=0,b=0,w=0
    for(let z=Math.max(0,k-1);z<Math.min(nz,k+2);z++)for(let y=Math.max(0,j-1);y<Math.min(ny,j+2);y++)for(let x=Math.max(0,i-1);x<Math.min(nx,i+2);x++){const o=((z*ny+y)*nx+x)*4;r+=paint[o];g+=paint[o+1];b+=paint[o+2];w+=paint[o+3]}
    const m=now?[.36,.33,.31]:[.36,.38,.3];if(w<.02)return m
    r/=w;g/=w;b/=w;const L=.3*r+.6*g+.1*b+.004,q=Math.max(.22,Math.min(.56,.4*Math.sqrt(L/.3)))
    return[r,g,b].map(v=>Math.min(.8,q*(.1+.9*v/L)))
  }
  // Trace 26 directions once, note what each ray meets, then gather twice from the notes.
  const dirs=[];for(let z=-1;z<2;z++)for(let y=-1;y<2;y++)for(let x=-1;x<2;x++)if(x||y||z){const m=Math.hypot(x,y,z);dirs.push([x/m,y/m,z/m])}
  const base=G0*slab,span=(G1-G0)*slab,seen=new Int32Array(span*26).fill(-1),wall=new Int32Array(span*26),tint=new Float32Array(n*3),omega=4*Math.PI/26
  for(let c=base;c<base+span;c++){
    if(solid[c])continue
    const X=(P[c*3]-ox)/H,Y=(P[c*3+1]-oy)/H,Z=(P[c*3+2]-oz)/H // in half cells from here on
    for(let e=0;e<26;e++){
      const d=dirs[e],u=d[0]*.3/H,v=d[1]*.3/H,w=d[2]*.3/H;let s=1,hit=false,x=X,y=Y,z=Z,px=X,py=Y,pz=Z
      for(;s<32;s++){px=x;py=y;pz=z;x+=u;y+=v;z+=w;if(y<0){hit=true;y=0;break}if(x<0||z<0||x>=mx||y>=my||z>=mz)break;if(occ[((z|0)*my+(y|0))*mx+(x|0)]){hit=true;break}}
      if(s===32&&d[1]<.5){hit=true;px=x;py=y;pz=z} // along the street: read the far cell's own light
      if(!hit||x<0||z<0||x>=mx||z>=mz)continue
      const o=(c-base)*26+e,q=((z>>1)*ny+(y>>1))*nx+(x>>1);seen[o]=((pz>>1)*ny+(py>>1))*nx+(px>>1);wall[o]=q
      if(!tint[q*3]){const s=shade(q);tint[q*3]=s[0]/Math.PI;tint[q*3+1]=s[1]/Math.PI;tint[q*3+2]=s[2]/Math.PI}
    }
  }
  const direct=E.slice(),haze=now?[.03,.028,.035]:[1.3,1.35,1.2] // what no ray can find: gaps finer than the grid
  const gather=(src,k0,k1)=>{
    for(let c=k0*slab;c<k1*slab;c++){
      if(solid[c])continue
      for(let e=0;e<26;e++){
        const d=dirs[e],m=(c-base)*26+e,h=seen[m];let r,g,b
        if(h>=0){
          const o=h*18,u=wall[m]*3
          r=haze[0];g=haze[1];b=haze[2]
          for(let a=0;a<3;a++){const w=d[a]*d[a],q=o+a*6+(d[a]>0?3:0);r+=src[q]*w;g+=src[q+1]*w;b+=src[q+2]*w}
          if(lit&&lit[h]){const e=Math.max(.12,-(d[0]*sun[0]+d[1]*sun[1]+d[2]*sun[2]));r+=sunE[0]*e;g+=sunE[1]*e;b+=sunE[2]*e}
          r*=tint[u];g*=tint[u+1];b*=tint[u+2]
        }else if(now){const u=Math.max(0,d[1]);r=.05-u*.03;g=.036-u*.018;b=.044-u*.01}
        else{const u=Math.max(0,d[1]),m=Math.max(0,d[0]*sun[0]+d[1]*sun[1]+d[2]*sun[2])**4;r=1.2-u*.85+m*1.3;g=1.28-u*.6+m*.85;b=1.25-u*.1+m*.4}
        add(c,d,r*omega,g*omega,b*omega)
      }
    }
  }
  gather(direct,K0,K1)
  // Neighbours swap the first bounce along their common border directly; the page is still busy building the next world.
  await Promise.all(ports.map((p,i)=>p&&new Promise(ok=>{
    p.onmessage=({data})=>{E.set(data,(i?K1:A0)*slab*18);p.close();ok()}
    const own=i?E.slice(Math.max(K0,K1-M)*slab*18,K1*slab*18):E.slice(K0*slab*18,Math.min(K1,K0+M)*slab*18);p.postMessage(own,[own.buffer])
  })))
  const once=E.slice();for(let i=A0*slab*18;i<A1*slab*18;i++)once[i]+=(once[i]-direct[i])*.5 // stands for all later bounces
  E.set(direct);gather(once,G0,G1)
  // Where a wall fills a cell, or the half of it that a face looks at, that face belongs to surfaces on the far side of the
  // wall and borrows from the open cell there. Otherwise light would leak through every thin wall.
  const step=[1,-1,nx,-nx,slab,-slab],shut=new Uint8Array(n),f=new Uint8Array(6)
  for(let k=G0,c=base;k<G1;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++,c++){
    if(solid[c]){shut[c]=63;continue}
    f.fill(0);for(let q=0;q<8;q++)if(occ[((k*2+(q>>2))*my+j*2+(q>>1&1))*mx+i*2+(q&1)]){f[q&1?0:1]++;f[q&2?2:3]++;f[q&4?4:5]++}
    for(let a=0;a<6;a++)if(f[a]===4)shut[c]|=1<<a
  }
  for(let k=K0,c=K0*slab;k<K1;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++,c++){
    if(!shut[c])continue
    const pos=[i,i,j,j,k,k],end=[nx,nx,ny,ny,nz,nz]
    for(let f=0;f<6;f++)if(shut[c]>>f&1)for(let s=1;s<4;s++){const v=pos[f]+(f&1?-s:s);if(v<0||v>=end[f])break;const q=c+step[f]*s;if(!(shut[q]>>f&1)){for(let e=0;e<3;e++)E[c*18+f*3+e]=E[q*18+f*3+e];break}}
  }
  const fl=new Float32Array(1),iv=new Int32Array(fl.buffer)
  const half=v=>{fl[0]=v;const f=iv[0],e=(f>>23&255)-112;return e<=0?0:e>30?31743:e<<10|f>>13&1023}
  const m=(K1-K0)*slab,cube=new Uint16Array(m*24),fog=new Uint16Array(m*4)
  for(let k=0,c=K0*slab;k<K1-K0;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++,c++){
    let r=0,g=0,b=0
    for(let f=0;f<6;f++){const s=c*18+f*3,o=((k*ny+j)*nx*6+f*nx+i)*4;cube[o]=half(E[s]);cube[o+1]=half(E[s+1]);cube[o+2]=half(E[s+2]);cube[o+3]=15360;r+=E[s];g+=E[s+1];b+=E[s+2]}
    const w=1/(1.5*4*Math.PI),o=(c-K0*slab)*4;fog[o]=half(r*w);fog[o+1]=half(g*w);fog[o+2]=half(b*w);fog[o+3]=lit&&lit[c]?15360:0
  }
  const roofs=!first?null:new Uint8Array(top.length*4);if(first)for(let i=0;i<top.length;i++)roofs[i*4]=Math.min(255,Math.round(top[i]*8))
  postMessage({cube,fog,roofs},first?[cube.buffer,fog.buffer,roofs.buffer]:[cube.buffer,fog.buffer])
}
