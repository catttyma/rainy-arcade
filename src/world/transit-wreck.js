// 2126: the last train. Two cars stay on the broken deck, one has slid through the gap and stands in the flood.
import * as T from 'three/webgpu'
import {paint,random,slab,tube} from '../kit.js'
import {car,carLength} from './transit-car.js'

// The fallen span of buildings-viaduct.js: hinged at A, sloping to E. Rail head 9.075, near track z -50.
const A=[-9.6,8.15],E=[5.2,.55],angle=Math.atan2(E[1]-A[1],E[0]-A[0]),ca=Math.cos(angle),sa=Math.sin(angle)
const on=(along,height)=>[A[0]+along*ca-(height-8.15)*sa,A[1]+along*sa+(height-8.15)*ca]
const rail=9.075,floor=rail+1.17

export async function wreck(ctx){
  const R=random(2126),root=new T.Group();ctx.root.add(root)
  const place=(x,y,z,rz,rx,ry,o)=>{const g=new T.Group();g.position.set(x,y,z);g.rotation.set(rx,ry,rz,'YZX');root.add(g);car(g,{on:false,broken:true,people:0,...o});return g}
  // The leading car ran down the span and stopped with its nose over the rubble.
  const z=-49.9,mid=on(7.6,floor+.05),edge=-9.4,deck=rail,foot=on(17.5,rail)
  place(mid[0],mid[1],z+.2,angle+.012,.07,-.03,{index:4,cab:1,seed:41})
  // Still on the rails behind it, buckled at the coupling.
  place(edge-3.2-carLength/2,floor,z-.1,-.012,-.035,.03,{index:3,seed:42})
  place(edge-3.8-carLength*1.5,floor,z-.1,0,0,0,{index:2,seed:43})
  // Torn gangway, cables and a bent third rail trailing from the edge.
  const rubber=paint(0x23221d,.9),rust=paint(0x6b452f,.95,.2,{finish:'rust'}),copper=paint(0x4e6a55,.8,.3)
  for(let i=0;i<9;i++){const zz=z+(R()*2-1)*1.2,l=1.5+R()*3.4,x=edge-.3+R()*.5
    tube(root,i%3?rubber:copper,[[x-1,deck+.1,zz],[x+.1,deck-.05,zz],[x+.35+R()*.3,deck-l*.5,zz+R()*.3],[x+.2+R()*.7,deck-l,zz+R()*.5-.2]],.012+R()*.02,14,5)}
  // Things that fell with it.
  for(let i=0;i<7;i++)slab(root,i%2?rust:rubber,foot[0]-3+R()*6,.1+R()*.18,z+2+R()*2.4,.5+R()*.9,.06+R()*.1,.3+R()*.5,.02,R()-.5,R()*6,R()-.5)
  for(const k of[1,5,9,13,17]){const p=on(k-1.4,floor+1.1);ctx.solid(p[0],p[1],z,3.4,2.2,2.8)}ctx.solid(edge-13,floor+1.1,z,20,2.6,2.8)
}
