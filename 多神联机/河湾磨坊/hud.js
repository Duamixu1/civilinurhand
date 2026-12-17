import {Coins,Flame,Sun,Trophy,createElement} from 'lucide'
import {QUESTS,MATS,LEVELS,LOTS,span} from './god.js'

// 状态牌：镇财、香火、日子、赛会名次、繁华等级、灵材，下面是急报或主线。
// 有急报时点它拿主意，否则打开土地庙。
// 一天里的时候：早上 5 点换日。
const when=c=>{const h=(c/3600+5)%24;return h<8?'清晨':h<11?'上午':h<13?'正午':h<17?'下午':h<19?'傍晚':'夜里'}
export function hud(town,{open,news,lot}){
 document.body.insertAdjacentHTML('beforeend',`<button id="hud" title="打开土地庙" aria-label="镇子状态，点开土地庙">
 <span class="hRow"><span class="hItem" id="hCash"></span><span class="hItem" id="hIncense"></span><span class="hItem" id="hDay"></span><span class="hItem" id="hFair"></span></span>
 <span class="hBar"><i id="hClock"></i></span>
 <span class="hLevel"><span id="hLevel"></span><span class="hBar"><i id="hGrow"></i></span><span id="hLot"></span></span>
 <span class="hMats" id="hMats"></span>
 <span id="hNews"></span><span id="hTask"><b id="hQuest"></b><span id="hGoal"></span></span></button>`)
 const $=id=>document.getElementById(id),el=$('hud')
 const slot=(id,ic,label)=>{const s=$(id);s.title=label;s.append(createElement(ic),document.createElement('b'));return s.lastChild}
 const cash=slot('hCash',Coins,'镇财（文）'),incense=slot('hIncense',Flame,'香火'),day=slot('hDay',Sun,'日子'),fair=slot('hFair',Trophy,'距下届赛会 · 当前名次')
 el.onclick=e=>{
   if(e.target.closest('#hLot')&&town.canDraw&&!town.news)return lot()
   town.news?news():open(town.chapter?.build?'works':'fair')
 }
 let shownCash=town.cash,rankAt=-1e9,rank='',text={}
 const set=(node,key,value)=>{if(text[key]!==value){text[key]=value;node.textContent=value}}
 function float(n){
   const f=document.createElement('span');f.className='hFloat'+(n<0?' spend':'');f.textContent=(n>0?'+':'')+n
   $('hCash').append(f);setTimeout(()=>f.remove(),1400)
 }
 return {
   tick(now){
     if(town.cash!==shownCash){float(town.cash-shownCash);shownCash=town.cash}
     if(now-rankAt>1000){rankAt=now;rank='第'+town.table().find(r=>r.home).rank}
     set(cash,'cash',town.cash.toLocaleString('zh-CN'))
     set(incense,'incense',String(town.incense))
     el.title=town.news?'有急报，点开拿主意':'打开土地庙'
     set(day,'day','第'+town.day+'日·'+when(town.clock))
     set(fair,'fair',span(town.fairIn)+'后·'+rank)
     $('hClock').style.width=(100*town.clock/town.dayLength).toFixed(1)+'%'
     const q=town.chapter
     set($('hQuest'),'quest',q?'主线 '+(town.quest+1)+'/'+QUESTS.length+'·'+q.title:'主线完成')
     set($('hGoal'),'goal',town.goal())
     set($('hMats'),'mats',Object.entries(MATS).map(([k,n])=>n+' '+town.mats[k]).join('　'))
     el.classList.toggle('noTask',!town.greeted||!!town.news)
     const today=town.buff&&town.lot
     set($('hLot'),'lot',town.canDraw?'求签 ›':today?'签·'+LOTS[town.lot.i].name:'')
     $('hLot').classList.toggle('ready',town.canDraw)
     const lo=LEVELS[town.level-1][0],hi=town.nextLevel
     set($('hLevel'),'level','繁华·'+town.levelName+(hi?'':'（满）'))
     $('hGrow').style.width=(hi?Math.min(100,100*(town.earned-lo)/(hi-lo)):100).toFixed(1)+'%'
     const n=town.newsCard
     set($('hNews'),'news',n?'急报·'+n.title+'　点我拿主意（'+Math.ceil(town.news.left)+'秒）':'')
     el.classList.toggle('hasNews',!!n)
   }
 }
}

