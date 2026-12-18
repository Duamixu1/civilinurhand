import {Neighborhood} from './neighborhood.js'
import {Shrine} from './shrine.js'
import {FirstDay} from './first-day.js'
import {Lineage} from './lineage.js'
import {Shops} from './shops.js'
import {Neighbors} from './neighbors.js'
import {Journey} from './journey.js'
import {Works} from './works.js'
import {Orders} from './orders.js'
import {Mill} from './play.js'
import {Households} from './households.js'

// One live mill. The close-up street is only a projection of this simulation.
export const riverKey='hewan.river.v1'
const routes=[['葛岭',1,0,-2],['涌金',0,-1,5],['龙山',2,0,-5],['南屏',0,-2,11],
 ['苏堤',0,1,-3],['龙井',0,2,-5],['灵隐',-1,0,6],['孤山',-1,-1,12]]
export class River{
 constructor(){
   const f=this.f=new Households()
   this.g=new Mill()
   this.g.river=this
   f.river=this
   this.story=new FirstDay();this.shrine=new Shrine()
   this.life=new Lineage()
   this.shops=new Shops()
   this.neighbors=new Neighbors()
   this.journey=new Journey()
   this.works=new Works()
   this.deal=new Orders()
   this.district=new Neighborhood(this)
   this.hopper=1
   this.saleDay=[0,0]
   this.receipts=0
   this.shiftDay=0
   this.pendingTime=0
   this.used=0
   this.ties=Array(16).fill(0)
   this.favors=Array(16).fill(0)
 }
 pair(a,b){return 4*Math.min(a.id,b.id)+Math.max(a.id,b.id)}
 change(a,b,n){
   const k=this.pair(a,b)
   this.ties[k]=Math.max(-5,Math.min(6,this.ties[k]+n))
 }
 urgency(p,j){
   const others=this.f.people.filter(o=>o!==p)
   if(others.some(o=>o.want===j&&o.miss>0&&this.ties[this.pair(o,p)]>=2))return -3
   return others.some(o=>o.last===j&&this.ties[this.pair(o,p)]<=-2)?2:0
 }
 supper(){
   const f=this.f,cook=f.orders[1],guest=f.guest
   if(cook&&guest){
     this.change(cook,guest,3);this.favors[4*guest.id+cook.id]++
     f.record(guest.name+'记下了'+cook.name+'留的那碗热饭。')
   }
   this.neighbors.invite(this)
   if(this.neighbors.guest>=0)return
   for(const p of f.people){
     if(p.job<0||p.cash<=p.food+p.debt+1||!f.meals)continue
     const score=o=>this.favors[4*p.id+o.id]*10+this.ties[this.pair(p,o)]
     const o=f.people.filter(o=>o!==p&&o!==guest&&this.shrine.mealsFor[o.id]!==f.day&&o.job<0&&o.cash<o.food+o.cost).sort((a,b)=>score(b)-score(a))[0]
     if(!o)continue
     const k=4*p.id+o.id
     if(!this.favors[k]&&this.ties[this.pair(p,o)]<2&&!(p.id===3&&o.miss))continue
     f.post(p,-1,'接济'+o.name);f.post(o,1,p.name+'接济')
     if(this.favors[k])this.favors[k]--;else this.favors[4*o.id+p.id]++
     this.change(p,o,1);f.say(p.name+'帮'+o.name+'垫了一文饭钱。')
     break
   }
 }
 trade(){
   const f=this.f,j=this.life.route(f.day),[name,b,m,c]=routes[j]
   this.life.choice=-1
   if(f.till+c<0||b<0&&f.beans+b<1||m<0&&f.meals+m<1){f.record(name+'留足口粮本钱，今晚不出单。');return}
   f.beans+=b;f.meals+=m;f.till+=c;f.total+=c
   this.life.landed(f,j)
   f.record(name+'商船 · '+(b?'豆'+signed(b)+'担 ':'')+(m?'饭'+signed(m)+'份 ':'')+signed(c)+'文')
 }
 play(dt){
   if(this.story.gate(this.f)>=0)return
   this.tick(dt*this.story.pace(this.f))
 }
 tick(dt){
   if(dt<=0)return
   this.pendingTime+=dt
   while(this.pendingTime+1e-9>=1/64){this.step(1/64);this.pendingTime=Math.max(0,this.pendingTime-1/64)}
 }
 step(dt){
   const {g,f}=this,q=g.market,h=g.harbor
   const raw=g.delivered,cups=g.cups,a=q.done[0],b=q.done[1],fish=h.done[0],tea=h.done[1]
   // Retain a sack for the next hired shift, including after today's work.
   if(!this.hopper&&f.beans>1){f.beans--;this.hopper=1}
   if(g.bridge&&f.available(0))f.assist(0,1,false)
   else if(g.palm&&f.available(0))f.assist(0,dt/.42)
   if(g.power>.4&&g.stock&&f.available(1))f.assist(1,dt*.7)
   if(g.harbor.extra>0&&f.available(2))f.assist(2,dt)
   const trips=h.trips,day=f.day
   this.works.supply(f,this.deal)
   this.deal.route(f,q)
   const loadedCrossing=g.phase==='cross'&&g.dir===1&&this.works.ready(0)
   g.tick(dt)
   if(loadedCrossing&&g.phase==='end')this.works.usage[0]++
   if(g.delivered>raw){
     f.beans++
     if(this.works.usage[0]===1)this.f.say(this.works.story(this,0))
     else f.record('河桥脚夫另送一担豆入仓。')
   }
   if(g.cups>cups){
     this.hopper=0;this.used++
     if(this.works.ready(1)&&++this.works.usage[1]===1){
       this.works.firstCup=g.time;f.say(this.works.story(this,1))
     }
   }
   for(let i=0;i<2;i++){
     if(q.done[i]>(i?b:a))this.receive(i,false)
     this.shops.trade(this,i,h.done[1-i]>(i?fish:tea),h.trips>trips)
     if(h.done[i]>(i?tea:fish)&&this.saleDay[i]!==f.day){
       this.saleDay[i]=f.day;this.sale(1);f.record('南埠'+(i?'茶馆':'酒楼')+'首单分账一文。')
     }
   }
   this.deal.tick(f,h.trips>trips)
   const before=f.time
   f.advance(dt*32/180)
   if(before<22&&f.time>=22)this.neighbors.finish(this)
   if(f.day!==day){this.district.endDay();this.journey.dawn();this.deal.endDay();this.shops.dawn();this.works.dawn(f.day)}
 }
 receive(i,manual){
   const f=this.f
   if(this.deal.pack(f,i)){if(manual)f.say('手作出锅，已装入订单。');return}
   const food=i?'豆腐':'热浆'
   if(f.meals<5){f.meals++;f.say('东街送来一份'+food+'，留给街坊。')}
   else if(this.works.store(i))f.say(food+'送进临河仓，留给下笔买卖。')
   else if(!manual&&this.shops.auto&&this.shops.space(i)){
     this.shops.dock[i]++;f.say(food+'余货已送到船埠。')
   }else {const price=this.works.price(i);this.sale(price)
     const worker=this.shiftDay!==f.day&&this.shops.helper(this)
     if(worker&&f.phase>=1&&f.phase<6&&this.shiftDay!==f.day){
       this.shiftDay=f.day;f.post(worker,1,'东街帮卖')
       f.say(worker.name+'替东街卖了'+food+'，分得一文。')
     }else f.say('饭已备足，过客买走'+food+'，收'+price+'文。')
   }
 }
 sale(n){this.district.week+=n;this.receipts+=n;this.f.till+=n;this.f.total+=n}
 forecast(item){
   const sim=River.read(this.encode()),d=sim.deal
   if(!d.open&&!d.act(sim.f,item?'腐单':'浆单'))return ''
   while(!d.result||sim.f.phase<6)sim.tick(.125)
   const eta=d.arrive<0?'赶不上船':d.arrive>d.due?'会迟到':'来得及'
   return eta+' · 收 '+d.net+' 文 · '+sim.f.served+' 人吃饭'
 }
 summary(){
   const {g}=this,q=g.market
   return '磨中 '+this.hopper+' 担 · 已磨 '+g.cups+' 碗 · 待出餐 '+(g.cups-q.done[0]-q.done[1])+' 碗 · 东街与南埠累计入账 '+this.receipts+' 文'
 }
 encode(place){
   const {f,g,...meta}=this
   const {river,orders,guest,...town}=f
   const {river:_,...mill}=g
   return JSON.stringify({version:1,place,meta,town,mill,orders:Array.from({length:3},(_,i)=>orders[i]?.id??-1),guest:guest?.id??-1})
 }
 static read(raw){
   const {version,meta,town,mill,orders,guest}=JSON.parse(raw,(k,v)=>{
     if(k==='__proto__'||typeof v==='string'&&v.includes('<'))throw Error('存档文字无效')
     return v
   })
   const r=new River(),{g,f}=r
   if(version!==1||!meta||!Number.isFinite(meta.pendingTime)||meta.pendingTime<0||meta.pendingTime>=1/64||meta.ties.length!==16||meta.favors.length!==16||meta.saleDay.length!==2||
      mill.market.sent!==mill.market.done[0]+mill.market.done[1]+mill.market.waiting[0]+mill.market.waiting[1]+Number(['out','unload'].includes(mill.market.phase))||
      ![town.beans,town.meals,town.till,mill.cups].every(n=>Number.isSafeInteger(n)&&n>=0)||!Number.isInteger(town.phase)||town.phase<0||town.phase>7||
      !Number.isInteger(town.day)||town.day<1||!(town.time>=0&&town.time<32)||
      town.people.length!==4||town.people.some((p,i)=>p.id!==i||p.cash<0)||orders.length!==3||
      ![...orders,guest].every(i=>Number.isInteger(i)&&i>=-1&&i<4)||
      town.till+town.people.reduce((s,p)=>s+p.cash,0)!==town.total||
      ![0,1].includes(meta.hopper)||mill.day!==null||mill.market.sent>mill.cups)throw Error('河湾存档无效')
   for(const k of Object.keys(r))if(k!=='g'&&k!=='f')r[k]=meta[k]
   r.deal=Orders.read(meta.deal)
   r.story=FirstDay.read(meta.story);r.shrine=Shrine.read(meta.shrine)
   r.life=Lineage.read(meta.life)
   r.shops=Shops.read(meta.shops)
   r.neighbors=Neighbors.read(meta.neighbors)
   r.journey=Journey.read(meta.journey)
   r.works=Works.read(meta.works)
   const {market,harbor,...body}=mill
   Object.assign(g,body,{river:r,palm:false,inside:false})
   r.works.connect(g)
   Object.assign(g.market,market);Object.assign(g.harbor,harbor)
   Object.assign(f,town,{river:r,orders:orders.map(i=>town.people[i]??null),guest:town.people[guest]??null})
   r.district=new Neighborhood(r,meta.district)
   r.neighbors.goal(f.people[1])
   return r
 }
}
function signed(n){return n>0?'+'+n:n}
