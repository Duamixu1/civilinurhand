import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {Hand,RotateCcw,Focus,VolumeX,Volume2,Footprints,Hammer,DoorOpen,ArrowLeft,RefreshCw,createElement} from 'lucide'
import {models} from './art.mjs'
import {Mill} from './play.js'
import {lakeView,destinations} from './lake-view.js'
import {names} from './market.js'
import {southView} from './south-view.js'
import {Ship,Scale,Flame,Leaf} from 'lucide'
import {Soup,Package,HandHelping} from 'lucide'
import {Users,Gift,Landmark,Trophy} from 'lucide'
import {Town,KEY,villager,TAGS} from './god.js'
import {clock} from './clock.js'
import {townDecor,shrineUI,SHRINE} from './shrine-view.js'
import {hud} from './hud.js'
import {cinematic,coach,board,pickups,lotView} from './story-view.js'
import {prayerView} from './prayer-view.js'
import {courtView} from './court-view.js'
import {folkView} from './folk-view.js'
const $=id=>document.getElementById(id), canvas=document.querySelector('canvas')
const render=new T.WebGLRenderer({canvas,antialias:true})
render.shadowMap.enabled=true;render.shadowMap.type=T.PCFSoftShadowMap
const scene=new T.Scene(),cam=new T.PerspectiveCamera(37,1,.08,440)
const ctrl=new OrbitControls(cam,canvas)
ctrl.enableDamping=true;ctrl.enablePan=false;ctrl.maxPolarAngle=1.52;ctrl.minPolarAngle=.09
const m=models(),v=(...p)=>new T.Vector3(...p)
for(const [name,part] of Object.entries(m)){
 if(name.startsWith('lake'))continue
 scene.add(part);part.receiveShadow=part.castShadow=true
}
const query=new URLSearchParams(location.search)
// 时间和现实同步，玩家调不了；管理员版（河湾磨坊-管理.html）换了钟，存档也另放。
const SAVE=clock.key||KEY
// ?fresh 清空存档后从地址里去掉，免得刷新时又清一次。
if(query.has('fresh')){
 localStorage.removeItem(SAVE)
 const url=new URL(location.href);url.searchParams.delete('fresh');history.replaceState(null,'',url)
}
const town=Town.load(localStorage,SAVE)
town.quiet=query.has('quiet')
if(clock.news)town.newsAfter=0
clock.onTown?.(town)
const decor=townDecor(scene,m)
const saveTown=()=>town.save(localStorage,SAVE)
setInterval(saveTown,5000)
addEventListener('pagehide',saveTown)
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveTown()})
const sun=new T.DirectionalLight(0xffebcb,2.35)
sun.position.set(-32,60,26);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-72,right:105,top:85,bottom:-93,near:1,far:180})
sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.026;sun.shadow.bias=-.00018;sun.shadow.radius=3
const sky=new T.HemisphereLight(0xfff8e4,0xc3cfdf,1.83)
scene.add(sky,sun)
scene.background=new T.Color(0xd9eae1)
// 天色跟着现实的钟点走：白天亮，傍晚泛暖，夜里偏蓝但看得清。
const DAYSKY=[new T.Color(0xd9eae1),new T.Color(0xfff8e4),new T.Color(0xffebcb)]
const DUSK=[new T.Color(0xf0c9a0),new T.Color(0xffd9b0),new T.Color(0xffb27a)]
const NIGHT=[new T.Color(0x34486a),new T.Color(0xb8c8ff),new T.Color(0x9fb4ff)]
function daylight(){
 const h=(town.clock/3600+5)%24
 const up=Math.min(1,Math.max(0,(h-5)/2)),down=Math.min(1,Math.max(0,(20-h)/2))
 const day=Math.min(up,down),dusk=h>12?Math.max(0,1-Math.abs(h-18.5)/1.5):Math.max(0,1-Math.abs(h-6)/1.2)
 const mix=i=>NIGHT[i].clone().lerp(DAYSKY[i],day).lerp(DUSK[i],dusk*.55)
 scene.background.copy(mix(0));sky.color.copy(mix(1));sun.color.copy(mix(2))
 sky.intensity=1.0+.83*day;sun.intensity=.7+1.65*day
}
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
let g=new Mill(),last=performance.now(),mode='',start=0,preview=0,hold=false,busy=false,ac,enabled=false
let zone=0
document.querySelector('nav').insertAdjacentHTML('afterend','<div id="views" role="group" aria-label="街区"><button id="town">全镇</button><button id="river">河湾</button><button id="east">东街</button></div><div id="market" hidden></div>')
document.querySelector('footer').insertAdjacentHTML('beforeend','<button id="tea" title="下一车送豆浆摊"></button><button id="tofu" title="下一车送豆腐铺"></button><button id="help" title="帮摊主出餐" hidden></button>')
const tabs=['town','river','east','south','shrine']
let spot=-1
let overview=true
const lake=lakeView(m,render,visit)
function visit(i){
 if(busy)return
 beginChange()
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
$('views').insertAdjacentHTML('beforeend','<button id="south">南埠</button><button id="shrine">土地庙</button>')
document.querySelector('footer').insertAdjacentHTML('beforeend','<button id="boat" title="摇橹，靠岸后托起两篓货"></button><button id="fair" title="换一筐先送"></button><button id="inn" title="酒楼扇火，没到货就先送鱼"></button><button id="cha" title="茶馆点茶，没到货就先送茶"></button>')
const points=['boat','fair','inn','cha']
function southAct(i){
 const h=g.harbor
 if(i===0)h.boat()
 else if(i===1)h.prefer(1-h.next)
 else h.help(i-2)
 if(spot!==i){spot=i;updateUI();home()}
 tone([290,370,460,572][i])
}
points.forEach((id,i)=>$(id).onclick=()=>southAct(i))
const pages=[['godFolk',Users,'居民','folk'],['godGifts',Gift,'供品','gifts'],['godWorks',Landmark,'建设','works'],['godFair',Trophy,'赛会','fair']]
document.querySelector('footer').insertAdjacentHTML('beforeend',pages.map(([id,,label])=>`<button id="${id}" title="${label}" hidden></button>`).join(''))
const court=courtView(town,{onChange:saveTown})
const temple=shrineUI(town,{onChange:saveTown,onIntro:()=>opening(),onLot:()=>lots.show(),onCourt:()=>{stop();court.open()},
 face:id=>folk.face(id),onTalk:(id,after)=>folk.talk(id,after),onGift:(id,r,after)=>folk.thank(id,r,after),onInvite:()=>folk.invite()})
// 居民来庙前说话：手上没活、没有别的窗口开着时才切过去；说话时镇上的事先停一停。
const folk=folkView(town,{m,scene,cam,tone:(f,t)=>tone(f,t),onChange:saveTown,onStart:()=>stop(),visible:()=>!overview&&!busy&&!cine.on&&!g.inside&&!court.on,
 free:()=>!overview&&!busy&&!cine.on&&!court.on&&owner==null&&!hold&&!g.palm&&!town.news&&!document.querySelector('dialog[open]')&&$('summary').hidden&&$('prayPop').hidden})
folk.shrine=decor.shrine
const prayers=prayerView(town,{m,cam,go:i=>{stop();visit(i)},visible:()=>!overview&&!busy&&!cine.on,burst:(p,c)=>decor.burst(p,c)})
const cine=cinematic(cam,{burst:(p,c=0xffd36b)=>decor.burst(p,c),onDone:()=>{
 const first=!town.greeted
 if(first)town.welcome()
 saveTown();ctrl.enabled=!overview;home()
 if(first)setTimeout(()=>visit(0),300)
}})
const picks=pickups(town,{cam,visible:()=>!overview&&!busy&&!cine.on&&!g.inside,burst:(p,c)=>decor.burst(p,c)})
const ranks=board(town,{open:p=>{stop();temple.open(p)}})
const shown=el=>el&&!el.hidden&&el.offsetParent!==null&&el.getBoundingClientRect()
const tutor=coach(town,{onDone:saveTown,find:at=>{
 if(cine.on||busy)return null
 if(at==='prayer')return $('prayPop').hidden?shown([...document.querySelectorAll('.prayer')].find(e=>!e.hidden)):shown($('prayGo'))
 if(at==='pick')return g.inside?shown($('enter')):picks.first()
 return shown(document.querySelector(at))
}})
// 建成新东西：镜头飞过去，放光点，打出名字，再飞回来。
const SITES={tofu:[55,3,6.4],port:[16,1.5,36],teahouse:[-19,3,36],winehouse:[41,3,36],shrine2:[SHRINE[0],2.5,SHRINE[2]],shrine3:[SHRINE[0],2.5,SHRINE[2]],
 lanterns:[29,5,6],yard:[15,2,51],peach:[41,2,54],gate:[-15,4,51.5]}
function party(e){
 const at=e.id==='home'?folk.home(e.who):SITES[e.id];if(!at||overview||cine.on)return
 stop();if(g.inside){g.inside=false;updateUI()}
 const back={pos:cam.position.toArray(),at:ctrl.target.toArray()}
 cine.celebrate(performance.now(),back,at,e.id==='home'?{small:'新邻居',big:e.name+' 搬来了',sub:'河湾又多了一盏灯'}:{small:'恭喜',big:e.name+(e.shop?' 开张':' 落成'),sub:e.shop?'开张大吉，生意兴隆':'河湾又添了一景'},()=>{ctrl.enabled=!overview;home()})
}
// 开场动画：在河湾上空拍一圈。重看也走这里。
function opening(){
 stop();overview=false;g.inside=false;zone=0;spot=-1
 lake.show(false);updateUI();ctrl.enabled=false
 cine.play(performance.now())
}
const lots=lotView(town,{onDraw:saveTown})
const status=hud(town,{open:p=>{stop();temple.open(p)},news:()=>{stop();prayers.showNews()},lot:()=>{stop();lots.show()}})
for(const [id,ic,label,page] of pages){icon(id,ic,label);$(id).onclick=()=>{stop();temple.open(page)}}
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
function home(){
 const a=innerWidth/innerHeight
 cam.aspect=a;cam.updateProjectionMatrix()
 const south=zone===3&&spot>=0
 const stall=zone===2&&spot>=0
 const shrine=zone===4
 const d=g.inside?10:shrine?Math.max(40,44/a):stall?Math.max(32,26/a):zone===0?Math.max(148,189/a):zone===1?Math.max(97,123/a):zone===2?Math.max(82,77/a):south?Math.max(spot===2?63:47,53/a):Math.max(90,188/a)
 cam.far=Math.max(440,1.75*d+130)
 cam.fov=g.inside?Math.min(86,Math.max(38,43/a)):37;cam.updateProjectionMatrix()
 ctrl.enableRotate=ctrl.enableZoom=!g.inside
 const places=[[2,0,30],[14,1,35],[41,4,37],[-19,2,37]]
 ctrl.target.set(...(g.inside?[18.88,2.42,-2.1]:shrine?[SHRINE[0]+2,2.5,SHRINE[2]-2]:zone===0?[18,.6,18]:zone===2?[49,1.5,4]:zone===3?(south?places[spot]:[16,1,34]):[0,.3,0]))
 if(stall)ctrl.target.set(...(spot?[55,3.7,8.8]:[44,3,-3.5]))
 ctrl.minDistance=g.inside?4:stall||shrine?16:28;ctrl.maxDistance=g.inside?Math.max(9,d):Math.max(d*1.75,130)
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
 const shrine=zone===4&&!g.inside
 document.body.classList.toggle('east',east||south||shrine)
 document.body.classList.toggle('temple',shrine)
 for(const [id] of pages)$(id).hidden=!shrine
 document.body.classList.toggle('south',south)
 for(const id of ['market','tea','tofu'])$(id).hidden=!east
 if(!town.has('tofu'))$('tofu').hidden=true
 $('market').hidden=!east&&!(south&&town.has('port'))
 for(const id of points)$(id).hidden=!south||!town.has('port')
 if(!east)$('help').hidden=true
 document.querySelector('h1').textContent=overview?'西湖春晓':shrine?'河湾土地庙':(east||south)&&spot>=0?destinations[(east?2:4)+spot][0]:east?'东街早市':south?'南埠水市':'河湾磨坊'
 icon('palm',g.inside?RefreshCw:Hand,g.inside?'推磨':'借手')
 icon('build',g.bridge?Hammer:Footprints,g.bridge?'拆桥':'铺桥')
 $('build').hidden=g.inside||east||south||shrine;$('palm').hidden=east||south||shrine||g.bridge&&!g.inside
 $('enter').hidden=east||south||shrine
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
 beginChange();tone(523,.4)
 setTimeout(()=>{g.inside=!g.inside;updateUI();home();finishChange()},245)
}
function bridge(){g.bridge?g.remove():g.lay();tone(320);updateUI()}
let owner=null,stallTap=null
function stop(){
 g.palm=false;hold=false;mode='';preview=0;ctrl.enabled=!overview&&!busy
 owner=null;stallTap=null
}
$('build').onclick=bridge;$('enter').onclick=enter;$('home').onclick=()=>{spot=-1;updateUI();home()}
$('reset').onclick=()=>{stop();$('restart').showModal()}
$('keep').onclick=()=>$('restart').close()
$('again').onclick=()=>{
 $('restart').close();saveTown();g=new Mill();spot=-1;stop();updateUI();home()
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
 const hit=pointer.intersectObjects([m.street,m.tofuShop,m.cook,m.maker,m.press].filter(o=>o?.visible),false)[0]
 if(!hit)return -1
 const {x,z}=hit.point
 if(x>=36&&x<48.6&&z>=-10.4&&z<=0)return 0
 if(x>=48.6&&x<=64.7&&z>=.9&&z<=12)return town.has('tofu')?1:-1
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
 if(overview||busy||e.button!==0)return
 if(owner!=null){e.stopImmediatePropagation();return}
 stallTap=null
 if(!e.isPrimary)return
 const p=point(e)
 const tap={x:e.clientX,y:e.clientY,id:e.pointerId,time:e.timeStamp}
 if(!g.inside&&zone!==4&&pointer.intersectObject(decor.shrine,true).length){stallTap={...tap,shrine:true};return}
 if(!g.inside&&pointer.intersectObjects(Object.values(decor.plots).filter(o=>o.visible),true).length){stallTap={...tap,plot:true};return}
 const neighbor=!g.inside&&folk.hit(pointer);if(neighbor){stallTap={...tap,neighbor};return}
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
   if(tap.shrine){zone=4;spot=-1;updateUI();home();return}
   if(tap.plot){temple.open('works');return}
   if(tap.neighbor){folk.talk(tap.neighbor);return}
   if(tap.door){enter();return}
   if(tap.bridge){if(g.bridge)bridge();return}
   if(tap.route){route(1-g.market.next);return}
   if(tap.port!==undefined){
     if(zone!==3){zone=3;spot=-1;updateUI();home()}else southAct(tap.port)
   }else if(zone===2)order(tap.stall)
   else{zone=2;updateUI();home()}
 }
})
let realAt=Date.now(),back=true
function draw(now){
 const dt=Math.min(.07,(now-last)*.001);last=now
 // 现实的钟往前走；离开超过一分钟（或管理员跳了时间）回来时，结一张「你不在的时候」。
 const real=Date.now();back||=real-realAt>60e3;realAt=real
 town.clockTo(clock.now(),dt,back||clock.jumped);back=clock.jumped=false
 daylight()
 const old=g.bridge,spin=g.angle
 if(hold)g.push(dt*2.4)
 if(!$('restart').open&&!folk.on){g.tick(dt);town.observe(g,dt)}
 temple.tick(now,e=>(court.take(e),prayers.take(e))||folk.take(e)||e.type==='build'&&(updateUI(),party(e),false));status.tick(now);ranks.tick(now);tutor.tick()
 if(!overview&&old!==g.bridge)updateUI()
 if(overview){lake.draw(g.time);prayers.tick(now);requestAnimationFrame(draw);return}
 const q=g.market
 decor.update(town,g.time,cine.on)
 folk.stroll(g.time)
 animateMarket(q,g.time)
 southView(m,g.harbor,g.time,g.inside||zone===1||zone===2)
 decor.gate(town)
 const south=zone===3&&!g.inside,h=g.harbor
 let wharfText=''
 if(south){
   const labels=[h.phase==='dock'?'卸货':'摇橹','集市',h.waiting[0]?'扇火':'酒楼',h.waiting[1]?'点茶':'茶馆']
   for(let i=0;i<4;i++){
     const id=points[i]
     if($(id).textContent!==labels[i])icon(id,[Ship,Scale,Flame,Leaf][i],labels[i])
     $(id).setAttribute('aria-pressed',String(i===spot))
   }
   $('market').textContent='鱼宴 '+h.done[0]+' 席　茶 '+h.done[1]+' 盏　下一担 · '+(h.next?'茶叶':'鲜鱼')
   wharfText=!town.has('port')?'南埠还是一片荒滩。去土地庙「建设」里开南埠水市，船才会来。':spot===2&&h.serve[0]?'鱼上桌了，趁热吃！':spot===3&&h.serve[1]?'泡沫满盏，好茶。':
     spot===2&&h.waiting[0]?'灶火正旺 · '+Math.floor(100*h.work[0])+'%':spot===3&&h.waiting[1]?'茶筅拂动 · '+Math.floor(100*h.work[1])+'%':
     h.phase==='dock'?(h.free?(h.lift?'慢些，篓子沉！':'船靠岸了，搭把手？'):'摊上还有货，等伙计来取。'):h.phase==='lift'?'两筐货，上岸喽！':
     h.going?(h.target?'过桥，给茶馆送新茶。':'往东，给酒楼送鲜鱼。'):h.phase==='return'?'空船回上游了。':h.phase==='load'?'上游装货，稍等片刻。':'鲜鱼新茶，顺水而来。'
 }
 const east=!g.inside&&zone===2
 if(east){
   $('tea').setAttribute('aria-pressed',String(q.next===0))
   $('tofu').setAttribute('aria-pressed',String(q.next===1))
   const job=q.waiting[0]?'煮浆':q.waiting[1]?'压板':''
   $('help').hidden=!job
   if(job&&$('help').textContent!==job)icon('help',HandHelping,job)
   $('market').textContent='热浆 '+q.done[0]+' 碗　豆腐 '+q.done[1]+' 份　下一车 → '+names[q.next]
 }
 if(g.inside&&Math.floor(spin*2)!==Math.floor(g.angle*2))tone(130+Math.random()*22,.23)
 const t=g.time,w=Math.sin(g.steps),rest=['sit','rest','wait'].includes(g.phase)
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
 boards.forEach((b,i)=>{b.visible=g.bridge?i<g.boards:(start===1?8-i:i)<preview})
 m.knot.visible=g.boards>=9;palm.visible=g.palm&&!g.bridge
 const text=east?(q.leave[0]>3?'热浆好了，当心烫！':q.leave[1]>3?'豆腐出锅，趁热带走。':q.waiting[0]?'朱伞下炉火正旺，浆快开了。':q.waiting[1]?'檐下，师傅正压豆腐。':q.loaded?'这一车去'+names[q.to]:q.active?'空车回磨坊了。':!g.stock?'磨坊在等下一担豆。':'磨坊出浆 · '+Math.floor(g.filled*100)+'%'):
 g.inside?(g.stock?'已磨 '+g.cups+' 碗  ·  这碗 '+Math.floor(g.filled*100)+'%':'豆子用完了，等下一担。'):
 !g.stock&&g.phase==='wait'?'磨坊等着这担豆，搭把手？':
 g.pending?'等我走完这几步！':g.phase==='sit'||g.phase==='rescue'?'哎哟，差点把豆子撒了。':
 g.phase==='cross'&&!g.bridge?'慢些，篮子还在后头呢。':g.phase==='wait'&&!g.bridge?'桥缺一截，借只手？':
 ['bank','detour','arch','return'].includes(g.phase)?'走远桥，正好吹吹风。':g.delivered?'送到 '+g.delivered+' 担  ·  磨好 '+g.cups+' 碗':'天刚亮，第一担黄豆出发了。'
 const templeText=town.wish?'今日心愿：'+villager(town.wish.who).name+'想要一件'+TAGS[town.wish.tag]+'。':'香火袅袅，镇上太平。'
 const story=south?wharfText:zone===4&&!g.inside?templeText:text
 if($('story').textContent!==story)$('story').textContent=story
 if(cine.tick(now));else if(!g.inside)ctrl.update()
 const p=(g.inside?v(19,2.45,.52):v(19,6.4,2.2)).project(cam)
 const x=(1+p.x)*innerWidth/2,y=(1-p.y)*innerHeight/2
 $('action').hidden=east||south||zone===4||x<30||x>innerWidth-30||y<87||y>innerHeight-127||p.z>1
 $('action').style.left=x+'px';$('action').style.top=y+'px'
 $('action').hidden||=cine.on
 if(folk.live)folk.render(render,now);else if(court.on)court.render(render,now);else render.render(scene,cam)
 prayers.tick(now);picks.tick();folk.tick(now);requestAnimationFrame(draw)
}
ctrl.enabled=false;lake.show(true);updateUI();requestAnimationFrame(draw)
if(!town.greeted)opening()
