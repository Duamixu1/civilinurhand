import {closing} from './morning.js'
const $=id=>document.getElementById(id)
function write(id,text){if($(id).textContent!==text)$(id).textContent=text}
function ledger(day,id){
 const lines=[['昨夜余钱',22],...day.entries.map(p=>[p.label+(p.to==='长根'?' · '+p.from:' · '+p.to),(p.to==='长根'?'+':'−')+p.amount])]
 if(day.ended)lines.splice(day.fixed?-1:lines.length,0,['饭后可用',day.mealBalance])
 lines.push([day.ended?'今日结余':'现钱',day.wallet])
 $(id).replaceChildren(...lines.map(([label,n])=>{
   const row=document.createElement('div')
   row.className='record'
   for(const s of [label,n+' 文']){
     const e=document.createElement('span');e.textContent=s;row.append(e)
   }
   return row
 }))
}
export function openBook(g){
 const d=g.day
 ledger(d,'ledger')
 write('plan',d.reason+(d.rate?'　完工后领 '+d.rate+' 文。':d.job==='missed'?'　船早卸了，白跑一趟。':'　工钱已收。'))
 write('estimate',d.boatIn===undefined?'':'交豆时算的账　步行 12 秒，'+(d.boatIn>0?'距开卸约 '+d.boatIn.toFixed(1)+' 秒。':'第二船已开卸。'))
 write('prices','送豆 6 文 · 帮磨 '+d.wage+' 文 · 卸船 8 文。饭钱留 4 文，修船要 30 文。')
 $('book').showModal()
}
export function showEnding(d){
 write('summary',!d.fixed?'还差'+(30-d.mealBalance===1?'一':30-d.mealBalance)+'文':d.ontime?'船补好了，浆也齐了':'船补好了，浆晚了')
 write('after',d.fixed?'长根往船底跺了两脚。鞋是干的！':d.job==='missed'?'船提早卸了。长根白跑一趟，明天还得挑担。':'他把钱倒在掌心数了两遍，叹了口气，又扛起了扁担。')
 ledger(d,'receipt')
 write('note',(d.ontime?'第 '+d.bowlAt.toFixed(1)+' 秒，第二碗出磨。':'收市锣响，第二碗还没磨好。')+(!d.fixed?'再试试早点让他过河。':!d.ontime?'下回趁他不在，进磨坊推一把。':'明早，谁来接这根扁担？'))
}
export function updateDay(g,zone){
 const d=g.day
 write('balance',d.wallet+' 文 · 账')
 const paid=d.entries.at(-1)
 write('payNotice',paid&&!d.ended&&g.time-d.paidAt<3.5?paid.label+'　+'+paid.amount+' 文':'')
 write('countdown',d.closed?'已收市':Math.ceil(closing-g.time)+' 秒')
 write('bowls',Math.min(2,g.cups)+' / 2 碗')
 let text
 switch(d.job){
   case 'beans':
     text=g.phase==='sit'||g.phase==='rescue'?'慢点！等我把筐扶正。':
       ['bank','detour','arch','return'].includes(g.phase)?'长根绕远桥了。南埠那趟活，还赶得上吗？':
       g.phase==='cross'&&!g.bridge?'别松手，等后面那只筐也过来！':
       ['end','drop','cross'].includes(g.phase)?'送豆 6 文。帮磨还是卸船？长根正算着脚程。':
       g.bridge?'桥通了！南埠第二船还没到。':'按住「借手」托他过河，或铺桥。等一等，他也会绕路。'
     break
   case 'walk': text=d.reason+' 他往南埠去了。';break
   case 'dock': text='长根在等第二船。趁他不在，进磨坊搭把手？';break
   case 'unload': text='一、二，起！两篓上岸就能领 8 文。';break
   case 'mill': text=d.reason+'　还有 '+Math.ceil(12-g.time+d.start)+' 秒。';break
   case 'paidMill': text='帮磨挣了 '+d.wage+' 文，刨去饭钱还剩 '+(d.wallet-4)+' 文。';break
   case 'paidBoat': text='船主给了 8 文！'+(g.cups<2?'快回磨坊，第二碗还没好。':'浆也齐了，等收市吧。');break
   case 'missed': text='船提早卸完了，迟了一步，没领到工钱。';break
 }
 if(g.inside&&!d.closed)text=g.cups>=2?'两碗齐了！去看看长根。':!g.stock?'豆子还在路上。':'按住「推磨」或左右拖磨柄　·　第 '+(g.cups+1)+' 碗 '+Math.floor(g.filled*100)+'%'
 if(d.closed)text='收市了，等他结完这份工。'
 write('line',text)
 $('build').hidden=g.inside||g.delivered>0
 $('palm').hidden=!g.inside&&(g.delivered>0||g.bridge)
 $('enter').hidden=false
 $('follow').hidden=!g.delivered
 $('southWork').hidden=zone!==3||g.inside
 write('southWork',g.harbor.phase==='dock'?'卸货':'摇橹')
 write('follow',d.boost||d.job==='paidMill'||zone===3?'看长根':'跟去南埠')
}

export function setProps(m,person){
 person.add(m.dayPurse)
 m.dayPurse.position.set(.74,1.71,.36)
 m.dayPole.position.set(20.9,.21,3.19)
 for(const key of ['dayTray','dayMilk0','dayMilk1'])m[key].position.set(15.8,.23,4.2)
 for(const key of Object.keys(m))if(key.startsWith('day'))m[key].visible=false
}
export function animateDay(m,person,g,age){
 const d=g.day,t=g.time
 const end=d.ended,depart=end&&d.fixed
 const shift=depart?Math.min(1,age/5):0
 const x=-2.55+shift*2.8,z=17.8+shift*6.7,y=-1+.05*Math.sin(3*(t+age))
 m.dayPunt.position.set(x,y,z)
 m.dayPunt.rotation.y=.33
 m.dayPatch.position.copy(m.dayPunt.position)
 m.dayPatch.rotation.y=.33
 m.dayPatch.visible=depart
 m.dayPunt.visible=m.dayPurse.visible=m.dayTray.visible=true
 m.dayPole.visible=g.delivered>0
 m.dayMilk0.visible=g.cups>0;m.dayMilk1.visible=g.cups>1
 m.load.visible=!g.delivered
 if(d.boost){
   const pitch=Math.sin(t*5)
   person.position.set(16.35,.26,-3.42)
   person.rotation.y=1.05
   m.porter.rotation.x=.18+.18*pitch
 }else if(d.job==='unload'){
   m.porter.rotation.x=.42*Math.sin(g.harbor.lift*Math.PI)
 }
 if(end){
   if(depart){
     person.position.set(x,y+.48,z)
     person.rotation.y=.45
     m.porter.rotation.x=.15+.11*Math.sin(age*4)
   }else{
     const step=Math.max(0,Math.min(1,(age-2.6)/2.4))
     person.position.set(-7.3-.45*step,.27,17.65-4*step)
     person.rotation.y=.9+step*2.15
     m.porter.rotation.x=step?0:.22+.17*Math.sin(age*6)
     m.load.visible=age>2.55
     m.dayPole.visible=false
     m.legA.rotation.x=.49*Math.sin(step*16)
     m.legB.rotation.x=-m.legA.rotation.x
   }
 }
}
