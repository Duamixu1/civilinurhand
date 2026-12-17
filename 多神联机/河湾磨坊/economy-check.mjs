import assert from 'node:assert/strict'
import {River} from './river.js'
const record=new River()
const old=JSON.parse(record.encode())
delete old.meta.works.days;delete old.meta.works.recent
assert.equal(River.read(JSON.stringify(old)).works.days,0)
for(let d=1;d<=4;d++){
 record.works.recent[0]=d
 record.works.dawn(d+1)
}
record.works.recent[0]=100
assert.match(River.read(record.encode()).works.estimate(0),/交单可多收36文/)
let r=new River()
for(let i=0;i<600;i++)r.shops.act(r,1)
assert.equal(r.f.till,78)
assert.deepEqual(r.shops.made,[0,1])
r=River.read(r.encode())
assert(!r.shops.act(r,1))
r.tick(12)
for(let i=0;i<6;i++)assert(r.shops.act(r,1))
for(let i=0;i<4;i++)assert(r.shops.act(r,0))
r.tick(14);assert(!r.shops.act(r,1))
r.tick(154);assert(r.shops.act(r,1))
r=new River();r.journey.trade=4;r.shops.auto=true;r.life.enabled=true
for(let d=0;d<32;d++){
 for(let i=0;i<180;i++){
   const last=r.shops.paidDay
   r.tick(1)
   for(const id of r.journey.hands)if(id)assert(!(r.shops.helpers&(1<<(id-1))))
   if(last!==r.shops.paidDay&&r.f.time>=8.2&&r.f.time<16)
     assert(!r.f.people.some(p=>r.journey.hands.includes(p.id+1)&&p.history.some(h=>h.day===r.f.day&&h.label.includes('南埠'))))
 }
 r=River.read(r.encode())
}
r=new River()
r.journey.trade=4;r.tick(95)
r=River.read(r.encode())
r.journey.hire(r.f);r.journey.pay(r.f)
assert.equal(r.journey.shifts.reduce((a,b)=>a+b),1)
r=new River()
for(let i=0;i<3;i++)r.works.build(r,0)
const w=r.works
w.timber=6
assert(!w.improve(r.f,0,1))
r.sale(200)
const cash=r.f.till
assert(w.improve(r.f,0,1))
assert.equal(r.f.till,cash-60)
assert.equal(w.timber,3)
r=River.read(r.encode())
assert(!r.works.improve(r.f,0,2))
assert.equal(r.works.arrival(),4)
r.tick(720)
assert(!r.works.improve(r.f,0,1))
assert(r.works.improve(r.f,0,2))
assert.equal(r.works.arrival(),0)
assert.deepEqual([0,1,0,1].map(i=>w.price(i)),[2,3,2,1])
w.branch[1]=w.branch[2]=1;w.dawn(2)
assert.deepEqual([0,1,0,1].map(i=>w.price(i)),[4,3,4,2])
const legacy=JSON.parse(r.encode())
for(const key of ['branch','nextDay','timber','retail'])delete legacy.meta.works[key]
assert.deepEqual(River.read(JSON.stringify(legacy)).works.branch,[0,0,0])
const totals=[]
for(const route of [1,2]){
 let s=new River()
 const dates=[]
 for(let day=1;day<=32;day++){
   for(let i=0;i<3;i++)for(let j=0;j<3;j++)s.works.build(s,i)
   for(let i=0;i<3;i++)if(s.works.improve(s.f,i,route))dates.push(day)
   s.deal.act(s.f,'浆单')
   s.tick(180)
   s=River.read(s.encode())
   assert.equal(s.f.total,s.f.people.reduce((a,p)=>a+p.cash,s.f.till))
 }
 assert.deepEqual(s.works.branch,[route,route,route])
 assert.deepEqual(dates,[6,10,14])
 assert.deepEqual(s.works.gains,route===1?[100,46,43]:[54,88,19])
 totals.push([s.f.till,s.f.total-s.f.till])
 console.log(route,'开工日',dates,'公账、四户余钱',totals.at(-1))
}
assert.deepEqual(totals,[[739,35],[462,69]])
assert(totals[0][0]>totals[1][0]&&totals[0][1]<totals[1][1])
console.log('600 taps, fire limits, reload, 32 days of shifts OK')
