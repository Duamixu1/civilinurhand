import {Town,RIVALS,villager,item,TRAVELERS} from './god.js'
import {ITEMS as keepsakes} from './offerings.js'

const slot=id=>keepsakes.findIndex(x=>x.id===id)
const shops=['cook','maker','ferryman','runner','host','teaHost']
const conversations=[
 [['明日陪你试船','那我给你留船头，看得远。'],['慢些划，别累着','好。听你一回，今夜早些收橹。']],
 [['教我认花样吧','先认水纹。两道线挨得近，水就急了。'],['什么时候能看新布？','再等两梭，织完先给你看。']],
 [['下回一起烙饼','说好了！你看火，我翻面。'],['累了就歇一歇','那我去桥头坐会儿，正好看船。']],
 [['我也想认草药','好呀，明儿从薄荷认起，揉揉叶子就知道。'],['坐下喝口茶吧','好，茶还温着。咱们坐一会儿。']]
]
const services=['porter','master','ferryman']

// Only River advances time and pays residents. The fair counts turnover, never pays it twice.
export class Neighborhood extends Town {
 constructor(r,save){
   super(save)
   Object.defineProperty(this,'river',{value:r})
   const s=r.shrine
   this.wish=save?.wish??(save?null:this.wish)
   this.built=['tofu','port','winehouse','teahouse']
   this.greeted=true;this.tut=7
   this.day=r.f.day
   this.callers=save?.waitingGuests??[]
   this.readFair=save?.readFair??0
   this.worked=save?.worked??{}
   this.week=save?.week??0
   this.lastFair=save?.lastFair??Math.floor((this.day-1)/7)
   Object.defineProperties(this,{
     incense:{get:()=>s.incense,set:n=>s.incense=Math.min(9,n),enumerable:false},
     court:{get:()=>s.court,enumerable:false},
     items:{get:()=>Object.fromEntries(Object.entries(s.items).filter(([id])=>id!=='punt')),enumerable:false},
     seen:{get:()=>s.seen,enumerable:false}
   })
 }
 // Import personal keepsakes once when upgrading. Never combine two treasuries.
 inherit(old){
   if(this.inherited||!old?.points||!old.items)return false
   this.inherited=true
   this.newcomers=TRAVELERS.filter(v=>old.newcomers?.includes(v.id)).map(v=>v.id)
   for(const {id} of this.residents){
     const points=old.points[id]
     if(!Number.isInteger(points)||points<0||points>125)continue
     this.points[id]=points
     this.heard[id]=Math.max(this.hearts(id),Math.min(5,Number(old.heard?.[id])||0))
     if(points)this.note(id,'从前的交情，河湾还记着。')
   }
   for(const [id,n] of Object.entries(old.items)){
     if(item(id)&&Number.isSafeInteger(n)&&n>0&&n<=100000)this.gain(id,n)
   }
   const s=this.river.shrine
   for(const p of Array.isArray(old.court)?old.court:[]){
     if(!item(p?.id)||!Number.isInteger(p.x)||!Number.isInteger(p.z))continue
     this.gain(p.id)
     if(!s.place(p.id,p.x,p.z)&&Number.isInteger(p.r))s.turns[slot(p.id)]=p.r&3
   }
   return true
 }
 get clock(){return this.river.f.time*2700}
 get buildValue(){return this.river.works.stages.reduce((a,b)=>a+b*8,0)}
 get totalHearts(){return super.totalHearts+this.river.f.people.reduce((n,p)=>n+this.river.shrine.rank(this.river.f,p.id),0)}
 get closing(){return 7-(this.day-1)%7}
 isBirthday(id){const t=this.at;this.at=new Date(2012,0,this.day,12).getTime();const ok=super.isBirthday(id);this.at=t;return ok}
 gain(id,n=1){
   const s=this.river.shrine,i=slot(id)
   if(i<0)return
   if(!s.days[i]){s.days[i]=this.day;s.lastGift=i;n--}
   s.extra[i]+=n
 }
 give(who,id){
   if(!item(id))return {ok:false,text:'请从供桌选礼。'}
   const result=super.give(who,id)
   if(result.ok)this.river.shrine.extra[slot(id)]--
   return result
 }
 help(id){
   if(!this.here(id)||this.worked[id]===this.day)return
   this.worked[id]=this.day
   this.raise(id,6,'');this.note(id,'一道忙完了手里的活。')
   if(this.day>1&&!this.thanked&&['cook','maker','host','teaHost'].includes(id)){this.thanked=true;this.offer(id,1)}
 }
 options(i){return conversations[i]}
 answer(i,choice,line){
   if(this.river.shrine.talks[i]!==this.day||this.replyDay?.[i]===this.day)return false
   this.replyDay??={};this.answers??={}
   this.replyDay[i]=this.day
   this.answers[i]='你说「'+choice+'」  '+this.river.f.people[i].name+'「'+line+'」'
   this.river.journey.note(this.answers[i])
   return true
 }
 aid(j){this.help(services[j])}
 shop(i){this.help(shops[i])}
 table(){
   const rows=RIVALS.map((v,i)=>({name:v.name,god:v.god,score:Math.round(this.rivals[i].week)}))
   rows.push({home:true,name:'河湾',god:'土地',score:this.score()})
   return rows.sort((a,b)=>b.score-a.score).map((v,i)=>({...v,rank:i+1}))
 }
 score(){return this.week+this.buildValue+this.totalHearts*5}
 endDay(){
   const r=this.river
   RIVALS.forEach((v,i)=>this.rivals[i].week+=(14+Math.min(10,this.fairs)*2)*v.trade*(1+v.swing*(this.rand()*2-1)))
   if(this.day%7===0&&this.lastFair<this.day/7){
     this.lastFair=this.day/7
     const pending=this.invite,prior=this.incense
     this.fair()
     if(pending)this.invite=pending
     this.results.incense=this.incense-prior
     r.journey.note('八镇赛会第 '+this.results.rank+' 名，得'+item(this.results.prize).name)
   }
   this.day=r.f.day
   this.answers={};this.talked={};this.gifted={};this.thanked=false;this.wish=this.newWish()
   if(this.leaving?.seen&&--this.leaving.days<=0)this.depart()
   for(const id of this.newcomers){
     const v=villager(id),d=v.daily
     if(d.cash)r.sale(2)
     else if(d.incense)this.incense++
     else this.gain(v.gives[0])
   }
 }
 toJSON(){
   const d=super.toJSON()
   d.waitingGuests=this.callers
   return d
 }
}
