import assert from 'node:assert/strict'
import {River} from './river.js'
function town(...sites){
 let r=new River()
 r.f.total+=100;r.f.till+=100
 for(const i of sites){
   for(let j=0;j<3;j++){
     assert(r.works.build(r,i))
     r=River.read(r.encode())
   }
   assert(!r.works.build(r,i))
 }
 return r
}
const raw=JSON.parse(new River().encode())
delete raw.meta.works
const old=River.read(JSON.stringify(raw))
assert.deepEqual(old.works.stages,[0,0,0])
assert(old.works.build(old,1))
assert(!old.works.build(old,0))
assert.equal(old.f.till,38)
old.tick(14)
assert.equal(old.g.cups,0)
const mill=town(1)
mill.tick(14)
assert.equal(mill.g.cups,1)
const check=town(0,1)
assert.equal(check.f.till,112)
check.g.remove()
assert(check.g.bridge)
for(const r of [town(),check]){
 r.deal.act(r.f,'腐单')
 r.tick(179)
 assert.equal(r.deal.net,r===check?20:9)
 assert.equal(r.g.delivered,r===check?7:3)
}
let r=town(2)
r.tick(360.125)
r=River.read(r.encode())
assert.equal(r.works.stock[0]+r.works.stock[1],2)
assert(!r.works.store(0))
const i=r.works.stock[1]?1:0,count=r.works.stock[i]
r.deal.act(r.f,i?'腐单':'浆单')
r.tick(.125)
assert.equal(r.works.usage[2],count)
assert.equal(r.deal.held,count)
assert.equal(r.works.stock[i],0)
const w=town(2)
w.works.stocking=false
assert(!w.works.store(0))
w.works.stocking=true
assert(w.works.store(0))
w.works.feed(w.f)
assert.equal(w.works.usage[3],1)
assert.equal(w.f.meals,4)
assert.deepEqual(River.read(check.encode()).works.usage.slice(0,2),[7,check.used])
const prior=JSON.parse(check.encode())
delete prior.meta.works.usage
assert.deepEqual(River.read(JSON.stringify(prior)).works.usage,[0,0,0,0])
assert.deepEqual(w.works.stock,[0,0])
const day=town(0,1)
day.tick(5)
assert.match(day.works.story(day,0),/第一担/)
day.tick(7)
assert.match(day.works.story(day,0),/送到/)
day.tick(1)
assert.match(day.works.story(day,1),/头一碗/)
day.tick(25)
assert.equal(day.works.story(day,0),'')
assert.equal(day.works.story(day,1),'')
const dinner=town(2)
dinner.tick(140)
dinner.f.guest=dinner.f.people[1]
dinner.f.meals=1;dinner.works.stock=[1,1]
dinner.tick(1)
assert.deepEqual(dinner.works.supperDays,[0,0,1,-1])
assert.match(dinner.works.story(dinner,2),/石头.*热浆/)
const next=River.read(dinner.encode())
next.tick(10)
assert.match(next.works.story(next,2),/桂婆.*豆腐/)
next.tick(30)
assert.match(next.works.story(next,2),/昨晚/)
assert.equal(next.works.usage[3],2)
next.tick(6)
assert.match(next.works.story(next,2),/桂婆.*豆腐/)
const temporary=new River()
temporary.g.lay();temporary.tick(5)
assert.equal(temporary.works.story(temporary,0),'')
console.log('V1.2 builds, wage reserve, reload, order, storage and supper OK')
