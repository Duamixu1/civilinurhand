import {profile} from './runtime.ts'
import {shops,buyer} from './shops.js'
import {kitchen} from './kitchen.js'
import {shopMotion,frontage} from './shop-motion.js'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {Hand,RotateCcw,Focus,VolumeX,Volume2,Footprints,Hammer,DoorOpen,ArrowLeft,RefreshCw,createElement} from 'lucide'
import {models} from './art.mjs'
import {Mill} from './play.js'
import {Morning} from './morning.js'
import {orderView} from './order-view.js'
import {KEY as formerTownKey} from './god.js'
import {River,riverKey} from './river.js'
import {actors,sceneTime} from './folk-motion.js'
import {riverProps} from './river-art.mjs'
import {folkView} from './folk-view.js'
import {openBook,showEnding,updateDay,setProps,animateDay} from './morning-view.js'
import {lakeView,destinations} from './lake-view.js'
import {names} from './market.js'
import {southView,express} from './south-view.js'
import {Ship,Scale,Flame,Leaf} from 'lucide'
import {Soup,Package,HandHelping} from 'lucide'
import {handcraft} from './handcraft.js'
import {sites} from './works.js'
const $=id=>document.getElementById(id), canvas=document.querySelector('canvas')
const monitor=profile(canvas)
const render=new T.WebGLRenderer({canvas,antialias:true})
render.shadowMap.enabled=true;render.shadowMap.type=T.PCFSoftShadowMap
const scene=new T.Scene(),cam=new T.PerspectiveCamera(37,1,.08,440)
const ctrl=new OrbitControls(cam,canvas)
ctrl.enableDamping=true;ctrl.enablePan=false;ctrl.maxPolarAngle=1.52;ctrl.minPolarAngle=.09
const m=models(true),v=(...p)=>new T.Vector3(...p)
for(const [name,part] of Object.entries(m)){
 if(name.startsWith('lake')||name.startsWith('kitchen'))continue
 scene.add(part);part.receiveShadow=part.castShadow=true
}
const dawnFog=riverProps().riverMist
scene.add(dawnFog);dawnFog.visible=false
const sun=new T.DirectionalLight(0xffebcb,2.35)
sun.position.set(-32,60,26);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-72,right:105,top:85,bottom:-93,near:1,far:180})
sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.026;sun.shadow.bias=-.00018;sun.shadow.radius=3
const skyFill=new T.HemisphereLight(0xfff8e4,0xc3cfdf,1.83)
scene.add(skyFill,sun)
const windows=[[18,0],[29,10],[3,32],[45,-3],[-15,26]].map(([x,z])=>{
 const light=new T.PointLight(0xffaf52,0,17,1.5);light.position.set(x,5,z);scene.add(light);return light
})
scene.background=new T.Color(0xd9eae1)
const ground=new T.Mesh(new T.PlaneGeometry(500,500),new T.ShadowMaterial({opacity:.18}))
ground.rotation.x=-Math.PI/2;ground.position.y=-5.33;ground.receiveShadow=true;scene.add(ground)
const boards=Array.from({length:9},(_,i)=>{const b=m.board.clone();scene.add(b);b.position.set(i-4,.22,10);return b})
m.board.visible=false;m.knot.position.set(0,.18,11.7)
const person=new T.Group()
const wagon=new T.Group()
scene.add(wagon);wagon.add(m.cart,m.wheels,m.jar)
m.wheels.position.set(0,.82,2.63)
m.sign.position.set(34,1.29,3.7)
function animateMarket(q,t){
 wagon.position.set(q.x-2.63*Math.sin(q.yaw),.22,q.z-2.63*Math.cos(q.yaw))
 wagon.rotation.y=q.yaw;m.wheels.rotation.x=q.roll;m.jar.visible=q.loaded
 m.sign.rotation.y=q.next?1.292:2.18
 const simmer=q.waiting[0]>0
 m.cook.position.set(45.26,.23,-5.1)
 m.cook.rotation.y=-.644+(simmer?.23*Math.sin(t*4.3):.021*Math.sin(t*1.7))
 m.cook.rotation.x=.021*Math.cos(t*3)
 m.maker.position.set(55,.38,7.87)
 m.maker.rotation.x=.067+(q.waiting[1]?.046*Math.sin(6*t):.013*Math.cos(2*t))
 for(let i=0;i<2;i++){
   const x=i?55:44,z=i?12:-1,out=q.leave[i]
   const guest=i?m.buyer:m.guest,food=i?m.parcel:m.cup
   const d=1-Math.abs(1-out*.4),dx=i?-6:-4,dz=i?3:5
   guest.position.set(x-3.8+dx*d,.21+.13*Math.abs(Math.sin(13*t))*Math.min(1,d*8),z+(i?1.5:.52)+dz*d)
   guest.rotation.y=out>2.5?Math.atan2(dx,dz):out?Math.atan2(-dx,-dz):2.62
   food.visible=out>2.5
   food.position.copy(guest.position).add(v(Math.sin(guest.rotation.y),2.11,Math.cos(guest.rotation.y)))
 }
 m.hot.visible=m.steam.visible=q.waiting[0]>0||q.leave[0]>3.5
 m.hot.position.set(44,3.32,-3.42)
 m.steam.position.set(44+.13*Math.sin(3*t),3.58+.21*Math.sin(4*t),-3.42)
 const lift=q.waiting[1]?(1-q.work[1])*(.48+.11*Math.cos(6*t)):0
 m.press.position.set(55,3.19+lift,9.58)
 m.curds.visible=q.waiting[1]>0||q.leave[1]>2.5;m.curds.position.set(55,2.94,9.58)
}
scene.add(person);person.add(m.porter,m.load,m.legA,m.legB)
setProps(m,person)
m.porter.add(m.porterEyes);m.master.add(m.masterEyes)
for(const eyes of [m.porterEyes,m.masterEyes])eyes.position.set(0,3.35,.684)
m.load.position.x=-.37
m.legA.position.set(-.31,1.29,0);m.legB.position.set(.31,1.29,0)
m.wheel.position.set(6,2.32,.1);m.wheel.scale.setScalar(.77);m.bag.position.set(22.4,1,-.9)
m.stand.position.set(19,.18,-2);m.grind.position.copy(m.stand.position);m.flow.position.set(16.56,1.62,-.55)
m.bell.position.set(14,4.6,2)
const palm=new T.Group()
scene.add(palm)
function digit(x,z,w,d,y=.09){
 let a=new T.Mesh(new T.SphereGeometry(1,22,12),new T.MeshStandardMaterial({color:0xf6b277}))
 a.scale.set(w,.43,d);a.position.set(x,y,z);palm.add(a)
}
digit(1,10,4.8,3.7)
for(let i=0;i<4;i++)digit(-3.1,7.7+i*1.5,[3,3.6,3.4,2.5][i],.83)
digit(.9,6.95,2.9,1)
function icon(id,name,label=''){let e=$(id); e.replaceChildren(createElement(name),label);e.setAttribute('aria-label',label||e.title)}
icon('sound',VolumeX);icon('home',Focus);icon('reset',RotateCcw)
// Bookmarks open a scene in this document. The main entry always offers the same save.
const entry=location.hash.slice(1)
let front=!['lake','morning','folk'].includes(entry)
let river=new River(),savedAt=-1,canSave=true,existing=false,resumePlace='folk'
try{
 const raw=localStorage.getItem(riverKey)
 if(raw){
   river=River.read(raw);existing=true
   const place=JSON.parse(raw).place
   if(typeof place==='string'&&/^(folk|mill|shop[0-5]|view[0-3]:-1|view2:[01]|view3:[0-3])$/.test(place))resumePlace=place
 }else river.story.begin()
 if(!raw||!JSON.parse(raw).meta.district){
   try{river.district.inherit(JSON.parse(localStorage.getItem(formerTownKey)))}catch{ /* Leave incompatible standalone saves intact. */ }
 }
}catch{canSave=false;river.story.begin()}
function persist(){
 if(front||!canSave||(!existing&&(overview||g.day)))return
 if(!overview&&!g.day){
   resumePlace=families?'folk':shop>=0?'shop'+shop:g.inside?'mill':'view'+zone+':'+spot
 }
 try{
   localStorage.setItem(riverKey,river.encode(resumePlace))
   existing=true;savedAt=Math.floor(river.g.time)
 }catch{canSave=false}
}
window.addEventListener('pagehide',persist)
document.addEventListener('visibilitychange',()=>{if(document.hidden)persist()})
function restartRiver(){
 river=new River();river.story.begin();canSave=true;persist()
}
let g=river.g,last=performance.now(),mode='',start=0,preview=0,hold=false,busy=false,ac,enabled=false
let zone=0
document.querySelector('nav').insertAdjacentHTML('afterend','<div id="views" role="group" aria-label="街区"><button id="town">全镇</button><button id="river">河湾</button><button id="east">东街</button></div><button id="market" aria-expanded="false" hidden><span id="marketLabel">街账</span><span id="marketData"></span></button>')
document.querySelector('footer').insertAdjacentHTML('beforeend','<button id="tea" title="下一车送豆浆摊"></button><button id="tofu" title="下一车送豆腐铺"></button><button id="help" title="帮摊主出餐" hidden></button>')
const tabs=['town','river','east','south']
let spot=-1
let overview=true,lakeTime=0
let intro=false,wage=5,speed=1,endingTime=0,follow=false
let families=null,paused=false,selected=-1
const neighbors=actors(T,m,scene,person)
const firstShop=document.createElement('button')
firstShop.id='firstShop';firstShop.textContent='去煮豆浆';firstShop.hidden=true
firstShop.style.cssText='position:fixed;left:50%;transform:translate(-50%,-100%);pointer-events:auto'
firstShop.onclick=()=>openShop(0)
$('families').append(firstShop)
import {courtView,exhibit} from './court-view.js'
let garden
$('courtOpen').onclick=()=>{
 if(!families)return
 stop();foldStreet();persist()
 garden??=courtView(()=>river.shrine,{onChange:persist})
 garden.open()
}
window.addEventListener('keydown',e=>{if(garden?.on&&e.key==='Escape')garden.close()})
const charm=$('invoke')
charm.onclick=()=>{
 if(families&&!paused&&river.shrine.cast(families)){tone(728);persist()}
}
const aids=[...document.querySelectorAll('.riverAid')]
const aidSites=[v(0,1,10),v(19,5,-2),v(3.6,3,36)]
function lendAt(j,step=1){
 if(families&&!paused&&!$('account').open&&families.assist(j,step)){tone(480);persist()}
}
aids.forEach((btn,j)=>btn.onclick=()=>lendAt(j))
function drawAids(){
 const boat=river.g.harbor;aidSites[2].set(boat.x,3,boat.z)
 const tools=$('fairTools').getBoundingClientRect()
 const bottom=$('fairNews').getBoundingClientRect().top-12
 const occupied=[]
 const prayer=river.shrine.request(families)
 const gate=prayer?.j??-1
 charm.hidden=gate<0||paused
 if(!charm.hidden){
   charm.textContent=river.shrine.incense<2?'香火不足 · 请亲手帮忙':['唤虹桥','引水磨','借东风'][gate]+' · 耗2香 · 现有'+river.shrine.incense
   charm.disabled=river.shrine.incense<2
   charm.style.top=(bottom-8)+'px'
 }
 $('courtOpen').hidden=river.shrine.lastGift<0
 $('courtOpen').textContent=Object.keys(river.shrine.items).length>0?'小院 · 礼':'小院'
 if(prayer&&!paused) $('voice').textContent=prayer.name+'「'+prayer.words+'」'+['按住断桥','推一圈磨','上拖货篓'][gate]+(river.shrine.incense<9?'，得香火':'')

 const next=$('firstShop')
 next.hidden=paused||!river.shrine.cooking(families)
 next.textContent=river.shops.stage[0]?'回灶房':'去煮豆浆'
 if(!next.hidden)next.style.top=(bottom-22)+'px'
 aids.forEach((btn,j)=>{
   const q=aidSites[j].clone().project(cam)
   const x=(1+q.x)*innerWidth/2,anchor=(1-q.y)*innerHeight/2
   const top=x<tools.right+40?tools.bottom+46:Math.max(52,tools.top-4)
   const y=Math.min(bottom-70,Math.max(top,anchor))
   const t=families.time
   const quiet=river.story.guided&&river.story.first(families)&&gate!==j
   if(gate===j&&!paused){
     btn.hidden=false
     const visible=Math.abs(q.z)<=1&&x>=48&&x<=innerWidth-48&&anchor>0&&anchor<innerHeight&&y>=top
     btn.style.left=(visible?x:innerWidth/2)+'px'
     btn.style.top=(visible?y:bottom-70)+'px'
     return
   }
   btn.hidden=quiet||paused||!families.available(j)||Math.abs(q.z)>1||x<40||x>innerWidth-40||anchor<0||anchor>innerHeight||y<top||occupied.some(([a,b])=>Math.abs(a-x)<75&&Math.abs(b-y)<45)
   if(!btn.hidden){btn.style.left=x+'px';btn.style.top=y+'px';occupied.push([x,y])}
 })
}
const orderSheet=orderView(()=>families,persist)
let previewPath=0,watching=false,project=-1,hammerAt=-Infinity,hammerSite=-1
function showSite(i){
 visiting=-1
 previewPath=0
 $('works').classList.remove('choosing')
 watching=false
 $('works').classList.remove('watching')
 $('watchWork').textContent='看看这里'
 stop();selected=-1;project=i;ctrl.enabled=i<0
 document.body.classList.toggle('constructing',i>=0)
 $('works').hidden=i<0
 home()
 if(i<0)return
 const site=sites[i],w=river.works,n=w.stages[i],free=w.budget(families)
 $('paths').hidden=true
 $('undoTrial').hidden=true
 $('improve').hidden=n!==3
 $('improve').textContent=w.branch[i]?w.paths[i*2+w.branch[i]-1]+' · 改建':'改建'
 $('watchWork').hidden=n!==3
 sites.forEach((_,j)=>$('workTabs').children[j].setAttribute('aria-pressed',i===j))
 $('workPrice').textContent='留足工钱，还能用 '+free+' 文 · '+(!n?'造价 '+site.cost+' 文':n<3?'已付清，续建免费':'已落成')
 $('workNote').textContent=n===3?'累计 · '+w.report(i):site.benefit
 const btn=$('placeWork')
 btn.disabled=!n&&free<site.cost
 btn.hidden=n===3&&i!==2
 btn.textContent=n===3?'浆 '+w.stock[0]+' · 腐 '+w.stock[1]+' ｜ '+(w.stocking?'改卖余货':'改存余货'):
   btn.disabled?'还差 '+(site.cost-free)+' 文':(n+1)+'/3　点地基'+site.steps[n]+(!n?' · 付 '+site.cost+' 文':'')
}
function choosePath(b=0){
 const i=project,w=river.works,f=river.f,box=$('paths'),base=i*2,old=w.branch[i]
 previewPath=b
 $('undoTrial').hidden=true
 $('works').classList.add('choosing')
 home()
 box.hidden=false;box.replaceChildren()
 function line(s){const p=document.createElement('p');p.textContent=s;box.append(p)}
 function button(s,click,on=false){
   const el=document.createElement('button');el.textContent=s;el.onclick=click
   el.setAttribute('aria-pressed',on);box.append(el)
   return el
 }
 line('留足工钱可用 '+w.budget(f)+' 文 · 木料 '+w.timber+' 根　｜　改建需 '+w.costs[i]+' 文、木 3 根')
 for(let j=1;j<=2;j++){
   const n=base+j-1
   const card=button((old===j?'现有 · ':'')+w.paths[n],()=>choosePath(j),b===j)
   card.className='sample'
   for(const s of [w.effects[n],w.estimate(n)]){
     const row=document.createElement('small');row.textContent=s;card.append(row)
   }
 }
 const need=w.need(f,i),n=base+b-1
 line(b?(b===old?'现有 · ':'试摆 · ')+w.advice(f,n):'点一式在河湾试摆，确认前不花钱。')
 line(need||(old?'替换原式，重新记账。':'')+'木匠四日后再接活。')
 button('暂且不建',()=>showSite(i))
 if(b&&b!==old&&!need)button('就建'+w.paths[n],()=>{
   if(project===i&&w.improve(f,i,b)){
     persist();tone(630);showSite(i)
     $('workNote').textContent=w.paths[n]+'落成 · 可用 '+w.budget(f)+' 文，余木 '+w.timber+' 根'
   }
 },true)
}
$('undoTrial').onclick=()=>showSite(project)
$('improve').onclick=()=>choosePath(previewPath)
$('watchWork').onclick=()=>{
 if(watching){showSite(project);return}
 watching=true
 home()
 $('works').classList.add('watching')
 $('watchWork').textContent='回营造'
}
$('worksOpen').onclick=()=>showSite(0)
$('closeWorks').onclick=()=>showSite(-1)
sites.forEach((_,i)=>$('workTabs').children[i].onclick=()=>showSite(i))
// Pick the bounded work site in world space, including its flag poles.
$('works').onclick=e=>{
 if(e.target!==$('works')||project<0||river.works.ready(project))return
 const ray=new T.Raycaster(),s=sites[project]
 cam.updateMatrixWorld()
 ray.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},cam)
 const dx=[6,2.8,4][project],dz=[3.3,2.7,3.4][project]
 if(ray.ray.intersectsBox(new T.Box3(v(s.x-dx,0,s.z-dz),v(s.x+dx,3.4,s.z+dz))))$('placeWork').click()
}
$('placeWork').onclick=()=>{
 const w=river.works,now=performance.now()
 if(now-hammerAt<300||project<0)return
 const policy=project===2&&w.ready(2)
 if(policy)w.stocking=!w.stocking
 else if(!w.build(river,project))return
 hammerSite=policy?-1:project
 hammerAt=now;tone(w.ready(project)?640:290+70*w.stages[project])
 persist();showSite(project)
}
window.addEventListener('keydown',e=>{if(project>=0&&e.key==='Escape')showSite(-1)})
function drawWorks(day,now){
 const w=river.works
 sites.forEach(({x,z},i)=>{
   for(let b=1;b<=2;b++){
     const part=m['worksPath'+i+b]
     part.visible=!day&&(project===i&&previewPath?previewPath:w.branch[i])===b
     if(part.visible)part.position.set(x,0,z)
   }
   const mark=m['worksMark'+i]
   mark.position.set(x,.09*Math.sin(now*.005),z)
   mark.visible=project===i&&!w.ready(i)
   for(let j=0;j<3;j++){
     const part=m['works'+i+j]
     part.visible=!day&&w.stages[i]>j
     if(part.visible)part.position.set(x,hammerSite===i&&j===w.stages[i]-1?Math.max(0,1-(now-hammerAt)/200)**2:0,z)
   }
 })
 m.worksGear.visible=!day&&w.stages[1]>=2
 m.worksGear.position.set(8.48,2.32,2.1)
 m.worksGear.rotation.z=w.ready(1)?-river.g.angle:0
 if(!day&&w.ready(1))m.wheel.rotation.z=river.g.angle*.33
 for(const i of [0,1]){
   const jar=m['worksStock'+i],tray=m['worksCurd'+i]
   jar.visible=!day&&i<w.stock[0]
   tray.visible=!day&&i>=2-w.stock[1]
   jar.position.set(sites[2].x+(i?1.32:-1.32),0,sites[2].z)
   tray.position.copy(jar.position)
 }
 const chips=m.worksChips,u=(now-hammerAt-145)/340
 chips.visible=hammerSite>=0&&u>=0&&u<1&&!day
 if(chips.visible){
   const site=sites[hammerSite]
   chips.position.set(site.x,(hammerSite?1.52:0)*(w.stages[hammerSite]-1)+.42+3*u*(1-u),site.z)
   chips.scale.set(1+u*1.4,1-u,1+u)
 }
 if(!families){
   m.worksSilk.visible=m.worksSteamer.visible=false
   m.worksLoom.visible=m.worksBobbin.visible=!day&&river.neighbors.loomDay>0
   m.worksLoom.position.set(28.6,0,3.75);m.worksBobbin.position.set(28.6,2.34,3.75)
 }
 const p=river.g,show=!!families&&w.ready(0)
 const stride=p.phase==='rest'||p.phase==='wait'?0:Math.sin(p.steps)
 // Keep to the far side of the deck, away from the hired bean carrier.
 const z=p.z-.87*Math.max(0,Math.min(1,(12-Math.abs(p.x))/6))
 const y=p.y+.11*Math.abs(stride)
 const wave=w.usage[0]===1&&p.phase==='rest'&&p.dir===1?Math.min(1,p.wait*4,(2-p.wait)*3):0
 const yaw=p.yaw*(1-wave)
 for(let j=0;j<3;j++){
   const steam=m['worksSteam'+j],age=p.time-w.firstCup,u=age*.6-j*.37
   steam.visible=!day&&w.firstCup>=0&&u>0&&u<1
   if(steam.visible){
     steam.position.set(18.1+.34*Math.sin(6*u+j),3.2+2*u,-.4)
     steam.scale.setScalar(1.5*Math.sin(Math.PI*u))
   }
 }
 for(const name of ['worksRunner','worksBeans','worksFoot0','worksFoot1','worksHand']){
   const part=m[name],foot=name.startsWith('worksFoot')
   part.visible=show&&(name!=='worksBeans'||p.dir===1&&p.phase!=='rest')
   if(!part.visible)continue
   if(name==='worksHand'){
     part.position.set(p.x+.41*Math.cos(yaw),y+1.47,z-.41*Math.sin(yaw))
     part.rotation.set(0,yaw,wave*(2.18+.42*Math.sin(p.wait*13)),'YXZ')
     continue
   }
   part.position.set(p.x,y+(foot ? .75 : 0),z)
   part.rotation.set(foot?(name.endsWith('0') ? .65 : -.65)*stride:0,yaw,0,'YXZ')
 }
}
let visiting=-1
import {folkView as townsfolkView} from './townsfolk-view.js'
import {templeModel,shrineUI} from './temple.js'
// A restart replaces the entire River. Dialog callbacks must follow the live save.
const district=new Proxy({},{
 get:(_,k)=>{const d=river.district,x=d[k];return typeof x==='function'?x.bind(d):x},
 set:(_,k,x)=>{river.district[k]=x;return true}
})
const streetFree=()=>!!families&&!paused&&!front&&!overview&&!garden?.on&&project<0&&visitor<0&&
 !river.story.first(families)&&!document.hidden&&!document.querySelector('dialog[open]')&&!owner&&!grip.active
