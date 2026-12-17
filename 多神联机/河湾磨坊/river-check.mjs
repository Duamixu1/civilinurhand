import assert from 'node:assert/strict'
import {River} from './river.js'
let a=new River(),b=new River()
for(let i=1;i<=2880*8;i++){
 a.tick(.0625);b.tick(.0625)
 if(i%2880===0)assert.equal(b.f.till,[92,108,103,136,160,166,196,207][i/2880-1])
 if(i%113===0){
   b=River.read(b.encode())
   assert.deepEqual(JSON.parse(a.encode()),JSON.parse(b.encode()))
 }
 const {f,g}=b,q=g.market
 assert.equal(f.total,f.till+f.people.reduce((sum,p)=>sum+p.cash,0))
 assert.equal(q.sent,q.done[0]+q.done[1]+q.waiting[0]+q.waiting[1]+Number(q.loaded))
 assert.ok(q.sent<=g.cups&&f.beans>=0&&f.meals>=0)
}
assert.deepEqual([b.f.day,b.g.cups,b.f.till],[9,33,207])
assert.deepEqual(b.f.people.map(p=>p.cash),[3,8,7,1])
const c=new River()
for(let i=0;i<60*180*8;i++)c.tick(1/60)
assert.deepEqual([c.f.day,c.f.till],[b.f.day,b.f.till])
let r=new River()
r.g.market.next=1
for(let i=0;i<410;i++)r.tick(.0625)
assert.ok(r.g.market.loaded)
r=River.read(r.encode())
for(let i=0;i<530;i++)r.tick(.0625)
assert.equal(r.g.market.done[1],1)
assert.equal(r.f.meals,4)
assert.ok(r.f.assist(1))
r=River.read(r.encode())
assert.equal(r.f.guest,r.f.people[r.f.guest.id])
for(let i=0;i<1340;i++)r.tick(.0625)
assert.ok(r.f.guest.history.some(v=>v.label==='磨坊请饭'))
assert.throws(()=>River.read('{}'))
console.log('River V1: 8 days, 203 reloads, meals, cart, cash and guest OK')
