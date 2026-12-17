// Clock in river seconds (180 per day). One open promise per day.
// Only finished, matching servings can move from the counter to a parcel.
export const buyers=['清波门 · 桃娘','孤山 · 茶馆']
export const items=['热浆','豆腐']
export class Orders{
 constructor(){
   this.pressure=[0,0];this.last='';this.earnings=0
   this.reset()
 }
 reset(){
   this.item=-1;this.price=0;this.qty=0;this.held=0
   this.buy=false;this.cost=0;this.paid=0
   this.fast=false;this.reserve=false;this.depart=-1;this.arrive=-1
   this.result='';this.net=0
 }
 get fee(){return this.fast?4:1}
 get open(){return this.item>=0&&!this.result}
 get packing(){return this.open&&this.depart<0}
 get loading(){return this.packing&&this.held<this.qty}
 get buyer(){return buyers[this.item]}
 get goods(){return items[this.item]}
 get due(){return this.item?132:114}
 get travel(){return this.fast?(this.item?11:7):(this.item?23:15)}
 get gross(){return this.qty*this.price}
 get short(){
   if(!this.open)return '订单'
   return this.packing?(this.loading?'备货 '+this.held+'/'+this.qty:'候船'):'在途'
 }
 quote(f,i){
   const q=f.river.g.market
   const busy=i===0?f.day%3===2:f.day%4===0
   const supply=q.waiting[i]+Number(q.loaded&&q.to===i)
   const stock=f.meals<4?1:f.meals>=6?-1:0
   const price=Math.max(3,4+2*i+stock+Number(busy)+this.pressure[i]-Math.min(2,supply))
   const qty=2+i+Number(busy)
   return {price,qty,gross:qty*price,busy,supply,cost:2+i+Number(stock>0)}
 }
 act(f,cmd){
   const now=seconds(f)
   if((cmd==='浆单'||cmd==='腐单')&&this.item<0&&now<95){
     const i=cmd==='浆单'?0:1
     const {price,qty,cost}=this.quote(f,i)
     this.cost=cost
     this.item=i;this.price=price;this.qty=qty
     f.say(this.buyer+'订下'+qty+'份'+this.goods+'，每份'+price+'文。')
   }else if(this.item<0||this.packing){
     if(cmd==='托买'&&!this.paid&&(this.item<0||this.loading))this.buy=!this.buy
     else if(cmd==='改船')this.fast=!this.fast
     else if(cmd==='留饭')this.reserve=!this.reserve
     else return false
   }else return false
   return true
 }
 route(f,q){
   if(!this.loading||q.phase!=='wait')return
   const i=this.item
   if(this.held+q.waiting[i]<this.qty)q.next=i
 }
 accepts(f,i){return this.loading&&i===this.item&&(!this.reserve||f.meals>=(f.guest?3:4))}
 pack(f,i){
   if(!this.accepts(f,i))return false
   this.held++
   f.say(this.goods+'装好'+this.held+'/'+this.qty+'份，'+(this.loading?'下一车接着送。':this.fast?'快船即刻出发。':'等南埠下一趟回船。'))
   return true
 }
 tick(f,sailing){
   if(!this.open)return
   const now=seconds(f)
   if(this.packing){
     if(now>=136){
       f.meals+=this.held
       this.pressure[this.item]=Math.min(2,this.pressure[this.item]+1)
       this.net=-this.paid||0
       this.finish(f,'误船，'+this.held+'份退回饭摊，'+(this.paid?'补货已花'+this.paid+'文。':'未收款。'))
       return
     }
     if(this.loading&&sailing&&this.buy&&!this.paid){
       const wages=f.prices.reduce((s,n,j)=>s+(f.orders[j]?.paid?0:n),0)
       if(f.till-wages>=this.cost){
         this.paid=this.cost;this.held++;this.earnings-=this.cost
         f.till-=this.cost;f.total-=this.cost
         f.say('船家捎来一份'+this.goods+'，付了'+this.cost+'文。')
       }else{this.buy=false;f.say('留足工钱后不够补货，船家没买。')}
     }
     if(this.loading||!this.fast&&!sailing)return
     this.depart=now;this.arrive=now+this.travel
     f.say((this.fast?'快船':'南埠回船')+'捎走了'+this.goods+'，约'+this.travel+'秒到。')
   }else if(now>=this.arrive){
     const late=this.arrive>this.due
     const extra=late?0:(f.river?.journey.arrive(f,this.buyer)||0)
     const premium=late?0:(f.river?.works.arrival()||0)
     const income=extra+premium+Math.max(0,(late?Math.floor(this.gross/2):this.gross)-this.fee)
     this.net=income-this.paid
     this.earnings+=income
     f.total+=income;f.till+=income
     this.pressure[this.item]=Math.max(-1,this.pressure[this.item]-1)
     this.finish(f,(late?'迟到折半':extra?'准时送到，船行加5文':'准时送到')+(late?'':(premium?'，驿桥添4文':'')+'，捎木一根')+'，船钱'+Math.min(this.fee,late?Math.floor(this.gross/2):this.gross)+'文'+(this.paid?'、补货'+this.paid+'文':'')+'，实收'+this.net+'文。')
   }
 }
 finish(f,line){
   this.result=line
   f.river?.journey.note(this.goods+' · '+(this.arrive<0?'误船退货':this.arrive>this.due?'迟到折半':'准时送达')+'，实收 '+this.net+' 文')
   this.last='第'+f.day+'日 · '+this.buyer+' · '+line
   f.say(this.buyer+'，'+line)
 }
 endDay(){
   for(let i=0;i<2;i++)if(i!==this.item)this.pressure[i]-=Math.sign(this.pressure[i])
   this.reset()
 }
 static read(data){
   const o=new Orders()
   if(!data)return o
   for(const key of Object.keys(o))if(key in data)o[key]=data[key]
   if(![-1,0,1].includes(o.item)||!Array.isArray(o.pressure)||o.pressure.length!==2||
      !o.pressure.every(n=>Number.isInteger(n)&&n>=-1&&n<=2)||
      !Number.isInteger(o.qty)||o.qty<0||o.qty>4||!Number.isInteger(o.held)||o.held<0||o.held>o.qty||
      !Number.isInteger(o.price)||o.price<0||o.price>10||typeof o.result!=='string'||typeof o.last!=='string'||
      !Number.isFinite(o.depart)||!Number.isFinite(o.arrive))throw Error('订单存档无效')
   return o
 }
}
export const seconds=f=>Math.floor(f.time*180/32*64+.00001)/64
