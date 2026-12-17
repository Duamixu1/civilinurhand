// District indices follow opening day, independent of map presentation order.
export const districts=['葛岭','涌金','龙山','南屏','苏堤','龙井','灵隐','孤山']
export const wares=['磨粉','锦缎','江鲜','素斋','莲子','新茶','草药','梅脯']
const specialty=[2,1,0,3,0,1,3,2]
const names=['长根','阿绫','石头','桂婆'],shops=['渡船行','织锦铺','炊饼摊','药茶铺']
const juniors=['小满','巧云','阿宝','青禾'],kin=['阿爹','妹妹','阿娘','孙女']
const four=()=>[0,0,0,0]
export class Lineage{
 enabled=false
 choice=-1
 xp=four()
 funds=four()
 opened=four()
 lessons=four()
 wages=four()
 income=four()
 keep=four()
 wait=four()
 reason=four()
 relief=four()
 practice=four()
 launch=four()
 profit=four()
 teamed=four()
 returns=four()
 lost=four()
 joint=four()
 soldOn=four()
 ownerNet=four()
 juniorNet=four()
 shared=four()
 balance(i){return this.wages[i]+this.profit[i]-(this.launch[i]?5:0)}
 reunion(d,i){return !!this.launch[i]&&d>this.launch[i]&&(d-this.launch[i])%4===1}
 partner(d,i){return this.reunion(d,i)||this.teamed[i]===d}
 canJoin(f,i){return this.enabled&&this.launch[i]>0&&this.launch[i]<f.day&&f.time<18&&!this.partner(f.day,i)}
 join(f,i){
   if(!this.canJoin(f,i))return false
   this.teamed[i]=f.day
   this.note(f,juniors[i]+'把小摊推回了'+shops[i]+'，今晚一起做买卖。')
   return true
 }
 branch(f){
   // One cart from the carpenter per evening. Old wages remain a lifetime total.
   const i=this.wages.findIndex((w,i)=>w>=5&&this.lessons[i]===3&&!this.launch[i]&&this.opened[i]>0)
   if(i<0||this.launch.includes(f.day))return
   this.launch[i]=f.day
   this.note(f,juniors[i]+'用五文置了'+['船具车','绣线车','饼车','凉茶车'][i]+'，明早先去谢师。')
 }
 canTeach(f,i){
   return this.enabled&&this.opened[i]>0&&this.opened[i]<f.day&&f.time<18&&this.lessons[i]<3&&this.practice[i]!==f.day
 }
 teach(f,i){
   if(!this.canTeach(f,i))return false
   this.practice[i]=f.day
   this.note(f,juniors[i]+'跟你练了手，今晚没人来也能记一次。')
   return true
 }
 learn(f,i){
   if(this.lessons[i]<3&&++this.lessons[i]===3)this.note(f,juniors[i]+'出师了，明日起能独自接客。')
 }
 visits=Array(8).fill(0)
 lastDay=Array(8).fill(0)
 guests=0
 news=[]
 get size(){return this.opened.filter(Boolean).length}
 get title(){
   const i=this.income.indexOf(Math.max(...this.income))
   return ['河湾四户','临水短街','百工坊','十字市','临安旺埠'][this.size]+(this.income[i]?' · 以'+shops[i]+'闻名':'')
 }
 route(day){return this.choice<0?(day-1)%8:this.choice}
 rank(i){return this.xp[i]>=6?2:this.xp[i]>=2?1:0}
 bonus(i,j){return this.enabled&&[2,1,0,1][i]===j?this.rank(i):0}
 season(d){return Math.floor((d-1)/4)%4}
 event(d){
   const s=this.season(d)
   return ['春','夏','秋','冬'][s]+' · '+(d%4===0?['花朝','端午','中秋','冬至'][s]+' 添两客':'平日')+(d%3===2?' · 细雨少一客':'')
 }
 traffic(d,j){
   return Math.max(0,1+(d%4===0?2:0)-(d%3===2?1:0)+Number(j%4===this.season(d))+
     Number(this.visits[j]>=2)-Number(this.lastDay[j]===d-1&&d>1))
 }
 line(d,j){return districts[j]+' · '+wares[j]+' → '+shops[specialty[j]]+' · '+(d<=j?'第 '+(j+1)+' 日开通':this.traffic(d,j)+' 客')+' · 已走 '+this.visits[j]+' 趟'}
 words(i,f){
   const n=juniors[i]
   if(this.launch[i]&&f.time<18){
     if(this.reunion(f.day,i)&&f.time<2)return f.time<1?n+'「师父，我带了自己做的'+['桨','梭子','饼','茶'][i]+'。」':names[i]+'「好手艺！今儿一起摆摊。」'
     if(this.partner(f.day,i))return n+'「我来迎客，师父只管忙手里的。」'
     return n+'「'+['这趟我也能揽客了。','我的绣线也有回头客啦。','这炉饼，得抢在师父前头！','客人爱喝我这味凉茶。'][i]+'」'
   }
   if(this.launch[i]===f.day)return n+'「车钱付清了，明早去谢师。」'
   if(this.practice[i]===f.day&&f.time<18)return n+'「记住啦，今晚我来试试！」'
   if(this.lessons[i]<3&&f.time<2)return f.time<1?names[i]+'「'+['先稳住船，再递竹篙。','捏住线头，梭子平着递。','先拍薄，再沿边转一圈。','手托碗底，慢慢递过去。'][i]+'」':n+'「'+['我扶着，您上船。','这样就不挂线了！','这张饼可算圆了。','您尝尝，还烫不烫？'][i]+'」'
   if(f.time>=19&&f.time<25)return f.time<22?kin[i]+'「忙了一天，带了碗热饭来。」':n+'「等我收好摊，咱们一道回去。」'
   if(f.time>=28)return names[i]+'「打烊啦，'+n+'已经回去了。」'
   if(f.time>=18)return n+'「师父，今晚上哪儿进货？」'
   if(this.lessons[i]<3)return n+'「再学 '+(3-this.lessons[i])+' 回，我也能独当一面了。」'
   return n+'「'+['上船慢些，我替您接着。','新织的缎子，要不要摸摸？','趁热吃，给你挑个焦边的！','茶温了，您慢慢喝。'][i]+'」'
 }
 profile(i){
   const rank=['学工','熟手','师傅'][this.rank(i)]
   return [names[i]+' · '+rank+' · 完工 '+this.xp[i]+' 回 · '+kin[i]+'管家钱 '+this.funds[i]+' 文',
     this.opened[i]?this.opened[i]+' 日开'+shops[i]+' · 累赚 '+this.income[i]+' 文':shops[i]+'待开 · 完工 3 回，家钱 '+(this.keep[i]?10:6)+' 文',
     this.opened[i]?juniors[i]+(this.lessons[i]>=3?'已出师':'学艺 '+this.lessons[i]+'/3')+' · 已领 '+this.wages[i]+' 文':'吃饱无债，每晚最多存 2 文，留足明日饭钱',
     ...(this.launch[i]?[this.launch[i]+' 日自立 · 摊上挣 '+this.profit[i]+' 文 · 现钱 '+this.balance(i)+' 文',
       '回访 '+this.returns[i]+' 次 · 合卖 '+this.joint[i]+' 回 · 分走师父 '+this.lost[i]+' 文']:this.lessons[i]===3?['攒够五文，等木匠交车。']:[]),
     ...(this.soldOn[i]?[this.soldOn[i]+' 日'+(this.shared[i]?'合卖':'分卖')+' · '+names[i]+' '+this.ownerNet[i]+' 文 · '+juniors[i]+' '+this.juniorNet[i]+' 文']:[]),
     ...(!this.opened[i]&&this.reason[i]?[names[i]+'「'+['','明早有雨，等水稳些再摆渡。','织梭还没置办，容我再练练。','没余粮，开饼摊可不踏实。','家里得多留一顿饭钱。','铺位先让街坊，明晚再来。','先顾饱肚子，再说开铺。'][this.reason[i]]+'」']:[]),
     ...(this.relief[i]?['第 '+this.relief[i]+' 日，'+kin[i]+'拿家钱补了饭钱。']:[])]
 }
 note(f,msg){
   this.news.unshift(f.day+' 日 · '+msg);this.news.length=Math.min(12,this.news.length)
   f.say(msg)
 }
 // Move money between a purse and private savings without borrowing the town till.
 transfer(f,p,n,label){
   if(n>0){f.till+=n;f.total+=n}
   f.post(p,n,label)
   if(n<0){f.till+=n;f.total+=n}
 }
 support(f,p,due){
   if(!this.enabled)return
   const i=p.id,n=Math.min(this.funds[i],due-p.cash)
   if(n>0){
     this.funds[i]-=n;this.transfer(f,p,n,kin[i]+'拿出家钱')
     this.relief[i]=f.day;this.note(f,kin[i]+'替'+p.name+'补了 '+n+' 文饭钱。')
   }
 }
 close(f){
   if(!this.enabled)return
   this.branch(f)
   const queue=[]
   for(const p of f.people){
     const i=p.id
     if(p.paid){
       this.xp[i]++
       if([2,6].includes(this.xp[i]))this.note(f,p.name+'如今是'+(this.xp[i]===2?'熟手':'师傅')+'了。')
     }
     this.reason[i]=0
     if(!p.ate||p.debt){this.reason[i]=6;continue}
     const n=Math.min(2,p.cash-p.food,(this.keep[i]?10:6)-this.funds[i])
     if(n>0){this.transfer(f,p,-n,'交给'+kin[i]+'存下');this.funds[i]+=n}
     if(this.opened[i]||this.xp[i]<3||this.funds[i]<(this.keep[i]?10:6))continue
     const hesitant=[(f.day+1)%3===2,!p.got,f.meals<2,p.cash<2*p.food][i]
     this.reason[i]=hesitant&&this.wait[i]<2?i+1:5
     if(this.reason[i]===5)queue.push(i)
     this.wait[i]++
   }
   // Longest wait first, then the household whose goods are on tonight's boat.
   const match=specialty[this.route(f.day)]
   const score=i=>this.wait[i]*10+Number(i===match)*5+(i+f.day)%4
   const i=queue.sort((a,b)=>score(b)-score(a))[0]
   if(i!==undefined){
     this.opened[i]=f.day;this.funds[i]-=6;this.reason[i]=0
     this.note(f,names[i]+'拿六文开了'+shops[i]+'，'+juniors[i]+'搬来学艺。')
   }
 }
 landed(f,j){
   if(!this.enabled)return
   const count=this.traffic(f.day,j),match=specialty[j]
   this.visits[j]++;this.lastDay[j]=f.day;this.guests+=count
   this.note(f,districts[j]+'船带来'+wares[j]+'，'+(count?count+' 位客人上岸。':'今日无人下船。'))
   if(!count)return
   for(const p of f.people){
     const i=p.id
     if(!this.opened[i]||this.opened[i]>=f.day)continue
     let net=count+(match===i?2:0)+(this.lessons[i]>=3?1:0)
     if(this.launch[i]&&this.launch[i]<f.day){
       const before=this.profit[i]
       this.shared[i]=Number(this.partner(f.day,i))
       if(this.shared[i]){
         this.joint[i]++
         this.profit[i]+=count>=2?2:1
       }else{
         const share=Math.floor((count+1)/2)+Number(match===i)
         this.profit[i]+=1+share;this.lost[i]+=share;net-=share
       }
       this.soldOn[i]=f.day;this.ownerNet[i]=net;this.juniorNet[i]=this.profit[i]-before
     }else this.wages[i]++
     this.transfer(f,p,net,shops[i]+'分红')
     this.income[i]+=net
     if(this.practice[i]!==f.day)this.learn(f,i)
   }
 }
 static read(raw){
   const a=new Lineage()
   if(raw===undefined)return a
   for(const k of Object.keys(a)){
     if(['wait','reason','relief','practice','launch','profit','teamed','returns','lost','joint','soldOn','ownerNet','juniorNet','shared'].includes(k)&&raw[k]===undefined)continue
     const v=raw[k]
     if(!(k==='enabled'?typeof v==='boolean':k==='choice'?Number.isInteger(v)&&v>=-1&&v<8:k==='guests'?Number.isSafeInteger(v)&&v>=0:
       k==='news'?Array.isArray(v)&&v.length<=12&&v.every(t=>typeof t==='string'):
       Array.isArray(v)&&v.length===a[k].length&&v.every(x=>Number.isSafeInteger(x)&&x>=0)))throw Error('生涯记录无效')
     a[k]=v
   }
   if(a.launch.some((d,i)=>d&&(a.wages[i]<5||a.lessons[i]!==3||!a.opened[i])))throw Error('摊车账无效')
   if(a.shared.some(x=>x>1)||a.reason.some(x=>x>6)||a.keep.some(x=>x>1)||a.lessons.some(x=>x>3))throw Error('家账无效')
   return a
 }
}
