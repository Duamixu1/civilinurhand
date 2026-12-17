// Each boat carries one basket of fish and one of tea. The porter takes one at a time.
export class Harbor {
 constructor(){
   this.phase='sail';this.travel=0;this.delay=0;this.lift=0;this.trips=0;this.next=0
   this.stock=[0,0];this.waiting=[0,0];this.work=[0,0];this.done=[0,0];this.serve=[0,0]
   this.boost=[0,0];this.extra=0
   this.target=0;this.distance=0;this.dir=0;this.steps=0
 }
 get loaded(){return this.phase==='sail'||this.phase==='dock'}
 get free(){return !this.stock[0]&&!this.stock[1]}
 // Time until automatic unloading, assuming no further input. A player
 // may still speed the boat up after Changgen has set out.
 untilSecondLift(){
   const travelTime=d=>d-Math.min(this.extra,d/2.8)*1.8
   if(this.trips>=2)return 0
   if(this.trips===0){
     const left=this.phase==='lift'?(1-this.lift)*1.6:
       (this.phase==='sail'?travelTime((1-this.travel)*8.4)+3.6:3.6-this.delay)+1.6
     return left+9+3.5+8.4+3.6
   }
   if(this.phase==='lift')return 0
   if(this.phase==='dock')return 3.6-this.delay
   const left=this.phase==='return'?9*this.travel+3.5+8.4:
     this.phase==='load'?3.5-this.delay+8.4:(1-this.travel)*8.4
   return travelTime(left)+3.6
 }
 get x(){return -1.4+4.4*this.travel}
 get z(){return 18.35+15.65*this.travel}
 get length(){return this.target?34:26}
 get going(){return this.dir===1}
 get px(){return 15+(this.target?-1:1)*Math.min(this.length,Math.max(0,this.distance-5))}
 get pz(){return 39+Math.min(5,this.distance)-Math.max(0,this.distance-this.length-5)}
 get facing(){return (this.distance<5?0:this.distance>5+this.length?Math.PI:this.target?-Math.PI/2:Math.PI/2)+(this.dir<0?Math.PI:0)}
 boat(){
   if(this.phase==='dock'&&this.free)this.phase='lift'
   else this.extra=1.3
 }
 raise(progress){
   if(this.phase!=='dock'||!this.free)return
   this.lift=Math.max(this.lift,Math.min(.7,progress))
   if(this.lift>=.7)this.boat()
 }
 prefer(i){this.next=i}
 help(i){
   if(!this.waiting[i]){this.prefer(i);return}
   this.boost[i]=.84
   this.work[i]=Math.min(1,this.work[i]+.26)
 }
 tick(dt){
   this.extra=Math.max(0,this.extra-dt)
   const sail=dt*(this.extra>0?2.8:1)
   if(this.phase==='sail'){
     this.travel=Math.min(1,this.travel+sail/8.4)
     if(this.travel===1){this.phase='dock';this.delay=0;this.extra=0}
   }else if(this.phase==='dock'){
     if(this.free){
       this.delay+=dt
       if(this.delay>=3.6)this.boat()
       else this.lift=Math.max(0,this.lift-dt*.64)
     }
   }else if(this.phase==='lift'){
     this.lift=Math.min(1,this.lift+dt/1.6)
     if(this.lift===1){
       this.trips++;this.stock=[1,1];this.phase='return';this.lift=0
     }
   }else if(this.phase==='return'){
     this.travel=Math.max(0,this.travel-sail/9)
     if(this.travel===0){this.phase='load';this.delay=0}
   }else if((this.delay+=sail)>=3.5){this.phase='sail';this.extra=0}
   if(!this.dir&&!this.free){
     this.target=this.stock[this.next]?this.next:1-this.next
     this.stock[this.target]--;this.next=1-this.target
     this.dir=1;this.distance=0
   }
   if(this.dir){
     const step=dt*(this.going?5.9:7.6)
     this.distance+=step*this.dir;this.steps+=step
     if(this.distance>=this.length+7.5){
       this.distance=this.length+7.5;this.waiting[this.target]++;this.dir=-1
     }else if(this.distance<=0){this.distance=0;this.dir=0}
   }
   for(let i=0;i<2;i++){
     this.serve[i]=Math.max(0,this.serve[i]-dt)
     this.boost[i]=Math.max(0,this.boost[i]-dt)
     if(this.waiting[i]&&!this.serve[i]){
       this.work[i]+=dt/(i?9:11)
       if(this.work[i]>=1){
         this.waiting[i]--;this.done[i]++;this.work[i]=0;this.serve[i]=4.8
       }
     }
   }
 }
}
