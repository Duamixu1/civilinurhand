import {River,riverKey} from './river.js'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 for(const [width,height] of [[1190,760],[390,844]]){
   const p=await browser.newPage({viewport:{width,height}})
   p.setDefaultTimeout(8000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   const click=s=>p.click(s)
   const state=async()=>River.read(await p.evaluate(k=>localStorage.getItem(k),riverKey))
   await p.goto(new URL('河湾磨坊.html#folk',import.meta.url).href)
   await p.click('#skipDawn')
   await click('#audit');await click('#accounts button:last-child');await click('#beginLife')
   assert((await state()).life.enabled)
   await click('#accounts button:nth-child(2)');await click('#reserveLife')
   assert.equal((await state()).life.keep[0],1)
   const r=await state()
   r.tick(180*12)
   await p.addInitScript(([key,raw])=>localStorage.setItem(key,raw),[riverKey,r.encode()])
   const next=p
   await next.reload()
   await next.waitForTimeout(900)
   await next.screenshot({path:'proof/百工街'+width+'.png'})
   await next.click('#audit');await next.click('#accounts button:last-child')
   await next.click('[data-route="5"]')
   assert.equal((await state()).life.choice,5)
   await next.screenshot({path:'proof/四季商路'+width+'.png'})
   await next.click('#accounts button:nth-child(3)')
   assert.match(await next.textContent('#fairDetail'),/出师/)
   await next.screenshot({path:'proof/师徒家账'+width+'.png'})
   await click('#visitLife')
   await next.waitForTimeout(450)
   await next.screenshot({path:'proof/织锦铺'+width+'.png'})
   await click('#townView')
   await next.close()
   assert.deepEqual(errors,[])
   console.log(width,'UI passed')
 }
}finally{await browser.close()}
