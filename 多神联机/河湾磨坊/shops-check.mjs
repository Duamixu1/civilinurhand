import assert from 'node:assert/strict'
import {River} from './river.js'
// Reading a destination must never pack, charge or consume a retail slot.
for(const i of [0,1]){
 const r=new River(),{f,shops:s,works:w,deal:d}=r
 s.stage[i]=i?5:3
 function preview(label){
   const before=r.encode()
   assert.equal(s.action(f,i),label)
   assert.equal(before,r.encode())
 }
 f.meals=0
 preview('留给街坊吃')
 assert(d.act(f,i?'腐单':'浆单'))
 preview(i?'装进茶馆的货篮':'装进桃娘的货篮')
 d.reserve=true
 preview('留给街坊吃')
 f.meals=5;d.held=d.qty
 w.stages[2]=3
 preview('存进临河仓')
 w.stocking=false
 preview('东街现卖 · '+(i?3:2)+'文')
 w.retail=3
 preview('卖尾货 · 1文')
 w.branch[2]=1
 preview('卖尾货 · 2文')
 const cash=f.till
 assert(s.act(r,i));assert.equal(f.till,cash+2);assert.equal(w.retail,4)
}
const make=(r,i)=>{for(let n=0;n<(i?5:3);n++)assert(r.shops.act(r,i))}
let r=new River()
const old=JSON.parse(r.encode());delete old.meta.shops
r=River.read(JSON.stringify(old))
assert(!r.shops.act(r,1,true))
make(r,1)
assert.equal(r.f.till,78)
r=River.read(r.encode())
assert(r.shops.ready(1))
assert(r.shops.act(r,1,true))
make(r,0);assert(r.shops.act(r,0,true))
r.tick(10)
assert.deepEqual(r.shops.dock,[1,1])
r.tick(10)
assert.deepEqual(r.shops.counter,[1,1])
assert.deepEqual(r.shops.sold,[0,0])
r=River.read(r.encode())
r.tick(25)
assert.deepEqual(r.shops.sold,[1,1])
assert.equal(r.shops.level,1)
r.tick(60)
assert.deepEqual(r.shops.sold,[1,1])
r=new River()
assert(r.deal.act(r.f,'腐单'))
make(r,1);r.shops.act(r,1)
assert.equal(r.deal.held,1)
assert.equal(r.f.meals,3)
r=new River()
r.f.beans=2
make(r,0);assert.equal(r.f.till,80);assert.equal(r.f.beans,1)
r.shops.act(r,0)
assert.equal(r.f.meals,4)
r.f.till=1;assert(!r.shops.act(r,0));assert.equal(r.shops.stage[0],0)
r=new River()
r.shops.dock[1]=2
make(r,1);assert(!r.shops.act(r,1,true))
assert(r.shops.ready(1))
r.shops.dock[1]=3
assert.throws(()=>River.read(r.encode()))
r=new River();r.shops.auto=true
for(let day=0;day<6;day++){r.tick(180);r=River.read(r.encode())}
assert.equal(r.shops.level,2);assert.equal(r.shops.price(0),6)
console.log('shops checks OK, automatic sales after 6 days',r.shops.sold)
