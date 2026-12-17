import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {River,riverKey} from './river.js'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 for(const [width,height,b] of [[1190,760,1],[390,844,2],[844,390,1]]){
   const p=await browser.newPage({viewport:{width,height}}),errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.setDefaultTimeout(12000)
   const r=new River()
   for(let j=0;j<3;j++)r.works.build(r,0)
   r.tick(9*180)
   if(width===1190)for(let i=1;i<=2;i++)for(let step=0;step<3;step++)assert(r.works.build(r,i))
   await p.addInitScript(([k,v])=>{if(!localStorage.getItem(k))localStorage.setItem(k,v)},[riverKey,r.encode()])
   const read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),riverKey)
   await p.goto(new URL('河湾磨坊.html#folk',import.meta.url).href)
   await p.click('#showTrade');await p.click('#worksOpen')
   if(width===1190){
     for(let i=2;i>=0;i--){
       await p.locator('#workTabs button').nth(i).click()
       await p.click('#improve')
       for(let j=0;j<2;j++){
         await p.locator('#paths .sample').nth(j).click()
         await p.waitForTimeout(250)
         const name=r.works.paths[i*2+j]
         assert((await p.innerText('#paths')).includes('就建'+name))
         await p.screenshot({path:'proof/试摆'+name+'.png'})
       }
       await p.getByText('暂且不建').click()
       assert.deepEqual((await read()).meta.works.branch,[0,0,0])
     }
   }
   await p.click('#improve')
   await p.locator('#paths button').nth(b-1).click()
   assert.equal((await read()).meta.works.branch[0],0)
   await p.getByText('暂且不建').click()
   assert.equal((await read()).meta.works.timber,3)
   await p.click('#improve')
   await p.locator('#paths button').nth(b-1).click()
   await p.waitForTimeout(250)
   await p.screenshot({path:'proof/试摆'+width+'.png'})
   const before=await read()
   await p.getByText(/就建/).click()
   const after=await read()
   assert.equal(after.meta.works.branch[0],b)
   assert.equal(after.meta.works.timber,0)
   assert.equal(before.town.till-after.town.till,60)
   await p.reload()
   await p.click('#showTrade');await p.click('#worksOpen')
   await p.waitForTimeout(550)
   await p.screenshot({path:'proof/河湾改建'+width+'.png'})
   await p.click('#improve')
   assert.match(await p.innerText('#paths'),/木匠第14日回来/)
   assert.deepEqual(errors,[])
   console.log('改建、扣款、读档、工期',width,'OK')
   await p.close()
 }
}finally{await browser.close()}
