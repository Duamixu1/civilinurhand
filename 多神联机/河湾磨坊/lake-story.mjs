// Each view reads the same day's ledger. Scrubbing to a different time never
// rings up an order twice or advances tomorrow's opening stock.
export const households=['桃娘','青嫂','麦叔']
const goods=['桃','青梅','米糕']
const cakeFair=[[16,2],[23,0],[30,2],[39,2],[47,1],[55,2],[63,1],[72,0],[82,2]]
const demand=[[16,0],[23,0],[30,1],[39,0],[47,1],[55,0],[63,2],[72,1],[82,0]]
// Edge i connects stall i and (i+1)%3. Several encounters on one day
// count as one day of acquaintance, even when the scene is replayed.
const zero=()=>[0,0,0]
const pair=i=>households[i]+'和'+households[(i+1)%3]
function recollect(code){
 const n=code%100,i=n%3
 const text=n<3?pair(i)+'头一回互相照应。':n<6?pair(i)+'成了朋友。':
   n<9?pair(i)+'在孤山同桌听曲。':n<12?households[i]+'开始提前备货。':
   n===12?'青嫂托孩子给桃娘送了米糕。':households[i]+'把客人介绍给了'+households[(i+1)%3]+'。'
 return '第'+Math.floor(code/100)+'日　'+text
}
export function notebook(day,s){
 const r=day.at(s)
 const lines=households.map((name,i)=>{
   const edge=[i,(i+2)%3].sort((a,b)=>r.links[b]-r.links[a]).find(j=>r.links[j])
   const other=edge===i?(i+1)%3:(i+2)%3
   const friend=edge==null?'还在认街坊':(r.links[edge]>=2?'好友':'熟人')+' · '+households[other]
   const habit=s<95&&day.short[i]>=2?'开市前先留'+goods[i]:r.teaCount[i]>=2?'常坐茶台右桌':day.short[i]>=2?'开市前先留'+goods[i]:r.short[i]?'在想怎么备货':'照常出摊'
   return name+'　'+friend+'　'+habit
 })
 return [...lines,...r.notes.slice(-3).reverse().map(recollect)]
}

