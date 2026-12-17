import {chromium} from 'playwright'
import {strict as assert} from 'node:assert'
import {mkdirSync} from 'node:fs'
mkdirSync('proof',{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 for(const [width,height,kind] of [[1190,760,'both'],[390,844,'miss'],[1024,720,'boat'],[844,390,'raise']]){
   const p=await browser.newPage({viewport:{width,height}})
   p.setDefaultTimeout(65000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   const snap=async name=>p.screenshot({path:'proof/差一文-'+name+width+'.png'})
   const ready=async q=>p.waitForSelector(q,{state:'attached'})
   await p.goto(new URL(kind==='raise'?'河湾磨坊.html#lake':'河湾磨坊.html#morning',import.meta.url).href)
   if(kind==='raise'){
     await p.click('#chapterStart')
     await p.click('#wage')
   }
   await p.waitForSelector('#opening')
   await snap('开市')
   await p.click('#begin')
   if(kind!=='miss')await p.click('#build')
   if(kind==='both'){
     await p.click('#wallet')
     const time=await p.innerText('#countdown')
     await p.waitForTimeout(1100)
     assert.equal(await p.innerText('#countdown'),time)
     await p.click('#resume')
     await snap('过桥')
   }
   await p.click('#speed')
   await p.click('#speed')
   if(kind==='both'){
     await p.click('#follow')
     await p.waitForFunction(()=>document.querySelector('#tag').textContent==='等船')
     await snap('等船')
     await p.click('#enter')
     await ready('body.in')
     await p.waitForSelector('body:not(.changing) #palm')
     await p.locator('#palm').hover()
     await p.mouse.down()
     await p.waitForFunction(()=>document.querySelector('#bowls').textContent.startsWith('2'),null,{timeout:20000})
     await p.mouse.up()
     await snap('推磨')
   }
   await p.waitForSelector('#outcome')
   await p.waitForTimeout(1800)
   await snap('收摊')
   const receipt=await p.innerText('#outcome')
   console.log(kind,receipt)
   assert(receipt.includes({both:'船补好了，浆也齐了',miss:'还差一文',boat:'船补好了，浆晚了',raise:'船补好了，浆也齐了'}[kind]))
   assert(receipt.includes({both:'32 文',miss:'29 文',boat:'32 文',raise:'33 文'}[kind]))
   await p.click('#replay')
   await p.click('#begin')
   assert.match(await p.innerText('#balance'),/^22/)
   await p.click('#reset')
   await p.click('#again')
   await p.click('#freePlay')
   await p.waitForSelector('#showPlaces')
   if(kind==='both'){
     await p.click('#showPlaces')
     await p.click('#go0')
     await p.click('#build')
     await p.click('#backLake')
     await p.click('#chapterStart')
     await p.click('#freePlay')
     await p.click('#showPlaces')
     await p.click('#go0')
     await p.waitForSelector('#build')
     assert.equal(await p.innerText('#build'),'拆桥')
   }
   assert.deepEqual(errors,[])
   await p.close()
 }
}finally{await browser.close()}
