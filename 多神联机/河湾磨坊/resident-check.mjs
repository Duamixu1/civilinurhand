import assert from 'node:assert/strict'
import {River} from './river.js'
const r=new River()
r.tick(104)
const meals=r.f.meals
assert.ok(r.shrine.feed(r.f,2))
assert.equal(r.f.meals,meals-1)
assert.ok(!r.shrine.feed(r.f,1))
const a=River.read(r.encode())
a.tick(50)
assert.ok(a.f.people[2].history.some(h=>h.label==='土地留饭'))
assert.equal(a.f.served,4)
a.tick(32)
assert.ok(a.shrine.chat(a.f,2))
assert.equal(a.shrine.heard[2],13)
assert.ok(!a.shrine.chat(a.f,2))
for(let i=0;i<4;i++){
 const b=new River()
 for(let j=0;j<6;j++){
   if(j)b.tick(180)
   assert.ok(b.shrine.chat(b.f,i))
   assert.ok(!b.shrine.chat(b.f,i))
 }
 const c=River.read(b.encode()),s=c.shrine
 assert.equal(s.pending,[16,18,5,10][i])
 assert.equal(s.giver[s.pending],i+1)
 assert.equal(s.profile(c.f,i).history.length,2)
 assert.equal(s.profile(c.f,i).last,b.shrine.profile(b.f,i).last)
 s.waiting[s.pending]=0
 assert.equal(River.read(c.encode()).shrine.pending,-1)
}
console.log('4 friends, supper and memories OK')
