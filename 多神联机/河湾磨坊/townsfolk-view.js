import * as T from 'three'
import {VILLAGERS,TRAVELERS,BONDS,villager,item,HOME} from './god.js'
import {PEOPLE} from './folk.js'
import {itemModel} from './court-view.js'
// 居民的样子：头像、庙前的近景对话、搬来的旅人和他们的小屋、头顶「有话想说」的小泡泡。

const mat=(c,o)=>new T.MeshStandardMaterial({color:c,roughness:.9,flatShading:true,...o})
function add(p,g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0){
 const m=new T.Mesh(g,c?.isMaterial?c:mat(c));m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.castShadow=m.receiveShadow=true;p.add(m);return m
}
const box=(w,h,d)=>new T.BoxGeometry(w,h,d),cyl=(a,b,h,n=10)=>new T.CylinderGeometry(a,b,h,n),ball=(r,w=8,h=6)=>new T.SphereGeometry(r,w,h)
const WOOD=0x914c2e,DARK=0x502f29,TILE=0x2d464b,RED=0xc43b24,CREAM=0xffebc2,GOLD=0xe7a54e,INK=0x232531
// 旅人借镇上现成的身形，换衣裳颜色，再添一样随身的东西。
const LOOKS={
 xing:{base:'guest',from:0x8f4c62,coat:0xe58aa0,cap:0x3b2521,gear(g){
   add(g,cyl(.46,.32,.42,10),0xb98542,.62,1.95,1.02)
   ;[0xf4a7b4,0xffd36b,0xffffff,0xe0607a,0xf4a7b4,0xffd36b].forEach((c,i)=>add(g,new T.DodecahedronGeometry(.17,0),c,.62+.25*Math.cos(i*1.05),2.24+.06*(i%2),1.02+.25*Math.sin(i*1.05)))
   add(g,new T.DodecahedronGeometry(.2,0),0xff7f9a,-.5,3.92,.36)}},
 liang:{base:'buyer',from:0x6b9c50,coat:0xb07a3a,cap:0x6b4a2c,gear(g){
   add(g,box(.3,.16,3.6),0xd9a866,.78,2.95,0,.1);add(g,box(.3,.16,3.3),0xc48f4d,.78,3.12,.05,.1)
   add(g,box(1.55,.2,1.5),CREAM,0,3.62,-.03)}},
 yao:{base:'scholar',from:0x3d606e,coat:0xc46a3c,cap:0x4a3a34,gear(g){
   add(g,new T.LatheGeometry([[0,0],[.26,0],[.42,.34],[.36,.62],[.22,.72],[.28,.84]].map(([x,y])=>new T.Vector2(x,y)),12),mat(0x8fc3c0,{side:T.DoubleSide,roughness:.4}),0,1.72,1.18)
   add(g,ball(.1,6,4),0x6b5a50,.4,3.02,.66);add(g,ball(.08,6,4),0x6b5a50,-.34,2.94,.66)}},
 zhu:{base:'patron',from:0x518277,coat:0x7fa84a,cap:INK,gear(g){
   for(let i=0;i<7;i++)add(g,cyl(.07,.07,3.2+.3*(i%3),5),i%2?0x8fbf4a:0x6f9c38,-.35+.12*i,2.6,-.82,0,0,.16)
   add(g,new T.TorusGeometry(.8,.07,5,16),0xd9c07a,0,3.62,0,Math.PI/2)}},
 bai:{base:'walker',from:0x695485,coat:0xe9e2cc,cap:0xd9d4c6,gear(g){
   const beard=add(g,new T.ConeGeometry(.36,.8,7),0xf6f3ea,0,2.68,.6,Math.PI+.1);beard.scale.z=.5
   add(g,cyl(.05,.05,5,6),DARK,.95,2.5,.7);add(g,box(.08,1.5,.8),0xfaf3dc,.95,3.9,1.12);add(g,box(.09,.5,.16),RED,.95,3.95,1.12)
   add(g,ball(.2),0xc98a3a,-.62,1.5,.62);add(g,ball(.13),0xc98a3a,-.62,1.78,.62)}},
 gu:{base:'scholar',from:0x3d606e,coat:0x4d4f8c,cap:INK,gear(g){
   add(g,box(1.15,.5,.95),INK,0,4.1,-.1);add(g,box(1.2,.1,1),GOLD,0,3.9,-.1)
   const fan=add(g,new T.CircleGeometry(.75,12,.35,2.45),mat(0xfff6dc,{side:T.DoubleSide}),-.58,2.1,1.14,-.2,0,.25)
   add(g,new T.CircleGeometry(.3,12,.35,2.45),mat(RED,{side:T.DoubleSide}),-.58,2.1,1.16,-.2,0,.25);fan.renderOrder=0}}
}
const worn={}
function dress(m,id){
 if(worn[id])return worn[id]
 const {base,from,coat,cap}=LOOKS[id],g=m[base].geometry.clone(),c=g.attributes.color.clone(),p=g.attributes.position
 g.setAttribute('color',c)
 const near=(i,h)=>{const f=[c.getX(i)/h.r,c.getY(i)/h.g,c.getZ(i)/h.b];return Math.max(...f)-Math.min(...f)<.04?f[0]:0}
 const A=new T.Color(from),B=new T.Color(coat),I=new T.Color(INK),C=new T.Color(cap)
 for(let i=0;i<c.count;i++){
   let f=near(i,A)
   if(f)c.setXYZ(i,B.r*f,B.g*f,B.b*f)
   else if(p.getY(i)>2.9&&!(p.getZ(i)>.58&&p.getY(i)<3.4)&&(f=near(i,I)))c.setXYZ(i,C.r*f,C.g*f,C.b*f)
 }
 return worn[id]=g
}
// 镇上的模型远看只有眼睛，拉近了要添上眉毛、腮红和会动的嘴。brow：眉梢往上还是往下。
const FACE={ferryman:.08,runner:.1,host:-.12,teaHost:.06,xing:.08,liang:-.14,yao:.04,zhu:-.18,bai:.22,gu:.14}
function features(g,id){
 const tilt=FACE[id];if(tilt==null)return
 for(const j of [-1,1]){
   add(g,box(.2,.045,.06),id==='bai'?0xf6f3ea:INK,j*.28,3.4,.7,0,j*.22,j*-tilt)
   const c=add(g,ball(.13,7,5),0xd97557,j*.42,3.03,.58);c.scale.set(1,.45,.45);c.castShadow=false
 }
 const mouth=add(g,new T.TorusGeometry(.11,.026,4,9,Math.PI*.8).rotateZ(Math.PI*1.1),0x923e36,0,3.02,.71);mouth.castShadow=false;g.userData.mouth=mouth
}
// 照着场景里的模型另做一个站着的人，脚底在原点，脸朝 +z。
export function actor(m,id){
 const g=new T.Group()
 const copy=(o,x=0,y=0,z=0)=>{const c=o.clone();c.position.set(x,y,z);c.rotation.set(0,0,0);c.scale.setScalar(1);c.visible=true;c.castShadow=true
   c.children.forEach(k=>{k.scale.setScalar(1);k.visible=true});g.add(c);return c}
 if(id==='porter'){copy(m.porter);copy(m.legA,-.31,1.29);copy(m.legB,.31,1.29)}
 else if(id==='master'){copy(m.master);copy(m.boots)}
 else if(LOOKS[id]){const b=copy(m[LOOKS[id].base]);b.geometry=dress(m,id);LOOKS[id].gear(g)}
 else copy(m[id])
 features(g,id)
 return g
}
let faces=null
// 头像：给每个人拍一张半身像，只拍一次。
export function portraits(m){
 return id=>{
   if(!faces){
     faces={}
     try{
       const canvas=document.createElement('canvas'),r=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true})
       r.setSize(200,200,false)
       const scene=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.1,40)
       scene.add(new T.HemisphereLight(0xfffaf0,0xc8b898,2.3))
       const sun=new T.DirectionalLight(0xfff2dc,1.7);sun.position.set(-3,6,6);scene.add(sun)
       cam.position.set(-1.1,3.5,7);cam.lookAt(0,3.05,0)
       for(const v of [...VILLAGERS,...TRAVELERS]){const g=actor(m,v.id);scene.add(g);r.render(scene,cam);faces[v.id]=canvas.toDataURL();scene.remove(g)}
       r.dispose();r.forceContextLoss()
     }catch{}
   }
   return faces[id]||''
 }
}

