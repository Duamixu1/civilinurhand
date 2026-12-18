import {River,riverKey} from './river.js'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
function start(){
 const r=new River()
 r.story.begin()
 return r
}
for(let route=0;route<3;route++){
 let r=start()
 r.tick(36)
 if(route)r.f.assist(0)
 r=River.read(r.encode())
 r.tick(30)
 if(route===2)r.f.assist(2)
 r.tick(99)
 assert.equal(r.f.people[0].cash,[26,29,0][route])
 assert.equal(r.f.people[0].got,Number(route===2))
 assert.equal(r.story.visits[0],route)
 r=River.read(r.encode());r.tick(16)
 assert.equal(r.story.stage(r.f),4)
 assert.equal(r.story.line(r.f).includes('一滴水'),route===2)
 r.life.enabled=true
 r.tick(40*180)
 assert(r.story.dates.every(Boolean))
 assert.deepEqual(River.read(r.encode()).story,r.story)
}
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 for(const width of [1190,390]){
   const p=await b.newPage({viewport:{width,height:width===390?844:760}})
   p.setDefaultTimeout(15000)
   const errors=[]
   p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
   const url=new URL('河湾磨坊.html#folk',import.meta.url).href
   await p.goto(url)
   await p.waitForSelector('#skipDawn')
   assert(!await p.isVisible('#audit')&&!await p.isVisible('#portraits'))
   await p.screenshot({path:'proof/初入河湾'+width+'.png'})
   const load=async r=>{
     await p.evaluate(([k,v])=>sessionStorage.setItem(k,v),[riverKey,r.encode()])
     await p.reload()
     if(r.shrine.pending>=0){await p.click('#guestBye');r.shrine.waiting[r.shrine.pending]=0}
     await p.waitForSelector('#fairClock')
     await p.waitForTimeout(420)
   }
   await p.addInitScript(key=>{if(decodeURI(location.pathname).endsWith('河湾磨坊.html')&&sessionStorage.getItem(key))localStorage.setItem(key,sessionStorage.getItem(key))},riverKey)
   let r=start()
   r.tick(34);await load(r)
   await p.locator('.riverAid').nth(0).click()
   await p.click('#showPeople');await p.waitForSelector('#portraits')
   await p.waitForTimeout(800)
   await p.screenshot({path:'proof/捎豆过桥'+width+'.png'})
   r=River.read(await p.evaluate(k=>localStorage.getItem(k),riverKey))
   assert.equal(r.story.visits[0],1)
   r.tick(30);await load(r)
   await p.locator('.riverAid').nth(2).click()
   r=River.read(await p.evaluate(k=>localStorage.getItem(k),riverKey))
   assert.equal(r.story.visits[0],2)
   r.tick(101);await load(r)
   await p.click('#showTrade')
   assert(await p.isVisible('#audit')&&await p.isVisible('#orderBook')&&!await p.isVisible('#worksOpen'))
   await p.click('#audit');await p.click('#accounts button:nth-child(2)')
   assert.match(await p.innerText('#fairDetail'),/捎豆三文/)
   await p.screenshot({path:'proof/长根的愿望'+width+'.png'})
   await p.click('#closeBook')
   r.tick(19);await load(r)
   await p.click('#showPeople')
   await p.locator('#portraits button').first().click()
   await p.waitForTimeout(350)
   await p.screenshot({path:'proof/长根下水'+width+'.png'})
   await p.click('#showTrade')
   assert(await p.isVisible('#worksOpen'))
   assert.deepEqual(errors,[])
   await p.click('#freeze')
   await p.waitForFunction(()=>document.querySelector('#freeze').textContent==='继续')
   const original=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).town.day,riverKey)
   await p.reload()
   await p.waitForSelector('#audit')
   assert.equal(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).town.day,riverKey),original)
   await p.close()
 }
}finally{await b.close()}
