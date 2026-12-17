// One early market. The mill owns the clock and the actual shipment events.
export const closing=48, walkTime=12
const route=[[19,4],[19,10],[11,16],[10,29],[9,34]]
const length=route.slice(1).reduce((n,[x,z],i)=>n+Math.hypot(x-route[i][0],z-route[i][1]),0)
function walk(g,elapsed,dt){
 let d=length*Math.min(1,elapsed/walkTime)
 for(let i=1;i<route.length;i++){
   const [x,z]=route[i-1],a=route[i][0]-x,b=route[i][1]-z,l=Math.hypot(a,b)
   if(d<=l||i===route.length-1){
     g.x=x+d*a/l;g.z=z+d*b/l;g.yaw=Math.atan2(a,b)
     g.steps+=dt*length/walkTime*1.54;return
   }
   d-=l
 }
}
export class Morning{
 constructor(wage=5){
   if(![5,9].includes(wage))throw RangeError('工价')
   this.wage=wage
   this.cash={长根:22,磨坊:15,船主:8,饭摊:0,木匠:0}
   this.entries=[]
   this.job='beans';this.rate=6;this.employer='磨坊'
   this.start=0;this.reason='先把这担豆送到磨坊。'
   this.closed=false;this.ontime=false;this.ended=false;this.fixed=false
   this.bowlAt=null;this.mealBalance=null
 }
 get wallet(){return this.cash.长根}
 transfer(from,to,amount,label){
   if(this.cash[from]<amount||this.entries.some(e=>e.label===label))throw Error('结算异常 '+label)
   this.cash[from]-=amount;this.cash[to]+=amount
   this.entries.push({label,from,to,amount})
 }
 get boost(){return this.job==='mill'}
 get onRoad(){return this.job==='walk'}
 get atDock(){return ['dock','unload','paidBoat','missed'].includes(this.job)}
 get done(){return ['paidMill','paidBoat','missed'].includes(this.job)}
 finish(job){
   if(job!=='missed')this.transfer(this.employer,'长根',this.rate,job==='paidBoat'?'卸船':'帮磨')
   this.job=job;this.rate=0
 }
 choose(g){
   this.transfer('磨坊','长根',6,'送豆')
   this.start=g.time
   const eta=g.harbor.untilSecondLift()
   this.boatIn=Math.max(0,eta)
   const possible=eta>walkTime&&this.cash.船主>=8
   if(possible&&8>this.wage){
     this.reason='赶得上第二船，卸货比帮磨多挣 '+(8-this.wage)+' 文。'
     this.job='walk';this.rate=8;this.employer='船主'
   }else{
     this.reason=possible?'磨坊加到 9 文，比卸船多一文。':'走到码头要 12 秒，赶不上了。留下帮磨。'
     this.job='mill';this.rate=this.wage
   }
   g.phase='work';g.test=0;g.yaw=Math.PI
 }
 tick(g,dt){
   const before=this.entries.length
   if(g.cups>=2&&this.bowlAt===null)this.bowlAt=g.time
   if(!this.closed&&g.time>=closing-1e-7){
     this.closed=true;this.ontime=g.cups>=2
   }
   if(this.job==='beans'&&g.delivered)this.choose(g)
   const age=g.time-this.start,h=g.harbor
   if(this.job==='mill'&&age>=12-1e-7)this.finish('paidMill')
   if(this.onRoad){
     walk(g,age,dt)
     if(h.trips>=2||h.trips===1&&h.phase==='lift')this.finish('missed')
     else if(age>=walkTime-1e-7){this.job='dock';g.yaw=-1.3}
   }
   if(this.job==='dock'&&h.trips===1&&h.phase==='lift')this.job='unload'
   if(this.job==='unload'&&h.trips===2)this.finish('paidBoat')
   if(this.entries.length>before)this.paidAt=g.time
   if(this.closed&&this.done&&!this.ended){
     this.transfer('长根','饭摊',4,'饭钱')
     this.mealBalance=this.wallet
     this.fixed=this.wallet>=30
     if(this.fixed)this.transfer('长根','木匠',30,'补船')
     this.ended=true
   }
 }
}
