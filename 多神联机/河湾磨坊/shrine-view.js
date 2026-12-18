import * as T from 'three'
import {ITEMS,VILLAGERS,TRAVELERS,BONDS,RECALL,PROJECTS,TAGS,RANKS,MATS,SPOTS,SETS,item,villager,project,HOME,span} from './god.js'
import {PEOPLE} from './folk.js'
import {itemIcon} from './court-view.js'

// 土地庙和建设项目的模型，跟场景里其他物件一样是低多边形、平涂。
export const SHRINE=[-25,0,49]
const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.9,flatShading:true})
const wood=0x914c2e,tile=0x2d464b,red=0xc43b24,cream=0xffebc2,gold=0xe7a54e,stone=0x9aa79c,dark=0x502f29,pink=0xf4a7b4
function mesh(g,c,x,y,z,parent,ry=0){
 const m=new T.Mesh(g,mat(c));m.position.set(x,y,z);m.rotation.y=ry
 m.castShadow=m.receiveShadow=true;parent.add(m);return m
}
const box=(p,c,x,y,z,w,h,d,ry)=>mesh(new T.BoxGeometry(w,h,d),c,x,y,z,p,ry)
const cyl=(p,c,x,y,z,a,b,h,n=8)=>mesh(new T.CylinderGeometry(a,b,h,n),c,x,y,z,p)
function roof(p,c,x,y,z,w,h,d){
 const r=mesh(new T.ConeGeometry(Math.SQRT1_2,1,4,1),c,x,y,z,p,Math.PI/4)
 r.scale.set(w,h,d);return r
}
function tree(p,x,z,s=1,blossom=pink){
 cyl(p,dark,x,1.2*s,z,.22*s,.34*s,2.4*s,6)
 for(const [dx,dy,dz,r] of [[0,3.1,0,1.5],[.9,2.7,.4,1.1],[-.8,2.8,-.3,1.15],[.2,3.7,-.5,1]]){
   const b=mesh(new T.DodecahedronGeometry(r*s,0),blossom,x+dx*s,dy*s,z+dz*s,p)
   b.rotation.set(dx,dz,dy)
 }
}
function lantern(p,x,y,z){
 const l=new T.Group();l.position.set(x,y,z);p.add(l)
 mesh(new T.SphereGeometry(.42,10,8).scale(1,1.15,1),red,0,-.55,0,l)
 cyl(l,gold,0,-.05,0,.16,.16,.12,6);cyl(l,gold,0,-1.07,0,.12,.12,.12,6)
 cyl(l,dark,0,.3,0,.02,.02,.6,4)
 return l
}
// 待建的空地：四根木桩围一圈绳，立一块写着名字的木牌。
function signTexture(text){
 const c=document.createElement('canvas');c.width=256;c.height=128
 const x=c.getContext('2d')
 x.fillStyle='#e9cf98';x.fillRect(0,0,256,128);x.strokeStyle='#502f29';x.lineWidth=10;x.strokeRect(5,5,246,118)
 x.fillStyle='#502f29';x.font='bold 30px sans-serif';x.textAlign='center';x.fillText('待建',128,48)
 x.font='bold 40px sans-serif';x.fillText(text,128,100)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
}
function plot(parent,x,z,w,d,name){
 const g=new T.Group();g.position.set(x,0,z);parent.add(g)
 const corners=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]]
 for(const [a,b] of corners)cyl(g,wood,a,.9,b,.14,.18,1.8,6)
 corners.forEach(([a,b],i)=>{const [c,e]=corners[(i+1)%4];const r=box(g,0xdcc79b,(a+c)/2,1.5,(b+e)/2,Math.hypot(c-a,e-b),.06,.06);r.rotation.y=-Math.atan2(e-b,c-a)})
 box(g,0xc9a46a,0,.12,0,w-.4,.08,d-.4)
 for(let i=0;i<5;i++)box(g,0xb8783f,-w/4+i*.5,.3+(i%2)*.36,d/4,2.4,.35,.4,.2*i)
 cyl(g,dark,w/2-1,1.5,-d/2+1,.1,.1,3,5)
 const sign=new T.Mesh(new T.PlaneGeometry(4,2),new T.MeshBasicMaterial({map:signTexture(name),side:T.DoubleSide}))
 sign.position.set(w/2-1,3.9,-d/2+1.08);g.add(sign)
 return g
}
// 把东街模型里的豆腐铺切出来，好让它没开张时先不出现。地面和小路留着。
function splitWorkshop(m){
 const geo=m.street.geometry,pos=geo.attributes.position,col=geo.attributes.color,nor=geo.attributes.normal
 const P=[[],[]],N=[[],[]],C=[[],[]]
 for(let i=0;i<pos.count;i+=3){
   let cx=0,cz=0,top=-9
   for(let j=0;j<3;j++){cx+=pos.getX(i+j)/3;cz+=pos.getZ(i+j)/3;top=Math.max(top,pos.getY(i+j))}
   const k=cx>48.4&&cx<65&&cz>.3&&cz<12.6&&top>.2?1:0
   for(let j=0;j<3;j++){
     P[k].push(pos.getX(i+j),pos.getY(i+j),pos.getZ(i+j))
     N[k].push(nor.getX(i+j),nor.getY(i+j),nor.getZ(i+j))
     C[k].push(col.getX(i+j),col.getY(i+j),col.getZ(i+j))
   }
 }
 const make=k=>{const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(P[k],3));g.setAttribute('normal',new T.Float32BufferAttribute(N[k],3));g.setAttribute('color',new T.Float32BufferAttribute(C[k],3));return g}
 m.street.geometry=make(0)
 const shop=new T.Mesh(make(1),m.street.material);shop.castShadow=m.street.castShadow;shop.receiveShadow=m.street.receiveShadow
 shop.position.copy(m.street.position);shop.rotation.copy(m.street.rotation);shop.scale.copy(m.street.scale)
 m.tofuShop=shop
 return shop
}
export function townDecor(scene,m){
 const root=new T.Group();scene.add(root)
 if(m.street&&!m.tofuShop)root.add(splitWorkshop(m))
 // 待建的铺子。建好前空地上只有木桩和木牌。
 const plots={tofu:plot(root,55,6.4,11,9,'豆腐铺'),port:plot(root,16,36,12,6,'南埠水市'),
   teahouse:plot(root,-19,36,12,8,'茶馆'),winehouse:plot(root,41,36,12,8,'酒楼')}
 // 灵材：发光的小物件，点一下收进庙里。
 const matColor={wood:0xa8703e,stone:0xb8c4bc,bamboo:0x7fb04a,blossom:0xf6a7c0,light:0xffe27a,koi:0xff6a2a,chest:0x8a5a2b}
 const geoms={wood:new T.CylinderGeometry(.35,.4,2.4,6).rotateZ(Math.PI/2),stone:new T.DodecahedronGeometry(.75,0),
   bamboo:new T.CylinderGeometry(.2,.2,3,6),blossom:new T.OctahedronGeometry(.6,0),light:new T.IcosahedronGeometry(.6,0),
   koi:new T.ConeGeometry(.45,1.8,6).rotateX(Math.PI/2),chest:new T.BoxGeometry(1.3,.8,.9)}
 const shards=new Map()
 function shard(p){
   const [kind,x,y,z]=SPOTS[p.spot]
   const g=new T.Group();g.position.set(x,y+.5,z)
   const c=p.shiny?0xffc83a:matColor[kind]
   const body=new T.Mesh(geoms[kind],new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:p.shiny?.7:.35,flatShading:true,metalness:p.shiny?.4:0}))
   const halo=new T.Mesh(new T.SphereGeometry(p.shiny?2.1:1.5,12,8),new T.MeshBasicMaterial({color:p.shiny?0xffd84a:0xfff2b0,transparent:true,opacity:p.shiny?.32:.22,depthWrite:false}))
   g.add(body,halo);root.add(g);return {g,body,halo,kind}
 }
 // 土地庙：三级。一级是小石龛，二级添红柱匾额，三级重塑金身。
 const shrine=new T.Group();shrine.position.set(...SHRINE);shrine.rotation.y=.35;root.add(shrine)
 box(shrine,stone,0,.3,0,5.4,.6,4.6)
 box(shrine,stone,0,.75,2.6,2.4,.3,.9)
 const walls=box(shrine,cream,0,2,-.3,3.6,2.8,2.8)
 box(shrine,dark,0,1.6,1.12,1.3,2,.08)
 roof(shrine,tile,0,4.1,-.3,5.6,1.5,4.6)
 box(shrine,tile,0,4.85,-.3,.4,.25,.4)
 const statue=mesh(new T.CapsuleGeometry(.32,.5,4,8),gold,0,1.6,.6,shrine)
 const burner=cyl(shrine,0x6d5b45,0,1.25,2.5,.45,.36,.6,8)
 const sticks=[-.15,0,.15].map(dx=>cyl(shrine,red,dx,1.8,2.5,.03,.03,.8,4))
 const smoke=Array.from({length:6},()=>{const s=mesh(new T.SphereGeometry(.22,6,5),0xf3f1e8,0,2.2,2.5,shrine);s.material.transparent=true;s.castShadow=false;return s})
 const pillars=[-1.85,1.85].map(x=>cyl(shrine,red,x,2,1.4,.17,.17,2.8,8))
 const plaque=box(shrine,gold,0,3.35,1.2,1.5,.5,.1)
 const lamps=[-2.3,2.3].map(x=>lantern(shrine,x,3.4,1.5))
 const altar=box(shrine,wood,1.65,.95,2.6,1.4,.5,.8)
 const gifts=Array.from({length:6},(_,i)=>mesh(new T.DodecahedronGeometry(.2,0),cream,1.2+(i%3)*.45,1.35,2.4+Math.floor(i/3)*.4,shrine))
 const glow=new T.PointLight(0xffc36a,0,9);glow.position.set(0,2.4,1.6);shrine.add(glow)
 tree(shrine,-3.6,-1.4,.8,0x77a244)
 // 东街挂灯：沿车道两侧两排灯。
 const lanterns=new T.Group();root.add(lanterns)
 const swing=[]
 for(const z of [3.1,8.9]){
   for(const x of [24.5,33.5])cyl(lanterns,dark,x,3.1,z,.14,.18,6.2,6)
   const rope=box(lanterns,dark,29,6,z,9,.06,.06)
   for(const x of [26.2,29,31.8])swing.push(lantern(lanterns,x,6,z))
 }
 // 补种的桃树，沿镇前河岸。
 const peach=new T.Group();root.add(peach)
 for(const [x,z,s] of [[29,54,.9],[37,54.6,1],[45,54,.85],[53,54.5,.95]])tree(peach,x,z,s)
 // 南埠货栈：草棚加一摞货箱。
 const yard=new T.Group();yard.position.set(15,0,51);root.add(yard)
 for(const [x,z] of [[-2.4,-1.6],[2.4,-1.6],[-2.4,1.6],[2.4,1.6]])cyl(yard,wood,x,1.7,z,.15,.15,3.4,6)
 box(yard,0xd8b15f,0,3.55,0,6,.3,4.4).rotation.x=.12
 for(const [x,y,z] of [[-1.3,.5,-.6],[0,.5,-.6],[1.3,.5,-.6],[-.65,1.5,-.6],[.65,1.5,-.6],[-1,.5,.8],[.6,.5,.8]])box(yard,0xb8783f,x,y,z,1.1,1,1.1)
 // 镇口牌坊：四柱三间。
 const gate=new T.Group();gate.position.set(-15,0,51.5);gate.rotation.y=-.25;gate.scale.setScalar(.8);root.add(gate)
 for(const x of [-4.2,-1.5,1.5,4.2])cyl(gate,stone,x,3,0,.35,.4,6,8)
 box(gate,stone,0,5.7,0,9.4,.5,.7)
 box(gate,red,0,6.6,0,3.2,1,.3);box(gate,gold,0,6.6,.17,2.6,.7,.05)
 roof(gate,tile,0,7.6,0,4.4,1.2,1.6);roof(gate,tile,-2.9,6.7,0,2.8,.9,1.2);roof(gate,tile,2.9,6.7,0,2.8,.9,1.2)
 // 行人：繁华越高，街上走的人越多。高等级时会有香客往庙里去。
 const walkers=[],kinds=['walker','patron','diner','scholar','vendor','buyer','guest']
 const paths=[[[-27,44.6],[-11,44.6],[11,44.6],[62,44.6]],[[24,6.6],[34,6.6],[44,1.2]],[[34,6.6],[52,12.6]],
   [[42,20],[42,23.3],[29,24.3],[27.4,43]],[[-19,39],[-19,43.5],[-21.5,45.5],[-21.5,51.5],[-23.4,53]],[[11,44.6],[15,42],[15,39.5]]]
 for(let i=0;i<16;i++){
   const src=m[kinds[i%kinds.length]];if(!src)continue
   const w=src.clone();w.castShadow=true;w.visible=false;root.add(w)
   const path=paths[i===0?4:i===1?0:i%paths.length],len=path.slice(1).reduce((s,p,j)=>s+Math.hypot(p[0]-path[j][0],p[1]-path[j][1]),0)
   walkers.push({w,path,len,at:(i*7.3)%len,speed:1.6+(i%4)*.35,dir:i%2?1:-1})
 }
 function walk(k,dt,t){
   k.at+=k.dir*k.speed*dt
   if(k.at>k.len){k.at=k.len;k.dir=-1}else if(k.at<0){k.at=0;k.dir=1}
   let d=k.at
   for(let j=1;j<k.path.length;j++){
     const [ax,az]=k.path[j-1],[bx,bz]=k.path[j],seg=Math.hypot(bx-ax,bz-az)
     if(d<=seg||j===k.path.length-1){
       const f=Math.min(1,d/seg)
       k.w.position.set(ax+(bx-ax)*f,.25+.12*Math.abs(Math.sin(t*7+k.len)),az+(bz-az)*f)
       k.w.rotation.y=Math.atan2((bx-ax)*k.dir,(bz-az)*k.dir)
       return
     }
     d-=seg
   }
 }
 const hidden=(o,on)=>{if(o&&!on)o.visible=false}
 // 神迹和应愿时的一团光点。
 const sparks=Array.from({length:48},()=>{const s=new T.Mesh(new T.OctahedronGeometry(.28,0),new T.MeshBasicMaterial({color:0xffd36b,transparent:true}));s.visible=false;root.add(s);return {s,life:0,v:new T.Vector3()}})
 let last=0
 return {
   shrine,
   burst(pos,color){
     let n=0
     for(const p of sparks){
       if(p.life>0)continue
       p.life=1;p.s.visible=true;p.s.position.copy(pos);p.s.material.color.setHex(color)
       const a=Math.random()*6.28;p.v.set(Math.cos(a)*(1+Math.random()*2),3+Math.random()*4,Math.sin(a)*(1+Math.random()*2))
       if(++n>=14)break
     }
   },
   shards,plots,
   // 铺子没建好时，把店面和店主藏起来。southView 每帧会重设可见性，所以放在它之后调用。
   gate(town){
     const has=id=>town.has(id)
     for(const [id,g] of Object.entries(plots))g.visible=!has(id)
     if(m.tofuShop)m.tofuShop.visible=has('tofu')
     for(const k of ['maker','press','curds','buyer','parcel'])hidden(m[k],has('tofu')&&(k!=='maker'||town.here('maker')))
     for(const k of ['skiff','wake','ferryman','oar','consignment','hawker','runner','fishLoad','leafLoad','bazaar','vendor','patron','walker'])hidden(m[k],has('port'))
     for(const k of ['winehouse','host','flame','supper','diner','fishPlate'])hidden(m[k],has('winehouse')&&(k!=='host'||town.here('host')))
     for(const k of ['teahouse','teaHost','whisk','foam','scholar','teaCup'])hidden(m[k],has('teahouse')&&(k!=='teaHost'||town.here('teaHost')))
   },
   // clear：开场动画时庙前不站人，免得挡住片名镜头。
   update(town,t,clear=false){
     const dt=Math.min(.1,Math.max(0,t-last));last=t
     const crowd=Math.min(walkers.length,2+3*(town.level-1)+Math.floor(town.totalHearts/8))
     walkers.forEach((k,i)=>{k.w.visible=i<crowd;if(i<crowd)walk(k,dt,t)
       if(clear&&Math.hypot(k.w.position.x-SHRINE[0],k.w.position.z-SHRINE[2])<12)k.w.visible=false})
     for(const p of sparks){
       if(p.life<=0)continue
       p.life-=dt*.8;p.v.y-=dt*4;p.s.position.addScaledVector(p.v,dt);p.s.rotation.y+=dt*6
       p.s.material.opacity=Math.max(0,p.life);p.s.scale.setScalar(.6+p.life)
       if(p.life<=0)p.s.visible=false
     }
     for(const [id,s] of shards)if(!town.picks.some(p=>p.id===id)){root.remove(s.g);shards.delete(id)}
     for(const p of town.picks){
       const s=shards.get(p.id)||shards.set(p.id,shard(p)).get(p.id)
       s.body.rotation.y=t*1.5+p.id;s.g.position.y=SPOTS[p.spot][2]+.6+.25*Math.sin(t*2.4+p.id)
       // 锦鲤在河里来回游，时不时跃出水面。
       if(s.kind==='koi'){const k=t*.6+p.id;s.g.position.z=SPOTS[p.spot][3]+4*Math.sin(k);s.body.rotation.y=Math.cos(k)>0?0:Math.PI
         s.g.position.y=-1.2+Math.max(0,Math.sin(t*1.9+p.id))**6*2.6}
       s.halo.scale.setScalar(1+.15*Math.sin(t*4+p.id))
     }
     const level=town.shrine
     for(const p of pillars)p.visible=level>=2
     plaque.visible=level>=2
     for(const l of lamps){l.visible=level>=2;l.rotation.z=.08*Math.sin(t*1.7)}
     statue.material.emissive.setHex(level>=3?0x7a4a10:0)
     glow.intensity=level>=3?6+Math.sin(t*2):0
     walls.material.color.setHex(level>=2?0xffe0b0:cream)
     const puffs=Math.min(6,1+Math.floor(town.incense/8))
     smoke.forEach((s,i)=>{
       const k=(t*.35+i/6)%1
       s.visible=i<puffs
       s.position.set(.25*Math.sin(t+i*2),1.9+k*3.2,2.5+.2*Math.cos(t*.7+i))
       s.scale.setScalar(.6+k*1.6);s.material.opacity=.55*(1-k)
     })
     const goods=Object.entries(town.items).flatMap(([id,n])=>Array(Math.min(n,6)).fill(item(id).rank))
     gifts.forEach((g,i)=>{g.visible=i<goods.length;if(i<goods.length)g.material.color.setHex([0,0xd8c79a,0x6fb3a8,0xe7a54e][goods[i]])})
     lanterns.visible=town.has('lanterns')
     swing.forEach((l,i)=>l.rotation.x=.12*Math.sin(t*1.3+i))
     peach.visible=town.has('peach');yard.visible=town.has('yard');gate.visible=town.has('gate')
     sticks.forEach(s=>s.visible=town.incense>0)
   }
 }
}

