import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {River,riverKey} from './river.js'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 for(const [width,height,t,name] of [[1190,760,.83,'晨课递梭'],[390,844,21.45,'妹妹送饭'],[1190,760,21.45,'铺前晚饭']]){
   const p=await browser.newPage({viewport:{width,height}})
   p.setDefaultTimeout(8000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   const r=new River()
   r.life.enabled=true;r.tick(180*(4+t/32))
   await p.addInitScript(([key,raw])=>localStorage.setItem(key,raw),[riverKey,r.encode()])
   await p.goto(new URL('河湾磨坊.html#folk',import.meta.url).href)
   await p.click('#freeze')
   await p.click('#audit')
   await p.click('#accounts button:nth-child(2)')
   assert.match(await p.textContent('#fairDetail'),/等水稳/)
   await p.click('#accounts button:nth-child(3)')
   await p.click('#visitLife')
   await p.waitForTimeout(450)
   assert.match(await p.textContent('#voice'),t<2?/梭子|挂线/:/热饭|一道回去/)
   await p.screenshot({path:'proof/'+name+width+'.png'})
   if(t<2){
     await p.mouse.click(width*.568,height*.597)
     await p.waitForFunction(()=>document.querySelector('#wish').textContent.includes('已陪练'))
     const copy=River.read(await p.evaluate(k=>localStorage.getItem(k),riverKey))
     assert.equal(copy.life.practice[1],5)
     assert(!copy.life.teach(copy.f,1))
     copy.tick(180)
     assert.equal(copy.life.lessons[1],1)
     assert.equal(copy.life.income[1],0)
   }
   assert.deepEqual(errors,[])
   await p.close()
   console.log(name,'OK')
 }
}finally{await browser.close()}
