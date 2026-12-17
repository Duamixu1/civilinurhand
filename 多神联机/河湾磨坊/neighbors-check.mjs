import {River} from './river.js'
import assert from 'node:assert/strict'

const r=new River()
r.tick(113)
assert.equal(r.neighbors.cook,1)
assert.equal(r.neighbors.carried,0)
const reload=River.read(r.encode())
r.tick(12);reload.tick(12)
assert.deepEqual(JSON.parse(r.encode()),JSON.parse(reload.encode()))
assert.equal(r.neighbors.carried,1)
assert.equal(r.neighbors.cloth,2)
assert.equal(r.favors[6],1)
r.tick(55)
assert.equal(r.f.people[1].goal,'置织机')
assert.equal(r.f.people[1].cost,20)
const legacy=JSON.parse(r.encode())
delete legacy.meta.neighbors
legacy.town.people[1].goal='添丝线'
assert.equal(River.read(JSON.stringify(legacy)).f.people[1].goal,'置织机')
r.tick(141)
assert.equal(r.neighbors.guest,2)
assert.equal(r.f.people[2].history[0].label,'桂婆请饭')
assert.equal(r.f.people[3].history[0].label,'晚饭')
assert(r.f.people[3].history.some(x=>x.label==='请石头吃饭'&&x.amount===-3))
r.tick(39+180*5)
assert.equal(r.neighbors.loomDay,7)
assert.equal(r.f.people[1].goal,'添丝线')
r.tick(180)
assert.equal(r.neighbors.voyages,1)
assert(r.f.people[0].history.some(x=>x.label==='捎布过河'))
const poor=new River()
poor.f.people[3].cash=5
poor.neighbors.invite(poor)
assert.equal(poor.neighbors.guest,-1)
const empty=new River()
empty.f.meals=0
empty.neighbors.invite(empty)
assert.equal(empty.neighbors.guest,-1)
// Cross-platform checkpoints also asserted in SideJobsTest.kt.
const outcomes={
 normal:[7,296,39,15,22,1004,13,13,5,2],
 rush:[5,199,25,25,29,885,14,22,1,4],
 trade:[7,333,44,11,16,1042,23,4,1,2]
}
for(const mode of Object.keys(outcomes)){
 let s=new River()
 if(mode==='rush')s.f.toggle()
 for(let day=0;day<60;day++){
   if(mode==='trade')s.deal.act(s.f,day%2?'浆单':'腐单')
   s.tick(180)
   s=River.read(s.encode())
   assert(s.f.people.every(p=>p.cash>=0&&p.debt>=0))
   assert.equal(s.f.total,s.f.till+s.f.people.reduce((a,p)=>a+p.cash,0))
 }
 const n=s.neighbors
 assert.deepEqual([n.loomDay,n.cloth,n.voyages,n.carried,n.treats,s.f.till,...s.f.people.map(p=>p.cash)],outcomes[mode])
 console.log(mode,'60 days OK')
}
