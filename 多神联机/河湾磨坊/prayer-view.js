import * as T from 'three'
import {Sparkles,HandHelping,createElement} from 'lucide'
import {PRAYERS,villager,item,HOME,MATS,span} from './god.js'

// 祈愿泡泡挂在居民头顶，按相机投影到屏幕上。点开可以亲手去帮，或者花香火施神迹。
// 赛会之后镇上的来去。
const moved=m=>!m?'':[m.invite&&'有旅人听说了河湾的名声，想搬来住。',m.leaving&&villager(m.leaving).name+'看着榜单，起了走的念头……',m.back?.length&&m.back.map(id=>villager(id).name).join('、')+'回来了。'].filter(Boolean).join('')
export function prayerView(town,{m,cam,go,visible,burst}){
 document.body.insertAdjacentHTML('beforeend',`<div id="prayers"></div><div id="pops"></div>
 <div id="prayPop" hidden><p class="pWho"></p><p class="pText"></p><p class="pHow"></p><div class="pBtns"><button id="prayGo"></button><button id="prayCast"></button></div></div>
 <dialog id="newsDlg" aria-labelledby="newsTitle"><p class="iStep">急报</p><h2 id="newsTitle"></h2><p id="newsText"></p><div id="newsBtns"></div><p id="newsLeft"></p></dialog>
 <div id="summary" hidden></div>
 <dialog id="fairDlg" aria-labelledby="fairTitle"><p class="iStep">赛会揭晓</p><h2 id="fairTitle"></h2><ol id="fairRows"></ol><p id="fairPrize"></p><div class="iBtns"><button id="fairOk">回河湾</button></div></dialog>
 <dialog id="awayDlg" aria-labelledby="awayTitle"><p class="iStep">你不在的时候</p><h2 id="awayTitle"></h2><ul id="awayRows"></ul><div class="iBtns"><button id="awayOk">回来了</button></div></dialog>`)
 const $=id=>document.getElementById(id),layer=$('prayers'),pops=$('pops'),pop=$('prayPop')
 const bubbles=new Map(),v=new T.Vector3()
 let chosen=null
 icon($('prayGo'),HandHelping,'亲手去帮');
 const anchor=who=>({porter:m.porter,master:m.master,cook:m.cook,maker:m.maker,ferryman:m.ferryman,runner:m.runner,host:m.host,teaHost:m.teaHost}[who])
 function screen(who,lift=5.6){
   const o=anchor(who);if(!o)return null
   o.getWorldPosition(v);v.y+=lift;v.project(cam)
   if(v.z>1||Math.abs(v.x)>1.05||Math.abs(v.y)>1.05)return null
   return [(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2]
 }
 function bubble(p){
   const d=PRAYERS[p.kind],e=document.createElement('div')
   e.className='prayer';e.setAttribute('role','button');e.tabIndex=0
   e.setAttribute('aria-label',villager(d.who).name+'在祈愿：'+d.text)
   e.innerHTML=`<i class="ring"></i><b>${villager(d.who).name}</b><span>${d.text}</span>`
   e.onclick=ev=>{ev.stopPropagation();open(p.id)}
   e.onkeydown=ev=>{if(ev.key==='Enter'||ev.key===' ')open(p.id)}
   e.addEventListener('pointerdown',ev=>ev.stopPropagation())
   layer.append(e);return e
 }
 function open(id){
   const p=town.prayers.find(p=>p.id===id);if(!p)return
   chosen=id
   if(town.tut===0&&p.tut)town.tut=1
   const d=PRAYERS[p.kind],who=villager(d.who)
   pop.querySelector('.pWho').textContent=who.name+' · '+who.role
   pop.querySelector('.pText').textContent='“'+d.text+'”'
   pop.querySelector('.pHow').textContent='亲手：'+d.how+'。好感 +6，香火 +2，有时得灵光。'
   icon($('prayCast'),Sparkles,'神迹·'+d.miracle+'（香火 '+d.cost+'）')
   pop.hidden=false;place()
 }
 function close(){chosen=null;pop.hidden=true;if(town.tut===1)town.tut=0}
 function place(){
   const b=bubbles.get(chosen);if(!b)return
   const r=b.getBoundingClientRect(),w=pop.offsetWidth,h=pop.offsetHeight
   pop.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+'px'
   pop.style.top=(r.bottom+h+12<innerHeight?r.bottom+8:Math.max(8,r.top-h-8))+'px'
 }
 $('prayGo').onclick=()=>{const p=town.prayers.find(p=>p.id===chosen);close();if(p){if(p.tut&&town.tut<2)town.tut=2;go(PRAYERS[p.kind].go)}}
 $('prayCast').onclick=()=>{
   const why=town.cast(chosen)
   if(why)town.say('miss',why);close()
 }
 document.addEventListener('pointerdown',e=>{if(chosen&&!pop.contains(e.target))close()})
 function coin(who,text,cls){
   const at=screen(who,6.4);if(!at)return
   const f=document.createElement('span');f.className='pop '+cls;f.textContent=text
   f.style.left=at[0]+'px';f.style.top=at[1]+'px';pops.append(f)
   setTimeout(()=>f.remove(),1500)
 }
 // 急报
 const card=()=>town.newsCard
 function showNews(){
   const n=card();if(!n)return
   $('newsTitle').textContent=n.title;$('newsText').textContent=n.text
   $('newsBtns').replaceChildren(...n.choices.map((c,i)=>{
     const b=document.createElement('button');b.textContent=c.text;b.disabled=!town.canChoose(i)
     b.onclick=()=>{const r=town.decide(i);$('newsDlg').close();town.say('story',n.title+'：'+r)};return b
   }))
   if(!$('newsDlg').open)$('newsDlg').showModal()
 }
 // 每日收账卡
 let hideAt=0
 function summary(s){
   const el=$('summary')
   el.innerHTML=`<p class="iStep">第 ${s.day} 日收账</p><div class="sGrid">
   <span><b>${s.income}</b>文进账</span><span><b>${s.answered}</b>件应愿</span><span><b>${s.missed}</b>件落空</span>
   <span><b>${s.miracles}</b>次神迹</span><span><b>${s.hearts>=0?'+':''}${s.hearts}</b>颗心</span><span><b>${s.level}</b>繁华</span></div>
   <p class="sNote">今早香火 +${s.incense}</p>`
   el.hidden=false;hideAt=performance.now()+6000
 }
 $('summary').onclick=()=>$('summary').hidden=true
 // 赛会揭晓
 function fair(r){
   $('fairTitle').textContent='第 '+r.fair+' 届赛会：'+HOME+'第 '+r.rank+' 名'
   $('fairRows').innerHTML=r.rows.map(x=>`<li class="${x.home?'home':''}"><span>${x.rank}</span><b>${x.name}</b><small>${x.god}</small><em>${x.score}</em></li>`).join('')
   $('fairPrize').textContent='得'+item(r.prize).name+'，香火 +'+r.incense+'。'+(r.rank===1?'八镇之首，河湾的名声传开了！':r.rank<=3?'差一点就是魁首。':'下一届再争。')+moved(r.move)
   if(!$('fairDlg').open)$('fairDlg').showModal()
 }
 $('fairOk').onclick=()=>$('fairDlg').close()
 // 回来时的一张信：镇子自己做了多少生意，谁来过，捡到了什么。
 let later=null
 function away(a){
   $('awayTitle').textContent='离开了 '+span(a.secs*1000)+'，河湾照常过日子'
   const mats=Object.entries(a.mats).map(([k,n])=>MATS[k]+'×'+n).join('、')
   const rows=[
     ['coin','铺子照常开着，进账 <b>'+a.earned+'</b> 文'],
     a.dawns&&['sun','过了 '+a.dawns+' 个早晨，现在是第 '+town.day+' 日'],
     a.incense&&['flame','香火 +'+a.incense],
     mats&&['mat','岸边冲上来 '+mats],
     ...a.gifts.slice(0,4).map(g=>['gift',g]),
     a.gifts.length>4&&['gift','……还有 '+(a.gifts.length-4)+' 位来过'],
     a.fair&&['fair','第 '+a.fair.fair+' 届赛会已经开榜：河湾第 '+a.fair.rank+' 名'],
   ].filter(Boolean)
   $('awayRows').innerHTML=rows.map(([k,t])=>`<li class="${k}">${t}</li>`).join('')
   if(!$('awayDlg').open)$('awayDlg').showModal()
 }
 $('awayOk').onclick=()=>{$('awayDlg').close();if(later){fair(later);later=null}}
 return {
   showNews,
   // 只处理泡泡要用的事件，其余留给提示条。
   take(e){
     if(e.type==='coin'){coin(e.who,e.text+'文','gain');return true}
     // 小事只在人头顶飘一下，不占提示条。
     if(e.type==='miracle'||e.type==='answer'){
       const o=anchor(e.who)
       if(o&&burst){o.getWorldPosition(v);v.y+=3;burst(v.clone(),e.type==='miracle'?0xb07cff:0xffd36b)}
       coin(e.who,e.type==='miracle'?e.text:'多谢土地爷！','magic')
       return true
     }
     if(e.type==='heart'){const n=/[+-]\d+/.exec(e.text);coin(e.who,'♥'+(n?n[0]:''),n&&n[0][0]==='-'?'sad':'love');return true}
     if(e.type==='miss'&&e.who){coin(e.who,'唉……','sad');return true}
     if(e.type==='pick'||e.type==='day')return true
     if(e.type==='visit'){const o=anchor(e.who);if(o&&burst){o.getWorldPosition(v);v.y+=3;burst(v.clone(),0xffd36b)}return false}
     if(e.type==='summary'){summary(e.summary);return true}
     if(e.type==='away'){away(e.report);return true}
     if(e.type==='fair'){if($('awayDlg').open){later=e.results;return true}fair(e.results);return !e.text}
     if(e.type==='news'){return false}
     return false
   },
   tick(now){
     const show=visible()
     for(const [id,b] of bubbles)if(!town.prayers.some(p=>p.id===id)){b.remove();bubbles.delete(id);if(chosen===id)close()}
     for(const p of town.prayers){
       const b=bubbles.get(p.id)||bubbles.set(p.id,bubble(p)).get(p.id)
       const at=show&&screen(PRAYERS[p.kind].who)
       b.hidden=!at
       if(at){b.style.transform=`translate(${at[0]}px,${at[1]}px) translate(-50%,-100%)`;b.style.setProperty('--left',Math.max(0,p.left/p.total))}
       b.classList.toggle('urgent',p.left<4);b.classList.toggle('cast',!!p.cast)
     }
     if(chosen){$('prayCast').disabled=town.incense<PRAYERS[town.prayers.find(p=>p.id===chosen)?.kind]?.cost;place()}
     if($('newsDlg').open){
       if(!card())$('newsDlg').close()
       else $('newsLeft').textContent='还有 '+Math.ceil(town.news.left)+' 秒，不拿主意就按第二项办。'
     }
     if(!$('summary').hidden&&now>hideAt)$('summary').hidden=true
   }
 }
}
function icon(el,ic,label){el.replaceChildren(createElement(ic),label)}
