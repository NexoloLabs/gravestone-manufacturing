import {test} from 'node:test'
import assert from 'node:assert/strict'
import {camera,range} from '../app/motion/geometry.ts'

test('Independent holds and boundaries fit inside the measured journey',()=>{
 for(const [h,...panels] of [[900,476,636,349],[900,476,738,349],[1080,614,438,845],[720,436,334,593],[768,387,312,478]]){
   const {travel,a,b,c,d,stops}=camera(panels,h)
   const points=[0,stops[0],a,b,stops[1],c,d,stops[2],1]
   assert.ok(points.slice(1).every((p,i)=>p>points[i]))
   assert.ok(travel>panels.reduce((x,y)=>x+y))
   for(const p of [a,b,c,d])assert.ok(p>0&&p<1)
 }
})
test('Growing a service explanation increases reading distance and maintains progress limits',()=>{
 const first=camera([476,636,349],900), second=camera([476,738,349],900)
 assert.ok(second.travel>first.travel)
 assert.ok((second.c-second.b)*second.travel>(first.c-first.b)*first.travel)
 assert.equal(range(-.2,.2,.6),0)
 assert.equal(range(2,.2,.6),1)
 assert.ok(Math.abs(range(.4,.2,.6)-.5)<1e-8)
})
