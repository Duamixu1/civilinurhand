import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {River,riverKey} from './river.js'
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 for(const [day,time,i,name,width,height] of [
   [1,20.8,2,'石头送饭',1190,760],
   [2,25.4,3,'桂婆留饭',1190,760],
   [8,20.1,1,'阿绫织布',1190,760],
   [8,20.1,1,'阿绫织布',390,844],
   [8,23.9,0,'长根捎布',844,390]
 ]){
   const r=new River()
   r.tick(180*(day-1+time/32))
   const p=await b.newPage({viewport:{width,height}})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   await p.addInitScript(([key,save])=>localStorage.setItem(key,save),[riverKey,r.encode()])
   await p.goto(new URL('河湾磨坊.html#folk',import.meta.url).href)
   await p.click('#showPeople');await p.click('#portraits button:nth-child('+(i+1)+')',{timeout:7000})
   await p.waitForTimeout(500)
   await p.screenshot({path:'proof/'+name+width+'.png'})
   const words=await p.innerText('#voice')
   assert.ok(words.startsWith(name.slice(0,2)),words)
   console.log(name,width,words)
   assert.deepEqual(errors,[])
   await p.click('#audit')
   await p.click('#accounts button:first-child')
   assert.match(await p.innerText('#fairDetail'),/阿绫手艺钱/)
   await p.close()
 }
}finally{await b.close()}
