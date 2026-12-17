// Milestones are facts, independent of the order in which the player earns them.
export class Journey {
 // Each column hires at most one resident without a regular job.
 hands=[0,0]
 shifts=Array(8).fill(0)
 level(i){const n=i?this.care:this.trade;return n>=4?3:n>=2?2:n}
 place(i){return ['货栈','粥棚'][i]}
 title(i,id){return this.shifts[i*4+id]>=3?['理货师傅','掌勺师傅'][i]:['理货','熬粥'][i]}
 report(i){
   return this.place(i)+' · '+['未开','备料','开张','成铺'][this.level(i)]+' · '+this.shifts.slice(i*4,i*4+4).reduce((a,b)=>a+b,0)+' 班'
 }
 wageDay=0
 hire(f){
   if(this.hands.some(Boolean)||this.wageDay===f.day)return
   const idle=f.people.filter(p=>p.job<0&&!(f.river.shops.helpers&(1<<p.id))).sort((a,b)=>a.cash-a.debt-b.cash+b.debt)
   // When both shops compete for a single helper, rotate priority.
   for(const i of [f.day%2,1-f.day%2]){
     if(this.level(i)<2||!idle.length)continue
     const p=idle.shift()
     this.hands[i]=p.id+1
     p.reason='转去'+this.place(i)+'帮忙，做满三班涨工钱。'
     f.say(p.name+'「'+(i?'我去照看粥锅，别熬糊了。」':'船家喊我去点货呢！」'))
   }
 }
 pay(f){
   if(this.wageDay===f.day)return
   this.wageDay=f.day
   this.hands.forEach((id,i)=>{
     if(!id)return
     const p=f.people[id-1],n=++this.shifts[i*4+p.id],wage=n>=3?3:2
     const full=this.level(i)===3
     f.river.sale(wage+Number(!i&&full)*2)
     f.post(p,wage,this.place(i)+this.title(i,p.id))
     const fed=i&&full&&f.meals<5
     let tip=''
     if(fed)f.meals++
     else if(i&&full){
       const q=f.people.reduce((a,b)=>a.cash-a.debt<=b.cash-b.debt?a:b)
       f.river.sale(2);f.post(q,2,'粥客留饭钱')
       tip='粥客替'+q.name+'留了 2 文饭钱。'
     }
     p.reason=this.place(i)+'做了 '+n+' 班，今日挣 '+wage+' 文。'
     f.say(p.name+(n===3?'当上了'+this.title(i,p.id):'在'+this.place(i)+'帮忙')+'，领 '+wage+' 文。'+(fed?'粥棚添了一份饭。':!i&&full?'货栈另收货钱 2 文。':tip))
   })
 }
 notes=''
 yesterday=''
 note(text){
   this.notes=[text,...this.notes.split('\n').filter(x=>x&&x!==text)].slice(0,10).join('\n')
 }
 dawn(){
   // Keep the outcome of the player's choice ahead of incidental evening sales.
   const events=this.notes.split('\n')
   const focus=events.findIndex(x=>/补好了船|文修船|实收|落成|改作|拨12文|饭贴/.test(x))
   if(focus>0)events.unshift(...events.splice(focus,1))
   this.yesterday=events.join('\n');this.notes=''
 }
 help=''
 delivery=''
 plan=0
 start=0
 paidDay=0
 count=0
 trade=0
 care=0
 last=''
 aid(f,j){
   this.note(['托桥帮脚夫赶早','帮磨，给'+(f.guest?.name||'街坊')+'留一碗饭','卸货，给饭摊添了一份饭'][j])
   if(!this.help)this.help='第'+f.day+'日 · '+['托桥，帮脚夫赶早','推磨，请'+(f.guest?.name||'街坊')+'吃饭','帮'+(f.orders[2]?.name||'船家')+'多卸一篓'][j]
 }
 marks(r){
   const i=r.works.stages.indexOf(3)
   return [this.help,this.delivery,i<0?'':['永久木桥','水力磨坊','临河仓库'][i]+'落成']
 }
 cue(r){
   const f=r.f
   if(!this.help)return f.day===1?this.hint(f):''
   if(!this.delivery)return f.time<8&&r.deal.item<0?'桃娘等着热浆，点「订单」看看船期':''
   if(!r.works.stages.includes(3))return f.time<4?'去「营造」选一处工地，让街坊少跑腿':''
   return !this.plan||f.day>=this.start+4?'街坊请你议事，点「河湾志」看看':this.active(f.day)&&f.time<4&&this.plan===1?'船行今日有赏，准时交单多收 5 文':''
 }
 hint(f){
   if(f.available(0))return '按住桥头搭桥，帮送豆人挣赏钱'
   if(f.available(1))return '推石磨，请没抢到活的人吃饭'
   if(f.available(2))return '向岸上拖货篓，给饭摊添粮'
   return f.time<8?'稍等，开磨后就能帮忙':'明早再来，或先接一笔订单'
 }
 active(day){return this.plan!==0&&day>=this.start&&day<this.start+4}
 choose(r,plan){
   const f=r.f
   if(![1,2].includes(plan)||!this.marks(r).every(Boolean)||f.day<this.start+4&&this.plan||r.works.budget(f)<12)return false
   this.plan=plan;this.start=f.day+1;this.count=0
   f.till-=12;f.total-=12
   this.last='第'+f.day+'日 · 拨12文办'+(plan===1?'快船行':'街坊会')
   this.note(this.last)
   f.say(this.last+'，明早起四日。')
   return true
 }
 arrive(f,buyer){
   if(!this.delivery)this.delivery='第'+f.day+'日 · '+buyer+'准时收货'
   if(this.plan!==1||!this.active(f.day)||this.paidDay===f.day)return 0
   this.paidDay=f.day;this.count++;this.trade++
   this.last='第'+f.day+'日 · '+buyer+'添付5文'
   return 5
 }
 supper(f){
   if(this.plan!==2||!this.active(f.day)||this.paidDay===f.day)return
   const p=f.people.reduce((a,b)=>a.cash-a.debt<=b.cash-b.debt?a:b)
   this.paidDay=f.day;this.count++;this.care++
   f.total+=4;f.till+=4;f.post(p,4,'街坊会饭贴')
   this.last='第'+f.day+'日 · '+p.name+'领了4文饭贴'
   this.note(this.last)
   f.say(this.last)
 }
 status(day){
   return this.plan?(this.plan===1?'快船行':'街坊会')+' · 第'+this.start+'–'+(this.start+3)+'日 · '+(day<this.start?'明早开办':(day>=this.start+4?'已结 ':'已办 ')+this.count+'次'):'首议 · 两案择一'
 }
 static read(raw){
   const j=new Journey()
   if(raw===undefined)return j
   for(const k of Object.keys(j)){
     if((k==='notes'||k==='yesterday')&&raw[k]===undefined)continue
     if(k==='wageDay'&&raw[k]===undefined)continue
     if(k==='hands'||k==='shifts'){
       const a=raw[k]===undefined?j[k]:raw[k]
       if(!Array.isArray(a)||a.length!==j[k].length||!a.every(n=>Number.isSafeInteger(n)&&n>=0&&(k!=='hands'||n<=4)))throw Error('桥东工簿无效')
       j[k]=a;continue
     }
     if(typeof j[k]==='string'?typeof raw[k]!=='string':!Number.isSafeInteger(raw[k])||raw[k]<0)throw Error('河湾志无效')
     j[k]=raw[k]
   }
   if(j.plan>2||j.count>4||!!j.plan!==!!j.start)throw Error('街坊合议无效')
   return j
 }
}
