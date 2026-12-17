export const sites=[
 {name:'永久木桥',x:0,z:10,cost:26,steps:['打桩','铺板','立栏'],benefit:'脚夫常走近道，过桥快五成，送豆有赶早赏。'},
 {name:'水力磨坊',x:8,z:2,cost:42,steps:['立柱','接轴','盖瓦'],benefit:'接通水轮，自动出浆快一倍。每份仍耗一担豆。'},
 {name:'临河仓库',x:14,z:24,cost:34,steps:['架台','装柜','封顶'],benefit:'余货可存两份，先补同类订单，晚饭不足时开仓。'}
]
export class Works{
 paths=["商旅驿桥","风雨廊桥","精浆坊","街坊磨坊","河埠货栈","常平义仓"]
 effects=["准时交单，公账多收4文","公账有余，送豆人多得2文","东街头三份散货，热浆每份加2文","街坊自付晚饭，每人省1文","东街尾货每份多卖1文","缺饭补至多两份，有余粮可抵2文"]
 voices=["桃娘「送得准时，我每单再添四文。」","长根「多两文脚钱，修船就有盼头了。」","阿绫「头几碗磨细些，客人才肯多付钱。」","桂婆「饭钱省一文，明儿就宽裕一分。」","石头「剩下的也能卖两文？我去搬！」","桂婆「先让大伙吃饱，余下的帮衬手紧的人。」"]
 // Six opportunities per day. Slot zero is today, excluded from comparisons.
 advice(f,n){
   if(n===1&&f.people[0].got>0)return '长根「跑一趟多两文，够添点灯油了。」'
   if(n===3&&f.people.some(p=>p.debt>0))return '桂婆「还有人赊着饭呢，能省一文是一文。」'
   if(n===5&&f.meals<4&&f.phase<6)return '桂婆「今儿饭还没备足，留点粮吧。」'
   return this.voices[n]
 }
 recent=Array(24).fill(0)
 days=0
 estimate(n){
   if(!this.days)return '过完今日，再按实绩估算'
   const count=this.recent[n+6]+this.recent[n+12]+this.recent[n+18]
   return '近'+this.days+'日照此算，'+["交单可多收","脚夫可多得","卖浆可多收","街坊可省","尾货可多收","可帮衬"][n]+count*[4,2,2,1,1,1][n]+(n===5?'餐':'文')
 }
 costs=[60,80,65]
 gains=[0,0,0]
 account(i){
   const b=this.branch[i]
   if(!b)return ''
   const n=i*2+b-1
   return this.paths[n]+' · 本次投入 '+this.costs[i]+' 文，'+['交单多收','送豆添赏','卖浆多收','街坊省饭钱','尾货多收','赈饭'][n]+' '+this.gains[i]+(n===5?' 份':' 文')
 }
 branch=[0,0,0]
 timber=0
 nextDay=0
 retail=0
 dawn(day){this.recent.copyWithin(6,0,18);this.recent.fill(0,0,6);this.days=Math.min(3,this.days+1);this.retail=0;if((day-1)%3===0)this.log()}
 log(){this.timber=Math.min(6,this.timber+1)}
 arrival(){this.recent[0]++;this.log();if(this.branch[0]!==1)return 0;this.gains[0]+=4;return 4}
 quote(i){return this.retail>=3?(this.branch[2]===1?2:1):i?3:this.branch[1]===1?4:2}
 price(i){
   const price=this.quote(i)
   if(this.retail++>=3){this.recent[4]++;this.gains[2]+=price-1}
   else if(!i){this.recent[2]++;this.gains[1]+=price-2}
   return price
 }
 need(f,i){
   if(this.nextDay>f.day)return '木匠第'+this.nextDay+'日回来'
   if(this.timber<3)return '缺木料 · 准时交单或每过三日得一根'
   if(this.budget(f)<this.costs[i])return '预留工钱后还差'+(this.costs[i]-this.budget(f))+'文'
   return ''
 }
 improve(f,i,b){
   if(!this.ready(i)||![1,2].includes(b)||this.branch[i]===b||this.need(f,i))return false
   this.gains[i]=0;this.branch[i]=b;this.nextDay=f.day+4;this.timber-=3
   f.till-=this.costs[i];f.total-=this.costs[i]
   f.river?.journey.note(sites[i].name+'改作'+this.paths[i*2+b-1])
   f.say(sites[i].name+'改作'+this.paths[i*2+b-1]+'，用木三根、钱'+this.costs[i]+'文。')
   return true
 }
 stages=[0,0,0]
 stock=[0,0]
 stocking=true
 // Loaded crossings, mill completions, servings packed, servings used for supper.
 usage=[0,0,0,0]
 // Signed day of each person's last warehouse supper. Positive for milk.
 supperDays=[0,0,0,0]
 firstCup=-1
 story(r,i){
   const {g,f}=r
   if(!this.ready(i))return ''
   if(i===0){
     if(!this.usage[0]&&g.phase==='cross'&&g.dir===1)return '桥头传来一声招呼：「第一担豆来喽！」'
     if(this.usage[0]===1&&g.phase==='rest'&&g.dir===1)return '脚夫「少绕半条街，豆子送到啦！」'
   }
   if(i===1&&this.firstCup>=0&&g.time-this.firstCup<4)return '磨坊师傅「头一碗！瞧这浆，稠得挂勺。」'
   if(i===2){
     const at=f.time>=25&&f.time<28?f.day:f.time<2?f.day-1:0
     if(at>0){
       const ids=[0,1,2,3].filter(j=>Math.abs(this.supperDays[j])===at)
       if(ids.length){
         const id=ids.length===2&&(f.time>=26.5||at!==f.day&&f.time>=1)?ids[1]:ids[0]
         return f.people[id].name+'「'+this.words(id,at!==f.day)+'」'
       }
     }
   }
   return ''
 }
 words(id,morning){
   const food=this.supperDays[id]>0?'热浆':'豆腐'
   return morning?['昨晚那口','昨天仓里那份','昨晚那份','昨儿那口'][id]+food+
     ['，够我摇到对岸了。','，暖得我多绣了两针。','，顶饱！今早我先跑。','，我还惦记着呢。'][id]:
     ['仓里还留着','正好，仓里这份','嘿，还有','慢点儿，这份'][id]+food+
     ['，省得空腹摇船了。','，让我赶上了。','！差点就饿肚子了。','我来端。'][id]
 }
 report(i){
   const [loads,cups,packed,served]=this.usage
   return ['木桥往东运豆 '+loads+' 担','水磨出浆 '+cups+' 碗','临河仓配单 '+packed+' 份 · 添饭 '+served+' 份'][i]
 }
 ready(i){return this.stages[i]===3}
 budget(f){return f.till-f.prices.reduce((n,w,i)=>n+(f.orders[i]?.paid?0:w),0)}
 build(r,i){
   const site=sites[i],{f,g}=r
   if(!site||this.ready(i))return false
   if(!this.stages[i]){
     if(this.budget(f)<site.cost)return false
     f.till-=site.cost;f.total-=site.cost
     f.record(site.name+'开工，支出 '+site.cost+' 文。')
   }
   if(++this.stages[i]===3){
     this.connect(g)
     f.river?.journey.note(site.name+'落成 · '+['送豆走近道','水轮带磨','余货能入仓'][i])
     f.say(site.name+'落成。'+site.benefit)
   }
   return true
 }
 connect(g){if(this.ready(0)){g.bridge=true;g.boards=9;g.pending=false}}
 canStore(){return this.ready(2)&&this.stocking&&this.stock[0]+this.stock[1]<2}
 store(i){
   if(!this.canStore())return false
   this.stock[i]++;return true
 }
 supply(f,d){
   while(d.loading&&this.stock[d.item]&&d.pack(f,d.item)){this.stock[d.item]--;this.usage[2]++}
 }
 feed(f){
   const diners=f.people.filter(p=>p!==f.guest)
   for(const i of [0,1])while(this.stock[i]&&f.meals<(f.guest?3:4)){
     const p=diners[f.meals]
     this.supperDays[p.id]=i?-f.day:f.day
     this.stock[i]--;this.usage[3]++;f.meals++;f.record(p.name+'吃上了临河仓留的'+(i?'豆腐':'热浆')+'。')
   }
   this.recent[5]+=f.meals<diners.length?Math.min(2,diners.length-f.meals):Number(this.stock.some(Boolean)&&this.budget(f)>=2)
   if(this.branch[2]===2&&f.meals<diners.length){
     const n=Math.min(2,diners.length-f.meals)
     f.meals+=n;this.gains[2]+=n
   }else if(this.branch[2]===2&&this.stock.some(Boolean)&&this.budget(f)>=2){
     const p=diners.filter(p=>p.id!==f.river.neighbors.guest).sort((a,b)=>a.cash-a.debt-b.cash+b.debt)[0]
     this.stock[this.stock[0]?0:1]--;this.gains[2]++
     f.post(p,2,'义仓余粮抵饭钱')
   }
 }
 static read(raw){
   const w=new Works()
   if(raw===undefined)return w
   const {gains=w.gains,branch=w.branch,timber=0,nextDay=0,retail=0}=raw
   if(!Array.isArray(branch)||branch.length!==3||!branch.every((b,i)=>[0,1,2].includes(b)&&(!b||raw.stages?.[i]===3))||
     ![timber,nextDay,retail].every(n=>Number.isSafeInteger(n)&&n>=0)||timber>6)throw Error('改建记录无效')
   if(!Array.isArray(gains)||gains.length!==3||!gains.every(n=>Number.isSafeInteger(n)&&n>=0))throw Error('改建账无效')
   const {recent=w.recent,days=0}=raw
   if(!Array.isArray(recent)||recent.length!==24||!recent.every(n=>Number.isSafeInteger(n)&&n>=0)||![0,1,2,3].includes(days))throw Error('营造近况无效')
   Object.assign(w,{recent,days,gains,branch,timber,nextDay,retail})
   const {stages,stock,stocking,usage=w.usage,supperDays=w.supperDays,firstCup=-1}=raw
   if(!Array.isArray(supperDays)||supperDays.length!==4||!supperDays.every(Number.isSafeInteger)||!Number.isFinite(firstCup))throw Error("街坊记忆无效")
   if(!Array.isArray(usage)||usage.length!==4||!usage.every(n=>Number.isSafeInteger(n)&&n>=0)||
     !Array.isArray(stages)||stages.length!==3||!Array.isArray(stock)||stock.length!==2||
     ![...stages,...stock].every(i=>Number.isInteger(i)&&i>=0&&i<=3)||
     stock[0]+stock[1]>(stages[2]===3?2:0)||typeof stocking!=='boolean')throw Error('营造记录无效')
   return Object.assign(w,{stages,stock,stocking,usage,supperDays,firstCup})
 }
}
