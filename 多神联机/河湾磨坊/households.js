// One day is 32 simulation seconds. Only the event boundaries post payments.
// Supplies, claims and accounts live here independently of the camera / frame rate.
export const trades=['送豆','帮磨','卸船']
const profiles=[
 ['长根','修船','换橹',30,22,4,[2,0,2]],
 ['阿绫','买织梭','添丝线',16,14,4,[0,3,0]],
 ['石头','买草鞋','补鞋底',10,3,3,[3,0,1]],
 ['桂婆','置药炉','添炭火',14,8,3,[0,2,1]]
]
export const points=[[9,10],[14,8],[19,10],[23,7]]
export const seats=[[26.8,10],[29.6,7.5],[32.4,10],[29.6,12.5]]
export class Households{
 constructor(){
   this.people=profiles.map(([name,first,next,cost,cash,food,skill],id)=>({
     name,first,next,cost,cash,food,skill,id,goal:first,days:0,got:0,last:-1,miss:0,debt:0,
     bonus:0,history:[],wins:[0,0,0],idle:0,meals:0,net:0
   }))
   this.till=80;this.beans=1;this.meals=3
   this.total=this.till+this.people.reduce((s,p)=>s+p.cash,0)
   this.day=1;this.time=0;this.rush=false;this.log=[];this.yesterday='';this.start()
 }
 record(s){this.log.unshift(this.day+' 日 · '+s);if(this.log.length>36)this.log.pop()}
 start(){
   if(this.river)this.river.story.meet=0
   this.river?.neighbors.reset()
   this.river?.journey.hands.fill(0)
   this.phase=0;this.contests=[];this.orders=[];this.milled=false;this.served=0
   this.big=this.day%4===0
   this.help=[0,0,0];this.guest=null;this.notice='';this.until=0;this.tips=0
   if(this.boatRest&&this.meals>=5)this.say('昨儿多卸了一篓，饭够了，今早船家歇招。')
   this.boatRest=false
   for(const p of this.people){
     p.open=p.cash;p.job=-1;p.want=-1;p.paid=false;p.ate=false;p.bought=''
     p.reason=p.debt?'欠饭钱，得找工还账。':'先看看三家开多少工钱。'
   }
   this.quote()
   this.head=this.meals>=5?'饭摊存粮足，船主今天不招人。':'桥头放工牌了。四个人，谁能抢到最值钱的活？'
 }
 say(text){this.notice=text;this.until=this.time+2.8;this.record(text)}
 available(j){
   return this.help[j]<1&&this.prices[j]>0&&this.time>=[0,8,10][j]&&this.time<[this.river?.story.first(this)?9:6.5,16,14][j]
 }
 assist(j,step=1,manual=true){
   if(!this.available(j)||!(step>0))return false
   const waiting=this.river?.story.gate(this)??-1
   if(manual&&waiting>=0&&waiting!==j)return false
   this.help[j]=Math.min(1,this.help[j]+step)
   if(this.help[j]<1)return false
   if(j===0)this.say('桥搭好了，送豆能赶早啦。')
   if(j===1){
     this.guest=this.people.filter(p=>p.job<0).sort((a,b)=>a.cash-a.debt-b.cash+b.debt)[0]
     this.say('多磨出一碗，今晚请'+this.guest.name+'吃饭。')
   }
   if(j===2&&this.river?.g.harbor.phase==='dock')this.river.g.harbor.boat()
   if(j===2)this.say('给'+this.orders[2].name+'搭了把手，多卸一篓，添一份饭。')
   if(manual&&this.river){this.river.journey.aid(this,j);this.river.story.aid(this,j);this.river.shrine.answer(this,j)}
   return true
 }
 wage(j){return this.prices[j]+(j===0?this.tips:0)}
 grown(j){return !!this.river&&this.people.reduce((s,p)=>s+p.wins[j],0)-Number(this.orders[j]?.paid===false)>=[3,5,6][j]}
 quote(){
   if(this.phase)return
   this.prices=[this.grown(0)?7:6,this.rush?9:5,this.meals>=5?0:this.grown(2)?9:8]
   if(this.beans<=0)this.prices[1]=0
   if(this.till<this.prices.reduce((s,n)=>s+n,0))this.prices[1]=Math.min(5,this.prices[1])
   let left=this.till
   for(const job of [1,0,2]){
     if(left<this.prices[job])this.prices[job]=0
     left-=this.prices[job]
   }
   for(const p of this.people)p.want=this.prefer(p)
 }
 toggle(){this.rush=!this.rush;this.quote()}
 // A short purse favours cash. A tired worker dislikes repeating yesterday's task.
 prefer(p){
   let best=-1,top=-Infinity
   this.prices.forEach((w,j)=>{
     if(!w||this.orders[j])return
     const need=p.debt+p.food-p.cash, reach=p.cost+need
     const score=w*(need>0?3:1)+p.skill[j]+(this.river?.life?.bonus(p.id,j)||0)-(p.last===j?3:0)+(reach>0&&w>=reach?2:0)
     if(score>top){best=j;top=score}
   })
   return best
 }
 priority(p,j){
   return (this.river?.urgency(p,j)||0)+p.miss*6+(p.cash<p.food?4:0)+Math.floor(p.days/3)+(p.debt?5:0)+p.skill[j]+(p.bonus?1:0)-(p.last===j?2:0)
 }
 award(){
   // Simultaneous applications in rounds. A rejected worker may still take a vacancy.
   for(let round=0;round<3;round++){
     const bids=trades.map(()=>[])
     for(const p of this.people)if(p.job<0){
       const j=this.prefer(p)
       if(j>=0)bids[j].push(p)
     }
     for(const [j,list] of bids.entries())if(list.length){
       const tie=p=>(p.id+4-(this.day-1)%4)%4
       list.sort((a,b)=>this.priority(b,j)-this.priority(a,j)||tie(a)-tie(b))
       const [w,...others]=list
       if(this.river)for(const loser of others)this.river.change(w,loser,-1)
       this.orders[j]=w;w.job=j;w.wins[j]++
       const why=(others.length&&this.priority(w,j)===this.priority(others[0],j))?'同分，今天轮值在前':
         w.miss?'昨日落空优先':w.debt?'欠着饭钱':w.cash<w.food?'饭钱不够':w.days>=3?'攒钱等得久':w.skill[j]?'手艺占优':'综合分高'
       w.reason=(w.want===j?'相中'+trades[j]:'没抢到'+trades[w.want]+'，改接'+trades[j])+'，完工领 '+this.prices[j]+' 文。'
       if(others.length){
         const s=list.map(p=>p.name).join('、')+'争'+trades[j]+'，'+w.name+'拿下 '+this.prices[j]+' 文的活。'
         this.contests.push({job:j,ids:list.map(p=>p.id),text:s,why,marks:list.map(p=>this.priority(p,j))})
         this.record(s)
       }
     }
   }
   for(const p of this.people)if(p.job===-1){
     p.idle++;p.reason=p.want<0?'铺子没开工，今天歇脚。':'想接'+trades[p.want]+'，让'+this.orders[p.want].name+'抢先了。明天争工加分。'
   }
   this.head=this.contests[0]?.text||'各自领了工牌，完工再领钱。'
 }
 post(p,amount,label){
   if(p.cash+amount<0||this.till-amount<0)throw Error('账上余钱不足')
   p.cash+=amount;this.till-=amount;p.net+=amount
   p.history.unshift({day:this.day,amount,label,balance:p.cash})
   if(p.history.length>16)p.history.pop()
 }
 finish(j,goods){
   const p=this.orders[j]
   if(!p||p.paid)return
   if(j===0&&this.help[0]===1)this.tips=Math.min(2,Math.max(0,this.till-this.prices[0]))
   const wage=this.wage(j)
   const steam=j===1&&this.grown(1)
   p.paid=true;this.post(p,wage,j===0&&this.tips?'送豆含赶早赏 '+this.tips+' 文':trades[j])
   if(j===0&&this.river&&this.river.works.budget(this)>=2)this.river.works.recent[1]++
   if(j===0&&this.river?.works.branch[0]===2&&this.river.works.budget(this)>=2){this.post(p,2,'善桥添赏');this.river.works.gains[0]+=2}
   if(j===0&&this.tips)this.say(p.name+'赶早送到豆子，多得 '+this.tips+' 文。')
   if(j===2&&this.help[2]===1)goods++
   if(j===1&&this.river){
     goods+=Number(steam)-1
     this.river.g.cups++
     this.record(p.name+'磨好一碗浆，交东街出餐。')
   }
   if(j===0)this.beans++;else this.meals+=goods
   const s=p.name+trades[j]+'挣了 '+wage+' 文，'+(j?'饭摊添了 '+goods+' 份饭。':'明天的豆到了。')
   this.record(s);this.head=s
 }
 supper(){
   this.river?.journey.supper(this)
   this.river?.works.feed(this)
   this.river?.supper()
   for(const p of this.people){
     if(this.river?.shrine.mealsFor[p.id]===this.day){
       p.ate=true;p.meals++;this.served++;this.post(p,0,'土地留饭')
       this.say(p.name+'吃了你留的那碗饭。');continue
     }
     if(p===this.guest){
       p.ate=true;p.meals++;this.served++
       this.post(p,0,'磨坊请饭')
       this.say(p.name+'端起了你帮磨的那一碗，省了 '+p.food+' 文。')
       continue
     }
     if(!this.meals)continue
     this.meals--;this.served++;p.ate=true;p.meals++
     const invited=this.river?.neighbors.guest===p.id
     if(invited)this.post(p,0,'桂婆请饭')
     if(!invited&&p.food>0&&this.river)this.river.works.recent[3]++
     if(!invited&&p.food>0&&this.river?.works.branch[1]===2)this.river.works.gains[1]++
     const due=(invited?0:Math.max(0,p.food-Number(this.river?.works.branch[1]===2)))+p.debt
     if(!due)continue
     this.river?.life.support(this,p,due)
     const paid=Math.min(due,p.cash)
     this.post(p,-paid,p.debt?'吃饭还账':'晚饭')
     p.debt=due-paid
     if(p.debt)this.record(p.name+'赊饭，欠 '+p.debt+' 文。')
   }
   this.boatRest=this.help[2]===1&&this.meals>=5
   this.head=this.served+' 人吃上饭。'+this.people.filter(p=>p.debt).map(p=>p.name+'欠饭钱 '+p.debt+' 文。').join('')
   this.record(this.head)
 }
 settle(){
   const news=[]
   for(const p of this.people){
     p.days++;p.last=p.job;p.miss=p.paid?0:p.miss+1
     p.bonus=Math.max(0,p.bonus-1)
     if(p.ate&&!p.debt&&!p.bonus&&p.cash>=p.cost){
       p.bought=p.goal;this.post(p,-p.cost,p.goal)
       p.got++;p.days=0;p.bonus=4;p.goal=p.next
       const spent=p.cost
       if(this.river){
         if(p.bought==='置织机')this.river.neighbors.loomDay=this.day
         this.river.neighbors.goal(p)
       }
       news.push(p.name+'花 '+spent+' 文'+p.bought)
     }
   }
   const idle=this.people.filter(p=>!p.paid&&!this.river?.journey.hands.includes(p.id+1)).map(p=>p.name).join('、')
   this.yesterday='第 '+this.day+' 日 · '+(idle?idle+'没接到活，':'四家都有进账，')+this.served+' 人吃饭'+(news.length?'。'+news.join('，'):'。')
   this.head=news.length?news.join('，')+'。接下来四天争工多一分。':idle?idle+'今日落空，明早抢活加分。':'桥东接了短工，四家都有进账。'
   this.record(this.head)
 }
 advance(dt){
   this.time+=dt
   const times=[4,8,14,16,18,25,28,32]
   while(this.time+1e-8>=times[this.phase]){
     switch(++this.phase){
       case 1:
         this.river?.life.launch.forEach((_,i)=>{if(this.river.life.reunion(this.day,i))this.river.life.returns[i]++})
         this.award();break
       case 2:
         if(this.orders[1]){this.beans--;this.milled=true}
         this.head=this.people.filter(p=>p.job<0).map(p=>p.name).join('、')+'没抢到活，明天抢活加分。';this.river?.journey.hire(this);break
       case 3:this.finish(2,this.big?2:1);this.river?.story.pay(this);break
       case 4:if(this.milled)this.finish(1,this.prices[1]===9&&this.meals<5?4:3);this.river?.journey.pay(this);break
       case 5:this.finish(0,0);if(this.river)this.river.neighbors.start(this.river);break
       case 6:this.supper();break
       case 7:
         this.river?.life.close(this);this.settle();this.river?.trade();this.river?.story.night(this)
         this.river?.life.practice.forEach((d,i)=>{if(d===this.day)this.river.life.learn(this,i)})
         break
       case 8:this.time=Math.max(0,this.time-32);this.day++;this.start();break
     }
   }
 }
 activity(p){
   if(this.phase===0)return p.want>=0?'想'+trades[p.want]:'等活'
   if(this.phase>=6)return p.bought||(!p.ate?'饿肚子':p.debt?'赊饭':'吃饱了')
   if(this.time>=23)return '等开饭'
   const side=this.river?.journey.hands.indexOf(p.id+1)
   if(side>=0)return this.river.journey.title(side,p.id)
   if(p.job<0)return '没抢到'
   if(p.paid)return '+'+this.wage(p.job)+' 文'
   return trades[p.job]
 }
}
