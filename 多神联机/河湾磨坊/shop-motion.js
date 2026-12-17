export const frontage=[-11,20,-18,26]
const clamp=u=>Math.min(1,Math.max(0,u))
const glide=u=>{u=clamp(u);return u*u*(3-2*u)}
export function lesson(l,i,t,d){
 return l.enabled&&l.opened[i]>0&&(l.lessons[i]<3||l.reunion(d,i))&&t<4
}
// Before the hiring bell, the west-bank teachers catch one shared ferry.
export function mentor(b,i,t){
 const x=frontage[i]-1.44,west=x<0
 if(t<2){
   b.x=x;b.z=28.37;b.yaw=1.18;b.turn=0;b.wave=0
   b.lean=.11+.19*Math.sin(Math.PI*clamp(t))
   return
 }
 const lane=i===0?1:-1
 const stops=west?[[2,x,28.37],[2.34,-9,28.7],[2.94,-9+lane,12.6],[3.61,9+lane,12.6],[4,b.x,b.z]]:
   [[2,x,28.37],[2.5,29.3,28.6],[3.5,29.3,10],[4,b.x,b.z]]
 for(let k=1;k<stops.length;k++){
   const [s,a,c]=stops[k-1],[end,u,v]=stops[k]
   if(t>end)continue
   const q=clamp((t-s)/(end-s))
   b.x=a+(u-a)*q;b.z=c+(v-c)*q;b.yaw=Math.atan2(u-a,v-c)
   b.wave=west&&k===3?0:Math.sin(26*t+i)
   b.y=.33+.13*Math.abs(b.wave);b.lean=.08;break
 }
}
export function shopMotion(m,r,show,street,dt){
 const life=r.life,t=r.f.time,d=r.f.day
 const j=r.journey
 for(let i=0;i<2;i++){
   const stage=show?j.level(i):0
   m['prosperField'+i].visible=!stage
   m['prosperYard'+i].visible=stage>0
   m['prosperCounter'+i].visible=stage>=2
   m['prosperEaves'+i].visible=stage>=3
   const tool=m['prosperHandwork'+i],beat=t*5
   tool.visible=stage>=2&&street&&!!j.hands[i]&&t>=11&&t<15
   tool.position.set(15+i*9+.39*Math.sin(beat),i?2.55:2.18+.13*Math.sin(beat),i?18:17.31)
   tool.rotation.z=.22*Math.sin(beat)
   const caller=m['prosperCaller'+i],purchase=m['prosperPurchase'+i]
   const u=t-10-i*.4,walk=clamp((Math.abs(u-2.5)-.86)/1.64),a=walk*1.27+Math.PI
   caller.visible=stage>=2&&street&&!!j.hands[i]&&u>0&&u<5
   purchase.visible=caller.visible&&u>=2.5
   const size=Math.min(1,u*4,(5-u)*4)
   if(caller.visible){
     caller.position.set(16.2+i*9+walk*2.9,.19+.14*Math.abs(Math.sin(walk*12)),20.2+.83*walk)
     caller.rotation.y=u<2.5?a:Math.PI-walk*1.88
     caller.rotation.x=.18*Math.exp(-30*(u-2.5)**2)
     caller.scale.setScalar(size)
     purchase.position.copy(caller.position).addScaledVector({x:Math.sin(caller.rotation.y),y:1.14,z:Math.cos(caller.rotation.y)},size)
     purchase.scale.setScalar(size)
   }
 }
 for(let h=0;h<3;h++){
   const puff=m['prosperPuff'+h],u=(t*1.4+h/3)%1
   if(show&&street&&r.story.first(r.f)&&t<5){
     puff.visible=true;puff.position.set(18.5-u,14+3*u,-4.8);puff.scale.setScalar(.22+.83*Math.sin(Math.PI*u))
     continue
   }
   puff.visible=show&&j.care>=2&&t>=8&&t<26
   puff.position.set(24+.31*Math.sin(t*3+h),2.67+1.95*u,18.36+.3*u)
   puff.scale.setScalar(Math.sin(Math.PI*u))
 }
 const boat=m.prosperFerry
 boat.visible=show&&street&&t>=2.79&&t<3.76&&(lesson(life,0,t,d)||lesson(life,2,t,d))
 if(boat.visible){
   boat.position.set(-9+18*clamp((t-2.94)/.67),.18,12.6)
   boat.scale.setScalar(Math.min(glide((t-2.79)/.15),glide((3.76-t)/.15)))
 }
 for(let i=0;i<4;i++){
   const x=frontage[i],a=r.g.time*1.55+i,on=life.enabled&&show&&!!life.opened[i]
   const stand=m['prosperShop'+i],kid=m['prosperJunior'+i],trim=m['prosperTrim'+i]
   const kin=m['prosperKin'+i],meal=m['prosperMeal'+i],tool=m['prosperLesson'+i]
   stand.visible=trim.visible=on;stand.position.set(x,0,25);trim.position.copy(stand.position)
   kid.visible=on&&t<28
   m['prosperBloom'+i].visible=life.enabled&&show&&life.size===4&&life.season(d)===i
   const teach=street&&lesson(life,i,t,d)
   const cart=m['prosperCart'+i],working=life.launch[i]>0&&life.launch[i]<d
   cart.visible=on&&working&&t<28
   const target=working&&!life.partner(d,i)?1-glide(t-17):0
   // Slide back to the awning even when the player has paused the town clock.
   const prev=cart.userData.day===d?cart.userData.solo:target
   const solo=prev+Math.sign(target-prev)*Math.min(Math.abs(target-prev),dt*1.55)
   cart.userData.solo=solo;cart.userData.day=d
   const push=working?Math.sin(Math.PI*solo):0
   cart.position.set(x+2.31-.65*solo,.2,27.98+1.61*solo)
   cart.rotation.y=-.43+.28*solo
   tool.visible=on&&teach&&t<2
   kin.visible=meal.visible=on&&t>=18&&t<26
   if(!kid.visible)continue
   const family=Math.min(glide(t-18),glide(26-t)),meet=Math.max(family,teach?glide((2.6-t)/.6):0)
   const out=!working&&life.lessons[i]>=3&&t<18
   const hand=teach&&working?1-glide((t-.65)/.61):teach?glide((t-.65)/.61):glide((t-21)/1.3)
   const nod=Math.sin(Math.PI*hand)
   kid.position.set(x+(working?.25*Math.sin(a)-.44+push*.96: (out?2:1.05)*Math.sin(a))*(1-meet)+(working?.89:1.34)*meet,.26+.1*Math.abs(Math.sin(5*a))*(1-meet),28.35*meet+(out?28.9:27.95)*(1-meet)+push*.66)
   kid.rotation.set(.25*nod+.18*push,(working?.56+.25*Math.cos(a):Math.cos(a)*(out?1.3:.42))*(1-meet)-1.19*meet,0,'YXZ')
   if(tool.visible){
     const swing=Math.sin(8*t)
     tool.position.set(x-.65+1.39*hand,1.98+.24*nod+.12*swing,28.69)
     tool.rotation.set(0,i===1?swing*.6:0,i===0?.76*swing:i===2?swing*.24:0)
   }
   if(kin.visible){
     const size=[1.07,.88,1,.79][i]
     kin.scale.setScalar(size)
     kin.position.set(x-1.34-1.57*(1-family),.24,28.35+1.8*(1-family))
     kin.rotation.set(.18*nod,1.2+.55*(1-family),0,'YXZ')
     meal.position.set(kin.position.x+.69+(kid.position.x-kin.position.x-1.38)*hand,1.56*(size+(1-size)*hand)+.31*nod,kin.position.z+.27+(kid.position.z-kin.position.z)*hand)
     meal.scale.setScalar(glide((25-t)/1.55))
   }
 }
}
