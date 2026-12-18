import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {riverKey} from './river.js'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
const errors=[]
p.on('pageerror',e=>{errors.push(e);console.log(e.message)})
p.setDefaultTimeout(27000)
const snap=async tag=>{await p.waitForTimeout(450);console.log(tag,(await p.innerText('body')).replaceAll('\n',' ').slice(-170));await p.screenshot({path:'/tmp/tudi'+tag+'.jpg'})}
const tap=s=>p.tap(s)
const save=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),riverKey)
await p.goto(process.argv[2]||new URL('./河湾磨坊.html',import.meta.url).href)
await tap('#continueGame')
for(const i of [0,2,1]){
 const l=p.locator('.riverAid').nth(i)
 await l.waitFor()
 await snap('aid'+i)
 if(i===1){await tap('#dayOpen');assert.match(await p.innerText('#dayName'),/祈愿/);await tap('#dayGo')}
 if(i===2)await tap('#invoke');else await l.tap()
}
await snap('offer')
assert.match(await p.innerText('#guestTitle'),/粗瓷碗/)
await tap('#guestTalk');await tap('#guestTalk');await snap('profile')
assert.equal((await save()).meta.shrine.chatted.reduce((a,b)=>a+b),1)
await tap('#guestBye')
await tap('#firstShop')
for(let i=0;i<3;i++)await tap('#shopAct')
await snap('choice')
await tap('#shopAlt');await tap('#shopBack');await snap('back')
assert.match(await p.innerText('#voice'),/托船/)
await tap('#courtOpen');await tap('[data-item=bowl]');await snap('bowl')
await p.touchscreen.tap(195,422)
await snap('placed')
const before=await save()
assert.ok(before.meta.shrine.cells[2])
await tap('#courtClose')
await p.reload();await tap('#continueGame');await tap('#courtOpen');await snap('resume')
await p.touchscreen.tap(195,420);await tap('#courtTurn');await tap('#courtLift')
assert.equal((await save()).meta.shrine.cells[2],0)
await tap('#courtClose');await tap('#fairSpeed');await tap('#fairSpeed')
await p.waitForFunction(()=>document.querySelector('#voice').textContent.includes('小木船'))
await p.waitForSelector('#guestBye');await snap('boat');await tap('#guestBye');await tap('#courtOpen');await tap('[data-item=punt]');await p.touchscreen.tap(195,422);await snap('punt')
assert.ok((await save()).meta.shrine.cells[19])
assert.equal(errors.length,0)
}finally{await browser.close()}