// 土地庙面板：居民、供品、建设、赛会。
const PAGES=[['folk','居民'],['gifts','供品'],['works','建设'],['fair','赛会']]
const hearts=n=>'♥'.repeat(n)+'♡'.repeat(5-n)
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
export function shrineUI(town,{onChange,onIntro,onLot,onCourt,face=()=>'',onTalk,onGift,onInvite}={}){
 document.body.insertAdjacentHTML('beforeend',`<dialog id="templeDlg" aria-labelledby="templeTitle">
 <div class="tTop"><div><h2 id="templeTitle">${HOME}土地庙</h2><p id="ledger"></p><button id="templeIntro">重看开场</button> <button id="templeLot">求签</button> <button id="templeCourt">神界小院</button></div><button id="templeClose" title="关闭" aria-label="关闭">✕</button></div>
 <div class="tTabs" role="tablist">${PAGES.map(([id,t])=>`<button role="tab" id="tab_${id}" data-page="${id}">${t}</button>`).join('')}</div>
 <div id="templeBody" role="tabpanel"></div></dialog><div id="toasts" aria-live="polite"></div>`)
 const dlg=document.getElementById('templeDlg'),body=document.getElementById('templeBody')
 let page='folk',picking=null,seeing=null,note={},last=''
 document.getElementById('templeClose').onclick=()=>dlg.close()
 document.getElementById('templeIntro').onclick=()=>{dlg.close();onIntro?.()}
 document.getElementById('templeLot').onclick=()=>{dlg.close();onLot?.()}
 document.getElementById('templeCourt').onclick=()=>{dlg.close();onCourt?.()}
 dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()})
 for(const [id] of PAGES)document.getElementById('tab_'+id).onclick=()=>{page=id;picking=seeing=null;render()}
 const ledger=()=>`第 ${town.day} 日 · 镇财 ${town.cash} 文 · 香火 ${town.incense} · ${span(town.fairIn)}后赛会开榜`
 // 送礼的小格子，列表和档案里都用。
 function presents(id){
   const inv=Object.entries(town.items),t=town.tried[id]||{}
   return `<div class="gifts">${inv.length?inv.map(([i,n])=>{const it=item(i),m={love:'最爱',like:'喜欢',dislike:'不爱'}[t[i]]
     return `<button data-give="${i}" class="r${it.rank}"><img alt="" src="${itemIcon(i)}">${it.name}<small>×${n}</small>${town.wish?.who===id&&town.wish.tag===it.tag?'<i>心愿</i>':m?`<i class="m${t[i]}">${m}</i>`:''}</button>`}).join(''):'<span>供桌上还没有东西。帮镇上的人做点事，他们会来上供。</span>'}</div>`
 }
 const actions=id=>`<div class="acts"><button class="chat" data-talk="${id}">${town.talked[id]?'再聊两句':'说说话'}</button><button class="give" data-who="${id}" ${town.gifted[id]?'disabled':''}>${town.gifted[id]?'今日已赐':'赐福'}</button></div>`
 const progress=id=>{const h=town.hearts(id);return h>=5?100:Math.round((town.points[id]%25)*4)}
 function folk(){
   if(seeing)return profile(seeing)
   const w=town.wish&&villager(town.wish.who),l=town.leaving
   const row=v=>{
     const open=picking===v.id?presents(v.id):''
     if(town.gone[v.id])return `<li class="away"><button class="see" data-see="${v.id}"><img alt="" src="${face(v.id)}"><span class="who"><b>${v.name}</b><span>${v.role}</span></span></button><p class="line">去了${town.gone[v.id].to}，铺子由伙计看着，只卖半价。下届赛会不垫底就会回来。</p>
      <button class="give" data-recall="${v.id}" ${town.incense<RECALL?'disabled':''}>托梦请回（香火 ${RECALL}）</button></li>`
     if(!town.here(v.id)){const p=PROJECTS.find(p=>p.moves?.includes(v.id))
       return `<li class="away"><div class="who"><b>${v.name}</b><span>${v.role}</span></div><p class="line">还没搬来。${p?'建成「'+p.name.replace(/^开|^建/,'')+'」后搬来。':''}</p></li>`}
     const h=town.hearts(v.id)
     return `<li><button class="see" data-see="${v.id}" aria-label="看${v.name}的档案"><img alt="" src="${face(v.id)}"><span class="who"><b>${v.name}</b><span>${v.role} · ${v.where}</span></span></button>
      <div class="hearts" aria-label="${h} 颗心">${hearts(h)}<small>${BONDS[h].name}</small></div>
      <div class="bar"><i style="width:${progress(v.id)}%"></i></div>
      <p class="line${l?.who===v.id?' worry':''}">${esc(note[v.id]||town.mood(v.id))}</p>${actions(v.id)}${open}</li>`}
   return (town.invite?'<p class="wish callout"><span>河湾夺了魁首，有旅人想搬来，在镇口等你点头。</span><button data-invite>去见见</button></p>':'')+
   (l&&town.here(l.who)?`<p class="wish callout worry"><span><b>${villager(l.who).name}</b>想搬去${l.to}。${l.seen?l.days+' 天内':'听过辞行后三天内'}，好感再涨 ${l.need} 点就会留下。</span><button data-see="${l.who}">去看看</button></p>`:'')+
   (w?`<p class="wish">今日心愿：<b>${w.name}</b>想要<b>${TAGS[town.wish.tag]}</b>。送对了，好感翻倍，再添香火。</p>`:'<p class="wish">今天的心愿已经了了。</p>')+
   '<ul class="folk">'+VILLAGERS.map(row).join('')+town.newcomers.map(id=>row(villager(id))).join('')+'</ul>'+
   `<p class="empty">搬来的旅人 ${town.newcomers.length}/${TRAVELERS.length}。赛会夺魁，会有新邻居想来；垫底，跟你生分的人会想走。</p>`
 }
 // 一个人的档案：来历、性子、喜好、心事、相处的日子。
 function profile(id){
   const v=villager(id),p=PEOPLE[id],h=town.hearts(id),t=town.taste(id),heard=Math.max(town.heard[id]||0,h),here=town.here(id)
   const left=25-town.points[id]%25,some=(a,f)=>a.map(x=>x?`<i>${f(x)}</i>`:'<i class="q">？</i>').join('')
   const diary=town.diary[id]||[]
   return `<button class="back" data-back>‹ 全部居民</button>
   <div class="card"><img alt="${v.name}" src="${face(id)}"><div><h3>${v.name}<small>${v.role} · ${v.where}</small></h3>
    <p class="facts">${p.age} · ${p.from} · 生辰 ${p.birth[0]} 月 ${p.birth[1]} 日</p>
    <p class="facts">${p.trait} · 喜欢${p.hobby}</p><p class="moodNow">${here?'此刻：'+esc(town.mood(id)):'现在不在镇上'}</p></div></div>
   <div class="bond"><b class="hearts">${hearts(h)}</b><b>${BONDS[h].name}</b><span>${h>=5?'已经是家人了':'再 '+left+' 点成「'+BONDS[h+1].name+'」'}</span><div class="bar"><i style="width:${progress(id)}%"></i></div><p>${BONDS[h].text}${v.perk?' '+v.perk+'。':''}</p></div>
   ${here?actions(id):''}${picking===id?presents(id):''}${note[id]?`<p class="line">${esc(note[id])}</p>`:''}
   <p class="bio">${p.bio}</p>
   <h3>喜好</h3><dl class="taste"><dt>最爱</dt><dd>${some(t.loves,i=>item(i).name)}</dd><dt>喜欢</dt><dd>${some(t.likes,g=>TAGS[g])}</dd><dt>不爱</dt><dd>${some(t.dislikes,g=>TAGS[g])}</dd></dl>
   <h3>心事 ${heard}/5</h3><ol class="story">${p.story.map((s,i)=>i<heard?`<li><b>${BONDS[i+1].name}</b>${s}</li>`:`<li class="lock"><b>${BONDS[i+1].name}</b>${i===heard?'再熟一些，就会讲给你听。':'……'}</li>`).join('')}</ol>
   <h3>相处的日子</h3>${diary.length?'<ul class="diary">'+diary.map(d=>`<li><small>第 ${d.day} 日</small>${esc(d.text)}</li>`).join('')+'</ul>':'<p class="empty">还没有。去帮帮忙、说说话吧。</p>'}`
 }
 function gifts(){
   const seen=ITEMS.filter(i=>town.seen[i.id]).length
   const inv=Object.entries(town.items)
   const sets=SETS.filter(s=>town.hasSet(s.id)).map(s=>s.name)
   return `<p class="wish">供桌上的东西可以赐给居民，也可以搬进神界小院摆着。摆齐一套有好处。</p>
   <p class="courtLink"><button data-court>去神界小院</button><small>院里摆着 ${town.court.length} 件${sets.length?' · 已摆齐「'+sets.join('」「')+'」':''}</small></p>
   <h3>供桌</h3>${inv.length?'<ul class="items">'+inv.map(([id,n])=>{const it=item(id)
     return `<li class="r${it.rank}"><img alt="" src="${itemIcon(id)}"><b>${it.name}</b><small>${RANKS[it.rank]} · ${TAGS[it.tag]} · ×${n}</small><p>${it.text}</p></li>`}).join('')+'</ul>':'<p class="empty">还空着。</p>'}
   <h3>图鉴 ${seen}/${ITEMS.length}</h3><ul class="book">${ITEMS.map(i=>town.seen[i.id]?`<li class="r${i.rank}"><img alt="" src="${itemIcon(i.id)}">${i.name}</li>`:'<li class="unknown">？</li>').join('')}</ul>`
 }
 function works(){
   const goal=town.chapter?.build
   return `<p class="wish">镇财、香火和灵材都花在镇上看得见的地方。灵材在镇上发光，点一下就能拾。</p>
   <p class="mats">${Object.entries(MATS).map(([k,n])=>`<span class="k${k}">${n}<b>${town.mats[k]}</b></span>`).join('')}</p><ul class="works">`+PROJECTS.map(p=>{
     const why=town.canBuild(p.id),done=town.has(p.id)
     const mats=Object.entries(p.mats||{}).map(([k,n])=>`<i class="${town.mats[k]>=n?'ok':''}">${MATS[k]} ${n}</i>`).join('')
     return `<li class="${done?'done':''}${goal===p.id?' goal':''}${p.shop?' shop':''}"><div><b>${goal===p.id?'【主线】':''}${p.name}</b><p>${p.text}</p><small><i class="${town.cash>=p.cost?'ok':''}">${p.cost} 文</i>${p.incense?`<i class="${town.incense>=p.incense?'ok':''}">香火 ${p.incense}</i>`:''}${mats}${p.friends?'<i>'+p.friends+' 位居民 3♥</i>':''}${p.after?'<i>先'+project(p.after).name+'</i>':''}</small></div>
      <button data-build="${p.id}" ${why?'disabled':''} title="${esc(why||'兴建')}">${done?'已建成':why||'兴建'}</button></li>`}).join('')+'</ul>'
 }
 function fair(){
   const rows=town.table(),r=town.results
   return `<p class="wish">每周日晚八点赛会开榜，西湖八镇比这一周的进账、建设和人望（每颗心算 100 分）。<b>夺魁有旅人想搬来；垫底会有人想走。</b>其余七镇由各自的神按同一张建设表经营。</p>
   <p class="score">本周河湾：进账 ${town.week} + 建设 ${town.buildValue} + 人望 ${100*town.totalHearts} = <b>${town.score()}</b>　· ${span(town.fairIn)}后开榜</p>
   <ol class="rank">${rows.map(x=>`<li class="${x.home?'home':''}"><span>${x.rank}</span><b>${x.name}</b><small>${x.god}</small><em>${x.score}</em></li>`).join('')}</ol>
   ${r?`<h3>上一届（第 ${r.fair} 届）</h3><p>河湾列第 ${r.rank} 名，得${item(r.prize).name}，香火 +${r.incense}。</p>`:''}`
 }
 function render(){
   document.getElementById('ledger').textContent=ledger()
   const lot=document.getElementById('templeLot');lot.disabled=!town.canDraw;lot.textContent=town.canDraw?'求签':'今日已求签'
   for(const [id] of PAGES)document.getElementById('tab_'+id).setAttribute('aria-selected',String(id===page))
   if(page==='gifts')town.unread=0
   const html={folk,gifts,works,fair}[page]()
   if(html!==last){last=html;const top=body.scrollTop;body.innerHTML=html;body.scrollTop=top}
 }
 body.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b||b.disabled)return
   if(b.dataset.court!=null){dlg.close();onCourt?.();return}
   const d=b.dataset,again=id=>()=>{page='folk';seeing=id;picking=null;render();if(!dlg.open)dlg.showModal()}
   if(d.see){seeing=d.see;picking=null;render();body.scrollTop=0;return}
   if(d.back!=null){seeing=picking=null;render();body.scrollTop=0;return}
   if(d.invite!=null){dlg.close();onInvite?.();return}
   if(d.talk){const back=seeing;dlg.close();onTalk?.(d.talk,again(back));return}
   if(d.recall){if(town.recall(d.recall))onChange?.();render();return}
   if(b.dataset.who){picking=picking===b.dataset.who?null:b.dataset.who;render()}
   else if(b.dataset.give){
     const id=picking,r=town.give(id,b.dataset.give);note[id]=r.text;picking=null;render();onChange?.()
     // 送完礼，切过去看看人家的反应，再回到档案。
     if(r.ok&&onGift){dlg.close();onGift(id,r,again(id))}
   }
   else if(b.dataset.build){town.build(b.dataset.build);render();onChange?.()}
 })
 const toasts=document.getElementById('toasts')
 function toast(e){
   const d=document.createElement('div');d.className='toast '+e.type;d.textContent=e.text
   toasts.append(d);while(toasts.children.length>3)toasts.firstChild.remove()
   setTimeout(()=>d.classList.add('out'),e.type==='story'||e.type==='fair'?6000:3200)
   setTimeout(()=>d.remove(),e.type==='story'||e.type==='fair'?6600:3800)
 }
 let shown=0
 return {
   open(p){page=p||page;picking=seeing=null;note={};render();if(!dlg.open)dlg.showModal()},
   get isOpen(){return dlg.open},
   ledger,
   // 每帧取新消息。面板开着时刷新数字，选物品时不打断。
   tick(now,take){
     for(const e of town.events.splice(0))if(!take?.(e))toast(e)
     if(dlg.open&&now-shown>1000&&!picking){shown=now;render()}
   }
 }
}
