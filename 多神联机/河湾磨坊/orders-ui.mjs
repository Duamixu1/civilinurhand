import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {riverKey} from './river.js'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const errors=[]
try{
 for(const [width,height] of [[1190,760],[390,844],[844,390]]){
   const p=await browser.newPage({viewport:{width,height}})
   p.on('pageerror',err=>errors.push(err.message))
   const data=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),riverKey)
   await p.goto(new URL('河湾磨坊.html#folk',import.meta.url).href)
   await p.click('#skipDawn')
   await p.click('#showTrade');await p.click('#orderBook')
   const a=await data()
   await p.click('[data-i="1"]')
   await p.click('#freight')
   await p.click('#foodPolicy')
   assert.match(await p.innerText('#contracts'),/赶不上船/)
   await p.click('#supply')
   await p.click('#contracts summary')
   assert.match(await p.innerText('#contracts'),/准时收 13 文/)
   await p.click('#supply')
   await p.click('#foodPolicy')
   await p.click('#contracts summary')
   assert.equal((await data()).town.time,a.town.time)
   assert.match(await p.innerText('#contracts'),/准时收 17 文/)
   await p.click('#contracts summary')
   await p.screenshot({path:'proof/河湾商帖'+width+'.png'})
   await p.click('#signOrder')
   await p.reload()
   await p.click('#showTrade');await p.click('#orderBook')
   const b=await data()
   assert.equal(b.meta.deal.item,1)
   assert.equal(b.meta.deal.fast,true)
   assert.equal(await p.locator('#signOrder').count(),0)
   await p.click('#closeOrder')
   if(width===1190){
     for(let j=0;j<3;j++)await p.click('#fairSpeed')
     await p.waitForFunction(()=>document.querySelector('#orderBook').textContent==='在途',null,{timeout:60000})
     await p.click('#showTrade');await p.click('#orderBook')
     await p.screenshot({path:'proof/豆腐在途.png'})
     await p.click('#closeOrder')
     await p.waitForFunction(()=>document.querySelector('#orderBook').textContent==='订单')
     await p.click('#showTrade');await p.click('#orderBook')
     assert.match(await p.innerText('#contracts'),/实收17文/)
     await p.screenshot({path:'proof/首笔回款.png'})
   }
   await p.close()
   console.log('orders OK',width)
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
