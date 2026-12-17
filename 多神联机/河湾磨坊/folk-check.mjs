import {strict as assert} from 'node:assert'
import {createHash} from 'node:crypto'
import {Households} from './households.js'
import {pose} from './folk-motion.js'
import {wish,tale} from './folk-story.js'
{
 const f=new Households()
 f.advance(50)
 const before=f.people.map(p=>wish(f,p))
 assert.deepEqual(before,['修船还差 2 文','买织梭的钱齐了','买草鞋还差 7 文','置药炉还差 4 文'])
 assert.match(tale(f,f.people[2]),/再穿一天/)
 f.advance(7)
 assert.deepEqual(f.people.map(p=>wish(f,p)),before)
 f.advance(3)
 assert.equal(wish(f,f.people[1]),'买织梭 · 如愿了')
}
{
 const f=new Households()
 assert.equal(f.assist(1),false)
 assert.equal(f.assist(0),true)
 f.advance(8)
 assert.equal(f.assist(1,.5),false)
 assert.equal(f.assist(1,.5),true)
 assert.equal(f.guest.name,'桂婆')
 assert.equal(f.assist(1),false)
 f.advance(2)
 assert.equal(f.assist(2),true)
 f.advance(18)
 audit(f)
 assert.deepEqual(f.people.map(p=>p.cash),[26,15,8,8])
 assert.equal(f.meals,5)
 assert.equal(f.served,4)
 f.advance(4)
 assert.deepEqual(f.help,[0,0,0])
 assert.equal(f.prices[2],0)
 assert.match(f.notice,/歇招/)
 f.advance(10)
 assert.equal(f.assist(2),false)
}
function audit(t){
 assert.equal(t.till+t.people.reduce((s,p)=>s+p.cash,0),127)
 assert(t.till>=0&&t.beans>=0&&t.meals>=0)
 const workers=t.orders.filter(Boolean)
 assert.equal(new Set(workers).size,workers.length)
 for(const p of t.people){
   assert(p.cash>=0&&p.debt>=0)
   assert.equal(p.net+[22,14,3,8][p.id],p.cash)
   if(p.job>=0)assert.equal(t.orders[p.job],p)
 }
}
for(const fps of [15,30,60,90]){
 const t=new Households()
 for(let i=0;i<fps*32;i++){
   t.advance(1/fps)
   audit(t)
   for(const p of t.people){
     const pt=pose(p,t.time)
     assert(Number.isFinite(pt.x+pt.y+pt.z+pt.yaw))
   }
 }
 assert.equal(t.day,2)
 assert.deepEqual(t.people.map(p=>p.cash),[26,15,6,5])
}
{
 const t=new Households()
 t.advance(4);assert.deepEqual(t.people.map(p=>p.job),[2,1,0,-1])
 t.toggle();t.advance(9.99)
 assert.deepEqual(t.people.map(p=>p.cash),[22,14,3,8])
 t.advance(.01);assert.equal(t.people[0].cash,30)
 t.advance(2);assert.equal(t.people[1].cash,19)
 t.advance(16);assert.equal(t.prices[1],9)
 t.advance(4);assert.notEqual(t.orders[1].id,1)
}
for(let mode=0;mode<3;mode++){
 const t=new Households(),digest=createHash('sha256')
 const first=[],maxWait=[0,0,0,0]
 let competitions=0,noDock=0,maxIdle=0,minTill=127,daysOnCredit=0,missed=0
 if(mode===1)t.toggle()
 for(let day=1;day<=10000;day++){
   if(mode===2&&(day-1)%7===0)t.toggle()
   t.advance(4)
   audit(t)
   assert(t.contests.length)
   competitions+=t.contests.length
   if(!t.orders[2])noDock++
   for(const n of [4,6,2,2,7,3]){
     t.advance(n);audit(t)
     minTill=Math.min(minTill,t.till)
   }
   if(t.served!==4)missed++
   const summary=[t.day,t.till,t.beans,t.meals]
   for(const p of t.people){
     if(p.got&&!first[p.id])first[p.id]=day
     maxWait[p.id]=Math.max(maxWait[p.id],p.days)
     if(p.debt)daysOnCredit++
     maxIdle=Math.max(p.miss,maxIdle)
     assert.equal(p.paid,p.job>=0)
     assert.equal(p.history.filter(e=>e.day===day&&e.amount>0).length,p.paid?1:0)
     summary.push(p.job,p.cash,p.debt,p.got)
   }
   digest.update(summary.join(',')+'\n')
   t.advance(4)
 }
 assert.equal(missed,0);assert(maxIdle<=2&&noDock>0&&daysOnCredit>0)
 assert(t.people.every(p=>p.got>0&&p.meals===10000&&p.wins.every(x=>x>0)))
 const hash=digest.digest('hex')
 console.log(JSON.stringify({mode,days:10000,competitions,missed,maxIdle,noDock,daysOnCredit,minTill,first,maxWait,hash}))
 // Compare today's run with the Kotlin regression fixtures, not just the final balance.
 const {readFileSync}=await import('node:fs')
 assert(readFileSync('app/src/test/java/studio/duami/hewan/HouseholdsTest.kt','utf8').includes(hash))
}
