import {River} from './river.js'
import assert from 'node:assert/strict'

// First day, same workers and harbour schedules. Reload during packing, sailing and settlement.
const expected=[9,4,6,6,9,0,17,0,6,6,3,3,16,5,13,13]
for(let j=0;j<16;j++){
 let r=new River()
 if(j&8)r.deal.act(r.f,'托买')
 if(j&2)r.deal.act(r.f,'改船')
 if(j&1)r.deal.act(r.f,'留饭')
 const before=r.encode()
 const estimate=r.forecast(j&4?1:0)
 assert.equal(r.encode(),before)
 const cmd=j&4?'腐单':'浆单'
 assert.ok(r.deal.act(r.f,cmd))
 assert.ok(!r.deal.act(r.f,cmd))
 let sailing=false
 for(let s=0;s<173;s++){
   r.tick(1)
   const d=r.deal
   if(d.open&&!d.packing){
     sailing=true
     assert.equal(d.earnings,0-d.paid)
     assert.ok(!d.act(r.f,'改船'))
   }
   if(s%7===0||d.depart>=s)r=River.read(r.encode())
   assert.equal(r.f.till+r.f.people.reduce((a,p)=>a+p.cash,0),r.f.total)
 }
 assert.equal(sailing,expected[j]>0)
 assert.equal(r.deal.net,expected[j])
 assert.equal(r.deal.earnings,expected[j])
 assert.ok(estimate.includes('收 '+expected[j]+' 文 · '+r.f.served+' 人吃饭'))
 r.tick(7)
 assert.equal(r.deal.item,-1)
 assert.equal(r.deal.pressure[j&4?1:0],sailing?-1:1)
}
const r=new River()
r.tick(95)
assert.ok(!r.deal.act(r.f,'浆单'))
const old=JSON.parse(r.encode());delete old.meta.deal
assert.equal(River.read(JSON.stringify(old)).deal.item,-1)
console.log('16 order paths, quotes, forecast, cash, expiry and legacy save OK')