export class LakeDay{
 constructor(day=1,opening=[0,2,1],delivery=[36,13,62,25][(day-1)%4],previous=-1,thanks=false,links=zero(),short=zero(),teaCount=zero(),notes=[]){
   Object.assign(this,{links,short,teaCount,notes})
   this.day=day;this.opening=opening;this.delivery=delivery;this.previous=previous;this.thanks=thanks
 }
 at(second){
   const stock=this.opening.slice(),sold=[0,0,0]
   const delivered=second>=this.delivery,shipment=this.day%4===0?[2,2,4]:[4,2,2]
   const met=zero(),short=this.short.slice(),teaCount=this.teaCount.slice(),notes=this.notes.slice()
   const remember=n=>notes.push(this.day*100+n)
   const early=zero()
   for(let i=0;i<3;i++)if(!stock[i]&&short[i]>=2){early[i]=1;stock[i]++;shipment[i]--}
   let unloaded=false
   function unload(){
     if(!unloaded)shipment.forEach((n,i)=>stock[i]+=n)
     unloaded=true
   }
   let last=null,misses=0,referrals=0
   // First choice, then the neighbour. A skipped order cannot be filled retroactively.
   // The child who ate at the inn comes looking for a rice cake next morning.
   const market=this.day%4===0?cakeFair:demand
   const orders=this.previous>=0&&this.previous!==2?[[8,2],...market]:market
   for(const [time,want] of orders){
     if(time>second)break
     if(time>=this.delivery)unload()
     const next=(want+1)%3,prev=(want+2)%3
     const alt=this.links[prev]>=2&&this.links[prev]>this.links[want]?prev:next
     const shop=stock[want]?want:stock[alt]?alt:-1
     if(!stock[want]&&time<this.delivery&&short[want]===this.short[want]){
       if(++short[want]===2)remember(9+want)
     }
     if(shop>=0&&shop!==want){
       const edge=shop===next?want:shop
       if(!met[edge]&&shop===next)remember(15+want)
       met[edge]=1
     }
     if(time===8&&shop===2){
       met[this.previous===0?2:1]=1
       if(this.thanks){met[0]=1;remember(12)}
     }
     if(shop>=0){stock[shop]--;sold[shop]++}else misses++
     if(want===0&&shop===1)referrals++
     last={time,want,shop}
   }
   if(delivered)unload()
   const winner=sold.findIndex(n=>n>=4)
   const family=second>=123?winner:-1
   const purse=sold.map((n,i)=>3*n-(family===i?8:0))
   const links=this.links.map((n,i)=>n+met[i])
   for(let i=0;i<3;i++)if(met[i]&&links[i]<=2)remember((links[i]-1)*3+i)
   // Invite an available friend. The family at the inn cannot also be here.
   let tea=-1
   if(second>=132)for(let j=0;j<3;j++){
     const i=(this.day+j)%3,b=(i+1)%3
     if(i===family||b===family||links[i]<2)continue
     tea=i;teaCount[i]++;teaCount[b]++
     if(!met[i])links[i]++
     remember(6+i)
     break
   }
   return {stock,sold,winner,family,purse,misses,last,delivered,referrals,links,short,teaCount,notes:notes.slice(-6),tea:second>=171?-1:tea,early}
 }
 tomorrow(){
   const result=this.at(179)
   return new LakeDay(this.day+1,result.stock.map(n=>Math.min(1,n)),undefined,result.family,result.family===1&&result.referrals>0,result.links,result.short,result.teaCount,result.notes)
 }
 line(s,r){
   const name=households[r.winner]
   if(this.thanks&&s>=8&&s<16&&r.last?.shop===2)return '青嫂让孩子给桃娘送块米糕，谢她昨天让客。'
   if(this.previous>=0&&s>=8&&s<12&&r.last?.shop===2)return households[this.previous]+'家的孩子又来找麦叔买米糕了。'
   if(this.day%4===0&&s<18)return '茶馆来订米糕，麦叔托船家多捎了两筐。'
   if(s>=171)return '打烊了，余货留一份，明早垫垫摊。'
   if(s>=123)return r.family<0?'今儿生意淡，三家都回家吃了。':name+'带孩子来了。孩子说：“坐窗边！”'
   if(s>=95)return r.winner<0?'没赶上早市，今晚回家煮面。':name+'卖了'+r.sold[r.winner]+'份：“走，今晚下馆子！”'
   if(s>=this.delivery-7&&s<this.delivery)return '船靠岸了，脚夫正挑货去清波门。'
   if(s>=this.delivery&&s<this.delivery+3)return '担子到了！桃、青梅和米糕都摆上了。'
   const a=r.last
   if(a&&s-a.time<6&&a.want===0&&a.shop===1)return '桃娘：“没桃了，去青嫂那儿尝尝青梅吧。”'
   if(a&&s-a.time<6&&a.want!==a.shop)return a.shop<0?'转了两家都没货，明早再来吧。':goods[a.want]+'没了，去'+households[a.shop]+'那儿买'+goods[a.shop]+'。'
   if(!r.delivered&&r.early.includes(1)){
     const i=r.early.indexOf(1)
     return households[i]+'：“吃过等船的亏，今天先备了一份'+goods[i]+'。”'
   }
   if(!r.delivered&&this.opening[0])return '船还在路上，昨天留的货先摆出来。'
   if(!r.delivered)return this.delivery>16?'船来迟了，桃娘的竹筐还空着。':'船到了湖口，今早赶得上开市。'
   if(r.winner>=0)return name+'：“再忙一会，就去接孩子。”'
   return '客人又来了，摊前的筐渐渐空了。'
 }
}
export function teaLine(r){
 const i=r.tea
 if(i<0)return '茶台上正弹着一支新曲。'
 return pair(i)+(Math.min(r.teaCount[i],r.teaCount[(i+1)%3])>1?'照旧在右桌碰头，一壶茶听到打烊。':'约在右桌听曲，给彼此留了座。')
}
function pack(d){
 return [d.day,...d.opening,d.delivery,d.previous,+d.thanks,...d.links,...d.short,...d.teaCount,...d.notes].join(',')
}
function unpack(text){
 const a=text.split(',').map(Number)
 if(!/^-?\d+(,-?\d+)*$/.test(text)||a.length<16||a.length>22||!a.every(Number.isSafeInteger)||
    a[0]<1||a[0]>1000000||a.slice(1,4).some(n=>n<0||n>2)||a[4]<1||a[4]>179||a[5]<-1||a[5]>2||
    ![0,1].includes(a[6])||a.slice(7,16).some(n=>n<0||n>a[0])||
    a.slice(16).some(n=>n<100||n>=a[0]*100||n%100>17))throw Error('Invalid lake day')
 return new LakeDay(a[0],a.slice(1,4),a[4],a[5],!!a[6],a.slice(7,10),a.slice(10,13),a.slice(13,16),a.slice(16))
}
export class LakeClock{
 snapshot(mode=0,stop=-1){
   return ['L1',Math.floor(this.live*1000),pack(this.day),mode,stop,Math.floor(this.sample*1000),this.preview?pack(this.preview):''].join('|')
 }
 restore(raw){
   const a=raw.split('|')
   if(a.length!==7||a[0]!=='L1'||![a[1],a[3],a[4],a[5]].every(v=>/^-?\d+$/.test(v)))throw Error('Invalid lake clock')
   const live=+a[1]/1000,mode=+a[3],stop=+a[4],sample=+a[5]/1000
   if(live<0||live>=180||mode<0||mode>4||stop< -1||stop>4||sample<0||sample>=180||!!mode!==!!a[6])throw Error('Invalid time')
   const day=unpack(a[2]),preview=mode?unpack(a[6]):null
   Object.assign(this,{day,live,preview,sample,frame:null})
   return {mode,stop}
 }
 day=new LakeDay()
 live=0
 preview=null
 sample=0
 frame=null
 seek(mode,tour=false){
   if(!mode){this.preview=null;this.frame=null;return}
   if(!this.preview)this.preview=this.day
   else if(tour&&mode===1&&this.sample>=123)this.preview=this.preview.tomorrow()
   this.sample=[0,[0,1].includes(this.preview.previous)?8:13,95,123,Math.max(0,this.preview.delivery-13)][mode]
   this.frame=null
 }
 sync(day,time){
   if(day<this.day.day||day-this.day.day>365){this.day=new LakeDay(day);this.frame=null}
   while(this.day.day<day){this.day=this.day.tomorrow();this.frame=null}
   this.live=Math.min(179.999,time*180/32)
   return this.tick(0,0)
 }
 tick(dt,mode){
   dt=Math.max(0,dt)
   if(!mode){
     this.live+=dt
     if(this.live>=180){this.live-=180;this.day=this.day.tomorrow();this.frame=null}
   }else this.sample=Math.min([0,26,115,151,91][mode],this.sample+dt)
   const day=this.preview||this.day,now=mode?this.sample:this.live
   if(!this.frame||this.frame.second!==Math.floor(now)){
     const record=day.at(now)
     this.frame={...record,second:Math.floor(now),line:'第'+day.day+'日 · '+day.line(now,record)}
   }
   return this.frame
 }
}
