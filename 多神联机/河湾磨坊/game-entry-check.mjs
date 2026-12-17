import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {riverKey} from './river.js'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const url=new URL('河湾磨坊.html',import.meta.url).href
try{
 for(const [width,height] of [[1190,760],[390,844]]){
  const p=await browser.newPage({viewport:{width,height}})
  const errors=[]
  p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
  p.setDefaultTimeout(9000)
  const click=id=>p.click('#'+id)
  const save=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),riverKey)
  const shot=async name=>{await p.waitForTimeout(650);await p.screenshot({path:'proof/'+name+width+'.png'})}
  await p.goto(url)
  await p.waitForSelector('#front')
  await shot('掌上文明开场')
  assert.equal(await save(),null)
  await click('continueGame')
  await p.waitForSelector('#skipDawn')
  await click('folkLake')
  await click('lakeTown')
  await click('skipDawn')
  await click('showTrade');await click('goShops')
  await click('tofuStreet');await p.getByText('豆腐作坊',{exact:true}).click()
  await click('shopAct');await click('shopAct')
  const before=await save()
  assert.equal(before.meta.shops.stage[1],2)
  assert.equal(p.url(),url)
  await p.reload()
  await shot('掌上文明续游')
  assert.match(await p.innerText('#continueGame'),/豆腐作坊/)
  await click('continueGame')
  await p.waitForSelector('#shopAct')
  assert.equal(await p.innerText('#shopAct'),'煮开')
  await click('shopBack');await click('showTrade');await click('workshop')
  await p.waitForSelector('body.in',{state:'attached'})
  await click('backLake');await click('chapterStart');await click('freePlay')
  await click('lakeTown')
  assert.equal((await save()).meta.shops.stage[1],2)
  assert.equal(p.url(),url)
  await p.goto(new URL('初入河湾.html',import.meta.url).href)
  await p.waitForSelector('#continueGame')
  assert.equal(p.url(),url)
  assert.match(await p.innerText('#continueGame'),/继续/)
  assert.equal((await save()).meta.shops.stage[1],2)
  assert.deepEqual(errors,[])
  console.log(width,'OK')
  await p.close()
 }
}finally{await browser.close()}
