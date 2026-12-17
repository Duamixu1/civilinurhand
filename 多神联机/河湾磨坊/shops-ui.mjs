import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 for(const [width,height] of [[1190,800],[390,844]]){
 const page=await browser.newPage({viewport:{width,height}})
 page.setDefaultTimeout(8000)
 const errors=[]
 page.on('pageerror',e=>{errors.push(e);console.error(e.message)})
 await page.goto(new URL('河湾磨坊.html#folk',import.meta.url).href)
   await page.click('#skipDawn')
 const click=sel=>page.click(sel)
 const go=async name=>{
   await click('#tofuStreet')
   await page.locator('#shopNav').getByText(name,{exact:true}).click()
   assert.equal(await page.getAttribute('#tofuStreet','aria-expanded'),'false')
   assert(!await page.isVisible('#shopHint'))
 }
 const shot=async name=>{await page.waitForTimeout(450);await page.screenshot({path:'proof/'+name+width+'.png'})}
 await click('#showTrade');await click('#goShops')
 await go('豆腐作坊')
 const tap=(x,y)=>page.mouse.click(x*width,y*height)
 if(width>700){
   await page.waitForTimeout(400)
   await tap(.382,.574)
   assert.equal(await page.textContent('#shopAct'),'搅浆')
   await tap(.387,.419)
 }else{await click('#shopAct');await click('#shopAct')}
 await shot('点火煮浆')
 await page.reload()
 await click('#showTrade');await click('#goShops')
 assert.equal(await page.textContent('#shopAct'),'煮开')
 if(width>700){
   await tap(.387,.419);await tap(.614,.404);await tap(.614,.404)
 }else for(let i=0;i<3;i++)await click('#shopAct')
 assert.equal(await page.textContent('#shopAct'),'留给街坊吃')
 await shot('手压豆腐')
 await click('#tofuBook')
 await page.evaluate(async()=>{
   await document.fonts.ready
   for(const [id,role] of [['shopAct','brush'],['shopTitle','voice'],['shopHint','ledger'],['shopRate','figures']]){
     const el=document.getElementById(id),face='tofu-'+role
     if(!getComputedStyle(el).fontFamily.includes(face)||![...document.fonts].some(f=>f.family===face&&f.status==='loaded'))throw Error(face)
   }
   if(document.querySelector('#shopAct').offsetTop!==document.querySelector('#shopRate').offsetTop)throw Error('豆腐坊操作栏换行')
 })
 await shot('豆腐铺账')
 await click('#tofuBook')
 if(width>700){
   await page.mouse.move(595,468);await page.mouse.down()
   await page.mouse.move(826,526,{steps:9});await page.mouse.up()
 }else await click('#shopAlt')
 await shot('船夫接货')
 assert.notEqual(await page.textContent('#shopAct'),'留给街坊吃')
 await go('集市')
 await click('#shopAlt')
 await shot('南埠市集')
 await go('船埠')
 await click('#shopAct')
 await go('茶馆');await shot('茶馆新字')
 await go('酒楼');await click('#tofuBook');await shot('酒楼新账')
 await go('豆浆灶房')
 for(let i=0;i<4;i++)await click('#shopAct')
 await click('#shopBack')
 assert(await page.isVisible('#showTrade'))
 assert.deepEqual(errors,[])
 await page.close()
 console.log(width,'shops ok')
 }
}finally{await browser.close()}
