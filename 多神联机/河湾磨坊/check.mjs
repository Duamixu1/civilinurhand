import {chromium} from 'playwright'
import {PNG} from 'pngjs'
import {strict as check} from 'node:assert'
import {Mill} from './play.js'
import fs from 'node:fs'
fs.mkdirSync('proof',{recursive:true})
const g=new Mill()
function until(cond){for(let n=0;n<2000;n++){if(cond())return;g.tick(.035)}throw Error(g.phase)}
until(()=>g.phase==='wait');g.palm=true;until(()=>g.phase==='cross')
g.palm=false;until(()=>g.phase==='sit');until(()=>g.phase==='arch');until(()=>g.delivered===1)
g.lay();until(()=>g.phase==='cross');g.remove();check(g.pending);until(()=>!g.bridge);check.equal(g.phase,'end')
const batch=new Mill()
for(let i=0;i<120;i++){batch.push(4);batch.tick(.03)}
check.equal(batch.cups,1)
check.equal(batch.stock,0)
const stopped=batch.angle
for(let i=0;i<50;i++){batch.push(4);batch.tick(.03)}
check.equal(batch.angle,stopped)
batch.lay()
for(let i=0;i<480;i++){batch.push(4);batch.tick(.03)}
check.equal(batch.delivered,1)
check.equal(batch.cups,3)
const market=new Mill()
market.lay()
const q=market.market
let lastRoute=-1
for(let n=0;n<6000;n++){
  if(n%31===0)q.choose(n%2)
  market.push(.3);market.tick(.03)
  if(q.loaded){if(lastRoute>=0)check.equal(q.to,lastRoute);lastRoute=q.to}
  else lastRoute=-1
  if(n%14===0)q.help(n%3?0:1)
  check.equal(q.sent,Number(q.loaded)+q.waiting[0]+q.waiting[1]+q.done[0]+q.done[1])
  check(q.sent<=market.cups)
}
check(q.done.every(n=>n>0))
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 for(const [w,h] of [[1280,800],[390,844]]){
  const page=await browser.newPage({viewport:{width:w,height:h}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(new URL('./河湾磨坊.html',import.meta.url).href)
  await page.waitForSelector('#build svg',{timeout:5000,state:'attached'})
  async function snap(name){
    await page.waitForTimeout(600)
    const p=PNG.sync.read(await page.screenshot({path:'proof/'+name+w+'.png'}))
    let colors=new Set()
    for(let i=4*w*(h*.3|0);i<4*w*h*.7;i+=124)colors.add(p.data.readUInt32LE(i))
    check(colors.size>120);console.log(w,name,colors.size)
    return p.data
  }
  const one=await snap('全镇')
  const two=await snap('走动')
  check(!one.equals(two))
  await page.click('#east')
  if(w===1280){
    async function streetClick(x,y,next){
      await page.mouse.click(x,y)
      await page.waitForFunction(id=>document.getElementById(id).getAttribute('aria-pressed')==='true',next,{timeout:3000})
    }
    await streetClick(752,332,'tofu')
    await streetClick(507,269,'tea')
    await streetClick(1121,341,'tea')
    await streetClick(861,394,'tofu')
    await page.mouse.move(507,269)
    await page.mouse.down()
    await page.mouse.move(545,302,{steps:5})
    await page.mouse.up()
    check.equal(await page.getAttribute('#tofu','aria-pressed'),'true')
    await page.click('#home')
  }
  await page.click('#tofu')
  await snap('东街')
  check.equal(await page.getAttribute('#tofu','aria-pressed'),'true')
  await page.click('#river')
  await snap('河湾')
  if(w===1280){
    await page.mouse.move(599,496)
    await page.mouse.down()
    await page.mouse.move(730,483,{steps:15})
    await page.mouse.up()
    check.equal(await page.innerText('#build'),'拆桥')
  }else await page.click('#build')
  await snap('桥');await page.click('#enter')
  await snap('磨坊');await page.locator('#palm').hover();await page.mouse.down()
  await page.waitForTimeout(3900);await page.mouse.up();console.log(await page.innerText('#story'))
  await page.click('#enter');await page.waitForTimeout(550);check.equal(await page.innerText('#build'),'拆桥')
  await page.click('#east')
  await page.waitForSelector('#help:visible',{timeout:22000})
  check.equal(await page.innerText('#help'),'压板')
  await snap('卸货')
  await page.click('#help');await page.click('#help')
  if(await page.locator('#help').isVisible())await page.click('#help')
  await page.waitForFunction(()=>document.getElementById('market').textContent.includes('豆腐 1 份'),null,{timeout:16000})
  await snap('出餐')
  check.deepEqual(errors,[])
  await page.close()
 }
}finally{await browser.close()}