const callers=townsfolkView(district,{m,scene,cam,visible:streetFree,free:streetFree,onStart:()=>{stop();foldStreet()},onChange:persist})
callers.shrine=templeModel()
const temple=shrineUI(district,{onChange:persist,face:callers.face,onTalk:callers.talk,onInvite:callers.invite,
 onGift:callers.thank,onLocal:i=>seeGuest(i),onCourt:()=>$('courtOpen').click()})
$('visitTown').onclick=()=>{stop();foldStreet();temple.open('folk')}
const fairUI=folkView(()=>families,focusPerson,persist,i=>{visiting=i;selected=i;home()})
$('skipDawn').onclick=()=>{
 if(river.f.day===1&&river.f.time<2.7&&!river.story.bridge)river.story.started=false
 river.story.guided=false;persist()
}
function foldStreet(menu=''){
 const group=$('families')
 for(const id of ['showPeople','showTrade']){
   const active=id===menu
   group.classList.toggle(id,active)
   $(id).setAttribute('aria-expanded',String(active))
 }
 $('tradeTools').hidden=menu!=='showTrade'
 $('portraits').hidden=menu!=='showPeople'
}
for(const id of ['showPeople','showTrade']){
 $(id).onclick=()=>foldStreet($(id).getAttribute('aria-expanded')==='true'?'':id)
}
$('families').addEventListener('click',e=>{
 if(e.target.closest('#tradeTools button,#audit,#journalOpen,#portraits button'))foldStreet()
})
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&families&&!document.querySelector('dialog[open]'))foldStreet()
})
import {icons as portraitsArt,colors as inks} from './folk-art.js'
import {ITEMS as gifts} from './offerings.js'
const encounter=$('encounter')
let present=null
let visitor=-1,prior=-1,returnToShop=-1,offering=-1
function leaveGuest(){
 if(visitor<0)return
 if(offering>=0)river.shrine.waiting[offering]=0
 if(present){scene.remove(present);present=null}
 encounter.close();visitor=offering=-1
 selected=prior;visiting=returnToShop;persist();home()
}
function seeGuest(i,g=-1){
 if(visitor<0){
   prior=selected;returnToShop=visiting;stop();foldStreet()
   visiting=-1;selected=visitor=i;home()
   encounter.showModal()
 }
 if(present){scene.remove(present);present=null}
 if(g>=0){present=exhibit(gifts[g].id);scene.add(present)}
 offering=g
 const s=river.shrine,p=s.profile(families,i),gift=g>=0
 encounter.style.setProperty('--dye',inks[i])
 $('guestFace').innerHTML=portraitsArt['face'+i]
 $('guestName').textContent=p.name+'  ·  '+p.job
 $('guestRank').textContent=p.label
 $('guestTitle').textContent=gift?'第 '+s.days[g]+' 日  ·  送来'+gifts[g].name:p.wish
 $('guestBio').textContent=gift?'':p.bio
 $('guestSpeech').textContent=gift?'「'+s.words(i,s.lineId[g])+'」':p.quote?'「'+p.quote+'」':''
 $('guestPast').textContent=gift?'':[...p.history.filter(x=>x!==p.quote),p.last].filter(Boolean).join('\n')
 const buttons=$('guestAnswers')
 buttons.replaceChildren()
 if(!gift&&p.today&&s.heard[i]&&river.district.replyDay?.[i]!==families.day){
   for(const [choice,answer] of river.district.options(i)){
     const b=document.createElement('button')
     b.textContent=choice
     b.onclick=()=>{if(river.district.answer(i,choice,answer)){persist();seeGuest(i)}}
     buttons.append(b)
   }
 }else if(!gift&&river.district.answers?.[i]){
   $('guestSpeech').textContent=river.district.answers[i]
 }
 $('guestFeed').hidden=gift||!s.canFeed(families,i)
 $('guestTalk').hidden=!gift&&p.today
 $('guestTalk').textContent=gift?'听听近况':'陪'+p.name+'聊聊'
 $('guestBye').textContent=gift?'收下心意':'回河湾'
 $('guestFoot').textContent=gift?'':(p.today?'今日已聊过，明日再来。':'每天聊一次，亲密 +1。')+(s.rank(families,i)<2?'成为知己后，会收到专属谢礼。':'')
 if(!gift&&s.mealsFor[i]===families.day)$('guestFoot').textContent=families.phase<6?'晚饭已给'+p.name+'留好。':'吃过你留的饭了。明天再来看看吧。'
 encounter.scrollTop=0
}
$('guestTalk').onclick=()=>{
 const s=river.shrine
 if(offering>=0)s.waiting[offering]=0
 else s.chat(families,visitor)
 persist();seeGuest(visitor)
}
$('guestFeed').onclick=()=>{if(river.shrine.feed(families,visitor)){persist();seeGuest(visitor)}}
$('guestBye').onclick=leaveGuest
encounter.oncancel=e=>{e.preventDefault();leaveGuest()}
$('introduce').onclick=()=>{if(selected>=0)seeGuest(selected)}
function checkVisitor(){
 $('introduce').hidden=selected<0||visiting>=0||project>=0
 if(visitor>=0||project>=0||paused||grip.active||owner||document.hidden||document.querySelector('dialog[open]'))return
 const s=river.shrine,g=s.pending
 if(g>=0){persist();seeGuest(s.giver[g]-1,g)}
}
function focusPerson(i){
 foldStreet()
 if(i>=0&&i!==selected&&river.story.visits[i]>=2){
   river.story.meet=i+1;river.story.when=river.f.time
 }
 visiting=-1
 selected=i===selected?-1:i;home()
}
function openTown(){
 foldStreet()
 visiting=-1
 stop()
 families=river.f;g=new Mill();guideCamera=true
 overview=intro=follow=paused=false;spot=selected=-1;zone=0;speed=1
 document.body.classList.remove('chapter','intro','final')
 document.body.classList.add('folk')
 for(const name in m)if(name.startsWith('day'))m[name].visible=false
 lake.show(false);neighbors.visible(true);ctrl.enabled=true
 $('leaveFolk').textContent=fromBay?(river.g.inside?'回磨坊':'回河湾'):'回西湖'
 persist()
 updateUI();home();last=performance.now()
}
let fromBay=null
document.querySelector('footer').insertAdjacentHTML('beforeend','<button id="enterShop" class="free-only">进店</button><button id="bayLife" class="free-only">四家生计</button>')
let shop=-1,shopMessage='',showUntil=0
let roomView
const kitchenProxy={get cam(){return roomView?.cam},set aim(value){if(roomView)roomView.aim=value}}
const grip=handcraft(m,canvas,cam,kitchenProxy,()=>{
 const blocked=overview||intro||document.hidden||!!document.querySelector('dialog[open]')
 const scope=blocked?'':shop===0||shop===1?'cook':!families||watching?'':project>=0?'site':selected<0&&visiting<0?'street':''
 return {scope,r:river,shop,i:project,b:previewPath}
},(id,target)=>{
 const f=river.f,w=river.works,i=project
 if(id.startsWith('Basket')){
   if(target&&!river.shops.space(shop))return '船货已满，篮子放回灶前'
   shopAct(target===1)
   return ''
 }
 if(id.startsWith('Letter')){
   if(!river.deal.act(f,id.endsWith('0')?'浆单':'腐单'))return '商帖已收，明早再来'
 }else if(i<0){
   showSite(target)
   return w.ready(target)?'小样放到原址试摆，木料送到再改建':'木料拖到红旗，一步一步建'
 }else if(id.startsWith('Model')){
   const b=Number(id.at(-1)),n=i*2+b-1
   if(w.branch[i]===b){showSite(i);return '已恢复原貌'}
   previewPath=b
   $('workNote').textContent='试摆 · '+w.paths[n]+'　'+w.effects[n]
   $('improve').textContent='比较两式'
   $('placeWork').hidden=true
   $('undoTrial').hidden=false
   return w.need(f,i)||'把木料送到原址确认 · '+w.costs[i]+'文、木3根'
 }else if(!w.ready(i)){
   if(!w.build(river,i))return '留足工钱，还差 '+(sites[i].cost-w.budget(f))+' 文'
   hammerSite=i;hammerAt=performance.now();persist();tone(490);showSite(i)
   return w.ready(i)?f.notice:sites[i].steps[w.stages[i]-1]+'完成 · 再送一捆木料'
 }else{
   if(!previewPath)return '先把小样放到原址试摆'
   if(!w.improve(f,i,previewPath))return w.need(f,i)||'已经是这一式'
   showSite(i)
 }
 persist();tone(640);return f.notice
})
function openShop(i){
 if(families)detachTown()
 stop();shop=i;overview=false;lake.show(false);g=river.g;g.inside=false
 zone=i<2?2:3;spot=i<2?i:i-2;showUntil=0
 document.body.classList.add('shopping');$('shopOverlay').hidden=false
 updateUI();home();ctrl.enabled=i>=2
 $('shopOverlay').classList.add('tofu')
 $('shopOverlay').classList.remove('reading','switching')
 if(i<2){roomView??=kitchen(m);roomView.reset();roomView.fit()}
 for(const [j,b] of [...$('shopNav').children].entries())b.classList.toggle('active',j===i+1)
 syncShop();persist()
}
for(const [i,name] of shops.entries()){
 const b=document.createElement('button');b.textContent=name;b.onclick=()=>openShop(i);$('shopNav').append(b)
}
$('goShops').onclick=()=>openShop(river.shops.stage[1]?1:0)
$('enterShop').onclick=()=>openShop(zone===2?Math.max(0,spot):spot<0?3:spot+2)
$('shopBack').onclick=()=>{
 shop=-1;document.body.classList.remove('shopping');$('shopOverlay').hidden=true
 fromBay=null;openTown()
}
$('shopRate').onclick=()=>{speed=speed===4?1:speed*2;syncShop()}
for(const [id,key,other] of [['tofuBook','reading','switching'],['tofuStreet','switching','reading']]){
 $(id).onclick=()=>{
   const panel=$('shopOverlay').classList
   panel.remove(other);panel.toggle(key)
   syncShop()
 }
}
function syncShop(){
 const {shops:s,f}=river,h=g.harbor,i=shop
 let title,hint,act,alt=''
 if(i<2){
   title=s.ready(i)?'提篮交给桂婆，或递给船夫':s.block(f,i)||s.hint(f,i)
   if(s.ready(i)&&river.deal.accepts(f,i))title='这篮交给桂婆装单，还缺 '+(river.deal.qty-river.deal.held)+' 份'
   if(river.deal.item===i&&!s.stage[i]&&!river.deal.loading)title=river.deal.result?'商帖已结，回河湾看「今日」':'货已齐，回河湾看船期'
   hint=['余柴 '+(3-s.fires)+' 份　余豆 '+f.beans+' 担　公账 '+f.till+' 文',
     '桂婆代办　'+s.destination(f,i),buyer[i]+'收货　'+(s.space(i)?'售出约 '+s.price(i)+' 文':'船舱已满'),
     '候船 '+s.dock[i]+'　到店 '+s.counter[i]+'　已售 '+s.sold[i]+' 份'].join('\n')
   act=s.action(f,i)
   if(s.ready(i))alt=s.space(i)?'送'+buyer[i]+' · 售出约'+s.price(i)+'文':'船货已满'
 }else{
   title=i===2?(h.phase==='dock'?'船靠岸了，搭把手卸货。':'碰船摇橹，送货去南埠。'):
     i===3?'先送'+(h.next?'鱼':'茶')+'，点摊主换一篓。':
     h.serve[i-4]?(i===4?'鱼上桌了，趁热吃！':'泡沫满盏，好茶。'):
     h.waiting[i-4]?(i===4?'点掌柜，给灶火扇扇风。':'点掌柜，帮客人点茶。'):(i===4?'等鱼下锅，点掌柜催船。':'茶叶还在路上，点掌柜催船。')
   hint=s.report+'\n'+s.next+'\n等船 '+s.dock[0]+' 浆 '+s.dock[1]+' 腐 · 到店 '+s.counter[0]+' 浆 '+s.counter[1]+' 腐\n'+(s.last||'卸货后随茶饭售出')
   act=i===2?(h.phase==='dock'?'卸货':'摇橹'):i===3?'先送'+(h.next?'鱼':'茶'):h.waiting[i-4]?(i===4?'扇火':'点茶'):'催送'+(i===4?'鲜鱼':'茶叶')
   if(i===3)alt=s.auto?'暂停送余货':'自动送余货去南埠'
 }
 if(shop===0&&river.story.guided&&f.day===1&&s.ready(0))title=s.space(0)?'交桂婆照眼前的需要办，托船多等一程，卖出才收钱。':'船舱满了，交给桂婆吧。'
 if(performance.now()<showUntil)title=shopMessage
 for(const [id,str] of Object.entries({shopTitle:title,shopHint:hint,shopAct:act,shopAlt:alt,shopRate:speed+'×'})){
   if($(id).textContent!==str)$(id).textContent=str
 }
 {
   for(const [id,key] of [['tofuBook','reading'],['tofuStreet','switching']]){
     $(id).setAttribute('aria-expanded',String($('shopOverlay').classList.contains(key)))
   }
 }
 $('shopAlt').hidden=!alt
}
function shopAct(second){
 const {shops:s,f}=river,h=g.harbor,i=shop
 showUntil=0
 if(i<2){
   const done=s.ready(i),route=done?s.destination(f,i):'',ok=s.act(river,i,second)
   if(!ok||done){
     shopMessage=ok?f.notice:second?'等上一批卖完再装船':s.block(f,i)||'留足工钱后不够买豆，等下一担吧'
     if(done&&ok){
       roomView.delivered(second?1:0)
       shopMessage=second?'船夫「这篮捎去'+buyer[i]+'，卖了再结钱。」':'桂婆「'+(route==='留给街坊吃'?(i?'正好，今晚添道菜。':'趁热，给街坊端去。'):route+'，我这就去。')+'」'
       $('shopOverlay').classList.remove('reading')
     }
     showUntil=performance.now()+3000
   }
 }else if(i===2)h.boat()
 else if(i===3){if(second)s.auto=!s.auto;else h.prefer(1-h.next)}
 else h.help(i-4)
 persist();syncShop()
}
$('shopAct').onclick=()=>shopAct(false)
$('shopAlt').onclick=()=>shopAct(true)
$('bayLife').onclick=()=>{
 if(busy||families||g.day)return
 fromBay={zone,spot}
 $('leaveFolk').textContent=g.inside?'回磨坊':'回河湾'
 openTown()
}
$('openFolk').onclick=$('lakeTown').onclick=()=>{fromBay=null;openTown()}
$('folkLake').onclick=()=>{fromBay=null;leaveTown()}
import {today,horizon} from './today.js'
const dayBook=$('dayBook')
$('dayClose').onclick=()=>dayBook.close()
$('dayOpen').onclick=()=>{
 foldStreet()
 const q=today(river),j=river.journey
 $('dayStamp').textContent='第 '+river.f.day+' 日'
 $('dayName').textContent=(river.story.guided&&river.f.day===1?'第一章 · ':'')+q.title
 $('dayGoal').textContent=horizon(river)
 $('dayLine').textContent=q.line
 $('dayCost').textContent=q.effect
 const log=[...j.notes.split('\n').filter(Boolean).slice(0,2).map(line=>'今日　'+line)]
 if(j.yesterday)log.push('昨日　'+j.yesterday.split('\n')[0])
 $('dayLog').hidden=!log.length
 $('dayLog').textContent=log.join('\n')
 $('dayGo').textContent=q.label
 dayBook.showModal()
}
$('dayGo').onclick=()=>{
 const q=today(river)
 dayBook.close()
 switch(q.to){
   case 'watch':focusPerson(-1);paused=false;speed=1;break
   case 'person':if(selected!==q.id)focusPerson(q.id);break
   case 'order':$('orderBook').click();break
   case 'shop':openShop(q.id);break
   case 'site':showSite(q.id);break
   case 'council':readJournal();break
   case 'life':$('audit').click();$('accounts').lastElementChild.click();break
   case 'home':selected=visiting=q.id;home();break
 }
}
const journal=$('journal')
function readJournal(){
 const f=river.f,j=river.journey,marks=j.marks(river),done=marks.filter(Boolean).length
 journal.replaceChildren()
 function line(text,tag='p'){
   const el=document.createElement(tag);el.textContent=text;journal.append(el);return el
 }
 function action(label,fn){
   line(label,'button').onclick=()=>{journal.close();fn?.()}
 }
 line('河湾志 · 从渡口到市镇　'+done+'/3','h2')
 for(const [i,p] of f.people.entries()){
   if(river.story.visits[i])line(p.name+'记得你帮忙 '+river.story.visits[i]+' 回 · '+river.story.wish(i))
 }
 const tasks=[j.hint(f),river.deal.open?'备好货，赶在约定前送到':f.time*180/32>=95||river.deal.result?'明早接一单，按时送到':'接一笔订单，按时送到','去营造，选一处工地落建三次']
 marks.forEach((s,i)=>line(s?'朱记　'+s:'○　'+tasks[i]))
 if(done<3){
   if(!marks[0])action('去帮忙',()=>{focusPerson(-1);paused=false;speed=1})
   if(!marks[1])action('看订单',()=>$('orderBook').click())
   if(!marks[2])action('去营造',()=>$('worksOpen').click())
 }else{
   const free=river.works.budget(f)
   line('街坊合议 · '+j.status(f.day))
   line(j.report(0)+'　'+j.report(1))
   line((j.last?j.last+'。':'')+'历次船赏 '+j.trade*5+' 文，饭贴 '+j.care*4+' 文。')
   if(!j.plan||f.day>=j.start+4){
     line('预留工钱后可拨 '+free+' 文。两案各费 12 文，选定后明起四日不可改。'+(free<12?'还缺 '+(12-free)+' 文。':''))
     line('快船行　每准时交一单加收 5 文，三单回本。两单开栈，四单后每班多收 2 文。')
     line('街坊会　每日饭前给手头最紧的街坊 4 文。两次开棚，四次后每班缺粮添饭，粮足替街坊付 2 文。')
     if(free>=12)for(const [i,name] of ['快船行','街坊会'].entries())action('办'+name,()=>{j.choose(river,i+1);persist();readJournal()})
   }else{
     line(j.plan===1?'准时交一单加收 5 文。':'每日饭前给手头最紧的街坊 4 文。')
     line('桥东两次开张，四次成铺。短工每班 2 文，第三班起 3 文。')
     action('看订单',()=>$('orderBook').click())
   }
 }
 action('收起')
 journal.showModal()
}
$('journalOpen').onclick=readJournal
function detachTown(){
 persist();visiting=-1;$('account').close();neighbors.visible(false)
 m.dayPunt.visible=m.dayPatch.visible=false
 document.body.classList.remove('folk');families=null
 g=river.g;selected=-1;speed=1;paused=false
}
function leaveTown(){
 detachTown()
 if(fromBay){
   zone=fromBay.zone;spot=fromBay.spot
   fromBay=null
   $('leaveFolk').textContent='回西湖'
   stop();updateUI();home()
 }else{g.inside=false;chapter(false)}
}
$('leaveFolk').onclick=leaveTown
$('workshop').onclick=()=>{
 fromBay={zone:1,spot:-1};river.g.inside=true
 leaveTown()
}
$('newTown').onclick=()=>{
 if($('newTown').textContent==='重开小镇'){$('newTown').textContent='确认重开？';return}
 $('account').close();restartRiver();openTown()
}
$('fairSpeed').onclick=()=>{speed=speed===8?1:speed*2}
$('audit').addEventListener('click',()=>{
 persist()
 $('accountsTitle').textContent=canSave?'河湾账房':'无法存档'
})
$('freeze').onclick=()=>{paused=!paused;persist()}
$('raisePay').onclick=()=>{families.toggle();persist()}
$('townView').onclick=()=>focusPerson(-1)
const lake=lakeView(m,render,visit,dt=>{
 if(front||!existing)return null
 if(dt&&!paused)river.play(dt)
 if(savedAt!==Math.floor(river.g.time))persist()
 return river.f
})
for(const id of ['tea','tofu','help'])$(id).classList.add('free-only')
document.querySelector('footer').insertAdjacentHTML('beforeend','<button id="follow" hidden>跟去南埠</button><button id="southWork" hidden>摇橹</button>')
function chapter(on){
 if(busy)return
 stop()
 if(on){
   g=new Mill(new Morning(wage))
 }else{
   g=river.g
   for(const name in m)if(name.startsWith('day'))m[name].visible=false
 }
 overview=!on;intro=on;zone=1;spot=-1;follow=false;endingTime=0
 speed=1;$('speed').textContent='1×'
 document.body.classList.toggle('chapter',on)
 document.body.classList.toggle('intro',on)
 document.body.classList.remove('final')
 $('follow').hidden=$('southWork').hidden=true
 $('restartTitle').textContent=on?'早市再来一次？':'重新开局？'
 $('restart').querySelector('p').textContent=on?'本次收入将清空，回到开市前。':'本局的桥、送货和出餐进度都会清空。'
 lake.show(overview);ctrl.enabled=false;updateUI();home()
}
$('chapterStart').onclick=$('replay').onclick=()=>chapter(true)
$('freePlay').onclick=$('exitDay').onclick=()=>chapter(false)
$('wage').onclick=()=>{
 wage=wage===5?9:5
 $('quote').textContent=wage===5?'平日 · 5 文　⇄':'赶工 · 9 文　⇄'
 chapter(true)
}
$('begin').onclick=()=>{
 intro=false;document.body.classList.remove('intro');ctrl.enabled=true
 last=performance.now();home();tone(415)
}
$('wallet').onclick=()=>{stop();openBook(g)}
$('resume').onclick=()=>$('book').close()
$('speed').onclick=()=>{speed=speed===1?2:speed===2?4:1;$('speed').textContent=speed+'×'}
$('follow').onclick=$('tag').onclick=()=>{
 if(!g.day||busy)return
 stop();g.inside=false;follow=true
 zone=g.day.atDock||g.day.onRoad?3:1;spot=-1;updateUI();home()
}
$('southWork').onclick=()=>{g.harbor.boat();tone(290)}
function visit(i){
 if(busy)return
 persist();beginChange()
 setTimeout(()=>{
   overview=i<0
   g.inside=i===1
   zone=overview||i===8?0:i<2?1:i<4?2:3
   spot=zone===3?i-4:zone===2?i-2:-1
   updateUI();lake.show(overview);home()
   finishChange()
 },230)
}
icon('backLake',ArrowLeft,'西湖')
document.querySelector('nav').prepend($('backLake'))
$('backLake').onclick=()=>visit(-1)
$('views').insertAdjacentHTML('beforeend','<button id="south">南埠</button>')
document.querySelector('footer').insertAdjacentHTML('beforeend','<button id="boat" title="摇橹，靠岸后托起两篓货"></button><button id="fair" title="换一筐先送"></button><button id="inn" title="酒楼扇火，没到货就先送鱼"></button><button id="cha" title="茶馆点茶，没到货就先送茶"></button>')
$('market').onclick=()=>{
 const open=$('market').getAttribute('aria-expanded')==='true'
 $('market').setAttribute('aria-expanded',String(!open))
 $('marketLabel').textContent=open?'街账':'收起'
}
const points=['boat','fair','inn','cha']
for(const id of points)$(id).classList.add('free-only')
function southAct(i){
 if(shop>=2&&i!==shop-2){openShop(i+2);return}
 const h=g.harbor
 if(i===0)h.boat()
 else if(i===1)h.prefer(1-h.next)
 else h.help(i-2)
 if(spot!==i){spot=i;updateUI();home()}
 tone([290,370,460,572][i])
}
points.forEach((id,i)=>$(id).onclick=()=>southAct(i))
for(const [i,id] of tabs.entries())$(id).onclick=()=>{zone=i;spot=-1;stop();updateUI();home()}
icon('tea',Soup,'豆浆摊');icon('tofu',Package,'豆腐铺')
function route(i){g.market.choose(i);tone(i?415:523)}
$('tea').onclick=()=>route(0);$('tofu').onclick=()=>route(1)
function order(i){if(g.market.waiting[i]){g.market.help(i);tone(670)}else route(i)}
$('help').onclick=()=>order(g.market.waiting[0]?0:1)
function tone(f,t=.15){
 if(!enabled)return
 const o=ac.createOscillator(),a=ac.createGain()
 o.type='sine';o.frequency.value=f;a.gain.value=.07;a.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+t)
 o.connect(a);a.connect(ac.destination);o.start();o.stop(ac.currentTime+t)
}
$('sound').onclick=()=>{
 ac??=new AudioContext();ac.resume();enabled=!enabled
 $('sound').title=enabled?'关闭声音':'开启声音';icon('sound',enabled?Volume2:VolumeX);tone(560,.45)
}
let autoFrame=true,guideCamera=true
ctrl.addEventListener('start',()=>{if(families){guideCamera=false;if(selected>=0)autoFrame=false}})
function home(){
 if(cam.view?.enabled)cam.clearViewOffset()
 autoFrame=true
 const a=innerWidth/innerHeight
 cam.aspect=a;cam.updateProjectionMatrix()
 if(families){
   const close=selected>=0
   const d=close?Math.max(20,13/a):Math.max(74,66/a)
   cam.fov=40;cam.far=480;cam.updateProjectionMatrix()
   ctrl.enableRotate=ctrl.enableZoom=true;ctrl.minDistance=8;ctrl.maxDistance=200
   if(project>=0){
     const {x,z}=sites[project]
     const crossing=watching&&project===0
     if($('works').classList.contains('choosing')){
       const side=matchMedia('(orientation:landscape) and (min-width:800px), (orientation:landscape) and (max-height:520px)').matches
       const panel=$('works').querySelector('section').getBoundingClientRect()
       cam.setViewOffset(innerWidth,innerHeight,side?-panel.right/2:0,side?0:-innerHeight*.18,innerWidth,innerHeight)
     }
     ctrl.target.set(crossing?7:x+(project===0&&a<.9?3.3:0),1.5,crossing?8:z)
     cam.position.copy(ctrl.target).addScaledVector(v(-.28,.68,.68),crossing?Math.max(31,39/a):Math.max(31,(project===0?30:21)/a))
     ctrl.update();return
   }
   if(visiting>=0){
     ctrl.target.set(frontage[visiting],1.45,26.55)
     cam.position.copy(ctrl.target).addScaledVector(v(-.12,.48,.85),Math.max(17,11/a))
     ctrl.update();return
   }
   ctrl.target.set(10,0,18)
   if(close)ctrl.target.copy(neighbors.cast[selected].position).add(v(0,1.6,0))
   cam.position.copy(ctrl.target).addScaledVector(close?v(-.29,.51,.81):v(-.15,.802,.58),d)
   ctrl.update()
   return
 }
 if(g.day&&(intro||g.day.ended||follow)){
   const portrait=innerWidth<=740&&!(innerHeight<=560&&innerWidth>=570)
   const end=g.day.ended
   const d=follow?Math.max(19,14/a):intro?(portrait?28:24):(portrait?42:37)
   cam.fov=38;cam.updateProjectionMatrix()
   ctrl.minDistance=9;ctrl.maxDistance=160;ctrl.enableRotate=ctrl.enableZoom=follow
   ctrl.target.copy(follow?v(g.x,2,g.z):intro?v(-20,2,7):v(-3,1,19))
   cam.position.copy(ctrl.target).addScaledVector(follow?v(-.36,.55,.754):end?v(.38,.54,.748):v(.805,.375,.46),d)
   ctrl.update()
   if(!follow){
     const offset=v(portrait?0:-d*a*.136,portrait?-d*.137:0,0).applyQuaternion(cam.quaternion)
     ctrl.target.add(offset);cam.position.add(offset);ctrl.update()
   }
   return
 }
 const south=zone===3&&spot>=0
 const stall=zone===2&&spot>=0
 const d=g.inside?10:g.day&&zone===1?Math.max(58,69/a):stall?Math.max(32,26/a):zone===0?Math.max(148,189/a):zone===1?Math.max(97,123/a):zone===2?Math.max(82,77/a):south?Math.max(spot===2?63:47,53/a):Math.max(90,188/a)
 cam.far=Math.max(440,1.75*d+130)
 cam.fov=g.inside?Math.min(86,Math.max(38,43/a)):37;cam.updateProjectionMatrix()
 ctrl.enableRotate=ctrl.enableZoom=!g.inside
 const places=[[2,0,30],[14,1,35],[41,4,37],[-19,2,37]]
 ctrl.target.set(...(g.inside?[18.88,2.42,-2.1]:zone===0?[18,.6,18]:zone===2?[49,1.5,4]:zone===3?(south?places[spot]:[16,1,34]):[0,.3,0]))
 if(stall)ctrl.target.set(...(spot?[55,3.7,8.8]:[44,3,-3.5]))
 if(g.day&&zone===1&&!g.inside)ctrl.target.set(0,1,6)
 ctrl.minDistance=g.inside?4:stall?16:28;ctrl.maxDistance=g.inside?Math.max(9,d):Math.max(d*1.75,130)
 cam.position.copy(ctrl.target).addScaledVector(g.inside?v(.03,.38,.924):zone===2?v(-.13,.546,.828):zone===3?(spot===0?v(.19,.79,.583):v(-.125,.54,.83)):v(-.14,.62,.773),d)
 ctrl.update()
}
onresize=()=>{render.setPixelRatio(Math.min(devicePixelRatio,2));render.setSize(innerWidth,innerHeight);home()}
onresize()
function updateUI(){
 document.body.classList.toggle('in',g.inside)
 for(const [i,id] of tabs.entries())$(id).setAttribute('aria-pressed',String(i===zone))
 const east=zone===2&&!g.inside
 const south=zone===3&&!g.inside
 document.body.classList.toggle('east',east||south)
 document.body.classList.toggle('south',south)
 for(const id of ['market','tea','tofu'])$(id).hidden=!east
 $('enterShop').hidden=overview||!!g.day||!!families||zone<2||shop>=0
 $('bayLife').hidden=overview||!!g.day||!!families||zone>1
 $('market').hidden=!east&&!south
 if($('market').dataset.zone!==String(zone)){
   $('market').dataset.zone=String(zone)
   $('market').setAttribute('aria-expanded','false')
   $('marketLabel').textContent='街账'
 }
 for(const id of points)$(id).hidden=!south
 if(!east)$('help').hidden=true
 document.querySelector('h1').textContent=overview?'西湖春晓':(east||south)&&spot>=0?destinations[(east?2:4)+spot][0]:east?'东街早市':south?'南埠水市':'河湾磨坊'
 icon('palm',g.inside?RefreshCw:Hand,g.inside?'推磨':'借手')
 icon('build',g.bridge?Hammer:Footprints,g.bridge?'拆桥':'铺桥')
 $('build').hidden=(!g.day&&river.works.ready(0))||g.inside||east||south;$('palm').hidden=east||south||g.bridge&&!g.inside
 $('enter').hidden=east||south
 icon('enter',g.inside?ArrowLeft:DoorOpen,g.inside?'回河湾':'进磨坊')
 icon('action',g.inside?RefreshCw:DoorOpen)
 $('action').title=g.inside?'一起推磨':'进磨坊'
 $('action').setAttribute('aria-label',$('action').title)
 $('palm').title=g.inside?'按住推磨':'按住借手'
 $('build').title=g.bridge?'捏起桥板':'从一侧桥头划到另一侧，或点此铺桥'
}
function beginChange(){
 busy=true;stop();ctrl.enabled=false
 document.body.classList.add('changing')
 $('veil').style.opacity=1
}
function finishChange(){
 busy=false;ctrl.enabled=!overview
 document.body.classList.remove('changing');$('veil').style.opacity=0
}
function enter(){
 if(busy)return
 if(g.day){follow=false;zone=1;spot=-1}
 beginChange();tone(523,.4)
 setTimeout(()=>{g.inside=!g.inside;updateUI();home();finishChange()},245)
}
function bridge(){g.bridge?g.remove():g.lay();tone(320);updateUI()}
let owner=null,stallTap=null,aidDrag=null
function stop(){
 grip.cancel()
 g.palm=false;hold=false;mode='';preview=0;ctrl.enabled=!overview&&!busy
 owner=null;stallTap=null;aidDrag=null
}
$('build').onclick=bridge;$('enter').onclick=enter;$('home').onclick=()=>{follow=false;if(g.day)zone=1;spot=-1;updateUI();home()}
$('reset').onclick=()=>{stop();if(!g.day)$('restart').querySelector('p').textContent='将同时清空河湾四家的积蓄、生产、桥梁和商铺进度。西湖街坊不受影响。';$('restart').showModal()}
$('keep').onclick=()=>$('restart').close()
$('again').onclick=()=>{
 $('restart').close()
 if(g.day){chapter(true);return}
 restartRiver();g=river.g;spot=-1;stop();updateUI();home()
}
function lend(e){
 if(busy||owner!=null||!e.isPrimary||e.button!==0)return
 owner=e.pointerId;stallTap=null;e.currentTarget.setPointerCapture(e.pointerId)
 if(g.inside)hold=true;else g.palm=true
}
$('palm').onpointerdown=lend
$('action').onpointerdown=e=>{if(g.inside)lend(e)}
$('action').onclick=e=>{if(!g.inside)enter();else if(!e.detail)g.push(.65)}
$('palm').onkeydown=e=>{if(e.code==='Space'||e.code==='Enter'){if(g.inside)hold=true;else g.palm=true}}
window.addEventListener('keyup',e=>{if(owner==null&&['Space','Enter'].includes(e.code))stop()})
window.addEventListener('blur',stop)
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
window.addEventListener('resize',stop)
const pointer=new T.Raycaster()
function stallAtPointer(){
 const hit=pointer.intersectObjects([m.street,m.cook,m.maker,m.press],false)[0]
 if(!hit)return -1
 const {x,z}=hit.point
 if(x>=36&&x<48.6&&z>=-10.4&&z<=0)return 0
 if(x>=48.6&&x<=64.7&&z>=.9&&z<=12)return 1
 return -1
}
function portAtPointer(){
 const hit=pointer.intersectObjects([m.skiff,m.consignment,m.ferryman,m.winehouse,m.bazaar,m.teahouse,m.hawker,m.host,m.teaHost].filter(o=>o.visible),false)[0]
 if(!hit)return -1
 const o=hit.object
 return o===m.winehouse||o===m.host?2:o===m.teahouse||o===m.teaHost?3:o===m.bazaar||o===m.hawker?1:0
}
function point(e){
 pointer.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam)
 return pointer.ray.intersectPlane(new T.Plane(v(0,1,0),g.inside?-2.8:-.39),v())||v(100,0,0)
}
canvas.addEventListener('pointerdown',e=>{
 if(shop>=0&&shop<2){
   const n=river.shops.stage[shop]
   if(e.isPrimary&&!river.shops.ready(shop)&&roomView.hit(e,n))shopAct(false)
   return
 }
 if(families){
   if(!e.isPrimary)return
   const ground=point(e)
   if(visiting>=0&&(river.life.canTeach(families,visiting)||river.life.canJoin(families,visiting))){
     const kid=m['prosperJunior'+visiting]
     const cart=m['prosperCart'+visiting]
     if(kid.visible&&pointer.intersectObjects(cart.visible?[kid,cart]:[kid]).length){
       stallTap={x:e.clientX,y:e.clientY,id:e.pointerId,time:e.timeStamp,student:visiting}
       return
     }
   }
   const hit=pointer.intersectObjects(neighbors.cast,true).find(h=>h.object.visible)
   if(hit){
     let node=hit.object
     while(node.parent!==scene&&node.parent)node=node.parent
     const i=neighbors.cast.indexOf(node)
     if(i>=0)stallTap={x:e.clientX,y:e.clientY,id:e.pointerId,time:e.timeStamp,actor:i}
   }else if(!paused&&owner==null&&e.button===0){
     const j=Math.abs(ground.z-10)<3.8&&Math.abs(ground.x)<6?0:
       pointer.intersectObjects([m.grind,m.grip,m.stand],false).length?1:
       pointer.intersectObjects([m.consignment,m.skiff],false).length?2:-1
     if(j>=0&&families.available(j)){
       owner=e.pointerId;ctrl.enabled=false;stallTap=null
       aidDrag={j,x:e.clientX,y:e.clientY,day:families.day}
       canvas.setPointerCapture(owner);e.stopImmediatePropagation()
     }
   }
   return
 }
 if(overview||busy||e.button!==0)return
 if(owner!=null){e.stopImmediatePropagation();return}
 stallTap=null
 if(!e.isPrimary)return
 const p=point(e)
 const tap={x:e.clientX,y:e.clientY,id:e.pointerId,time:e.timeStamp}
 if(g.day&&!g.inside){
   const hit=pointer.intersectObjects([m.dayPurse,m.dayPole].filter(o=>o.visible),false)[0]
   if(hit){stallTap={...tap,lookup:hit.object===m.dayPurse?'wallet':'follow'};return}
 }
 const port=!g.inside&&e.isPrimary&&(zone===3||zone===0)?portAtPointer():-1
 if(port>=0){
   stallTap={...tap,port}
   if(zone===3&&port===0&&g.harbor.phase==='dock'&&g.harbor.free){
     owner=e.pointerId;mode='unload';start=p.x;ctrl.enabled=false;canvas.setPointerCapture(e.pointerId);e.stopImmediatePropagation()
   }
   return
 }
 const stall=!g.inside&&e.isPrimary?stallAtPointer():-1
 if(g.inside){mode='push';start=e.clientX;g.push(.28)}
 else if(stall>=0){
   stallTap={...tap,stall}
   return
 }
 else if(Math.abs(p.z-10)<3.5&&Math.abs(p.x)<9){
   if(g.bridge){stallTap={...tap,bridge:true};return}
   else if(Math.abs(p.x)<3){g.palm=true;mode='palm'}
   else{mode='draw';start=Math.sign(p.x)}
 }else if(p.x>11&&p.x<27&&p.z>-10&&p.z<3){stallTap={...tap,door:true};return}
 else if(p.x>=31&&p.x<38&&p.z>0&&p.z<9){mode='route';stallTap={...tap,route:true}}
 else return
 owner=e.pointerId;e.stopImmediatePropagation();ctrl.enabled=false;canvas.setPointerCapture(e.pointerId)
},true)
canvas.addEventListener('pointermove',e=>{
 if(owner!=null&&owner!==e.pointerId)return
 if(stallTap&&Math.hypot(e.clientX-stallTap.x,e.clientY-stallTap.y)>8)stallTap=null
 if(aidDrag){
   const a=aidDrag,dx=e.clientX-a.x,dy=e.clientY-a.y
   a.x=e.clientX;a.y=e.clientY
   lendAt(a.j,(a.j===2?Math.max(dx,-dy):Math.hypot(dx,dy))/65)
   return
 }
 if(mode==='unload')g.harbor.raise((point(e).x-start)/9)
 if(mode==='route'){
   const p=point(e)
   if(p.x>39&&p.z<3)g.market.choose(0)
   if(p.x>39&&p.z>8)g.market.choose(1)
 }
 if(mode==='draw'){
   const p=point(e)
   if(Math.abs(p.z-10)>4)return
   preview=Math.max(0,Math.min(9,Math.round(4.5-p.x*start)))
   if(preview===9){g.lay();g.boards=9;mode='';preview=0;updateUI();tone(420)}
 }
 if(mode==='push'){g.push((e.clientX-start)/60);start=e.clientX}
})
for(const ev of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(ev,e=>{
 if(e.pointerId!==(owner??stallTap?.id))return
 if(ev==='lostpointercapture'&&owner==null)return
 const tap=stallTap
 stop()
 if(ev==='pointerup'&&tap&&e.timeStamp-tap.time<600&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<=8){
   if(tap.student!==undefined&&tap.student===visiting&&families){
     if(river.life.teach(families,visiting)||river.life.join(families,visiting)){persist();tone(562)}
     return
   }
   if(tap.actor!==undefined){focusPerson(tap.actor);return}
   if(tap.lookup){$(tap.lookup).click();return}
   if(tap.door){enter();return}
   if(tap.bridge){if(g.bridge)bridge();return}
   if(tap.route){route(1-g.market.next);return}
   if(tap.port!==undefined){
     if(zone!==3){zone=3;spot=-1;updateUI();home()}else southAct(tap.port)
   }else if(zone===2)order(tap.stall)
   else{zone=2;updateUI();home()}
 }
})
function draw(now){
 monitor(now,render.info.render.calls,front||overview?'西湖':families?'河湾':shop>=0?shops[shop]:'街区')
 const dt=Math.max(0,Math.min(.07,(now-last)*.001));last=now
 if(callers.live){callers.render(render,now);requestAnimationFrame(draw);return}
 if(garden?.on){garden.render(render,now);requestAnimationFrame(draw);return}
 if(front){lakeTime+=dt;lake.draw(lakeTime,0);requestAnimationFrame(draw);return}
 dawnFog.visible=!!families&&river.story.started&&families.time<3
 if(dawnFog.visible){
   dawnFog.position.set(Math.sin(families.time)*2,.38,12)
   dawnFog.material.opacity=.18*(1-families.time/3)
 }
 const hour=families?.time??10
 const dusk=T.MathUtils.smoothstep(hour,18,24)
 const night=T.MathUtils.smoothstep(hour,22,27)
 sun.color.setHex(0xffebcb).lerp(new T.Color(0xff9f54),dusk).lerp(new T.Color(0x8ca6ff),night)
 sun.intensity=2.35-1.95*night
 skyFill.color.setHex(0xfff8e4).lerp(new T.Color(0x8492dc),night)
 skyFill.intensity=1.83-.89*night
 windows.forEach((lamp,i)=>lamp.intensity=60*T.MathUtils.smoothstep(hour,21+i*.55,23+i*.55))
 const old=g.bridge,spin=g.angle
 const day=g.day
 if(families){
   $('visitTown').hidden=river.story.stage(families)<1
   const townLabel=district.invite||district.leaving?'街坊 · 信':district.results?.fair>district.readFair?'街坊 · 榜':'街坊'
   if($('visitTown').textContent!==townLabel)$('visitTown').textContent=townLabel
   if(!callers.on)checkVisitor()
   callers.stroll(g.time)
   callers.tick(now)
   temple.tick(now,e=>callers.take(e)||e.type==='heart'||e.type==='story')
   const rate=watching?1:speed
   const elapsed=callers.on||temple.isOpen||$("inviteDlg").open||visitor>=0||grip.active||(!watching&&(paused||project>=0))||dayBook.open||journal.open||orderSheet.open||$('account').open||document.hidden?0:dt*rate
   if(aidDrag&&(!elapsed||aidDrag.day!==families.day||!families.available(aidDrag.j)))stop()
   if(aidDrag?.j===0)lendAt(0,dt/.42)
   for(let i=0;i<rate&&elapsed;i++)river.play(dt)
   sceneTime(g,families,elapsed*32/180)
   g.palm=aidDrag?.j===0
 }else if(day?.ended)endingTime+=dt
 else if(!grip.active&&!overview&&!intro&&!$('restart').open&&!$('book').open&&!document.hidden){
   const closed=day?.closed
   for(let i=0;i<speed;i++){
     if(hold)g.push(dt*2.4)
     if(day)g.tick(dt);else river.tick(dt)
   }
   if(day?.closed&&!closed){tone(174,.9);tone(263,1.3)}
   if(day?.ended){
     stop();g.inside=false;follow=false;spot=-1;zone=1;ctrl.enabled=false
     document.body.classList.add('final')
     updateUI();home();showEnding(day)
   }
 }
 if(!overview&&!day&&Math.floor(river.g.time)!==savedAt)persist()
 if(!overview&&old!==g.bridge)updateUI()
 if(overview){lakeTime+=dt;lake.draw(lakeTime,dt);requestAnimationFrame(draw);return}
 if(shop===0||shop===1)roomView.fit()
 grip.draw()
 if(shop>=0){
   syncShop()
   if(shop<2){roomView.draw(render,shop,river.shops.stage[shop],g.time);requestAnimationFrame(draw);return}
 }
 const s=river.shops,show=!day&&!families&&!g.inside
 m.prosperLights.visible=show&&s.level>0;m.prosperGuests.visible=show&&s.level>1
 for(let i=0;i<2;i++){
   const cargo=m['prosperCargo'+i],guest=m['prosperPatron'+i],x=i?37:-16
   cargo.visible=show&&(s.dock[i]+s.counter[i]>0)
   if(s.dock[i])cargo.position.set(8+i*2,.23,37)
   else cargo.position.set(x,.24,40)
   guest.visible=show&&s.level>1
   const a=g.time*.55+i*3
   guest.position.set(x+2*Math.cos(a),.22+.1*Math.abs(Math.sin(8*a)),43+1.3*Math.sin(a))
   guest.rotation.y=-a
 }
 const life=river.life
 shopMotion(m,river,!day&&!g.inside,!!families,dt)
 const q=g.market
 animateMarket(q,g.time)
 express(m,river.f,!!day||g.inside||zone===2)
 southView(m,g.harbor,g.time,g.inside||zone===1||zone===2||!!families&&visiting>=0,g.river?.deal)
 const south=zone===3&&!g.inside,h=g.harbor
 let wharfText=''
 if(south){
   const labels=[h.phase==='dock'?'卸货':'摇橹','集市',h.waiting[0]?'扇火':'酒楼',h.waiting[1]?'点茶':'茶馆']
   for(let i=0;i<4;i++){
     const id=points[i]
     if($(id).textContent!==labels[i])icon(id,[Ship,Scale,Flame,Leaf][i],labels[i])
     $(id).setAttribute('aria-pressed',String(i===spot))
   }
   $('marketData').textContent='鱼宴 '+h.done[0]+' 席　茶 '+h.done[1]+' 盏　下一担 · '+(h.next?'茶叶':'鲜鱼')
   wharfText=!day&&river.deal.open&&!river.deal.packing?(river.deal.fast?'快船':'回船')+'正往'+river.deal.buyer+'送'+river.deal.goods+'。':spot===2&&h.serve[0]?'鱼上桌了，趁热吃！':spot===3&&h.serve[1]?'泡沫满盏，好茶。':
     spot===2&&h.waiting[0]?'灶火正旺 · '+Math.floor(100*h.work[0])+'%':spot===3&&h.waiting[1]?'茶筅拂动 · '+Math.floor(100*h.work[1])+'%':
     h.phase==='dock'?(h.free?(h.lift?'慢些，篓子沉！':'船靠岸了，搭把手？'):'摊上还有货，等伙计来取。'):h.phase==='lift'?'两筐货，上岸喽！':
     spot===1?'下一担先送'+(h.next?'茶叶':'鲜鱼')+'。':h.going?(h.target?'过桥，给茶馆送新茶。':'往东，给酒楼送鲜鱼。'):h.phase==='return'?'空船回上游了。':h.phase==='load'?'上游装货，稍等片刻。':'鲜鱼新茶，顺水而来。'
 }
 const east=!g.inside&&zone===2
 if(east){
   $('tea').setAttribute('aria-pressed',String(q.next===0))
   $('tofu').setAttribute('aria-pressed',String(q.next===1))
   const job=q.waiting[0]?'煮浆':q.waiting[1]?'压板':''
   $('help').hidden=!job
   if(job&&$('help').textContent!==job)icon('help',HandHelping,job)
   $('marketData').textContent='热浆 '+q.done[0]+' 碗　豆腐 '+q.done[1]+' 份　下一车 → '+names[q.next]
 }
 if(g.inside&&Math.floor(spin*2)!==Math.floor(g.angle*2))tone(130+Math.random()*22,.23)
 const t=g.time,w=Math.sin(g.steps),rest=['sit','rest','wait'].includes(g.phase)||g.phase==='work'&&!day?.onRoad
 m.wheel.rotation.z=.48*t;m.water.position.z=1.7*Math.sin(t*.69)
 m.spray.position.set(5.53,-1.4+.14*Math.sin(8*t),.18)
 m.spray.rotation.y=-t*1.86
 m.petals.position.set(-1.6+1.3*Math.sin(.58*t),-1.32,(t*1.72+17)%38-20)
 m.grind.rotation.y=g.angle
 m.grip.position.copy(m.stand.position);m.grip.rotation.y=.45*Math.sin(g.angle)
 m.masterEyes.scale.y=.12+.88*Math.min(1,Math.abs(t%4.3-2.2)*11)
 m.porterEyes.scale.y=.12+.88*Math.min(1,Math.abs(t%3.5-1.3)*10)
 const px=.375*Math.cos(g.angle),pz=-.375*Math.sin(g.angle)
 const radial=(px-pz)*Math.SQRT1_2
 const reach=(radial+Math.sqrt(2.92**2-.375**2+radial**2))*Math.SQRT1_2
 m.link.position.set(19+px,3.59,-2+pz)
 m.link.rotation.y=Math.atan2(reach-px,-reach-pz)
 m.master.position.set(19+reach+.6364,.34,-2-reach-.6364)
 m.boots.position.set(21.70,.34,-4.70)
 m.master.rotation.y=m.boots.rotation.y=-Math.PI/4
 m.beans.position.set(19,.18-.045*g.filled,-2)
 m.beans.rotation.y=g.angle
 m.beans.visible=m.flow.visible=g.stock>0
 m.milk.visible=g.filled>.001
 m.milk.position.set(16.56,1.46,-.55);m.milk.scale.setScalar(.22+.78*Math.sqrt(g.filled))
 m.flow.scale.x=m.flow.scale.z=1+.55*g.power
 m.bag.visible=g.delivered>0&&g.stock>0
 person.position.set(g.x,g.y+(rest?0:Math.abs(w)*.14),g.z);person.rotation.y=g.yaw
 m.porter.rotation.x=g.phase==='sit'?-.3:g.phase==='wait'?.15*Math.cos(t*4):.065
 m.porter.position.y=g.phase==='sit'?-.68:0
 m.legA.rotation.x=g.phase==='sit'?-1.36:rest?-.53*Math.sin(6*g.test):w*.55
 m.legB.rotation.x=g.phase==='sit'?-1.36:rest?0:-w*.55
 m.load.visible=g.dir===1&&g.phase!=='rest'
 m.load.rotation.x=.053*Math.sin(g.steps+.3);m.load.position.y=m.porter.position.y-(g.phase==='drop'&&g.dir===1?.64*Math.max(0,5-g.z):0)
 drawWorks(day,now)
 boards.forEach((b,i)=>{b.visible=(!!day||river.works.stages[0]<2)&&(families||g.bridge?i<g.boards:(start===1?8-i:i)<preview)})
 m.knot.visible=(!!day||!river.works.ready(0))&&g.boards>=9;palm.visible=g.palm&&!g.bridge
 if(families){
   const st=river.story
   if(st.first(families)&&st.bridge&&families.time<Math.max(5.3,st.bridge)+1.8){
     palm.visible=true
     m.knot.visible=false;for(const board of boards)board.visible=false
   }
   neighbors.draw(families,visitor,now*.001)
   if(present){
     const actor=neighbors.cast[visitor],u=actor.scale.x
     m['folkBowl'+visitor].visible=false
     present.position.copy(actor.position).addScaledVector(v(-.38,1.75+.04*Math.sin(now*.003),1.12),u)
     present.rotation.y=-.33;present.scale.setScalar(1.48*u)
   }
   if(selected<0&&project<0&&guideCamera&&st.guided&&st.first(families)){
     const t=families.time
     const [x,z,d]=t<7?[0,10,36]:t<12.6?[7,32,40]:t<18?[18,1,37]:[10,18,74]
     const center=v(x,1,z),zoom=t<18?Math.max(d,24/cam.aspect):Math.max(d,66/cam.aspect)
     const weight=1-Math.exp(-dt*2.4)
     ctrl.target.lerp(center,weight)
     cam.position.lerp(center.clone().addScaledVector(v(-.15,.802,.58),zoom),weight)
   }
   if(selected>=0&&visiting<0){
     const center=neighbors.cast[selected].position.clone().add(v(0,1.6,0))
     const t=families.time
     const dinner=Math.max(0,Math.min(1,(t-21.8)/2.2,(31-t)/2))
     const loom=selected===1&&families.river.neighbors.sewing?Math.max(0,Math.min(1,t-18.5,23-t)):0
     if(visitor>=0)center.y-=1.65
     else if(autoFrame)center.lerp(v(29.6,1.9,10),.78*dinner)
     const delta=center.clone().sub(ctrl.target)
     cam.position.add(delta);ctrl.target.add(delta)
     if(autoFrame){
       const offset=v(-.29,.51,.81).lerp(v(-.55,.65,.53),loom).lerp(v(-.14,.84,.52),dinner)
       cam.position.copy(center).addScaledVector(offset,visitor>=0?Math.max(13,8/cam.aspect):Math.max(20,13/cam.aspect))
     }
   }
   ctrl.update()
   if(watching){
     const label=river.works.story(river,project)||'累计 · '+river.works.report(project)
     if($('workNote').textContent!==label)$('workNote').textContent=label
   }
   fairUI.draw(families,selected,paused,speed,neighbors.cast,cam)
   if(visiting>=0){
     $('voice').textContent=life.words(visiting,river.f)
     $('wish').textContent=life.canJoin(families,visiting)?'点摊车，邀来合卖':life.canTeach(families,visiting)?'点徒弟，陪练一次':life.practice[visiting]===families.day&&families.time<28?'已陪练 · 入夜记一次':''
   }
   drawAids()
   render.render(scene,cam);requestAnimationFrame(draw);return
 }
 if(day){
   animateDay(m,person,g,endingTime)
   updateDay(g,zone)
   if(follow){
     if(day.onRoad&&zone!==3){zone=3;updateUI()}
     const shift=person.position.clone().add(v(0,2,0)).sub(ctrl.target)
     cam.position.add(shift);ctrl.target.add(shift)
   }
 }
 const text=east?(q.leave[0]>3?'热浆好了，当心烫！':q.leave[1]>3?'豆腐出锅，趁热带走。':q.waiting[0]?'朱伞下炉火正旺，浆快开了。':q.waiting[1]?'檐下，师傅正压豆腐。':q.loaded?'这一车去'+names[q.to]:q.active?'空车回磨坊了。':!g.stock?'磨坊在等下一担豆。':'磨坊出浆 · '+Math.floor(g.filled*100)+'%'):
 g.inside?(g.stock?'已磨 '+g.cups+' 碗  ·  这碗 '+Math.floor(g.filled*100)+'%':'豆子用完了，等下一担。'):
 !g.stock&&g.phase==='wait'?'磨坊等着这担豆，搭把手？':
 g.pending?'等我走完这几步！':g.phase==='sit'||g.phase==='rescue'?'哎哟，差点把豆子撒了。':
 g.phase==='cross'&&!g.bridge?'慢些，篮子还在后头呢。':g.phase==='wait'&&!g.bridge?'桥缺一截，借只手？':
 ['bank','detour','arch','return'].includes(g.phase)?'走远桥，正好吹吹风。':g.delivered?'送到 '+g.delivered+' 担  ·  磨好 '+g.cups+' 碗':'天刚亮，第一担黄豆出发了。'
 const story=(!canSave?'存档不可用 · ':day?'':'第'+river.f.day+'日 · ')+(south?wharfText:text)
 if($('story').textContent!==story)$('story').textContent=story
 if(!g.inside)ctrl.update()
 const p=(g.inside?v(19,2.45,.52):v(19,6.4,2.2)).project(cam)
 const x=(1+p.x)*innerWidth/2,y=(1-p.y)*innerHeight/2
 $('action').hidden=east||south||x<30||x>innerWidth-30||y<87||y>innerHeight-127||p.z>1
 $('action').style.left=x+'px';$('action').style.top=y+'px'
 if(day&&!intro&&!day.ended){
   const u=person.position.clone().add(v(0,5.4,0)).project(cam)
   const left=(1+u.x)*innerWidth/2,top=(1-u.y)*innerHeight/2
   $('tag').hidden=g.inside||u.z>1||top<103||top>innerHeight-132||left<50||left>innerWidth-50
   $('tag').style.left=left+'px';$('tag').style.top=top+'px'
   const tagText=day.boost?'长根 · 帮磨':day.onRoad?'去南埠':day.job==='dock'?'等船':'许长根'
   if($('tag').textContent!==tagText)$('tag').textContent=tagText
   if(Math.hypot(x-left,y-top)<58)$('action').hidden=true
 }
 render.render(scene,cam);requestAnimationFrame(draw)
}
ctrl.enabled=false;lake.show(true);updateUI()
function enterWorld(place){
 front=false;document.body.classList.remove('front');$('front').hidden=true
 last=performance.now()
 if(place==='lake')return
 if(place==='morning'){chapter(true);return}
 if(place==='folk'){openTown();return}
 if(place.startsWith('shop')){openShop(Number(place.slice(-1)));return}
 const [area,point]=place==='mill'?[1,-1]:place.slice(4).split(':').map(Number)
 overview=false;zone=area;spot=point;g.inside=place==='mill'
 lake.show(false);ctrl.enabled=!g.inside;updateUI();home()
}
if(front){
 document.body.classList.add('front');$('front').hidden=false
 const room=resumePlace==='folk'?'河湾':resumePlace==='mill'?'磨坊':resumePlace.startsWith('shop')?shops[Number(resumePlace.at(-1))]:['全镇','河湾','东街','南埠'][Number(resumePlace[4])]
 const t=river.f.time
 $('frontLine').textContent=existing?'第 '+river.f.day+' 日　·　'+room+'　·　'+(t<4?'早市开张':t<21?'街坊正忙':t<25?'归家':t<28?'晚饭':'入夜'):'第一章 · 借一只手。你是河湾新来的土地，长根正等你帮他过河。'
 if(existing&&resumePlace==='folk')$('frontLine').textContent='第 '+river.f.day+' 日　·　'+today(river).title
 if(existing&&resumePlace==='folk'&&river.story.first(river.f)&&river.story.guided){
   if(t<9&&!river.story.bridge)$('frontLine').textContent='长根还在断桥边，帮他把豆子送过河。'
   else if(t<14&&river.story.bridge&&!river.story.cargo)$('frontLine').textContent='豆子送到了，去船边帮长根卸一篓货。'
 }
 $('continueGame').textContent=existing?'继续 · '+room:'走进河湾'
 if(!canSave)$('saveWarning').textContent='存档读取失败，本次暂不保存'
 $('continueGame').onclick=()=>enterWorld(resumePlace)
 $('browseLake').onclick=()=>enterWorld('lake')
}else enterWorld(entry)
requestAnimationFrame(draw)
