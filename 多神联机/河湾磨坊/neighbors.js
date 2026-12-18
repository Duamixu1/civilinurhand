// Daily choices are made by the simulation, never by selecting a camera.
export class Neighbors{
 loomDay=0
 cloth=0
 voyages=0
 shipped=0
 carried=0
 treats=0
 cook=-1
 guest=-1
 sewing=0
 reset(){this.cook=this.guest=-1;this.sewing=0}
 goal(p){
   if(p.id===1&&p.got){
     p.goal=this.loomDay?'添丝线':'置织机'
     p.cost=this.loomDay?16:20
   }
 }
 favor(r,a,b){
   const k=4*a.id+b.id
   if(r.favors[k])r.favors[k]--
   else if(!r.favors[4*b.id+a.id])r.favors[4*b.id+a.id]=1
   r.change(a,b,1)
 }
 start(r){
   const f=r.f,[,ling,stone]=f.people,cook=f.orders[1]
   // A dock shift ends too far from the mill for a second job.
   const canRest=this.loomDay&&ling.cash>=ling.food+ling.debt+ling.cost
   if(ling.job!==2&&!canRest)this.sewing=(ling.job<0?5:2)+(this.loomDay?3:ling.got?1:0)
   if(cook&&cook!==stone&&cook.paid&&stone.job!==2&&f.meals&&
      ((!r.favors[4*cook.id+2]&&r.ties[r.pair(stone,cook)]>-2)||r.favors[8+cook.id])){
     this.cook=cook.id
     if(!f.tips)f.say('石头「'+cook.name+'，这笼饭我替你送！」')
   }
 }
 finish(r){
   const f=r.f
   if(this.cook>=0){
     this.carried++;this.favor(r,f.people[2],f.people[this.cook])
     f.say('石头替'+f.people[this.cook].name+'把晚饭送到了桌边。')
   }
   if(this.sewing){
     const what=this.loomDay?'织布':'做针线'
     // Outside customers pay Ling directly. No withdrawal from posted wages.
     f.total+=this.sewing;f.till+=this.sewing
     f.post(f.people[1],this.sewing,what)
     this.cloth+=this.sewing
     if(this.loomDay&&f.people[0].got){
       f.till++;f.total++;f.post(f.people[0],1,'捎布过河')
       this.shipped=f.day;this.voyages++
       r.change(f.people[0],f.people[1],1)
     }
     f.say('阿绫替客人'+what+'，挣了 '+this.sewing+' 文。')
   }
 }
 invite(r){
   const f=r.f,granny=f.people[3]
   const seated=f.people.filter(p=>p!==f.guest&&r.shrine.mealsFor[p.id]!==f.day).slice(0,f.meals)
   const left=granny.cash-granny.debt-(granny===f.guest||r.shrine.mealsFor[3]===f.day?0:granny.food)
   const candidates=seated.filter(p=>p!==granny&&p.job<0&&left>=p.food&&
     (p.miss||p.cash-p.debt<p.food*2||r.favors[12+p.id]))
   const p=candidates.sort((a,b)=>(a.cash-a.debt)-(b.cash-b.debt))[0]
   if(!p)return
   this.guest=p.id;this.treats++
   f.post(granny,-p.food,'请'+p.name+'吃饭')
   this.favor(r,granny,p)
   f.say('桂婆「'+p.name+'，饭给你留好了，趁热吃。」')
 }
 summary(){return '石头送饭 '+this.carried+' 趟 · 桂婆请客 '+this.treats+' 回 · 阿绫手艺钱 '+this.cloth+' 文'}
 line(f,focus=-1){
   const t=f.time
   if(t>=18&&t<18.9&&f.tips)return f.orders[0].name+'赶早送到豆子，多得 '+f.tips+' 文。'
   if(focus===2&&this.cook>=0&&t>=19.6&&t<22)return '石头「让一让，刚出笼的，还烫呢！」'
   if(focus===1&&t>=22&&t<23.6&&this.sewing)return '阿绫「这趟手艺钱，挣了 '+this.sewing+' 文。」'
   if(t>=18&&t<19.6&&this.cook>=0)return '石头「'+f.people[this.cook].name+'，这笼饭我替你送！」'
   if(t>=19.6&&t<21.1&&this.sewing)return this.loomDay?'阿绫「这梭子走得真顺！」':'阿绫「趁天亮，再缝两针。」'
   if(t>=22&&t<23.6&&this.cook>=0)return f.people[this.cook].name+'「石头，辛苦了！快坐下。」'
   if(this.shipped===f.day&&t>=23.6&&t<25)return '长根「阿绫，布搁船上了，明早就走！」'
   if(t>=25&&t<26.4&&this.guest>=0)return '桂婆「'+f.people[this.guest].name+'，这碗我请。」'
   if(t>=26.4&&t<28&&this.guest>=0)return f.people[this.guest].name+'「'+['明儿给您捎条鱼。','回头给您补补袖口。','明天我帮您搬东西！'][this.guest]+'」'
   if(this.loomDay===f.day&&t>=28&&t<30)return '阿绫「总算有自己的织机了！」'
   return ''
 }
 static read(raw){
   const n=new Neighbors()
   if(raw===undefined)return n
   for(const k of Object.keys(n)){
     const v=raw[k],id=k==='cook'||k==='guest'
     if(!Number.isSafeInteger(v)||v<(id?-1:0)||id&&v>(k==='guest'?2:3)||k==='sewing'&&v>8)throw Error('街坊记录无效')
     n[k]=v
   }
   return n
 }
}
