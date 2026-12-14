// Distances are measured along the two legs, in the same units as the terrain.
export const routes=[[[24,6],[34,6],[44,-1]],[[24,6],[34,6],[55,12]]]
export const names=['豆浆摊','豆腐铺']
export class Market{
 constructor(){
   this.sent=0;this.to=0;this.next=0;this.phase='wait';this.clock=0
   this.x=24;this.z=6;this.yaw=Math.PI/2;this.roll=0
   this.waiting=[0,0];this.done=[0,0];this.work=[0,0];this.leave=[0,0]
 }
 choose(i){this.next=i}
 help(i){if(this.waiting[i]>0)this.work[i]=Math.min(1,this.work[i]+.36)}
 get loaded(){return this.phase==='out'||this.phase==='unload'}
 get active(){return this.phase!=='wait'}
 tick(dt,cups){
   for(const i of [0,1]){
     if(this.leave[i]>0)this.leave[i]=Math.max(0,this.leave[i]-dt)
     if(this.waiting[i]&&!this.leave[i]){
       this.work[i]+=dt/(i?13:9)
       if(this.work[i]>=1){
         this.waiting[i]--;this.done[i]++;this.work[i]=0;this.leave[i]=5
       }
     }
   }
   const path=routes[this.to]
   if(this.phase==='wait'){
     if(cups>this.sent){
       this.to=this.next;this.next=1-this.to;this.sent++
       this.phase='out';this.index=1;this.clock=0
     }
   }else if(this.phase==='unload'){
     if((this.clock+=dt)>=1.3){
       this.waiting[this.to]++;this.phase='back';this.index=1
     }
   }else{
     const [x,z]=path[this.index], dx=x-this.x,dz=z-this.z
     const distance=Math.hypot(dx,dz),step=Math.min(distance,dt*5.7)
     this.yaw=Math.atan2(dx,dz)
     if(distance){this.x+=step*dx/distance;this.z+=step*dz/distance;this.roll+=step/.82}
     if(distance<=step+.0001){
       this.x=x;this.z=z
       if(this.phase==='out'){
         if(++this.index===3)this.phase='unload'
       }else if(--this.index<0){this.phase='wait';this.yaw=Math.PI/2}
     }
   }
 }
}
