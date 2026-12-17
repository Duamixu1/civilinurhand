import {Coins,Flame,Sun,Trophy,createElement} from 'lucide'
import {TASKS,HOME,LEVELS} from './god.js'

// 状态牌：镇财、香火、日子、赛会名次、繁华等级，下面是急报或开镇五事的下一件。
// 有急报时点它拿主意，否则打开土地庙。
export function hud(town,{open,news}){
 document.body.insertAdjacentHTML('beforeend',`<button id="hud" title="打开土地庙" aria-label="镇子状态，点开土地庙">
 <span class="hRow"><span class="hItem" id="hCash"></span><span class="hItem" id="hIncense"></span><span class="hItem" id="hDay"></span><span class="hItem" id="hFair"></span></span>
 <span class="hBar"><i id="hClock"></i></span>
 <span class="hLevel"><span id="hLevel"></span><span class="hBar"><i id="hGrow"></i></span></span>
 <span id="hNews"></span><span id="hTask"></span></button>`)
 const $=id=>document.getElementById(id),el=$('hud')
 const slot=(id,ic,label)=>{const s=$(id);s.title=label;s.append(createElement(ic),document.createElement('b'));return s.lastChild}
 const cash=slot('hCash',Coins,'镇财（文）'),incense=slot('hIncense',Flame,'香火'),day=slot('hDay',Sun,'日子'),fair=slot('hFair',Trophy,'距下届赛会 · 当前名次')
 el.onclick=()=>town.news?news():open(town.task?.id==='build'?'works':'folk')
 let shownCash=town.cash,rankAt=0,rank='',text={}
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
     set(day,'day','第'+town.day+'日')
     set(fair,'fair',town.daysToFair+'日后·'+rank)
     $('hClock').style.width=(100*town.clock/town.dayLength).toFixed(1)+'%'
     const t=town.task
     set($('hTask'),'task',town.greeted&&t?'开镇五事 '+(TASKS.indexOf(t)+1)+'/5　'+t.text:'')
     el.classList.toggle('noTask',!town.greeted||!t||!!town.news)
     const lo=LEVELS[town.level-1][0],hi=town.nextLevel
     set($('hLevel'),'level','繁华·'+town.levelName+(hi?'':'（满）'))
     $('hGrow').style.width=(hi?Math.min(100,100*(town.earned-lo)/(hi-lo)):100).toFixed(1)+'%'
     const n=town.newsCard
     set($('hNews'),'news',n?'急报·'+n.title+'　点我拿主意（'+Math.ceil(town.news.left)+'秒）':'')
     el.classList.toggle('hasNews',!!n)
   }
 }
}

const PAGES=[
 ['河湾来了位新土地',`河湾是西湖边的小水镇。山脚的黄豆在这里磨成浆，船上的鱼和茶在这里上岸。
 老土地爷云游去了。从今天起，这座小庙和这个镇子归你照看。`],
 ['你的手，就是神明的手',`挑夫过不了断桥，你伸手让他踩着过去。磨盘转得慢，你帮着推两圈。
 摊上来了货，你帮着煮浆、压板、扇火、点茶。帮过的人会记得你，常来庙前上供。
 你不出手，镇上照样过日子；你出手，日子过得更好。`],
 ['让河湾富起来',`帮忙出的那一份卖得更贵。攒下的镇财和香火，拿来挂灯、修栈、修庙、立牌坊，镇上看得见。
 每七日，西湖八镇办一场赛会，比哪位神把自己的镇子经营得最好。
 左上角的状态牌随时显示镇财、香火、日子和赛会名次，点它就回土地庙。`]
]
export function intro(town,{onStart}){
 document.body.insertAdjacentHTML('beforeend',`<dialog id="intro" aria-labelledby="introTitle"><p class="iStep" id="introStep"></p>
 <h2 id="introTitle"></h2><div id="introText"></div>
 <div class="iBtns"><button id="introBack">上一页</button><button id="introNext">下一页</button></div></dialog>`)
 const $=id=>document.getElementById(id),dlg=$('intro')
 let page=0
 function render(){
   const [title,body]=PAGES[page]
   $('introStep').textContent=HOME+'土地 · '+(page+1)+' / '+PAGES.length
   $('introTitle').textContent=title
   $('introText').innerHTML=body.split('\n').map(l=>'<p>'+l.trim()+'</p>').join('')
   $('introBack').hidden=page===0
   $('introNext').textContent=page===PAGES.length-1?(town.greeted?'知道了':'接过香火，去河湾'):'下一页'
 }
 $('introBack').onclick=()=>{page--;render()}
 $('introNext').onclick=()=>{if(page<PAGES.length-1){page++;render()}else dlg.close()}
 dlg.addEventListener('close',()=>{
   if(town.greeted)return
   town.welcome();onStart?.()
 })
 const show=()=>{page=0;render();if(!dlg.open)dlg.showModal()}
 if(!town.greeted)show()
 return {show}
}
