import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {River,riverKey} from './river.js'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 for(const [width,height,visit] of [[1190,760,true],[1190,760,false],[390,844,false]]){
   const p=await browser.newPage({viewport:{width,height},hasTouch:width<500})
   p.setDefaultTimeout(8000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   const r=new River()
   r.life.enabled=true;r.tick(visit?14*180+4:16*180+26)
   await p.addInitScript(([key,raw])=>localStorage.setItem(key,raw),[riverKey,r.encode()])
   await p.goto(new URL('河湾磨坊.html#folk',import.meta.url).href)
   await p.click('#freeze')
   await p.click('#audit')
   await p.click('#accounts button:nth-child(3)')
   assert.match(await p.textContent('#fairDetail'),/日自立/)
   await p.click('#visitLife')
   await p.waitForTimeout(450)
   await p.screenshot({path:'proof/'+(visit?'回访':'独立摆摊')+width+'.png'})
   if(visit)assert.match(await p.textContent('#voice'),/师父|好手艺/)
   else{
     assert.match(await p.textContent('#wish'),/合卖/)
     if(width<500)await p.touchscreen.tap(width*.78,height*.58)
     else await p.mouse.click(width*.62,height*.625)
     await p.waitForTimeout(1500)
     assert.match(await p.textContent('#voice'),/迎客/)
     const copy=River.read(await p.evaluate(k=>localStorage.getItem(k),riverKey))
     assert.equal(copy.life.teamed[1],17)
     await p.screenshot({path:'proof/师徒合卖'+width+'.png'})
   }
   assert.deepEqual(errors,[])
   await p.close()
   console.log(width,visit?'visit':'join','OK')
 }
}finally{await browser.close()}
