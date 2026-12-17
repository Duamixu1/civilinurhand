import {today} from './today.js'
import {districts} from './lineage.js'
import {trades} from './households.js'
import {colors,icons} from './folk-art.js'
import {wish,tale} from './folk-story.js'
const $=id=>document.getElementById(id)
const objects=[icons.boat,icons.shuttle,icons.shoe,icons.stove]
function write(el,text){if(el.textContent!==text)el.textContent=text}
function pressed(el,b){if(el.ariaPressed!==String(b))el.ariaPressed=String(b)}
export function folkView(getSim,focus,persist,visit){
 const cards=[],labels=[],pages=[]
 let index=-1
 for(let i=0;i<4;i++){
   const card=document.createElement('button'),label=document.createElement('button')
   card.style.setProperty('--mark',colors[i]);label.style.setProperty('--mark',colors[i])
   card.innerHTML=icons['face'+i]+'<strong></strong>'+objects[i]
   card.onclick=label.onclick=()=>focus(i)
   label.className='folkLabel'
   $('portraits').append(card);$('labels').append(label)
   cards.push(card);labels.push(label)
 }
 for(let i=-1;i<4;i++){
   const btn=document.createElement('button')
   btn.onclick=()=>read(i)
   $('accounts').append(btn);pages.push(btn)
 }
 const tab=document.createElement('button')
 $('accounts').append(tab);tab.textContent='立业';tab.onclick=()=>read(4)
 function read(i){
   pressed(tab,i===4)
   const f=getSim()
   $('newTown').textContent='重开小镇'
   pages.forEach((btn,j)=>{write(btn,j===0?'全镇':f.people[j-1].name);pressed(btn,i===j-1)})
   const detail=$('fairDetail')
   const p=f.people[i]
   let s=''
   const a=f.river.life
   if(i===4){
     s=a.enabled?'<h3>'+a.title+' · '+(4+a.size)+' 人</h3><p>第 '+f.day+' 日 · '+a.event(f.day)+' · 累计 '+a.guests+' 客</p>'+
       '<div class="ruled">'+(f.phase===7?'今日已收市':'今夜走 '+a.line(f.day,a.route(f.day)))+'</div>'+
       '<p>每四日换季。应季或熟路添一客，连走同一路少一客。货对口的铺子多赚两文。</p>'+
       districts.map((name,j)=>'<button data-route="'+j+'" aria-pressed="'+(j===a.route(f.day))+'" '+(f.phase===7||j>=f.day?'disabled':'')+'>'+a.line(f.day,j)+' · '+['进豆1付2','送饭1收5','进豆2付5','送饭2收11','进饭1付3','进饭2付5','送豆1收6','送豆饭各1收12'][j]+'</button>').join('')+
       '<h3>街坊小记</h3>'+a.news.map(t=>'<p>'+t+'</p>').join('')+
       '<p>点上方人名查看师徒和家账。</p>':
       '<h3>四户立业</h3><p>长根想开渡船行，阿绫想支织锦铺，石头卖炊饼，桂婆煮药茶。</p><p>开启后，四户会从余钱里攒铺本，缺饭钱时也会动用家钱。每晚最多开一铺。新徒弟随铺迁入，接待三回客人就能出师。</p><p>开启后随本镇存档持续经营。</p><button id="beginLife" class="deep">开启立业</button>'
   }else if(p){
     const fed=f.river?.works.supperDays[i]
     s='<h3>'+icons['face'+i]+p.name+' · 现钱 '+p.cash+' 文'+(p.debt?' · 欠饭钱 '+p.debt+' 文':'')+'</h3>'+
       (a.enabled?'<div class="ruled">'+a.profile(i).join('<br>')+(a.opened[i]?'<br><button id="visitLife">看铺</button>':'<br><button id="reserveLife">'+(a.keep[i]?'改为攒够六文就开':'改为留四文再开')+'</button>')+'</div>':'')+
       '<p>'+objects[i]+(p.bought?'下回':'')+p.goal+'要 '+p.cost+' 文，晚饭 '+p.food+' 文。'+(p.bonus?'新家什还能帮忙 '+p.bonus+' 天。':'已等了 '+p.days+' 天。')+'</p>'+
       '<p>'+(f.guest===p?'今晚磨坊请饭，':f.phase<6?'留出晚饭和欠款后，':'')+wish(f,p)+'。</p>'+
       '<p>'+trades.map((j,n)=>j+' '+p.wins[n]+' 次').join('　')+'　未领长工牌 '+p.idle+' 次</p>'+
       [0,1].map(y=>{const j=f.river.journey,n=j.shifts[4*y+i];return n?'<p>'+j.place(y)+' · '+j.title(y,i)+' · '+n+' 班 · '+(n>=3?'每班 3 文':'再做 '+(3-n)+' 班涨到 3 文')+'</p>':''}).join('')+
       '<div class="ruled">'+(f.phase?p.reason:'想接'+(trades[p.want]||'下一份活')+'。')+
       '　今天带来 '+p.open+' 文。</div>'+
       '<p>'+f.river.story.history(i).join('<br>')+'</p>'+
       (fed?'<p>第 '+Math.abs(fed)+' 日 · 吃上了临河仓留的'+(fed>0?'热浆':'豆腐')+'。</p>':'')+
       (p.history.map(r=>'<div class="cash"><span>'+r.day+' 日</span><span>'+r.label+'</span><b>'+(r.amount>0?'+':'')+r.amount+'</b><b>余 '+r.balance+'</b></div>').join('')||'还没有收支，完工后才会拿到钱。')
   }else{
     s='<h3>'+icons.coin+'第 '+f.day+' 日 · 存豆 '+f.beans+' 担 · 存饭 '+f.meals+' 份</h3>'+
       '<p>'+f.river.neighbors.summary()+' · 长根捎布 '+f.river.neighbors.voyages+' 趟</p>'+
       '<p>三铺合账 '+f.till+' 文，四家现钱 '+(f.total-f.till)+' 文，共 '+f.total+' 文。</p>'+
       [0,1,2].filter(i=>f.river.works.ready(i)).map(i=>'<p>累计 · '+f.river.works.report(i)+'</p>').join('')+
       '<p>'+f.river.summary()+'</p><p>木桥 · 水磨 · 临河仓　'+f.river.works.stages.map(n=>n===3?'已成':n+'/3').join(' · ')+(f.river.works.ready(2)?'　存浆 '+f.river.works.stock[0]+' 腐 '+f.river.works.stock[1]:'')+'</p>'+
       [0,1,2].filter(i=>f.river.works.branch[i]).map(i=>'<p>'+f.river.works.account(i)+'</p>').join('')+
       '<p>东街今日已售 '+f.river.works.retail+' 份 · 前三份后每份 '+(f.river.works.branch[2]===1?2:1)+' 文</p>'+
       '<p>订单累计实收 '+f.river.deal.earnings+' 文　'+(f.river.deal.last||'')+'</p>'+
       (f.yesterday?'<p>'+f.yesterday+'</p>':'')+
       '<p>三分钟一天。翻账停钟，进磨坊继续同一天。</p>'+
       '<div class="ruled">'+trades.map((v,j)=>v+'　'+(f.prices[j]?f.prices[j]+' 文　'+(f.orders[j]?.name||'招人中'):'停招')).join('<br>')+'</div>'+
       f.contests.map(c=>'<p><b>'+trades[c.job]+'</b>　'+c.ids.map((id,j)=>f.people[id].name+' '+c.marks[j]+' 分').join('，')+'。'+f.people[c.ids[0]].name+'胜，'+c.why+'。</p>').join('')+
       '<p>居民按工钱、手艺和饭钱挑活。铺子给昨天落空的人加 6 分，缺饭钱加 4 分，手艺和攒钱天数也算分。连干同样的活扣 2 分，同分轮流优先。</p>'+
       '<p>帮磨留两份饭，另送一碗浆到东街。余豆留一担开工，其余接着磨。东街出餐先备足五份饭，再卖给过客。散工帮卖每日最多分一文。南埠酒楼、茶馆每天首单各分一文。</p>'+
       '<h3>街坊近况</h3>'+f.log.slice(0,15).map(x=>'<p>'+x+'</p>').join('')
   }
   detail.innerHTML=s;detail.scrollTop=0
   detail.onclick=e=>{
     const b=e.target.closest('button')
     if(!b||b.disabled)return
     if(b.id==='visitLife'){$('account').close();visit(i);return}
     if(b.id==='beginLife')a.enabled=true
     else if(b.id==='reserveLife')a.keep[i]=1-a.keep[i]
     else if(b.dataset.route!==undefined)a.choice=Number(b.dataset.route)
     else return
     persist();read(i)
   }
   if(!$('account').open)$('account').showModal()
 }
 $('audit').onclick=()=>read(index)
 $('closeBook').onclick=()=>$('account').close()
 function draw(f,selected,paused,speed,cast,cam){
   index=selected
   write($('orderBook'),f.river.deal.short)
   const deal=f.river.deal
   write($('dayOpen'),deal.open?(deal.loading?'今日 · 备货':'今日 · 船期'):'今日')
   const t=f.time
   write($('fairClock'),(f.river.life.enabled?'春夏秋冬'[f.river.life.season(f.day)]+' · ':'')+'第 '+f.day+' 日 · '+(t<4?'抢活':t<21?'做工':t<25?'归家':t<28?'晚饭':'入夜'))
   const rush=f.rush?(f.phase===0&&f.prices[1]===9?'赶工中':'明早赶工'):f.prices[1]===9?'明早照常':'磨坊赶工'
   write($('raisePay'),rush)
   $('raisePay').title=(f.phase?'明早':'今日')+(f.rush?'恢复平价，帮磨 5 文':'赶工，帮磨 9 文')
   pressed($('raisePay'),f.rush)
   write($('fairSpeed'),speed+'×');write($('freeze'),paused?'继续':'暂停')
   const who=f.people[selected]
   const works=f.river?.works
   const life=works&&(works.story(f.river,2)||works.story(f.river,0)||works.story(f.river,1))
   const st=f.river.story,stage=st.stage(f)
   $('skipDawn').hidden=stage===5
   for(const [id,n] of Object.entries({journalOpen:5,showPeople:1,showTrade:2,audit:2,orderBook:3,worksOpen:4,raisePay:4,goShops:2,workshop:2}))$(id).hidden=stage<n
   $('portraits').hidden=stage<1||!$('families').classList.contains('showPeople')
   tab.hidden=stage<5
   const j=f.river.journey
   const hint=!who&&!paused&&t>=f.until&&(!j.help||t<4||t<f.until+1.2)?j.cue(f.river):''
   const greeting=who&&st.visits[selected]>=2&&st.meet===selected+1&&t-st.when<1.3&&f.day>1?who.name+'「你又来啦！」':''
   const story=st.line(f)||(!who&&f.day>1&&t>=5.5&&t<6.5?'今日 · '+today(f.river).title+'　点「今日」看看':'')||(!who&&t<1&&j.yesterday?'昨日 · '+j.yesterday.split('\n')[0]:'')
   $('fairNews').hidden=stage===0&&t<2.7&&!who&&!story
   write($('voice'),greeting||story||(stage===5?hint:'')||life||f.river.neighbors.line(f,selected)||(t<f.until?f.notice:who?who.name+'「'+tale(f,who)+'」':tale(f)))
   write($('wish'),who&&stage>=1?st.wish(selected):'')
   $('townView').hidden=!who
   const boxes=[]
   const top=$('fairTools').getBoundingClientRect().bottom+33,bottom=$('fairNews').getBoundingClientRect().top-6
   for(const i of [selected,...[0,1,2,3].filter(j=>j!==selected)].filter(j=>j>=0)){
     const p=f.people[i],c=cards[i],el=labels[i]
     write(c.children[1],p.name)
     const hint=p.name+' · '+f.activity(p)+' · '+wish(f,p)
     if(c.title!==hint){c.title=hint;c.setAttribute('aria-label',hint)}
     pressed(c,i===selected)
     const pay=p.paid&&t>=18-2*p.job&&t<20-2*p.job
     if(!pay&&!p.bought&&selected!==i&&!(st.first(f)&&i===0&&t>=2.7&&t<14)){el.hidden=true;continue}
     const tag=p.name+(pay?' +'+f.wage(p.job)+' 文':p.bought?' · '+p.bought:'')
     if(el.dataset.text!==tag){el.dataset.text=tag;el.innerHTML=(pay?icons.coin:'')+tag}
     const u=cast[i].position.clone();u.y+=4.9;u.project(cam)
     const x=(1+u.x)*innerWidth/2,y=(1-u.y)*innerHeight/2
     const w=pay||p.bought?65:26
     el.hidden=u.z>1||u.z< -1||x<w||x>innerWidth-w||y<top||y>bottom||boxes.some(([a,b,r])=>Math.abs(x-a)<w+r&&Math.abs(y-b)<33)
     if(!el.hidden){el.style.left=x+'px';el.style.top=y+'px';boxes.push([x,y,w])}
   }
 }
 return {draw}
}
