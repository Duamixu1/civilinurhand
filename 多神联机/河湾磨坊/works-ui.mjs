import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {River,riverKey} from './river.js'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 for(const [width,height] of [[1190,760],[390,844],[844,390]]){
   const p=await browser.newPage({viewport:{width,height}}),errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   const r=new River()
   r.tick(180*5+30)
   await p.addInitScript(([k,v])=>{if(!localStorage.getItem(k))localStorage.setItem(k,v)},[riverKey,r.encode()])
   const read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),riverKey)
   await p.goto(new URL('河湾磨坊.html#folk',import.meta.url).href)
   await p.click('#showTrade');await p.click('#worksOpen',{timeout:10000})
   const before=await read()
   for(let i=0;i<3;i++){
     await p.click('#workTabs button:nth-child('+(i+1)+')')
     for(let j=0;j<3;j++){
       if(j===1)await p.mouse.click(width/2,height/2)
       else await p.click('#placeWork',{timeout:5000})
       await p.waitForTimeout(400)
       assert.equal((await read()).meta.works.stages[i],j+1,[width,i,j,errors].join(':'))
       if(!i&&!j&&width===1190){
         await p.reload();await p.click('#showTrade');await p.click('#worksOpen')
         assert.match(await p.innerText('#placeWork'),/铺板/)
       }
     }
     if(width===1190||i===2)await p.screenshot({path:'proof/营造'+i+'-'+width+'.png'})
   }
   await p.click('#placeWork')
   const after=await read()
   assert.equal(after.meta.works.stocking,false)
   assert.equal(before.town.till-after.town.till,102)
   await p.click('#watchWork')
   await p.waitForFunction(({k,t})=>JSON.parse(localStorage.getItem(k)).mill.time>t,{k:riverKey,t:after.mill.time},{timeout:9000})
   assert.match(await p.innerText('#workNote'),/临河仓配单/)
   await p.click('#watchWork')
   await p.click('#closeWorks')
   await p.reload()
   await p.waitForSelector('#showTrade')
   assert.deepEqual((await read()).meta.works.stages,[3,3,3])
   assert.deepEqual(errors,[])
   console.log('works UI OK',width)
   await p.close()
 }
}finally{await browser.close()}
