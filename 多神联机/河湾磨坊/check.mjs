import {chromium} from 'playwright'
import {PNG} from 'pngjs'
import {strict as check} from 'node:assert'
import {LakeDay,LakeClock} from './lake-story.mjs'
import {Mill} from './play.js'
import fs from 'node:fs'
fs.mkdirSync('proof',{recursive:true})
const regions=JSON.parse(fs.readFileSync('app/src/main/assets/west-lake.json'))
const locations=regions.flatMap(a=>a.sites)
check.equal(regions.length,8)
check.equal(locations.length,58)
check.deepEqual(locations.filter(p=>p.length===4).map(p=>p[3]).sort(),[0,1,2,3,4,5,6,7])
for(const [delivery,family] of [[13,0],[36,1],[62,-1]]){
  check.equal(new LakeDay(1,undefined,delivery).at(150).family,family)
}
let day=new LakeDay()
check.equal(day.at(16).last.shop,1)
check.equal(day.at(35).stock[0],0)
check.equal(day.at(36).stock[0],4)
check.deepEqual(day.at(150).purse,[9,4,6])
check.equal(day.tomorrow().at(8).last.shop,2)
for(let i=0;i<16;i++){
  for(let s=0;s<180;s++){
    const r=day.at(s)
    check(r.stock.every(n=>n>=0))
    const sum=a=>a.reduce((x,y)=>x+y,0)
    check.equal(sum(r.stock)+sum(r.sold),sum(day.opening)+(r.delivered?8:sum(r.early)))
  }
  if(i<4)check.equal(day.at(150).family,[1,0,-1,2][i])
  day=day.tomorrow()
}
const ledger=new LakeClock()
const early=ledger.tick(19,0)
ledger.seek(3,true)
for(let i=0;i<20;i++)check.equal(ledger.tick(1,3).purse[1],4)
ledger.seek(1,true)
check.match(ledger.tick(1,1).line,/米糕/)
ledger.seek(0)
check.deepEqual(ledger.tick(0,0),early)
check.equal(ledger.tick(161,0).stock[2],1)
const mem=new LakeClock()
mem.tick(-.4,0)
check.equal(mem.live,0)
mem.tick(179,0);mem.tick(140,0)
check.equal(mem.frame.tea,1)
const real=mem.frame
mem.seek(3);mem.seek(1,true);mem.seek(3);mem.tick(15,3)
check.equal(mem.frame.tea,0)
const resumed=new LakeClock()
check.deepEqual(resumed.restore(mem.snapshot(3,4)),{mode:3,stop:4})
check.deepEqual(resumed.tick(0,3),mem.frame)
check.throws(()=>resumed.restore('L1|0|bad|0|-1|0|'))
resumed.seek(0)
check.deepEqual(resumed.tick(0,0),real)
let learned=new LakeDay()
for(let i=0;i<5;i++)learned=learned.tomorrow()
check.deepEqual(learned.at(0).early,[0,1,0])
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
const port=new Mill().harbor
port.help(1)
let last=-1
for(let n=0;n<12000;n++){
 if(n%23===0)port.boat()
 if(n>400&&n%41===0)port.prefer(n%2)
 if(n%13===0)port.help(n<400?1:n%2)
 port.tick(.03)
 if(port.going){
   if(port.trips===1&&port.steps<30)check.equal(port.target,1)
   if(last>=0)check.equal(port.target,last)
   last=port.target
 }else last=-1
 for(let i=0;i<2;i++)check.equal(port.trips,port.stock[i]+Number(port.going&&port.target===i)+port.waiting[i]+port.done[i])
}
check(port.done.every(n=>n>10))
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 for(const [w,h] of [[1280,800],[390,844]]){
  const page=await browser.newPage({viewport:{width:w,height:h}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(new URL('./河湾磨坊.html#lake',import.meta.url).href)
  await page.waitForSelector('#build svg',{timeout:5000,state:'attached'})
  async function snap(name){
    await page.waitForTimeout(600)
    const p=PNG.sync.read(await page.screenshot({path:'proof/'+name+w+'.png'}))
    let colors=new Set()
    for(let i=4*w*(h*.3|0);i<4*w*h*.7;i+=124)colors.add(p.data.readUInt32LE(i))
    check(colors.size>120);console.log(w,name,colors.size)
    return p.data
  }
  const lake=await snap('西湖')
  for(const label of ['晨雾','夕照','灯火','白昼','自动']){
    await page.click('#lakeHour')
    check.equal(await page.innerText('#lakeHour'),label)
  }
  for(const [title,light] of [['清波早市','晨雾'],['南埠接货','白昼'],['日暮收摊','夕照'],['酒楼夜宴','灯火'],['孤山茶叙','灯火']]){
    await page.click('#streetTour')
    check.equal(await page.innerText('#locale'),title)
    if(title==='酒楼夜宴')await page.getByText(/第1日.*青嫂带孩子/).waitFor({state:'visible'})
    check.equal(await page.innerText('#lakeHour'),light)
    const bounds=await page.locator('#mapbar').boundingBox()
    check(bounds.x>=0&&bounds.x+bounds.width<=w,'street tour toolbar fits')
  }
  await page.click('#lakeHour')
  await page.click('#lakeHour')
  await page.click('#lakeTools')
  await page.click('#centerLake')
  await page.click('#showPins')
  await snap('八区')
  await page.click('#showPins')
  await page.click('#sail')
  await snap('泛舟')
  await page.click('#sail')
  await page.mouse.move(w/2,h/2)
  await page.mouse.down()
  await page.mouse.move(w/2+76,h/2+51,{steps:4})
  await page.mouse.up()
  await page.click('#closer')
  check(!lake.equals(await snap('移近')))
  await page.click('#centerLake')
  async function district(i){
    await page.click('#regions')
    await page.click('#place'+i)
    check.equal(await page.innerText('h1'),regions[i].name)
    await page.click('#districtList')
    check.equal(await page.locator('#places button').count(),regions[i].sites.length)
  }
  for(const i of [1,2,3,4,5,6]){
    await district(i)
    await page.click('#place0')
    check((await page.innerText('#locale')).includes(regions[i].sites[0][0]))
    await page.click('#regions')
  }
  await district(7)
  await page.click('#districtList')
  await snap('葛岭')
  await page.click('#districtList')
  await page.click('#place7')
  await page.waitForSelector('body.in',{state:'attached'})
  await page.click('#backLake')
  await page.waitForSelector('body.onLake',{state:'attached'})
  check.equal(await page.innerText('h1'),regions[7].name)
  await page.click('#regions')
  await district(0)
  await page.click('#place6')
  await page.waitForSelector('body.east',{state:'attached'})
  check.equal(await page.innerText('h1'),'豆腐铺')
  await snap('豆腐铺')
  await page.click('#backLake')
  await page.waitForSelector('body.onLake',{state:'attached'})
  for(const id of [0,2,4,5,6,7,8]){
    await page.click('#showPlaces')
    await page.click('#go'+(id===8?'Town':id))
    await page.waitForSelector('body:not(.onLake)',{state:'attached'})
    if(id!==8){
      await page.click('#backLake')
      await page.waitForSelector('body.onLake',{state:'attached'})
    }
  }
  await page.click('#reset')
  await page.click('#again')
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
  await snap('桥')
  if(w===1280){
    await page.mouse.move(648,493)
    await page.mouse.down()
    await page.mouse.move(722,451,{steps:6})
    await page.mouse.up()
    check.equal(await page.innerText('#build'),'拆桥')
    await page.click('#home')
  }
  await page.click('#reset')
  await page.click('#keep')
  check.equal(await page.innerText('#build'),'拆桥')
  await page.click('#enter')
  await page.waitForSelector('body.in',{state:'attached'})
  await page.click('#backLake')
  await page.waitForSelector('body.onLake',{state:'attached'})
  await page.click('#showPlaces')
  await page.click('#go1')
  await page.waitForSelector('body.in',{state:'attached'})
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
  await page.click('#south')
  await page.click('#reset')
  await page.click('#again')
  await snap('南埠')
  await page.click('#fair')
  await page.waitForFunction(()=>document.getElementById('market').textContent.includes('下一担 · 茶叶'))
  await snap('集市')
  await page.click('#boat')
  async function has(id,str,timeout=32000){
    await page.waitForFunction(([key,value])=>document.getElementById(key).textContent.includes(value),[id,str],{timeout})
  }
  await has('boat','卸货')
  await snap('船运')
  if(w===1280){
    await page.mouse.move(627,532)
    await page.mouse.down()
    await page.mouse.move(859,539,{steps:7})
    await page.mouse.up()
    await has('story','上岸',1200)
  }else await page.click('#boat')
  await has('story','送新茶')
  await has('cha','点茶')
  await page.click('#cha')
  await snap('茶馆')
  for(let i=0;i<3;i++)await page.click('#cha')
  await has('market','茶 1 盏')
  await has('inn','扇火')
  await page.click('#inn')
  await snap('酒楼')
  for(let i=0;i<3;i++)await page.click('#inn')
  await has('market','鱼宴 1 席')
  await page.click('#south')
  await page.click('#river')
  await page.click('#south')
  await has('market','鱼宴 1 席')
  await has('market','茶 1 盏')
  await snap('两岸开席')
  check.deepEqual(errors,[])
  await page.close()
 }
 const mobile=await browser.newPage({viewport:{width:402,height:714},isMobile:true,hasTouch:true})
 const problems=[]
 mobile.on('pageerror',e=>problems.push(e.message))
 await mobile.goto(new URL('./河湾磨坊.html#lake',import.meta.url).href)
 await mobile.tap('#lakeTools')
 await mobile.tap('#showPins')
 await mobile.waitForSelector('#pin4')
 const pt=await mobile.locator('#pin4').boundingBox()
 await mobile.tap('#showPins')
 await mobile.tap('#regions')
 await mobile.touchscreen.tap(Math.round(pt.x+pt.width/2),Math.round(pt.y+pt.height/2+24))
 check.equal(await mobile.innerText('h1'),'西湖春晓')
 const client=await mobile.context().newCDPSession(mobile)
 const touches=(type,xs)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:xs.map((x,id)=>({x,y:352,id}))})
 await touches('touchStart',[80,200])
 await touches('touchMove',[20,260])
 await touches('touchEnd',[])
 await mobile.tap('#showPins')
 await mobile.waitForTimeout(350)
 const moved=await mobile.locator('#pin4').boundingBox()
 check(moved.x>pt.x+20,'zoom toward the two-finger midpoint')
 check.equal(await mobile.innerText('h1'),'西湖春晓')
 await mobile.tap('#centerLake')
 await mobile.tap('#regions')
 await mobile.tap('#place7')
 const pin=mobile.locator('#pin7')
 // Rebuilding district pins and positioning them happen on separate frames.
 await pin.waitFor({state:'visible'})
 const before=await pin.boundingBox()
 const dragPin=(type,dx)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[
   {x:before.x+before.width/2+dx,y:before.y+before.height/2,id:0}
 ]})
 await dragPin('touchStart',0)
 await dragPin('touchMove',38)
 await dragPin('touchEnd',38)
 await mobile.waitForTimeout(400)
 check.equal(await mobile.innerText('h1'),'葛岭水磨')
 check((await pin.boundingBox()).x>before.x+18,'dragging on a pin should pan the lake')
 await mobile.tap('#pin7')
 await mobile.waitForSelector('body.in',{state:'attached'})
 await mobile.tap('#backLake')
 await mobile.waitForSelector('body.onLake',{state:'attached'})
 check.equal(await mobile.innerText('h1'),'葛岭水磨')
 await mobile.tap('#showPlaces')
 await mobile.tap('#go7')
 await mobile.waitForSelector('body.south',{state:'attached'})
 await mobile.tap('#inn')
 check.equal(await mobile.innerText('h1'),'酒楼')
 for(const [width,height] of [[402,714],[714,402],[844,390],[667,375],[320,568],[932,430]]){
   await mobile.setViewportSize({width,height})
   await mobile.waitForTimeout(300)
   const clash=await mobile.evaluate(()=>{
     const rects=[...document.querySelectorAll('button,header,#market,#story')].filter(b=>b.getClientRects().length)
     const hits=[]
     for(const [i,b] of rects.entries()){
       const a=b.getBoundingClientRect()
       if(a.left<0||a.right>innerWidth+.5||a.bottom>innerHeight+.5)hits.push(b.id+' clipped')
       for(const c of rects.slice(i+1)){
         const d=c.getBoundingClientRect()
         if(Math.min(a.right,d.right)-Math.max(a.left,d.left)>1&&Math.min(a.bottom,d.bottom)-Math.max(a.top,d.top)>1)hits.push(b.id+' overlaps '+c.id)
       }
     }
     return hits
   })
   check.deepEqual(clash,[],width+' '+clash.join(','))
   if(width===844||width===402){
     const shot=PNG.sync.read(await mobile.screenshot({path:'proof/酒楼触屏'+width+'.png'}))
     check(new Set(shot.data).size>100)
   }
 }
 await mobile.tap('#backLake')
 await mobile.waitForSelector('body.onLake',{state:'attached'})
 check.equal(await mobile.innerText('h1'),'葛岭水磨')
 check.deepEqual(problems,[])
 await mobile.close()
 console.log('Touch, pinch, navigation and layout checks passed')
}finally{await browser.close()}