// 六间小屋的位置，按 TRAVELERS 的顺序各占一间；只有主人搬来才盖起来。
const LOTS=[[39,49.6],[44.6,49.6],[12.8,25.4],[18.8,25.4],[53.4,23.4],[-18,-11.2]]
function cottage(color){
 const g=new T.Group()
 add(g,box(4.4,.3,3.7),0x9aa79c,0,.15,0);add(g,box(3.7,2.5,2.9),CREAM,0,1.5,0)
 for(const x of [-1.85,1.85])add(g,box(.2,2.6,.2),WOOD,x,1.55,1.45)
 add(g,box(1,1.8,.1),DARK,-.6,1.2,1.48);add(g,box(.9,.8,.1),0xffd98a,.95,1.75,1.48);add(g,box(.06,.8,.12),WOOD,.95,1.75,1.5);add(g,box(.9,.06,.12),WOOD,.95,1.75,1.5)
 for(const s of [-1,1])add(g,box(4.7,.18,2.35),TILE,0,3.28,s*.95,s*.62)
 add(g,box(4.8,.2,.25),0x3d5f5c,0,3.98,0)
 add(g,box(.9,.5,.06),color,-.6,2.45,1.56)
 return g
}

export function folkView(town,{m,scene:world,cam,visible,free,onStart,onChange,tone,burst}){
 const face=portraits(m)
 document.body.insertAdjacentHTML('beforeend',`<div id="murmurs"></div><div id="knock" role="button" tabindex="0" hidden></div>
 <div id="talk" hidden><button id="talkSkip">跳过</button><div id="talkCard"><div class="kTop"><b id="talkName"></b><span id="talkRole"></span><em id="talkHearts"></em><small id="talkTitle"></small></div>
 <p id="talkText" aria-live="polite"></p><div id="talkReplies"></div><div class="kNext"><span id="talkGain"></span><button id="talkNext"></button></div></div><i id="talkFade"></i></div>
 <dialog id="inviteDlg" aria-labelledby="inviteTitle"><p class="iStep">八镇之首</p><h2 id="inviteTitle">有旅人想搬来${HOME}</h2><p id="inviteText"></p><div id="inviteRows"></div><div class="iBtns"><button id="inviteLater">再想想</button></div></dialog>`)
 const $=id=>document.getElementById(id),el=$('talk'),v=new T.Vector3()

 // ── 镇上：搬来的旅人和小屋 ──
 const root=new T.Group();world.add(root)
 const homes=new Map()
 function settle(id){
   const i=TRAVELERS.findIndex(t=>t.id===id),[x,z]=LOTS[i],g=new T.Group()
   const house=cottage(LOOKS[id].coat);house.position.set(x,.1,z);g.add(house)
   const who=actor(m,id);who.scale.setScalar(.88);who.userData.who=id;g.add(who);root.add(g)
   homes.set(id,{g,who,x,z,phase:i*2.3});return homes.get(id)
 }
 const anchor=who=>homes.get(who)?.who||({porter:m.porter,master:m.master}[who]||m[who])
 function stroll(t){
   for(const id of [...homes.keys()])if(!town.newcomers.includes(id)){root.remove(homes.get(id).g);homes.delete(id)}
   for(const id of town.newcomers){
     const h=homes.get(id)||settle(id)
     // 在门前来回走走，两头各站一会儿。
     const k=(t*.16+h.phase)%2,leg=k<1?k:2-k,f=Math.min(1,Math.max(0,(leg-.25)/.5)),moving=f>0&&f<1,s=f*f*(3-2*f)
     h.who.position.set(h.x-2.6+5.2*s,.22+(moving?.12*Math.abs(Math.sin(t*7)):0),h.z+3)
     h.who.rotation.y=moving?(k<1?1:-1)*Math.PI/2:.15*Math.sin(t*.9)
   }
 }

 // ── 庙前近景 ──
 const stage=new T.Scene(),eye=new T.PerspectiveCamera(30,1,.1,120)
 const sky=new T.HemisphereLight(0xfff8e8,0xb9b48c,1.8),sun=new T.DirectionalLight(0xffedd0,2.2)
 sun.position.set(-7,12,10);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:1,far:40});sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0005;sun.shadow.normalBias=.03
 stage.add(sky,sun)
 {
   const ground=add(stage,new T.CircleGeometry(60,40),0x9fb258,0,0,0,-Math.PI/2);ground.castShadow=false
   for(let i=0;i<6;i++)for(const s of [-1,1])add(stage,box(1.15,.1,1.1),(i+s)%2?0xe8c88c:0xdab574,s*.6-1.9,.04,1.2+i*1.2).castShadow=false
   const tree=(x,z,s,c)=>{add(stage,cyl(.25*s,.4*s,3*s,6),DARK,x,1.5*s,z);for(const [a,b,d,r] of [[0,4,0,1.9],[1.2,3.4,.5,1.4],[-1.1,3.5,-.4,1.5],[.3,4.9,-.5,1.25]])add(stage,new T.DodecahedronGeometry(r*s,0),c,x+a*s,b*s,z+d*s,a,b,d)}
   tree(-9.5,-5,1.25,0xf4a7b4);tree(8.5,-7,1.5,0x77a244);tree(14,-5,1.2,0xf4a7b4);tree(-15.5,-8,1.6,0x77a244);tree(2.5,-13,1.5,0x5f9148);tree(-4,-15,1.7,0x77a244)
   for(const [x,z,r,c] of [[-6.8,.6,.7,0x98b552],[-7.7,1.5,.5,0x77a244],[6.6,-1.4,.8,0x77a244],[7.8,-.6,.55,0xc3c65c],[-5.8,-1.4,.55,0xc3c65c],[9.6,-2,.8,0x98b552]]){add(stage,new T.DodecahedronGeometry(r,0),c,x,r*.6,z,x);add(stage,new T.OctahedronGeometry(.16,0),0xffb0bd,x+.2,r*1.35,z+.2)}
 }
 const table=new T.Group();stage.add(table);table.position.set(-1.75,0,4.1)
 add(table,box(1.7,.14,1.1),WOOD,0,1.2,0);for(const x of [-.68,.68])for(const z of [-.4,.4])add(table,box(.12,1.15,.12),DARK,x,.58,z)
 const goods=new T.Group();goods.position.y=1.27;table.add(goods)
 const temple=new T.Group();temple.position.set(-1.9,0,-2.6);stage.add(temple)
 const bits=Array.from({length:22},()=>{const s=new T.Mesh(new T.OctahedronGeometry(.13,0),new T.MeshBasicMaterial({color:0xff7f9a,transparent:true}));s.visible=false;stage.add(s);return {s,life:0,v:new T.Vector3()}})
 function cheer(color,n=16){for(const p of bits){if(p.life>0)continue;if(n--<=0)break;p.life=1;p.s.visible=true;p.s.material.color.setHex(color);p.s.position.copy(who.position).add(v.set(0,3.6,.6));const a=Math.random()*6.28;p.v.set(Math.cos(a)*(.8+Math.random()),1.8+Math.random()*2,Math.sin(a)*.6+.6)}}
 let who=new T.Group(),on=false,live=false,queue=[],act=null,beat=-1,text='',shown=0,typed=0,done=null,came=0,hop=0,lastEnd=-1e9,quietSince=0,shrine=null
 function setStage(){
   // 庙跟着镇上的修缮走：另摆一份当下的样子。
   temple.clear();if(shrine){const c=shrine.clone();c.position.set(0,0,0);c.rotation.set(0,.12,0);c.scale.setScalar(1.12);temple.add(c)}
   stage.remove(who);who=act.letter?new T.Group():actor(m,act.who);who.position.set(6.5,0,3.2);stage.add(who)
   goods.clear();table.visible=act.letter||act.kind==='gift'||act.kind==='visit'||act.kind==='thanks'
   if(act.letter){add(goods,box(.9,.05,.6),0xfffaf0,0,.03,0,0,.25);add(goods,box(.16,.06,.6),RED,0,.035,0,0,.25)}
   else if(act.item){const g=itemModel(act.item),b=new T.Box3().setFromObject(g),s=b.getSize(new T.Vector3());g.scale.setScalar(1.15/Math.max(s.x,s.y,s.z));goods.add(g)}
   else if(act.kind==='visit'){add(goods,cyl(.5,.36,.42,10),0xb98542,0,.21,0);[0xa8703e,0xb8c4bc,0x7fb04a,0xf6a7c0,0xa8703e].forEach((c,i)=>add(goods,new T.DodecahedronGeometry(.19,0),c,.24*Math.cos(i*1.3),.5,.24*Math.sin(i*1.3)))}
   const h=(town.clock/3600+5)%24,night=h<5.5||h>=19.5,dusk=h>=17&&h<19.5
   stage.background=new T.Color(night?0x3a4d6e:dusk?0xf0c9a0:0xd9eae1);stage.fog=new T.Fog(stage.background,24,52)
   sky.intensity=night?1.25:1.8;sun.intensity=night?1:2.2;sun.color.set(night?0xb4c4ff:dusk?0xffc48a:0xffedd0)
 }
 function next(){
   beat++
   const b=act.beats[beat]
   $('talkReplies').replaceChildren();$('talkGain').textContent=''
   if(!b){advance();return}
   say(b.text,b.note)
 }
 function say(t,note){text=t;shown=0;typed=performance.now();$('talkText').textContent='';$('talkText').classList.toggle('note',!!note);$('talkNext').hidden=true}
 // 一句说完，才出回法或「下一句」。
 function settleLine(){
   shown=text.length;$('talkText').textContent=text
   const b=act.beats[beat]
   if(b?.replies&&!b.said){
     $('talkReplies').replaceChildren(...b.replies.map((r,i)=>{const k=document.createElement('button');k.textContent=r;k.onclick=e=>{e.stopPropagation();answer(b,i)};return k}))
     return
   }
   const last=beat>=act.beats.length-1
   $('talkNext').hidden=false
   $('talkNext').textContent=!last?'接着听':queue.length?'下一位（还有 '+queue.length+' 位）':act.letter?'收好信':act.kind==='gift'||act.kind==='visit'?'收下，多谢':'好'
 }
 function answer(b,i){
   b.said=true
   const r=town.reply(act.who,b.topic,i);onChange?.()
   $('talkReplies').replaceChildren();say(r.answer);hop=1
   $('talkGain').textContent=r.n?'好感 +'+r.n:''
   if(r.n){cheer(0xff7f9a,r.n>=3?16:6);tone?.(r.n>=3?660:520,.3)}
   head()
 }
 function head(){
   const p=villager(act.who),h=town.hearts(act.who)
   $('talkName').textContent=p.name;$('talkRole').textContent=p.role;$('talkTitle').textContent=act.title
   $('talkHearts').textContent=act.letter?'':'♥'.repeat(h)+'♡'.repeat(5-h)+' '+BONDS[h].name
 }
 function enter(c){
   act=town.scene(c);beat=-1;came=performance.now();hop=0;setStage();head();next();onChange?.()
   if(c.kind==='thanks'){hop=1;setTimeout(()=>live&&cheer(c.mood==='love'?0xff7f9a:0xffd36b,c.mood==='love'?20:8),500)}
 }
 function advance(){if(queue.length)enter(queue.shift());else finish()}
 function cover(then){$('talkFade').classList.add('on');setTimeout(()=>{then();$('talkFade').classList.remove('on')},240)}
 function play(list,after){
   if(on||!list.length)return false
   on=true;queue=[...list];done=after;$('knock').hidden=true;el.hidden=false;$('talkCard').hidden=$('talkSkip').hidden=true
   onStart?.();tone?.(494,.3)
   cover(()=>{live=true;document.body.classList.add('inTalk');$('talkCard').hidden=$('talkSkip').hidden=false;enter(queue.shift())})
   return true
 }
 let closing=false
 function finish(){
   if(closing)return;closing=true
   cover(()=>{closing=false;on=live=false;document.body.classList.remove('inTalk');lastEnd=performance.now();$('talkCard').hidden=$('talkSkip').hidden=true
     setTimeout(()=>{if(!on)el.hidden=true},240);const f=done;done=null;f?.()})
 }
 const step=()=>{if(!live||closing)return;if(shown<text.length)settleLine();else if(!$('talkNext').hidden)next()}
 $('talkNext').onclick=e=>{e.stopPropagation();step()}
 el.addEventListener('click',e=>{if(!e.target.closest('button'))step()})
 // 跳过：要紧的人（辞行、搬来、心事）放回队里，过会儿再来；随口聊的就散了。
 $('talkSkip').onclick=e=>{e.stopPropagation();town.callers.unshift(...queue.filter(c=>!casual(c)));queue=[];finish()}
 addEventListener('keydown',e=>{if(live&&(e.key==='Enter'||e.key===' ')&&!e.target.closest?.('#talk button')){e.preventDefault();step()}})

 // ── 来客排队 ──
 const casual=c=>c.kind==='gift'||c.kind==='visit'||c.kind==='talk'
 // 一次最多见三位，要紧的先来。
 function take3(){const a=town.callers.sort((x,y)=>casual(x)-casual(y));return a.splice(0,3)}
 $('knock').onclick=()=>play(take3())
 $('knock').onkeydown=e=>{if(e.key==='Enter'||e.key===' ')play(take3())}
 addEventListener('pointerdown',()=>{quietSince=performance.now()},true)

 // ── 有话想说的小泡泡 ──
 const bubbles=new Map()
 function murmur(id){
   const b=document.createElement('div');b.className='murmur';b.setAttribute('role','button');b.tabIndex=0;b.textContent='…'
   b.setAttribute('aria-label',villager(id).name+'有话想说');b.addEventListener('pointerdown',e=>e.stopPropagation())
   b.onclick=e=>{e.stopPropagation();talk(id)};b.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')talk(id)}
   $('murmurs').append(b);return b
 }
 const talk=(id,after)=>play([{who:id,kind:'talk'}],after)

 // ── 夺魁后挑一位旅人 ──
 function invite(){
   if(!town.invite)return
   town.invite.shown=true
   const list=town.invite.ids
   $('inviteText').textContent=list.length>1?'河湾夺魁的名声传开了，两位旅人在镇口等你点头。这一回只有一间屋子，留哪一位？':'河湾夺魁的名声传开了，有位旅人在镇口等你点头。'
   $('inviteRows').innerHTML=list.map(id=>{const t=villager(id),p=PEOPLE[id];return `<div class="iv"><img alt="" src="${face(id)}"><b>${t.name}</b><small>${t.role} · ${p.age} · ${p.from}</small><p>${p.bio}</p><p class="perk">${t.perk}</p><button data-in="${id}">留下${t.name}</button></div>`}).join('')
   if(!$('inviteDlg').open)$('inviteDlg').showModal()
 }
 $('inviteLater').onclick=()=>$('inviteDlg').close()
 $('inviteRows').onclick=e=>{const b=e.target.closest('[data-in]');if(b&&town.welcomeIn(b.dataset.in)){$('inviteDlg').close();onChange?.()}}

 return {
   get on(){return on},get live(){return live},face,talk,invite,play,
   set shrine(s){shrine=s},
   home(id){const [x,z]=LOTS[TRAVELERS.findIndex(t=>t.id===id)];return [x,2,z]},
   hit(ray){const h=ray.intersectObjects([...homes.values()].map(x=>x.who),true)[0];if(!h)return null;let o=h.object;while(o&&!o.userData.who)o=o.parent;return o?.userData.who||null},
   // 送了礼，切过去看反应。
   thank(id,r,after){return play([{who:id,kind:'thanks',item:r.item,mood:r.mood,wished:r.wished,birthday:r.birthday}],after)},
   // 来上供的会当面说，不再弹提示条。
   take(e){return (e.type==='gift'||e.type==='visit')&&e.met},
   stroll,
   tick(now){
     const ok=!on&&free()
     // 夺魁的消息先说，再见客。两回闲聊之间至少隔一分多钟，手上有活时不打断。
     if(ok&&town.invite&&!town.invite.shown)invite()
     else if(ok&&town.callers.length){
       const wait=town.callers.some(c=>!casual(c))?5e3:75e3
       if(now-lastEnd>wait&&now-quietSince>2500)play(take3())
     }
     const first=ok&&town.callers[0]
     $('knock').hidden=!first||on
     if(first){const t=villager(first.who).name+(town.callers.length>1?'等 '+town.callers.length+' 位':'')+(first.kind==='letter'?'留了封信':'在庙前等你')+' ›';if($('knock').textContent!==t)$('knock').textContent=t}
     const show=!on&&visible()&&town.playing?town.eager||[]:[]
     for(const [id,b] of bubbles)if(!show.includes(id)){b.remove();bubbles.delete(id)}
     for(const id of show){
       const o=town.here(id)&&anchor(id),b=bubbles.get(id)||bubbles.set(id,murmur(id)).get(id)
       let at=null
       if(o&&!town.prayers.length){o.getWorldPosition(v);v.y+=5;v.project(cam);if(v.z<1&&Math.abs(v.x)<.98&&Math.abs(v.y)<.95)at=v}
       b.hidden=!at
       if(at)b.style.transform=`translate(${(1+at.x)*innerWidth/2}px,${(1-at.y)*innerHeight/2}px) translate(-50%,-100%)`
     }
   },
   render(r,now){
     const a=innerWidth/innerHeight,t=now*.001,tall=a<.8
     eye.aspect=a;eye.fov=tall?44:innerHeight<500?30:32;eye.updateProjectionMatrix()
     const x=tall?.1:1.1
     eye.position.set(x-.9,4.1,tall?16.5:15.5);eye.lookAt(x-.35,tall?1.3:innerHeight<500?1.2:1.5,1)
     // 走进来，站定，说话时轻轻点头；高兴了蹦一下。
     const k=Math.min(1,(now-came)/750),ease=1-(1-k)**3,tx=tall?1:1.5
     who.position.x=tx+(1-ease)*5;who.position.z=3.2
     const talking=shown<text.length
     hop=Math.max(0,hop-.022)
     if(who.userData.mouth)who.userData.mouth.scale.y=talking?1+1.3*Math.abs(Math.sin(t*13)):1
     who.position.y=(k<1?.16*Math.abs(Math.sin(t*9)):0)+(hop>0?Math.abs(Math.sin(hop*Math.PI*2))*.75:0)
     who.rotation.y=k<1?-Math.PI/2*(1-k)-.12:-.14+.05*Math.sin(t*.8)
     who.rotation.x=talking&&k>=1?.05*Math.sin(t*9):.015*Math.sin(t*1.6)
     goods.rotation.y=.35*Math.sin(t*.7);goods.scale.setScalar(Math.min(1,Math.max(.01,(now-came-350)/350)))
     for(const p of bits){if(p.life<=0)continue;p.life-=.016;p.v.y-=.035;p.s.position.addScaledVector(p.v,.02);p.s.rotation.y+=.1;p.s.material.opacity=Math.max(0,p.life);if(p.life<=0)p.s.visible=false}
     if(live&&talking){
       const n=Math.min(text.length,Math.floor((now-typed)/34))
       if(n>shown){shown=n;$('talkText').textContent=text.slice(0,n)}
       if(shown>=text.length)settleLine()
     }
     r.render(stage,eye)
   }
 }
}
