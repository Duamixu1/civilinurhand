import {River,riverKey} from './river.js'
import {today} from './today.js'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'

function dayTwo(cargo){
 const r=new River()
 r.story.begin()
 r.tick(36);r.f.assist(0);r.tick(30)
 if(cargo)r.f.assist(2)
 r.tick(115)
 return River.read(r.encode())
}
assert.match(dayTwo(false).journey.yesterday,/还差 1 文/)
const r=dayTwo(true)
assert.match(r.journey.yesterday,/补好了船/)
const old=JSON.parse(r.encode())
delete old.meta.journey.notes;delete old.meta.journey.yesterday
assert.equal(River.read(JSON.stringify(old)).journey.yesterday,'')
assert.equal(today(r).to,'order')
r.deal.act(r.f,'腐单')
assert.equal(today(r).to,'shop')
r.deal.fast=true
while(r.deal.loading)r.deal.pack(r.f,1)
r.tick(14)
assert.match(r.journey.notes,/准时送达/)
assert.equal(today(r).to,'site')
for(let n=0;n<3;n++)assert(r.works.build(r,0))
r.tick(166)
assert.equal(today(r).to,'council')
assert(r.journey.choose(r,2))
for(let day=0;day<30;day++){
 const before=r.encode()
 assert(today(r).label)
 assert.equal(before,r.encode())
 r.tick(180)
}
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 for(const width of [1190,390]){
   const p=await browser.newPage({viewport:{width,height:width===390?844:760}})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.setDefaultTimeout(6500)
   await p.addInitScript(([key,save])=>{if(!localStorage.getItem(key))localStorage.setItem(key,save)},[riverKey,dayTwo(true).encode()])
   await p.goto(new URL('河湾磨坊.html',import.meta.url).href)
   const click=id=>p.click('#'+id)
   await click('continueGame');await click('guestBye');await click('dayOpen')
   assert.match(await p.innerText('#dayBook'),/补好了船/)
   await click('dayGo');await p.click('[data-i="1"].choice');await click('signOrder')
   await click('dayOpen')
   assert.match(await p.innerText('#dayGo'),/豆腐/)
   await p.waitForTimeout(400)
   await p.screenshot({path:'proof/今日'+width+'.png'})
   await click('dayGo')
   await click('shopAct')
   await p.reload();await click('continueGame')
   for(let i=0;i<4;i++)await click('shopAct')
   assert.match(await p.textContent('#shopTitle'),/桂婆装单/)
   await click('shopAct');await click('shopBack');await click('dayOpen')
   assert.match(await p.innerText('#dayBook'),/装进茶馆/)
   assert.deepEqual(errors,[])
   await p.close()
 }
}finally{await browser.close()}
console.log('today OK')
