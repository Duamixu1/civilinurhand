import {chromium} from 'playwright'
import {PNG} from 'pngjs'
import {strict as check} from 'node:assert'
import {Mill} from './play.js'
import {PEOPLE,script} from './folk.js'
import {Town,VILLAGERS,TRAVELERS,villager,RECALL,RIVALS,ITEMS,KEY,QUESTS,TUT_DONE,SPOTS,HOUR,DAYMS,AWAY_CAP,SETS} from './god.js'
import fs from 'node:fs'
fs.mkdirSync('proof',{recursive:true})
const regions=JSON.parse(fs.readFileSync('app/src/main/assets/west-lake.json'))
const locations=regions.flatMap(a=>a.sites)
check.equal(regions.length,8)
check.equal(locations.length,58)
check.deepEqual(locations.filter(p=>p.length===4).map(p=>p[3]).sort(),[0,1,2,3,4,5,6,7])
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
// 镇神：船夫、伙计自己调用的同名方法不算玩家出手。闲置时没有好感，只有进账。
{
 const g=new Mill(),t=new Town()
 for(let n=0;n<30*400;n++){g.tick(1/30);t.observe(g,1/30)}
 check.equal(t.totalHearts,0)
 check(VILLAGERS.every(v=>t.points[v.id]===0))
 check(t.cash>0&&t.cash===t.earned)
}
// 现实时间：早上 5 点换日，周日晚 8 点开榜。离开时镇子照常进账，回来时有一张信；一次最多补三天。
{
 const t=new Town();t.welcome();t.skipTutorial()
 const thu=new Date(2026,11,17,12,0).getTime()
 t.clockTo(thu)
 check.equal(t.day,1);check.equal(t.clock,7*3600);check.equal(t.daysToFair,4)
 t.clockTo(thu+5*HOUR,0,false)
 check(t.cash>0&&!t.events.some(e=>e.type==='away'))
 t.events=[]
 t.clockTo(thu+DAYMS,0,true)
 check.equal(t.day,2)
 const a=t.events.find(e=>e.type==='away')?.report
 check(a&&a.dawns===1&&a.earned>0&&a.secs>=19*3600)
 check(!t.events.some(e=>e.type==='summary'),'no live summary while away')
 t.clockTo(new Date(2026,11,20,21,0).getTime())
 check.equal(t.fairs,1);check.equal(t.day,4)
 const cash=t.cash,day=t.day
 t.clockTo(t.at+20*DAYMS)
 check.equal(t.day,day+20)
 check(t.cash-cash<=AWAY_CAP/3600*300,'offline income is capped')
 t.events=[]
 // 时间不能往回拨。
 const at=t.at;t.clockTo(at-DAYMS);check.equal(t.at,at)
 check.equal(new Town(JSON.parse(JSON.stringify(t))).at,at)
}
const SHOPS=['tofu','port','teahouse','winehouse']
{
 const g=new Mill(),t=new Town({built:[...SHOPS]})
 g.lay()
 for(let n=0;n<30*360;n++){
   if(n%30===0){g.market.help(0);g.market.help(1);g.harbor.help(0);g.harbor.help(1);g.harbor.boat()}
   g.push(.1);g.tick(1/30);t.observe(g,1/30)
   for(const v of VILLAGERS)check(t.work[v.id]<=12)
 }
 for(const id of ['porter','master','cook','maker','ferryman','host','teaHost'])check(t.points[id]>0,id)
}
{
 const t=new Town({built:[...SHOPS]})
 t.gain('cake');t.gain('cake');t.gain('jian')
 t.wish={who:'porter',tag:'food'}
 const before=t.incense,r=t.give('porter','cake')
 check(r.ok&&r.wished&&r.mood==='love')
 check.equal(t.points.porter,2*(15+5))
 check.equal(t.incense,before+3)
 check.equal(t.give('porter','cake').ok,false)
 check.equal(t.items.cake,1)
 check(t.give('runner','jian').n<0)
 check.equal(t.items.jian,undefined)
 check.equal(t.canBuild('gate'),'要先修缮土地庙')
 t.cash=100000;t.incense=100
 check.equal(t.canBuild('shrine2'),'漂木不足')
 t.mats={wood:20,stone:20,bamboo:20,blossom:20,light:20}
 check.equal(t.build('shrine2'),'')
 check.deepEqual([t.mats.wood,t.mats.stone],[14,14])
 check(t.canBuild('gate').includes('3♥'))
 for(const v of VILLAGERS.slice(0,3))t.points[v.id]=75
 check.equal(t.build('gate'),'')
 check.equal(t.price(2,false),Math.round(14*1.1))
 check.equal(new Town(JSON.parse(JSON.stringify(t))).built.join(),t.built.join())
}
// 起步：只有三位居民；铺子攒够镇财和灵材才开张，店主随之搬来。
{
 const t=new Town(),g=new Mill()
 check.deepEqual(t.residents.map(v=>v.id),['porter','master','cook'])
 check(!t.open(1)&&!t.open(2))
 check.equal(t.give('maker','cake').ok,false)
 t.welcome();t.skipTutorial()
 for(let n=0;n<30*60;n++){g.tick(1/30);t.observe(g,1/30)}
 check.equal(t.quest,1,'tutorial chapter should close')
 check.equal(g.harbor.trips,0,'no boats before the wharf opens')
 check(t.prayers.every(p=>t.here(p.kind==='bridge'?'porter':p.kind==='grind'?'master':'cook')))
 check(t.goal().includes('漂木'))
 check(t.tip()[0].length>0,'money tip after the tutorial')
 t.cash=3200;t.mats.wood=4;t.mats.stone=4
 check.deepEqual(t.tip()[1],'works')
 check.equal(t.build('tofu'),'')
 check(t.here('maker')&&t.open(1))
 for(let n=0;n<30*2;n++){g.tick(1/30);t.observe(g,1/30)}
 check.equal(t.quest,2)
 check(t.events.some(e=>e.type==='story'&&e.who==='maker'))
 check.equal(t.chapter.id,'port')
}
// 新手指引：挑夫一直等你，按步骤推进到看赛会榜。
{
 const t=new Town(),g=new Mill()
 t.welcome()
 let n=0
 while(t.tut<3&&n++<30*90){if(g.phase==='wait')g.palm=true;g.tick(1/30);t.observe(g,1/30)}
 g.palm=false
 check.equal(t.tut,3)
 n=0
 while(!t.prayers.some(p=>p.kind==='grind')&&n++<30*60){g.tick(1/30);t.observe(g,1/30)}
 const grind=t.prayers.find(p=>p.kind==='grind')
 check(grind&&grind.tut)
 // 进磨坊推磨：亲手应愿。
 g.inside=true;g.tick(1/30);t.observe(g,1/30)
 check.equal(t.tut,4)
 for(let i=0;i<30*5&&t.tut===4;i++){g.push(.3);g.tick(1/30);t.observe(g,1/30)}
 check.equal(t.tut,5)
 check(grind.done)
 g.inside=false
 g.tick(1/30);t.observe(g,1/30)
 check.equal(t.picks.length,1)
 check.equal(t.collect(t.picks[0].id),SPOTS[1][0])
 check.equal(t.tut,6)
 t.tutNext(TUT_DONE)
 for(let i=0;i<40;i++){g.tick(1/30);t.observe(g,1/30)}
 check.equal(t.quest,1)
 check.equal(QUESTS.length,10)
}
// 拾灵：指引之后才冒出来，最多三处。金光的给三份，锦鲤送宝物，木匣开出钱、灵材或宝物。
{
 const t=new Town(),g=new Mill()
 t.welcome();t.skipTutorial()
 for(let n=0;n<30*240;n++){g.tick(1/30);t.observe(g,1/30)}
 check(t.picks.length>0&&t.picks.length<=3)
 const spot=SPOTS.findIndex(s=>s[0]==='stone')
 t.picks=[{id:900,spot,shiny:true},{id:901,spot:SPOTS.findIndex(s=>s[0]==='koi'),life:25},{id:902,spot:SPOTS.findIndex(s=>s[0]==='chest')}]
 const stone=t.mats.stone,items=Object.values(t.items).reduce((a,b)=>a+b,0)
 check.equal(t.collect(900),'stone');check.equal(t.mats.stone,stone+3)
 check.equal(t.collect(901),'koi');check.equal(Object.values(t.items).reduce((a,b)=>a+b,0),items+1)
 check.equal(t.collect(902),'chest')
 check(t.events.filter(e=>e.type==='surprise').length>=3)
}
// 神界小院：供品从供桌搬进院里，收回又回到供桌；摆齐一套有好处，拆开就没了。
{
 const t=new Town({built:['tofu']})
 check.deepEqual(SETS.flatMap(s=>s.items).sort(),ITEMS.map(i=>i.id).sort(),'every offering belongs to one set')
 for(const id of ['beans','shoots','cake','sandals','cattail'])t.gain(id)
 t.gain('beans')
 check.equal(t.place('vase',1,1),'供桌上没有这件。')
 check.equal(t.place('beans',3,0),'这一格摆不下。')
 const plain=t.price(0,false)
 ;['beans','shoots','cake','sandals'].forEach((id,i)=>check.equal(t.place(id,i,2),''))
 check.equal(t.place('cattail',0,2),'这一格摆不下。')
 check(!t.hasSet('farm'))
 check.equal(t.place('cattail',4,2),'')
 check(t.hasSet('farm')&&t.events.some(e=>e.set==='farm'))
 check.equal(t.price(0,false),plain+1)
 check.equal(t.items.beans,1,'a spare stays on the table')
 t.turn(0);check.equal(t.court[0].r,1)
 const saved=new Town(JSON.parse(JSON.stringify(t)))
 check(saved.hasSet('farm')&&saved.court.length===5)
 t.lift(0)
 check(!t.hasSet('farm'));check.equal(t.items.beans,2);check.equal(t.price(0,false),plain)
}
// 居民：档案齐全；来上供的排队等你见；每天头一回聊天涨好感；每颗心讲一段心事，不重复讲。
{
 for(const v of [...VILLAGERS,...TRAVELERS]){
   const p=PEOPLE[v.id]
   check(p.bio&&p.story.length===5&&p.chat.length>=3&&p.offer.length===3&&p.life.length===3&&p.love&&p.rumor,v.id)
   check(p.chat.every(c=>c.r.length===2&&c.r.every(([a,b,n])=>a&&b&&n>0)),v.id)
   check([...v.loves,...v.gives].every(i=>ITEMS.some(x=>x.id===i)),v.id)
 }
 const t=new Town({built:[...SHOPS]})
 t.offer('cook',1);check.equal(t.callers.length,0,'nobody calls before the tutorial ends')
 t.welcome();t.skipTutorial();t.clockTo(new Date(2026,11,17,14,0).getTime())
 for(let i=0;i<6;i++)t.offer('cook',1)
 check.equal(t.callers.length,3,'casual callers are capped')
 const c=t.callers[0],s=t.scene(c)
 check(s.item===c.item&&s.beats.length===2&&s.beats[0].text.includes(c.what))
 t.callers=[]
 const talk=t.scene({who:'cook',kind:'talk'}),b=talk.beats.find(b=>b.replies)
 const before=t.points.cook
 check(t.reply('cook',b.topic,0).n>0&&t.points.cook>before)
 const once=t.points.cook
 t.reply('cook',1,0);check.equal(t.points.cook,once,'only the first chat of the day counts')
 t.raise('master',60,'')
 check.deepEqual(t.callers.filter(c=>c.who==='master').map(c=>c.heart),[1,2])
 t.raise('master',-40,'');t.callers=[];t.raise('master',40,'')
 check.equal(t.callers.length,0,'a story is told once')
 check.deepEqual(t.taste('master').likes,['ware','food']);check.deepEqual(t.taste('master').loves,[null,null])
 t.gain('bowl');t.give('master','bowl')
 check.deepEqual(t.taste('master').loves,['teacake','bowl'],'three hearts tell the favourites')
 t.gain('doll');t.give('runner','doll');check.deepEqual(t.taste('runner').loves,['doll',null])
 check(t.diary.master.some(d=>d.text.includes('粗瓷碗')))
 const again=new Town(JSON.parse(JSON.stringify(t)))
 check(again.talked.cook&&again.heard.master===3&&again.diary.master.length===t.diary.master.length)
 // 生辰送礼翻倍。
 const day=new Town();day.clockTo(new Date(2026,8,18,12,0).getTime());day.gain('cake');day.wish=null
 check(day.isBirthday('porter'));check.equal(day.give('porter','cake').n,40)
}
// 赛会：夺魁，两位旅人等你挑一位；垫底，跟你生分的人来辞行，留得住也走得掉。
{
 const fresh=()=>{const t=new Town({built:[...SHOPS]});t.welcome();t.skipTutorial();t.clockTo(new Date(2026,11,17,14,0).getTime());return t}
 const t=fresh();t.week=1e6;t.fair()
 check.equal(t.results.rank,1);check.equal(t.invite.ids.length,2);check.equal(t.leaving,null)
 const id=t.invite.ids[1]
 check.equal(t.welcomeIn('cook'),false);check(t.welcomeIn(id)&&t.here(id)&&!t.invite)
 check(t.callers.some(c=>c.who===id&&c.kind==='hello'))
 check(new Town(JSON.parse(JSON.stringify(t))).here(id))
 const {mat,cash,incense}=villager(id).daily,was=[mat&&t.mats[mat],t.cash,t.incense]
 t.dawn();if(mat)check.equal(t.mats[mat],was[0]+villager(id).daily.n);if(cash)check.equal(t.cash,was[1]+cash)
 const last=t=>{t.built=t.built.filter(x=>SHOPS.includes(x));t.week=-1e6;t.fair()}
 // 至交不会走；辞行没听过，日子不算。
 const u=fresh();u.points.maker=u.points.host=100;u.points.teaHost=30
 last(u);check.equal(u.leaving.who,'teaHost')
 check(RIVALS.some(r=>r.name===u.leaving.to))
 for(const v of [...TRAVELERS,villager('maker'),villager('host'),villager('teaHost')])check(RIVALS.some(r=>r.name===PEOPLE[v.id].to),v.id)
 for(let i=0;i<5;i++)u.dawn()
 check(u.here('teaHost'),'nobody leaves unheard')
 u.scene(u.callers.find(c=>c.kind==='leaving'))
 u.raise('teaHost',10,'');check.equal(u.leaving,null);check(u.callers.some(c=>c.kind==='stay'))
 // 没留住：店主走了，铺子半价；下届不垫底就回来，也可以托梦请回。
 last(u);u.scene(u.callers.find(c=>c.kind==='leaving'))
 const full=u.price(3,false)
 for(let i=0;i<3;i++)u.dawn()
 check(!u.here('teaHost')&&!u.open(3)&&u.price(3,false)<full)
 check(u.callers.some(c=>c.kind==='letter'&&script(u,c).letter))
 const v=new Town(JSON.parse(JSON.stringify(u)));check(!v.here('teaHost'))
 v.incense=RECALL-1;check(!v.recall('teaHost'));v.incense=RECALL;check(v.recall('teaHost')&&v.here('teaHost'))
 u.week=0;u.rivals[0].week=-1e6;u.fair();check(u.here('teaHost'))
 // 镇子的根不走。
 const w=new Town();w.welcome();w.skipTutorial();w.clockTo(new Date(2026,11,17,14,0).getTime());last(w);check.equal(w.leaving,null)
}
// 求签：每天一次，好签给当天的好运。
{
 const t=new Town();t.welcome();t.skipTutorial()
 check(t.canDraw)
 const l=t.draw()
 check(l&&l.name&&l.poem)
 check(!t.canDraw&&t.draw()===null)
 check.equal(t.buff,l.buff)
 t.lot={day:t.day,i:0}
 const p=t.price(0,false);t.lot=null
 check(p>t.price(0,false),'上上签 sells dearer')
}
// 祈愿：挑夫在断口前求助，施虹桥后过河；没人帮的摊子出餐打六折。
{
 const t=new Town(),g=new Mill()
 t.welcome()
 let n=0
 while(!t.prayers.some(p=>p.kind==='bridge')&&n++<3000){g.tick(1/30);t.observe(g,1/30)}
 const p=t.prayers.find(p=>p.kind==='bridge')
 check(p,'porter should pray at the broken bridge')
 const before=t.incense
 check.equal(t.cast(p.id),'')
 check.equal(t.incense,before-3)
 check(g.bridge)
 for(let i=0;i<60;i++){g.tick(1/30);t.observe(g,1/30)}
 check(p.done&&t.stats.answered===1&&t.stats.miracles===1)
 check(t.points.porter>0)
}
{
 const t=new Town(),g=new Mill()
 t.welcome();t.quiet=true
 for(let n=0;n<30*200;n++){g.tick(1/30);t.observe(g,1/30)}
 check.equal(t.stats.answered+t.stats.missed,0)
 check(!t.news)
 const cash=t.cash
 g.market.waiting[0]=1;t.prayers.push({id:99,kind:'cook',left:30,total:30})
 for(let n=0;n<30*12&&g.market.waiting[0];n++){g.tick(1/30);t.observe(g,1/30)}
 check.equal(t.stats.missed,1)
 check(t.cash-cash>0&&t.cash-cash<t.price(0,false))
 t.news={id:'rain',left:45}
 const dry=t.price(0,false)
 t.decide(1)
 check(t.rain&&t.price(0,false)<dry&&!t.news)
 t.earn(10000);g.tick(1/30);t.observe(g,1/30)
 check.equal(t.level,2)
}
{
 const t=new Town()
 t.clockTo(new Date(2026,11,17,12,0).getTime())
 t.clockTo(new Date(2026,11,20,19,59).getTime())
 check.equal(t.fairs,0)
 t.clockTo(new Date(2026,11,20,20,1).getTime())
 check.equal(t.day,4)
 check.equal(t.fairs,1)
 check.equal(t.results.rows.length,8)
 check.deepEqual(t.results.rows.map(r=>r.rank),[1,2,3,4,5,6,7,8])
 check(t.rivals.every(r=>r.week===0)&&t.week===0)
 check(ITEMS.some(i=>t.items[i.id]))
}
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
// 主流程跳过开场介绍；介绍本身单独测。
const FIXED=new Date(2026,11,17,14,0)
const skipIntro=key=>{if(!localStorage.getItem(key))localStorage.setItem(key,'{"greeted":true,"tut":7,"quest":6,"built":["tofu","port","teahouse","winehouse"]}')}
try{
 {
  const page=await browser.newPage({viewport:{width:1280,height:800}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.clock.setFixedTime(FIXED)
  await page.goto(new URL('./河湾磨坊.html',import.meta.url).href)
  await page.waitForSelector('#cine:not([hidden])')
  await page.waitForFunction(()=>document.getElementById('cineText').textContent.includes('河湾'))
  await page.click('#cineSkip')
  await page.waitForSelector('body:not(.onLake)',{state:'attached'})
  check.equal(await page.innerText('h1'),'河湾磨坊')
  await page.waitForFunction(()=>document.getElementById('hud').textContent.includes('主线 1/10'))
  await page.waitForSelector('#board',{state:'visible'})
  // 新手指引：点祈愿、亲手去帮、借手过河、施神迹、拾漂木、看榜。
  await page.waitForFunction(()=>document.getElementById('coachText').textContent.includes('阿桂'))
  await page.waitForSelector('.prayer:not([hidden])',{timeout:20000})
  await page.click('.prayer:not([hidden]) >> nth=0',{force:true})
  await page.click('#prayGo')
  await page.waitForFunction(()=>document.querySelector('h1').textContent==='河湾磨坊'&&!document.body.classList.contains('changing'))
  const palm=await page.locator('#palm').boundingBox()
  await page.mouse.move(palm.x+palm.width/2,palm.y+palm.height/2);await page.mouse.down()
  await page.waitForFunction(()=>document.getElementById('coachStep').textContent.includes('4 /'),null,{timeout:60000})
  await page.mouse.up()
  // 石老爹：亲手去帮，进磨坊按住推磨。
  await page.waitForSelector('.prayer:not([hidden])',{timeout:60000})
  await page.click('.prayer:not([hidden]) >> nth=0',{force:true})
  await page.click('#prayGo')
  await page.waitForFunction(()=>document.body.classList.contains('in')&&!document.body.classList.contains('changing'))
  await page.waitForFunction(()=>document.getElementById('coachStep').textContent.includes('5 /'))
  const push=await page.locator('#palm').boundingBox()
  await page.mouse.move(push.x+push.width/2,push.y+push.height/2);await page.mouse.down()
  await page.waitForFunction(()=>document.getElementById('coachStep').textContent.includes('6 /'),null,{timeout:20000})
  await page.mouse.up()
  await page.click('#enter')
  await page.waitForFunction(()=>!document.body.classList.contains('in')&&!document.body.classList.contains('changing'))
  await page.waitForSelector('.pick:not([hidden])')
  await page.screenshot({path:'proof/指引1280.png'})
  await page.click('.pick:not([hidden]) >> nth=0',{force:true})
  await page.waitForSelector('#coachOk:not([hidden])')
  await page.click('#coachOk')
  await page.waitForSelector('#coach',{state:'hidden'})
  await page.waitForFunction(()=>document.getElementById('hud').textContent.includes('主线 2/10'))
  // 求签：状态牌上点「求签」，签筒摇完掉出一支签。
  await page.waitForFunction(()=>document.getElementById('hLot').textContent.startsWith('求签'))
  await page.click('#hLot')
  await page.waitForSelector('#lotCard:not([hidden])',{timeout:5000})
  await page.screenshot({path:'proof/求签1280.png'})
  await page.click('#lotOk')
  await page.waitForFunction(()=>document.getElementById('hLot').textContent.startsWith('签·'))
  check((await page.innerText('#hMats')).includes('漂木 1'))
  // 没开张的铺子：豆腐铺按钮藏着；建成后出现。
  await page.click('#east')
  check(await page.locator('#tofu').isHidden())
  await page.click('#hud')
  await page.waitForSelector('#templeDlg[open]')
  check.equal(await page.locator('.works li').count(),10)
  check.equal(await page.locator('.works li.goal').count(),1)
  check.equal(await page.locator('.folk > li.away').count(),0)
  await page.click('#templeIntro')
  await page.waitForSelector('#cine:not([hidden])')
  await page.click('#cineSkip')
  await page.reload()
  await page.waitForSelector('#build svg',{state:'attached'})
  check(await page.locator('#cine').isHidden())
  check(await page.locator('#coach').isHidden())
  check.deepEqual(errors,[])
  await page.close()
 }
 // 建铺：攒够了就能在面板里开豆腐铺，周师傅搬来。
 {
  const page=await browser.newPage({viewport:{width:1280,height:800}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(key=>localStorage.setItem(key,'{"greeted":true,"tut":7,"quest":1,"cash":3300,"mats":{"wood":4,"stone":4,"bamboo":0,"blossom":0,"light":0}}'),KEY)
  await page.clock.setFixedTime(FIXED)
  await page.goto(new URL('./河湾磨坊.html?quiet',import.meta.url).href)
  await page.click('#showPlaces');await page.click('#goTown')
  await page.waitForSelector('body:not(.onLake)',{state:'attached'})
  await page.click('#east')
  check(await page.locator('#tofu').isHidden())
  await page.screenshot({path:'proof/待建1280.png'})
  await page.click('#hud')
  await page.waitForSelector('#templeDlg[open]')
  await page.click('[data-build="tofu"]')
  await page.waitForFunction(()=>!document.getElementById('tofu').hidden)
  await page.click('#templeClose')
  // 开张：镜头飞过去，打出「豆腐铺 开张」。
  await page.waitForFunction(()=>document.getElementById('cineTitle').classList.contains('show'),null,{timeout:8000})
  check.equal(await page.textContent('#cineBig'),'豆腐铺 开张')
  await page.screenshot({path:'proof/开张1280.png'})
  check((await page.textContent('#toasts')).includes('周师傅'))
  await page.waitForSelector('#cine',{state:'hidden',timeout:10000})
  check.deepEqual(errors,[])
  await page.close()
 }
 // 神界小院：从供桌挑一件，点院子中间的空石板摆上去，摆齐「灯市」。
 for(const [w,h] of [[1280,800],[390,844]]){
  const page=await browser.newPage({viewport:{width:w,height:h},isMobile:w<900,hasTouch:w<900})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(key=>localStorage.setItem(key,JSON.stringify({greeted:true,tut:7,quest:2,built:['tofu'],
    items:{silkfan:1,jian:1,cake:2},seen:{silkfan:true,jian:true,cake:true,rabbit:true,lantern:true},
    court:[{id:'rabbit',x:1,z:1,r:0},{id:'lantern',x:5,z:1,r:0}]})),KEY)
  await page.clock.setFixedTime(FIXED)
  await page.goto(new URL('./河湾磨坊.html?quiet',import.meta.url).href)
  await page.click('#showPlaces');await page.click('#goTown')
  await page.click('#hud');await page.waitForSelector('#templeDlg[open]')
  await page.click('#templeCourt')
  await page.waitForSelector('#court:not([hidden])')
  check(await page.locator('#hud').isHidden())
  check.equal(await page.locator('#courtBag [data-item]').count(),3)
  await page.click('[data-item="silkfan"]')
  await page.mouse.click(w/2,h*(w<900?.47:.5))
  await page.waitForSelector('#courtSets li.done')
  await page.waitForFunction(()=>document.getElementById('toasts').textContent.includes('灯市'))
  check.equal(await page.locator('#courtBag [data-item]').count(),2)
  await page.waitForTimeout(900)
  await page.screenshot({path:'proof/小院'+w+'.png'})
  await page.click('#courtClose')
  check(await page.locator('#court').isHidden())
  check(await page.locator('#hud').isVisible())
  check.equal(JSON.parse(await page.evaluate(k=>localStorage.getItem(k),KEY)).court.length,3)
  check.deepEqual(errors,[])
  await page.close()
 }
 // 居民：夺魁后挑一位旅人；上供时切到庙前当面说话，回一句话涨好感；档案里看得到来历和心事；送礼切过去看反应。
 for(const [w,h] of [[1280,800],[390,844],[714,402]]){
  const page=await browser.newPage({viewport:{width:w,height:h},isMobile:w<900,hasTouch:w<900})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(([key,save])=>{if(!localStorage.getItem(key))localStorage.setItem(key,save)},[KEY,JSON.stringify({greeted:true,tut:7,quest:6,built:SHOPS,newcomers:['xing'],
    invite:{ids:['liang','gu']},points:{ferryman:130},visitCarry:.99,items:{cake:1},seen:{cake:true},at:new Date(2026,11,17,12,0).getTime()})])
  await page.clock.setFixedTime(FIXED)
  await page.goto(new URL('./河湾磨坊.html',import.meta.url).href)
  await page.click('#awayOk')
  await page.click('#showPlaces');await page.click('#goTown')
  await page.waitForSelector('#inviteDlg[open]')
  check.equal(await page.locator('.iv').count(),2)
  await page.click('[data-in="liang"]')
  await page.waitForSelector('#talk:not([hidden]) #talkNext:not([hidden])',{timeout:30000})
  check.equal(await page.textContent('#talkName'),'梁木匠')
  check(await page.locator('#hud').isHidden())
  await page.waitForTimeout(900)
  const card=await page.locator('#talkCard').boundingBox()
  check(card.x>=0&&card.x+card.width<=w&&card.y>0&&card.y+card.height<=h)
  await page.screenshot({path:'proof/居民对话'+w+'.png'})
  // 等着的一位位见完，有回法就回一句。
  for(let i=0;i<12&&await page.evaluate(()=>document.body.classList.contains('inTalk'));i++){
    await page.waitForFunction(()=>!document.body.classList.contains('inTalk')||document.querySelector('#talkReplies button')||!document.getElementById('talkNext').hidden)
    const reply=page.locator('#talkReplies button')
    if(await reply.count()){await reply.first().click();check((await page.textContent('#talkGain')).includes('好感 +'))}
    else if(await page.locator('#talkNext').isVisible())await page.click('#talkNext')
    await page.waitForTimeout(350)
  }
  check(await page.locator('#hud').isVisible())
  await page.click('#hud');await page.waitForSelector('#templeDlg[open]')
  await page.click('#tab_folk')
  check.equal(await page.locator('.folk > li').count(),10)
  await page.click('[data-see="porter"]')
  check((await page.innerText('.card')).includes('山脚豆子坡'))
  check.equal(await page.locator('.story li').count(),5)
  await page.waitForTimeout(300)
  await page.screenshot({path:'proof/居民档案'+w+'.png'})
  await page.click('[data-who="porter"]');await page.click('[data-give="cake"]')
  await page.waitForFunction(()=>document.getElementById('talkTitle').textContent==='收礼'&&!document.getElementById('talkNext').hidden)
  await page.waitForTimeout(300);await page.click('#talkNext')
  while(await page.evaluate(()=>document.body.classList.contains('inTalk'))){if(await page.locator('#talkNext').isVisible())await page.click('#talkNext').catch(()=>{});await page.waitForTimeout(200)}
  await page.waitForSelector('#templeDlg[open]')
  check((await page.innerText('.diary')).includes('桂花糖糕'))
  await page.click('[data-back]');await page.click('[data-talk="cook"]')
  await page.waitForFunction(()=>document.getElementById('talkName').textContent==='柳三娘')
  await page.waitForSelector('body.inTalk',{state:'attached'});await page.click('#talkSkip')
  await page.waitForSelector('#templeDlg[open]')
  check.deepEqual(errors,[])
  await page.close()
 }
 // 祈愿、神迹、急报和收账卡。
 for(const [w,h] of [[1280,800],[390,844]]){
  const page=await browser.newPage({viewport:{width:w,height:h},isMobile:w<900,hasTouch:w<900})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(skipIntro,KEY+'-admin')
  await page.goto(new URL('./河湾磨坊-管理.html?at=2026-12-17T04:59:10&speed=1&news',import.meta.url).href)
  await page.click('#showPlaces');await page.click('#goTown')
  await page.waitForSelector('.prayer:not([hidden])',{timeout:30000})
  const incense=+(await page.innerText('#hIncense'))
  await page.click('.prayer:not([hidden]) >> nth=0',{force:true})
  await page.waitForSelector('#prayPop:not([hidden])')
  await page.click('#prayCast')
  await page.waitForFunction(n=>+document.getElementById('hIncense').textContent<n,incense,{timeout:3000})
  await page.waitForFunction(()=>document.getElementById('hud').classList.contains('hasNews'),null,{timeout:20000})
  await page.click('#hud')
  await page.waitForSelector('#newsDlg[open]')
  await page.screenshot({path:'proof/急报'+w+'.png'})
  await page.click('#newsBtns button >> nth=1')
  await page.waitForSelector('#newsDlg:not([open])',{state:'attached'})
  await page.waitForSelector('#summary:not([hidden])',{timeout:60000})
  await page.waitForTimeout(600)
  await page.screenshot({path:'proof/收账'+w+'.png'})
  await page.waitForSelector('#summary',{state:'hidden',timeout:10000})
  check.deepEqual(errors,[])
  await page.close()
 }
 for(const [w,h] of [[1280,800],[390,844]]){
  const page=await browser.newPage({viewport:{width:w,height:h}})
  await page.addInitScript(skipIntro,KEY)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.clock.setFixedTime(FIXED)
  await page.goto(new URL('./河湾磨坊.html?quiet',import.meta.url).href)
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
  await page.click('#shrine')
  await page.waitForFunction(()=>document.querySelector('h1').textContent==='河湾土地庙')
  check(await page.locator('#hud').isVisible())
  check(await page.locator('#market').isHidden())
  await snap('土地庙')
  await page.click('#godFolk')
  await page.waitForSelector('#templeDlg[open]')
  check.equal(await page.locator('.folk > li').count(),8)
  const helped=await page.$$eval('.folk > li',rows=>rows.filter(r=>r.querySelector('.hearts').textContent.includes('♥')||r.querySelector('.bar i').style.width!=='0%').length)
  check(helped>0,'helping at the shops should earn affection')
  await page.click('#tab_works')
  check.equal(await page.locator('.works li').count(),10)
  await page.click('#tab_fair')
  check.equal(await page.locator('.rank li').count(),8)
  await snap('赛会')
  await page.click('#templeClose')
  await page.click('#town')
  check.equal(await page.innerText('h1'),'河湾磨坊')
  check.deepEqual(errors,[])
  await page.close()
 }
 const mobile=await browser.newPage({viewport:{width:402,height:714},isMobile:true,hasTouch:true})
 await mobile.addInitScript(skipIntro,KEY)
 const problems=[]
 mobile.on('pageerror',e=>problems.push(e.message))
 await mobile.clock.setFixedTime(FIXED)
 await mobile.goto(new URL('./河湾磨坊.html?quiet',import.meta.url).href)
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
 await pin.waitFor()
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
 async function layout(name){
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
     const shot=PNG.sync.read(await mobile.screenshot({path:'proof/'+name+'触屏'+width+'.png'}))
     check(new Set(shot.data).size>100)
   }
 }
 }
 await layout('酒楼')
 await mobile.setViewportSize({width:402,height:714})
 await mobile.tap('#shrine')
 await mobile.waitForSelector('body.temple',{state:'attached'})
 await layout('土地庙')
 await mobile.setViewportSize({width:402,height:714})
 await mobile.tap('#godFolk')
 await mobile.waitForSelector('#templeDlg[open]')
 const sheet=await mobile.locator('#templeDlg').boundingBox()
 check(sheet.x>=0&&sheet.x+sheet.width<=402&&sheet.y>=0&&sheet.y+sheet.height<=714)
 await mobile.tap('.folk .give >> nth=0')
 await mobile.tap('#templeClose')
 await mobile.tap('#backLake')
 await mobile.waitForSelector('body.onLake',{state:'attached'})
 check.equal(await mobile.innerText('h1'),'葛岭水磨')
 check.deepEqual(problems,[])
 await mobile.close()
 console.log('Touch, pinch, navigation and layout checks passed')
}finally{await browser.close()}
