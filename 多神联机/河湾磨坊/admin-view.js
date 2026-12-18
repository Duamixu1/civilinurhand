import {clock} from './clock.js'
import {nextDawn,nextFair,HOUR,KEY} from './god.js'
// 管理员的时间面板：调快慢、跳时间。钟的状态存在本机，刷新后接着走；时间只能往前拨。
const STORE='hewan-admin-clock',SAVE=KEY+'-admin'
const q=new URLSearchParams(location.search)
let st=null
try{st=JSON.parse(localStorage.getItem(STORE))}catch{}
st??={base:Date.now(),real:Date.now(),speed:1}
// 测试用：?at=2026-12-17T14:00 从某个时刻起，?speed=60 一分钟当一小时，?news 一上线就来急报。
const at=new Date(q.get('at')).getTime()
if(q.has('at')&&at)st={base:at,real:Date.now(),speed:st.speed}
if(q.has('speed'))st.speed=Math.max(0,+q.get('speed')||1)
const now=()=>st.base+(Date.now()-st.real)*st.speed
const keep=()=>{try{localStorage.setItem(STORE,JSON.stringify(st))}catch{}}
keep()
let town=null
Object.assign(clock,{now,key:SAVE,news:q.has('news'),onTown:t=>town=t})
function set(ms,speed=st.speed,jump=false){
 st={base:Math.max(ms,now()),real:Date.now(),speed};keep()
 if(jump)clock.jumped=true
 show()
}
const SPEEDS=[[1,'×1'],[60,'1分=1时'],[600,'×600'],[3600,'1秒=1时']]
const WEEKDAY='日一二三四五六'
let box,label
function show(){
 if(!box)return
 const d=new Date(now()),p=n=>String(n).padStart(2,'0')
 label.textContent=`管理 · 周${WEEKDAY[d.getDay()]} ${d.getMonth()+1}/${d.getDate()} ${p(d.getHours())}:${p(d.getMinutes())}`+(st.speed!==1?' · ×'+st.speed:'')
 for(const b of box.querySelectorAll('[data-speed]'))b.classList.toggle('on',+b.dataset.speed===st.speed)
}
function mount(){
 const css=document.createElement('style')
 css.textContent=`#admin{position:fixed;left:8px;bottom:8px;z-index:30;display:flex;flex-direction:column-reverse;align-items:flex-start;font:12px/1.4 system-ui,sans-serif;color:#24403f}
#admin>button{background:#24403fe6;color:#fff;border:0;border-radius:999px;padding:5px 10px;font:inherit;cursor:pointer}
#admin .panel{margin-bottom:6px;background:#fffdf4f2;border:1px solid #d9c9a0;border-radius:10px;padding:8px;display:grid;gap:6px;width:190px;box-shadow:0 8px 24px #0b2a2c40}
#admin .panel[hidden]{display:none}
#admin .row{display:flex;flex-wrap:wrap;gap:4px}#admin small{color:#6b7c74}
#admin .row button{flex:1 1 auto;border:1px solid #cdbb8f;background:#fff;border-radius:6px;padding:4px 6px;font:inherit;cursor:pointer}
#admin .row button.on{background:#2f6a5b;color:#fff;border-color:#2f6a5b}`
 document.head.append(css)
 box=document.createElement('div');box.id='admin'
 box.innerHTML=`<button id="adminToggle"></button><div class="panel" hidden>
 <small>时间流速（只有管理员版有）</small><div class="row">${SPEEDS.map(([s,t])=>`<button data-speed="${s}">${t}</button>`).join('')}</div>
 <small>往前拨</small><div class="row"><button data-go="hour">+1 小时</button><button data-go="night">过一夜</button></div>
 <div class="row"><button data-go="dawn">明早前 5 秒</button><button data-go="fair">开榜前 5 秒</button></div>
 <small>试居民来去（两秒后开榜）</small><div class="row"><button data-go="first">这届夺魁</button><button data-go="last">这届垫底</button></div>
 <div class="row"><button data-go="guest">来一位上供的</button></div>
 <small>管理员存档和玩家存档分开放</small><div class="row"><button data-go="reset">清档，回到现在</button></div></div>`
 document.body.append(box)
 label=box.querySelector('#adminToggle')
 label.onclick=()=>{const p=box.querySelector('.panel');p.hidden=!p.hidden}
 box.onclick=e=>{
   const b=e.target.closest('button');if(!b)return
   if(b.dataset.speed)set(now(),+b.dataset.speed)
   const go=b.dataset.go,t=now()
   if(go==='hour')set(t+HOUR,st.speed,true)
   if(go==='night')set(nextDawn(t)+3*HOUR,st.speed,true)
   if(go==='dawn')set(nextDawn(t)-5e3)
   if(go==='fair')set(nextFair(t)-5e3)
   if(go==='first'||go==='last'){town.week=go==='first'?1e7:-1e7;set(nextFair(t)-2e3)}
   if(go==='guest')town.offer(town.pick(town.residents).id,1)
   if(go==='reset'&&confirm('清掉管理员存档，时间回到现在？')){
     localStorage.removeItem(SAVE);st={base:Date.now(),real:Date.now(),speed:1};keep();location.reload()
   }
 }
 show();setInterval(show,500)
}
if(document.body)mount();else addEventListener('DOMContentLoaded',mount)
