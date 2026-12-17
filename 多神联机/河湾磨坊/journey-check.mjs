import {River,riverKey} from './river.js'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const r=new River()
assert(!r.journey.choose(r,1))
const legacy=JSON.parse(r.encode())
delete legacy.meta.journey
assert.equal(River.read(JSON.stringify(legacy)).journey.help,'')
const passive=new River()
for(let i=0;i<3;i++)passive.works.build(passive,0)
passive.tick(180)
assert.equal(passive.journey.help,'')
r.f.assist(0)
r.deal.act(r.f,'浆单')
for(let i=0;i<3;i++)r.works.build(r,0)
r.tick(160)
assert(r.journey.marks(r).every(Boolean))
for(const id of [1,2]){
 let s=River.read(r.encode())
 const before=s.f.till
 assert(s.journey.choose(s,id))
 assert(!s.journey.choose(s,3-id))
 assert.equal(s.f.till,before-12)
 s.tick(20)
 for(let day=2;day<=5;day++){
   assert(s.deal.act(s.f,'浆单'))
   s.tick(150)
   s=River.read(s.encode())
   assert(!s.journey.choose(s,3-id))
   assert.equal(s.f.till+s.f.people.reduce((a,p)=>a+p.cash,0),s.f.total)
   if(id===2)assert.equal(s.f.people.flatMap(p=>p.history).filter(h=>h.label==='街坊会饭贴'&&h.day===day).length,1)
   console.log(id,day,s.deal.result,s.journey.last)
   s.tick(30)
 }
 assert.equal(id===2?s.journey.care:s.journey.trade,4)
 assert.equal(s.journey.level(id-1),3)
 const continued=River.read(s.encode())
 assert(s.journey.choose(s,3-id))
 assert.equal(s.journey.level(id-1),3)
 s=continued
 for(let day=6;day<=14;day++){
   s.tick(71)
   s=River.read(s.encode())
   if(day===6)assert.equal(s.journey.hands[id-1],3)
   s.tick(109)
   assert.equal(s.f.till+s.f.people.reduce((a,p)=>a+p.cash,0),s.f.total)
 }
 assert.deepEqual(s.journey.shifts.slice((id-1)*4,id*4),id===1?[1,2,4,4]:[1,3,2,5])
 assert.equal(s.journey.title(id-1,id===1?2:3),id===1?'理货师傅':'掌勺师傅')
 assert.equal(s.f.till,409)
}
// A bowl when supplies are short, a prepaid meal contribution otherwise.
for(const meals of [0,5]){
 const s=new River()
 s.journey.care=4
 s.tick(89)
 s.f.meals=meals
 s.f.milled=false
 s.tick(2)
 assert.equal(s.f.meals,meals||1)
 const gifts=s.f.people.flatMap(p=>p.history).filter(h=>h.label==='粥客留饭钱')
 assert.equal(gifts.length,meals?1:0)
 if(meals)assert.equal(gifts[0].amount,2)
}
const both=new River()
both.journey.trade=both.journey.care=4
both.tick(71)
assert.equal(both.journey.hands.filter(Boolean).length,1)
both.tick(20)
assert.equal(both.journey.shifts.reduce((a,b)=>a+b),1)
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 for(const width of [1190,390]){
   const p=await b.newPage({viewport:{width,height:width===390?844:760}})
   const errors=[]
   p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
   p.setDefaultTimeout(12000)
   if(width===390)await p.addInitScript(([k,v])=>{if(!localStorage.getItem(k))localStorage.setItem(k,v)},[riverKey,r.encode()])
   await p.goto(new URL(width===390?'河湾磨坊.html#folk':'河湾磨坊.html#lake',import.meta.url).href)
   if(width===1190){await p.click('#lakeTown');await p.click('#skipDawn')}
   await p.click('#journalOpen')
   await p.screenshot({path:'proof/河湾志'+width+'.png'})
   if(width===390){
     await p.click('#journal button:has-text("办街坊会")')
     await p.reload()
     await p.click('#journalOpen')
     assert.match(await p.innerText('#journal'),/明早开办/)
   }else{
     await p.click('#journal button:has-text("去帮忙")')
     await p.locator('.riverAid').first().click()
     await p.click('#journalOpen')
     assert.match(await p.innerText('#journal'),/1\/3/)
     await p.click('#journal button:has-text("看订单")')
     assert(await p.isVisible('#contracts'))
   }
   assert.deepEqual(errors,[])
   await p.close()
 }
}finally{await b.close()}
