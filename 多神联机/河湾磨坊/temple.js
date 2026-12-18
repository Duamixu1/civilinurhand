import {icons} from './folk-art.js'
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
export function templeModel(){
 const root=new T.Group()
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
 return shrine
}
const PAGES=[['folk','居民'],['gifts','供品'],['fair','赛会']]
const hearts=n=>'♥'.repeat(n)+'♡'.repeat(5-n)
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
export function shrineUI(town,{onLocal,onChange,onIntro,onLot,onCourt,face=()=>'',onTalk,onGift,onInvite}={}){
 document.body.insertAdjacentHTML('beforeend',`<dialog id="templeDlg" aria-labelledby="templeTitle">
 <div class="tTop"><div><h2 id="templeTitle">${HOME}土地庙</h2><p id="townLedger"></p><button hidden id="templeIntro">重看开场</button> <button hidden id="templeLot">求签</button> <button id="templeCourt">神界小院</button></div><button id="templeClose" title="关闭" aria-label="关闭">✕</button></div>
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
 const ledger=()=>`第 ${town.day} 日 · 公账 ${town.river.f.till} 文 · 香火 ${town.incense} · 赛会还剩 ${town.closing} 日`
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
     if(town.gone[v.id])return `<li class="away"><button class="see" data-see="${v.id}"><img alt="" src="${face(v.id)}"><span class="who"><b>${v.name}</b><span>${v.role}</span></span></button><p class="line">去了${town.gone[v.id].to}，铺子由伙计看着，赛会少了这份人望。下届赛会不垫底就会回来。</p>
      <button class="give" data-recall="${v.id}" ${town.incense<RECALL?'disabled':''}>托梦请回（香火 ${RECALL}）</button></li>`
     if(!town.here(v.id)){const p=PROJECTS.find(p=>p.moves?.includes(v.id))
       return `<li class="away"><div class="who"><b>${v.name}</b><span>${v.role}</span></div><p class="line">还没搬来。${p?'建成「'+p.name.replace(/^开|^建/,'')+'」后搬来。':''}</p></li>`}
     const h=town.hearts(v.id)
     return `<li><button class="see" data-see="${v.id}" aria-label="看${v.name}的档案"><img alt="" src="${face(v.id)}"><span class="who"><b>${v.name}</b><span>${v.role} · ${v.where}</span></span></button>
      <div class="hearts" aria-label="${h} 颗心">${hearts(h)}<small>${BONDS[h].name}</small></div>
      <div class="bar"><i style="width:${progress(v.id)}%"></i></div>
      <p class="line${l?.who===v.id?' worry':''}">${esc(note[v.id]||town.mood(v.id))}</p>${actions(v.id)}${open}</li>`}
   return '<div class="riverFour">'+town.river.f.people.map(p=>'<button data-local="'+p.id+'">'+icons['face'+p.id]+p.name+' · '+town.river.shrine.label(town.river.f,p.id).split(' · ')[0]+'</button>').join('')+'</div>'+
   (town.invite?'<p class="wish callout"><span>河湾夺了魁首，有旅人想搬来，在镇口等你点头。</span><button data-invite>去见见</button></p>':'')+
   (l&&town.here(l.who)?`<p class="wish callout worry"><span><b>${villager(l.who).name}</b>想搬去${l.to}。${l.seen?l.days+' 天内':'听过辞行后三天内'}，好感再涨 ${l.need} 点就会留下。</span><button data-see="${l.who}">去看看</button></p>`:'')+
   (w?`<p class="wish">今日心愿：<b>${w.name}</b>想要<b>${TAGS[town.wish.tag]}</b>。送对了，好感翻倍，最多添三香。</p>`:'<p class="wish">今天的心愿已经了了。</p>')+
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
   return `<p class="wish">回礼会消耗一件。小院里每样可摆一件，摆好的物件和长根的小木船会替你留着。</p>
   <p class="courtLink"><button data-court>去神界小院</button><small>院里摆着 ${town.court.length} 件${sets.length?' · 已摆齐「'+sets.join('」「')+'」':''}</small></p>
   <h3>供桌</h3>${inv.length?'<ul class="items">'+inv.map(([id,n])=>{const it=item(id)
     return `<li class="r${it.rank}"><img alt="" src="${itemIcon(id)}"><b>${it.name}</b><small>${RANKS[it.rank]} · ${TAGS[it.tag]} · ×${n}</small><p>${it.text}</p></li>`}).join('')+'</ul>':'<p class="empty">还空着。</p>'}
   <h3>图鉴 ${seen}/${ITEMS.length}</h3><ul class="book">${ITEMS.map(i=>town.seen[i.id]?`<li class="r${i.rank}"><img alt="" src="${itemIcon(i.id)}">${i.name}</li>`:'<li class="unknown">？</li>').join('')}</ul>`
 }
 function fair(){
   const rows=town.table(),r=town.results
   return `<p class="wish">每七个河湾日开榜。每文收入计一分，营造每步八分，四家每级交情和街坊每颗心各计五分。<b>夺魁有旅人想搬来；垫底会有人想走。</b></p>
   <p class="score">本周河湾：进账 ${town.week} + 建设 ${town.buildValue} + 人望 ${5*town.totalHearts} = <b>${town.score()}</b>　· 含今日还剩 ${town.closing} 天开榜</p>
   <ol class="rank">${rows.map(x=>`<li class="${x.home?'home':''}"><span>${x.rank}</span><b>${x.name}</b><small>${x.god}</small><em>${x.score}</em></li>`).join('')}</ol>
   ${r?`<h3>上一届（第 ${r.fair} 届）</h3><p>河湾列第 ${r.rank} 名，得${item(r.prize).name}，香火 +${r.incense}。</p>`:''}`
 }
 function render(){
   document.getElementById('townLedger').textContent=ledger()
   const lot=document.getElementById('templeLot');lot.disabled=!town.canDraw;lot.textContent=town.canDraw?'求签':'今日已求签'
   for(const [id] of PAGES)document.getElementById('tab_'+id).setAttribute('aria-selected',String(id===page))
   if(page==='fair'&&town.results&&town.readFair!==town.results.fair){town.readFair=town.results.fair;onChange?.()}
   if(page==='gifts')town.unread=0
   const html={folk,gifts,fair}[page]()
   if(html!==last){last=html;const top=body.scrollTop;body.innerHTML=html;body.scrollTop=top}
 }
 body.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b||b.disabled)return
   if(b.dataset.court!=null){dlg.close();onCourt?.();return}
   const d=b.dataset,again=id=>()=>{page='folk';seeing=id;picking=null;render();if(!dlg.open)dlg.showModal()}
   if(d.local!=null){dlg.close();onLocal(Number(d.local));return}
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
