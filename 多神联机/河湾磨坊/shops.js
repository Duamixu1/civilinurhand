export const shops=['豆浆灶房','豆腐作坊','船埠','集市','酒楼','茶馆']
export const food=['热浆','豆腐'],buyer=['茶馆','酒楼']
export const actions=['生火','搅浆','煮开','点卤','压豆腐']
export class Shops{
 fires=0
 nextFire=[0,0]
 helpers=0
 dawn(){this.fires=0;this.helpers=0}
 remaining(f,i){return Math.max(0,Math.ceil(this.nextFire[i]-(f.day-1)*180-f.time*180/32-1e-7))}
 block(f,i){
   if(this.stage[i])return ''
   if(this.fires>=3)return '柴尽，明早补柴'
   const wait=this.remaining(f,i)
   return wait?'歇灶 '+wait+' 秒':''
 }
 helper(r){
   const f=r.f,n=r.neighbors
   if(f.phase<1||f.phase>5||f.phase===1&&Math.max(r.journey.trade,r.journey.care)>=2)return
   const p=f.people.filter(p=>p.job<0&&!(this.helpers&(1<<p.id))&&
     !r.journey.hands.includes(p.id+1)&&
     !(f.time>=18&&f.time<22&&(p.id===1&&n.sewing||p.id===2&&n.cook>=0)))
     .sort((a,b)=>a.cash-a.debt-b.cash+b.debt)[0]
   if(p)this.helpers|=1<<p.id
   return p
 }
 stage=[0,0]
 made=[0,0]
 dock=[0,0]
 counter=[0,0]
 sold=[0,0]
 auto=false
 paidDay=0
 last=''
 get level(){
   const [a,b]=this.sold
   return a+b>=6&&a&&b?2:a+b>=2?1:0
 }
 get town(){return ['小埠','成市','繁街'][this.level]}
 get report(){return this.town+' · 茶馆售浆 '+this.sold[0]+' · 酒楼售腐 '+this.sold[1]}
 get next(){return ['售出 2 份挂灯','两家都开张，共售 6 份添客席','两家客满，每份多收 1 文'][this.level]}
 price(i){return (i?7:5)+Number(this.level===2)}
 ready(i){return this.stage[i]===(i?5:3)}
 space(i){return this.dock[i]+this.counter[i]<2}
 cost(f){return f.beans>1?0:2}
 destination(f,i){
   const {deal,works:w}=f.river
   if(deal.accepts(f,i))return '装进'+(i?'茶馆':'桃娘')+'的货篮'
   if(f.meals<5)return '留给街坊吃'
   if(w.canStore())return '存进临河仓'
   return (w.retail>=3?'卖尾货':'东街现卖')+' · '+w.quote(i)+'文'
 }
 action(f,i){return this.block(f,i)||(this.ready(i)?this.destination(f,i):this.stage[i]?actions[this.stage[i]]:this.cost(f)?'买豆生火 2 文':'用豆生火')}
 hint(f,i){
   if(this.ready(i))return food[i]+'出锅了，送去哪儿？'
   if(!this.stage[i])return this.cost(f)?'留足雇工用豆 · 另买一担 2 文':'灶下添柴 · 用一担余豆'
   return ['','火旺了，沿锅边搅一圈','再搅一圈，煮到翻花','点卤，等浆凝成豆花','按下木板，挤出黄浆水'][this.stage[i]]
 }
 act(r,i,ship=false){
   if(i!==0&&i!==1)return false
   const f=r.f
   if(this.block(f,i))return false
   if(ship&&!this.ready(i))return false
   if(this.ready(i)){
     const route=ship?'托船去'+buyer[i]:this.destination(f,i)
     if(ship){
       if(!this.space(i))return false
       this.dock[i]++;f.say(food[i]+'已托船，下趟送往'+buyer[i]+'。')
     }else r.receive(i,true)
     r.journey.note(food[i]+' · '+route)
     this.nextFire[i]=(f.day-1)*180+f.time*180/32+12
     r.district.shop(i);this.made[i]++;this.stage[i]=0;r.shrine.delivery(f,i,route)
   }else{
     if(!this.stage[i]){
       const cost=this.cost(f)
       if(cost){
         if(r.works.budget(f)<cost)return false
         f.till-=cost;f.total-=cost
       }else f.beans--
       this.fires++
       f.record(shops[i]+'开灶，'+(cost?'买豆 2 文。':'用豆一担。'))
     }
     this.stage[i]++
   }
   return true
 }
 // Inn uses tofu with fish, tea house uses milk with tea. A serving cannot
 // sell on the same tick it lands. Each boat can carry one of each.
 trade(r,i,served,landed){
   const f=r.f
   if(served&&this.counter[i]){
     const price=r.district.gone[i?"teaHost":"host"]?Math.ceil(this.price(i)/2):this.price(i)
     r.district.shop(i+4)
     this.counter[i]--;this.sold[i]++;r.sale(price)
     this.last=buyer[i]+'卖出'+food[i]+'，收 '+price+' 文'
     if(this.paidDay!==f.day){
       const helper=this.helper(r)
       if(helper){f.post(helper,1,'南埠招呼客人');this.paidDay=f.day;this.last+='，'+helper.name+'帮忙分 1 文'}
     }
     r.journey.note(this.last)
     f.say(this.last+'。')
   }
   if(landed&&this.dock[i]){this.dock[i]--;this.counter[i]++}
 }
 static read(raw){
   const s=new Shops()
   if(raw===undefined)return s
   for(const k of ['stage','made','dock','counter','sold']){
     const v=raw[k]
     if(!Array.isArray(v)||v.length!==2||!v.every(n=>Number.isSafeInteger(n)&&n>=0))throw Error('市账无效')
     s[k]=v
   }
   if(s.stage[0]>3||s.stage[1]>5||s.dock.some((n,i)=>n+s.counter[i]>2)||typeof raw.auto!=='boolean'||
      typeof raw.last!=='string'||!Number.isSafeInteger(raw.paidDay)||raw.paidDay<0)throw Error('市账无效')
   if(raw.fires!==undefined){
     const {fires,nextFire,helpers}=raw
     if(!Number.isInteger(fires)||fires<0||fires>3||!Number.isInteger(helpers)||helpers<0||helpers>15||
       !Array.isArray(nextFire)||nextFire.length!==2||!nextFire.every(t=>Number.isFinite(t)&&t>=0))throw Error('灶账无效')
     Object.assign(s,{fires,nextFire,helpers})
   }
   return Object.assign(s,{auto:raw.auto,last:raw.last,paidDay:raw.paidDay})
 }
}
