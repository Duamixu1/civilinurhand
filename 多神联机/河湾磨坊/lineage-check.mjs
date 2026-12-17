import assert from 'node:assert/strict'
import {River} from './river.js'
let r=new River()
const old=JSON.parse(r.encode());delete old.meta.life
r=River.read(JSON.stringify(old))
assert(!r.life.enabled)
r.life.enabled=true
const baseline=River.read(r.encode())
for(let d=0;d<16;d++){
 baseline.tick(180)
 for(let i=0;i<18;i++){
   r.tick(10)
   r=River.read(r.encode())
   assert.equal(r.f.total,r.f.people.reduce((n,p)=>n+p.cash,r.f.till))
 }
 assert.deepEqual(JSON.parse(r.encode()),JSON.parse(baseline.encode()))
}
assert.deepEqual(r.life.opened,[5,4,6,7])
assert.deepEqual(r.life.lessons,[3,3,3,3])
assert.deepEqual(r.life.income,[16,16,11,11])
assert.equal(r.life.guests,15)
assert.deepEqual(r.life.launch,[13,14,15,16])
assert.equal(r.life.balance(1),1)
const solo=River.read(r.encode())
assert(!r.life.join(r.f,3)) // Qinghe is already back for her first visit.
assert(r.life.join(r.f,1))
r=River.read(r.encode())
assert(!r.life.join(r.f,1))
for(const s of [solo,r]){
 s.tick(180)
 assert.equal(s.life.wages[1],6)
 assert.equal(s.life.soldOn[1],17)
 assert.equal(s.life.balance(1),3)
 assert.deepEqual(s.life.returns,[1,1,1,1])
 assert.equal(s.life.juniorNet[1],2)
}
assert.equal(solo.life.ownerNet[1],2)
assert.equal(r.life.ownerNet[1],3)
assert.equal(solo.life.lost[1],1)
assert.equal(r.life.joint[1],1)
assert.equal(r.life.lost[1],0)
assert.equal(solo.life.shared[3],1)
const prior=JSON.parse(r.encode())
for(const key of ['launch','profit','teamed','returns','lost','joint','soldOn','juniorNet','ownerNet','shared'])delete prior.meta.life[key]
const migrated=River.read(JSON.stringify(prior))
assert.equal(migrated.life.balance(1),6)
assert.equal(migrated.life.launch[1],0)
migrated.tick(180)
assert.equal(migrated.life.launch.filter(Boolean).length,1)
r=new River()
r.life.enabled=true;r.life.keep[0]=1
r.tick(720)
assert.equal(r.life.opened[0],0)
r.f.meals=1;r.life.choice=1
r.trade()
assert.equal(r.life.visits[1],1) // one prior visit on day two
assert.equal(r.life.choice,-1)
assert.equal(r.life.traffic(4,0),4)
const saved=JSON.parse(r.encode())
for(const key of ['wait','relief','practice','reason'])delete saved.meta.life[key]
assert.equal(River.read(JSON.stringify(saved)).life.practice[0],0)
r=new River()
r.life.enabled=true
r.tick(4*180)
assert.equal(r.life.reason[0],1)
assert.equal(r.life.opened[1],4)
for(let d=5;d<=6;d++){
 assert(r.life.teach(r.f,1))
 r=River.read(r.encode())
 assert(!r.life.teach(r.f,1))
 r.tick(180)
 assert.equal(r.life.lessons[1],d-4)
 assert.equal(r.life.income[1],d===5?0:4)
}
r=new River();r.life.enabled=true
r.life.funds[2]=4
r.f.guest=r.f.people[2]
r.f.people[2].cash=0
r.f.supper()
assert.equal(r.life.funds[2],4)
r.life.support(r.f,r.f.people[2],3)
assert.equal(r.life.funds[2],1)
assert.equal(r.f.people[2].cash,3)
console.log('16 days · 288 reloads · 4 shops · 4 graduates')
