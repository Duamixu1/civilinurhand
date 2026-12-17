import {Market} from './market.js'
import {Harbor} from './harbor.js'
import {closing} from './morning.js'
export class Mill {
 constructor(day=null){
   this.day=day
   this.market=new Market()
   this.harbor=new Harbor()
   this.x=-20; this.z=7; this.y=.35; this.dir=1; this.yaw=1.57; this.phase='approach'
   this.time=this.wait=this.steps=this.delivered=this.filled=this.cups=this.angle=this.power=0
   this.palm=this.bridge=this.pending=this.inside=false;this.boards=0;this.test=0;this.lost=0
 }
 lay(){if(this.bridge)return;this.bridge=true;this.boards=0;this.pending=false}
 remove(){if(this.river?.works.ready(0))return;if(this.phase==='cross')this.pending=true;else{this.bridge=false;this.boards=0}}
 get stock(){return this.river?.hopper??1+2*this.delivered-this.cups}
 push(n){if(this.stock)this.power=Math.min(4.7,this.power+Math.abs(n)*3)}
 arrive(phase){this.phase=phase;this.wait=0}
 move(x,z,dt){
   let dx=x-this.x,dz=z-this.z,d=Math.hypot(dx,dz),step=Math.min(d,dt*3.9)
   if(d>.001){this.yaw=Math.atan2(dx,dz);this.steps+=step*1.54;this.x+=dx*step/d;this.z+=dz*step/d}
   return d<=step+.001
 }
 tick(dt){
   if(this.day?.ended)return
   if(this.day&&!this.day.closed&&this.time+dt>closing&&this.time<closing){
     const part=closing-this.time
     this.step(part);dt-=part
     if(this.day.ended||dt<1e-7)return
   }
   this.step(dt)
 }
 step(dt){
   const s=this.dir
   this.time+=dt;this.wait+=dt
   if(this.stock){
     const base=this.day?.boost||this.river?.works.ready(1) ? .72 : .36
     const turn=Math.min(dt*(base+this.power),(1-this.filled)*9)
     this.angle+=turn;this.power*=Math.exp(-dt*2)
     this.filled+=turn/9
     if(this.filled>=.999999){this.filled=0;this.cups++;if(!this.stock)this.power=0}
   }
   this.market.tick(dt,this.cups)
   this.harbor.tick(dt)
   if(this.bridge)this.boards=Math.min(9,this.boards+dt*16)
   this.lost=this.palm?0:this.lost+dt
   this.y=.37
   if(this.day&&this.phase==='wait'&&this.time>=17)this.arrive('bank')
   switch(this.phase){
    case 'approach':if(this.move(-5.65*s,10,dt))this.arrive('wait');break
    case 'wait':
      this.yaw=s*Math.PI/2
      this.test=(this.palm||this.boards>=9)?this.test+dt:0
      if(this.test>.45){this.test=0;this.arrive('cross')}
      else if(this.wait>8&&!this.bridge&&!this.palm)this.arrive('bank')
      break
    case 'cross':
      if(!this.bridge&&this.lost>.28){this.arrive('rescue');break}
      if(this.move(s*5.65,10,this.river?.works.ready(0)?1.5*dt:dt)){
        this.arrive('end')
        if(this.pending){this.pending=false;this.remove()}
      }
      break
    case 'rescue':
      if(this.move(-5.65*s,10,dt*2.5))this.arrive('sit');break
    case 'sit':if(this.wait>1.1)this.arrive('wait');break
    case 'bank':if(this.move(-10*s,10,dt))this.arrive('detour');break
    case 'detour':if(this.move(-10*s,-9,dt))this.arrive('arch');break
    case 'arch':
      this.y=.38+2.6*Math.max(0,1-this.x*this.x/81)
      if(this.move(10*s,-9,dt))this.arrive('return')
      break
    case 'return':if(this.move(10*s,10,dt))this.arrive('end');break
    case 'end':if(this.move(19*s,10,dt))this.arrive('drop');break
    case 'drop':if(this.move(19*s,s===1?4:6,dt)){if(s===1)this.delivered++;this.arrive('rest')}break
    case 'rest':if(this.wait>2){this.dir=-s;this.arrive('approach')}break
   }
   this.day?.tick(this,dt)
 }
}
