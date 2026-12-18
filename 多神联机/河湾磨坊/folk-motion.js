import {lesson,mentor} from './shop-motion.js'
import {points,seats} from './households.js'
// Timed paths run on the existing bridge, mill doorstep and wharf.
export function pose(p,t,n){
 const i=p.id,a=points[i],b=seats[i],j=p.job
 const route=[[4,...a]]
 if(j===0)route.push([6.5,8,10],[10,-12,10],[10.6,-12,10],[15,10,10],[17,19,9],[18,19,4.8])
 else if(j===1)route.push([6,19,8],[8,16.4,1.2],[16,16.4,1.2],[18,19,7.8])
 else if(j===2)route.push([6,10,11],[9,9.2,23],[11.8,9.5,34],[14,9.5,34],[17,9.3,21.6],[20,10,10])
 else route.push([6,14,10],[8,8,11.3],[18,8,11.3])
 route.push([j===2?22.8:21,23.6,9.6],[24,...b],[29,...b],[32,...a])
 // Return to the family table via the mill or the loom.
 if(j<0&&i!==1&&i!==2&&n?.cook>=0)route.splice(4,1,[19.6,8,11.3],[22.6,23.6,9.6])
 const carry=i===2&&n?.cook>=0,sew=i===1&&n?.sewing>0
 if(carry||sew){
   const anchor=pose(p,18)
   route.splice(route.findIndex(s=>s[0]>=18))
   route.push([18,anchor.x,anchor.z])
   if(carry)route.push([19.1,19,5.4],[19.6,19,5.4],[20.4,19.7,11.95],[21.5,25.9,11.95],[22,26,10.6])
   else route.push([18.85,21.6,2.36],[19.6,28.6,2.18],[21.85,28.6,2.18],[22.8,30.9,5])
   route.push([24,...b],[29,...b],[32,...a])
 }
 let x=a[0],z=a[1],yaw=.28-i*.17,move=false
 for(let q=1;q<route.length;q++){
   const [s,u,v]=route[q-1],[end,c,d]=route[q]
   if(t<s||t>end)continue
   const r=(t-s)/(end-s);x=u+(c-u)*r;z=v+(d-v)*r
   move=c!==u||d!==v
   if(move)yaw=Math.atan2(c-u,d-v)
   break
 }
 let lean=.03,turn=0
 const eating=t>=24&&t<=29
 const wave=move?Math.sin(t*(i===3?8:10)+i):0
 if(eating){yaw=Math.atan2(29.6-x,10-z);lean=.16+.12*Math.sin(6*t+i)}
 else if(j===1&&t>=8&&t<16){yaw=2.38;lean=.19+.16*Math.sin(t*5.5)}
 else if(j===2&&t>=11.8&&t<=14){yaw=-1.22;lean=.12+.36*Math.sin((t-11.8)*1.42)}
 else if(j<0&&t>=8&&t<=18){yaw=-1.12+.37*Math.cos(t*1.7);lean=.24;turn=.07*Math.sin(t*2)}
 else if(t<4){turn=.06*Math.cos(3*t+i);lean=.1*Math.sin(4*t+i)}
 if(sew&&t>=19.6&&t<=21.85){yaw=0;lean=.14+.12*Math.sin(t*10);turn=.09*Math.cos(t*8)}
 if(carry&&t>=19.1&&t<19.6){yaw=.7;lean=.42*Math.sin((t-19.1)*6.28)}
 if(n?.guest>=0&&t>=25&&t<28&&(i===3||i===n.guest)){
   const other=seats[i===3?n.guest:3]
   yaw=Math.atan2(other[0]-x,other[1]-z)
   lean=.18+.19*Math.max(0,Math.sin((t-25)*4+i))
 }
 const scale=[1,.97,.86,.9][i]
 return {x,z,y:.33+.15*Math.abs(wave),yaw,lean,turn,scale,wave,eating}
}
// This chapter charters a single scheduled boat. No unloading when the pantry is full.
export function sceneTime(g,f,dt){
 const t=f.time,h=g.harbor
 g.time=(f.day-1)*32+t
 const end=f.river?.story.first(f)?9:6.5
 g.bridge=f.help[0]===1||t>=end
 g.boards=9*Math.max(f.help[0],Math.min(1,(t-end)*2),0)
 f.river?.works.connect(g)
 g.angle=9*(f.day-1)+Math.max(0,Math.min(1,(t-8)/8+.32*f.help[1]))*9
 g.filled=Math.max(0,Math.min(1,(t-8)/8+.32*f.help[1]))
 g.delivered=f.beans
 if(f.river){
   const live=f.river.g;g.harbor=live.harbor;g.angle=live.angle;g.filled=live.filled;g.delivered=live.delivered
   g.market=f.river.g.market;g.cups=f.river.g.cups;return
 }else{
   g.cups=f.day-1+(f.orders[1]?.paid?1:0)
   if(dt)g.market.tick(dt,g.cups)
 }
 h.travel=f.prices[2]?Math.max(0,Math.min(1,t/10,(25-t)/11)):0
 if(f.river?.story.started&&f.day<=2)h.travel=.53+.47*h.travel
 h.phase=!f.prices[2]?'load':t<10?'sail':t<12&&!f.help[2]?'dock':t<14?'lift':t<25?'return':'load'
 h.lift=h.phase==='lift'?Math.max((t-12)/2,.75*f.help[2]):0
}
export function actors(T,m,scene,person){
 const cast=[person]
 for(let i=1;i<4;i++){
   const group=new T.Group()
   group.add(m['folkBody'+i],m['folkFoot'+i+'L'],m['folkFoot'+i+'R'])
   scene.add(group);cast.push(group)
 }
 for(let i=0;i<4;i++){
   const body=i?m['folkBody'+i]:m.porter
   const head=m['folkHead'+i]
   body.add(head);head.position.y=i?2.73:2.79
   if(!i){head.add(m.porterEyes);m.porterEyes.position.y=.56}
   for(const side of [-1,1]){
     const arm=m['folkArm'+i+(side<0?'L':'R')]
     body.add(arm);arm.position.set(side*(i?.52:.5),i?2.54:2.59,0)
   }
 }
 const parts=Object.entries(m).filter(([k])=>k.startsWith('folk')).map(([,v])=>v)
 m.folkBody1.add(m.folkShuttle)
 for(const side of ['L','R'])m['folkFoot2'+side].add(m['folkShoe'+side])
 m.folkStove.position.set(25.6,0,12.12)
 function visible(on){
   for(const part of parts)part.visible=on
   for(const key of ['folkHead0','folkArm0L','folkArm0R']){m[key].visible=true;m[key].rotation.set(0,0,0)}
   for(const key of ['worksSteamer','worksSilk','worksLoom','worksBobbin'])m[key].visible=false
   if(on)scene.add(m.load)
   else{
     person.add(m.load);m.load.position.set(-.37,0,0);m.load.rotation.set(0,0,0)
     person.scale.setScalar(1);person.rotation.set(0,0,0);m.porter.rotation.z=0
   }
 }
 visible(false)
 function draw(f,visitor=-1,clock=0){
   const t=f.time,n=f.river.neighbors,st=f.river.story,first=st.first(f)
   const launch=f.day===2&&st.started&&f.people[0].got
   const sail=launch?Math.min(1,t/2.75):0
   m.worksLoom.visible=m.worksBobbin.visible=n.loomDay>0
   m.worksLoom.position.set(28.6,0,3.75)
   const weaving=n.sewing&&t>=19.6&&t<=21.85
   m.worksBobbin.position.set(28.6+(weaving ? .76*Math.sin(8*t):0),2.34,3.75)
   m.worksSilk.visible=n.shipped===f.day||n.shipped===f.day-1&&n.shipped>0&&t<4
   m.worksSilk.position.set(-3.55,-.287+.06*Math.sin(t*3),16.95)
   m.worksSilk.rotation.y=.23
   m.worksSteamer.visible=n.cook>=0&&t>=19.35&&t<25
   m.folkShuttle.visible=f.people[1].got>0
   m.folkShoeL.visible=m.folkShoeR.visible=f.people[2].got>0
   m.folkStove.visible=f.people[3].got>0
   m.dayPunt.visible=true;m.dayPatch.visible=f.people[0].got>0
   for(const obj of [m.dayPatch,m.dayPunt]){
     obj.position.set(-3.55+sail*7.8,-1+.06*Math.sin(t*3),16.95-1.7*sail);obj.rotation.y=.23+1.21*Math.sin(Math.PI*sail)
   }
   m.load.visible=false
   m.flow.visible=m.beans.visible=t>=8&&t<16&&f.milled
   m.milk.visible=t>=8&&f.milled;m.bag.visible=f.beans>0
   for(const p of f.people){
     const i=p.id,group=cast[i],b=pose(p,p.job===0&&f.help[0]===1&&t>=6.5&&t<18?Math.min(18,6.5+(t-6.5)*1.1):t,n)
     if(!i&&launch&&t<4){
       const walk=Math.max(0,(t-2.75)/1.25)
       b.x=-3.55+sail*7.8+4.75*walk;b.z=16.95-1.7*sail-5.25*walk
       b.y=-.53+.86*walk;b.yaw=walk?2.36:1.19;b.lean=.19+.15*Math.sin(t*8)
     }
     const intro=first&&!i&&t<11.8
     if(intro){
       const start=Math.max(5.3,st.bridge||9),u=Math.max(0,Math.min(1,(t-start)/1.72))
       b.x=t<5.3?-12+7*Math.min(1,Math.max(0,(t-2.7)/2.45)):-5+14.5*u
       b.z=10+24*Math.max(0,(t-start-1.72)/(11.8-start-1.72))
       b.yaw=t<5.3||u<1?1.57:0;b.y=.43
       b.wave=t<2.7||t>5.15&&t<start?0:Math.sin(10*t)
       b.lean=.07
     }
     if(first&&p.job===0&&!st.bridge&&t>=6.5&&t<10)Object.assign(b,pose(p,6.5+Math.max(0,t-9)*3.5))
     const elapsed=t-st.when
     const known=st.visits[i],react=st.meet===i+1&&elapsed>=0&&elapsed<1.4
     const head=m['folkHead'+i],arm=m['folkArm'+i+'R']
     head.rotation.x=react?-.58:0
     head.rotation.y=react?.45*Math.sin(elapsed*6):intro&&t>=5&&t<9?.4*Math.sin(t*3):0
     const wave=react&&known>=2&&(!first||known>2)
     arm.rotation.x=wave?-2.2:!i&&launch&&t<2.75?-.7+.44*Math.sin(t*8):0;arm.rotation.z=wave?.49*Math.sin(elapsed*11):0
     const yard=f.river.journey.hands.indexOf(i+1)
     if(yard>=0&&t>=8&&t<=18){
       const u=Math.min(t-8,18-t),x=15+yard*9
       b.x=8+(x-8)*Math.min(1,u/2);b.z=11.3+5.1*Math.max(0,Math.min(1,u-2))
       b.yaw=(u<2?Math.PI/2:0)+(t>15?Math.PI:0)
       b.y+=.39*Math.max(0,Math.min(1,(u-2.6)*2.5))
       b.wave=u<3?Math.sin(10*t+i):0
       b.lean=u<3?.09:.2+.13*Math.sin(t*5)
       b.turn=.08*Math.cos(t*5)
     }
     if(lesson(f.river.life,i,t,f.day))mentor(b,i,t)
     const w=f.river?.works,g=f.river?.g
     if(w?.ready(0)&&!w.usage[0]&&g.phase==='cross'&&g.dir===1&&Math.abs(b.x)<12&&Math.abs(b.z-10)<4){
       const u=Math.max(0,Math.min(1,(5.65-Math.abs(g.x))*.68))
       const delta=Math.atan2(g.x-b.x,g.z-.87-b.z)-b.yaw
       b.yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*u*.7
     }
     if(Math.abs(w?.supperDays[i])===f.day&&t>=25&&t<28)b.lean+=.19*Math.sin((t-25)*Math.PI)**2
     if(i===visitor){
       b.yaw=-.33;head.rotation.x=-.3+.075*Math.sin(clock*4);head.rotation.y=.06*Math.sin(clock*2)
       arm.rotation.x=-1.2+.14*Math.sin(clock*3)
     }
     group.position.set(b.x,b.y,b.z);group.rotation.set(0,b.yaw,0);group.scale.setScalar(b.scale)
     if(i===2&&m.worksSteamer.visible){
       const u=Math.max(0,Math.min(1,t-21.5))
       m.worksSteamer.position.set((b.x+Math.sin(b.yaw))*(1-u)+28.6*u,
         (b.y+1.95)*(1-u)+2.05*u,(b.z+Math.cos(b.yaw))*(1-u)+10*u)
     }
     const body=i?m['folkBody'+i]:m.porter
     body.rotation.x=b.lean;body.rotation.z=b.turn
     for(const side of [-1,1]){
       const foot=i?m['folkFoot'+i+(side<0?'L':'R')]:side<0?m.legA:m.legB
       foot.position.set(.31*side,1.29,0);foot.rotation.x=-side*b.wave*.54
     }
     const bowl=m['folkBowl'+i]
     bowl.visible=b.eating&&p.ate
     bowl.position.set(b.x+Math.sin(b.yaw),b.y+2.18*b.scale+.17*Math.sin(6*t+i),b.z+Math.cos(b.yaw))
     if((intro&&b.z===10&&t>=2.7)||p.job===0&&t>=(f.help[0]===1?10.15:10.5)&&t<(f.help[0]===1?16.96:18)){
       m.load.visible=true;m.load.position.set(b.x-.35*Math.cos(b.yaw),b.y+.04,b.z+.35*Math.sin(b.yaw))
       m.load.rotation.set(.055*b.wave,b.yaw,0,'YXZ')
     }
   }
 }
 return {cast,visible,draw}
}
