// Stage the same shipment at the boat, weighing stall, and the two counters.
export function express(m,f,hidden){
 const d=f?.river?.deal
 const show=!hidden&&d?.open&&d.fast
 m.orderHull.visible=m.orderOar.visible=!!show
 m.orderParcel.visible=!!show&&d.held>0
 if(!show)return
 const t=f.time*180/32
 const u=d.packing?0:Math.min(1,Math.max(0,(t-d.depart)/d.travel))
 const x=-4.04-1.62*u*u,y=-1.14+.055*Math.sin(4*t),z=25+13*u
 const a=-.24*u,b=.34*Math.sin(t*4)
 m.orderHull.position.set(x,y,z);m.orderHull.rotation.y=a
 m.orderOar.position.set(x+.26,y+1.14,z-.98);m.orderOar.rotation.set(0,a+b,.06*Math.cos(t*4))
 m.orderParcel.position.set(x+Math.sin(a),y+.3,z+1);m.orderParcel.rotation.y=a
}
export function southView(m,h,t,upstream,deal){
 const put=(n,x,y,z,angle=0,lean=0,sz=1,on=true)=>{
   const part=m[n]
   part.visible=Boolean(on)&&!upstream
   if(!part.visible)return
   part.position.set(x,y,z);part.rotation.set(lean,angle,0,'YXZ');part.scale.setScalar(sz)
 }
 for(const name of ['teahouse','winehouse','bazaar'])m[name].visible=!upstream
 const {sin,cos,abs,PI}=Math
 const angle=.271,bob=.066*sin(3*t),px=h.x,pz=h.z
 const afloat=h.phase==='sail'||h.phase==='return'
 const high=h.phase==='lift',swing=h.lift
 const paddle=afloat?sin(t*(h.extra?7:3.4)):0
 put('skiff',px,-.91+bob,pz,angle)
 put('wake',px,-1.285,pz,angle+.04*sin(t*3),0,1,afloat)
 put('ferryman',px-1.09,-.21+bob,pz-3.9,1.24,.08*paddle,.81)
 put('oar',px-.55,1.51+bob,pz-3.86,angle+.4*paddle,0,.95)
 put('consignment',px+.61+8.9*swing,-.41+bob+4.9*sin(swing*PI)+2.28*swing,pz+2.13+.52*swing,angle*(1-swing),0,.94,h.loaded||high||h.phase==='return'&&deal?.open&&!deal.packing&&!deal.fast)
 put('hawker',15.32,.21,34.88,-.58,high?.3*swing:.071*sin(2*t))
 const bounce=.115*abs(sin(h.steps*1.4))
 put('runner',h.px,.25+bounce+(abs(h.px)<10?.16:0),h.pz,h.facing,.093,.94)
 for(const i of [0,1]){
   const carried=h.going&&h.target===i
   put(i?'leafLoad':'fishLoad',carried?h.px+sin(h.facing)*1.05:12.36+2.27*i,carried?2.04+bounce:1.82,carried?h.pz+cos(h.facing)*1.05:36.77,carried?h.facing:0,0,.88,carried||h.stock[i])
 }
 const fire=h.waiting[0]>0,tea=h.waiting[1]>0
 const beat=sin(t*7),steam=.5+.5*sin(9*t)
 put('host',39.35,.55,37.35,.74,fire?.14+.1*beat:.04,1.09)
 put('flame',41,2.62,40.3,0,0,.56+.62*steam+h.boost[0],fire)
 put('supper',41,3.74+(.17+h.boost[0])*abs(beat),38.9,0,beat*h.boost[0],1,fire)
 put('teaHost',-19,.53,37.26,0,tea?.1+.047*beat:.04,1.08)
 put('whisk',-19+(tea?.25*beat:0),3.13+(tea?.18*abs(beat):0),38.9,0,tea?.53+.15*sin(4*t):.48,1,tea)
 put('foam',-19,3.23,38.9,t,0,.22+.75*h.work[1],tea)
 for(const i of [0,1]){
   const d=sin(h.serve[i]*PI/4.8),served=h.serve[i]>2.4
   const x=(i?-21.15:43.4)+(i?-1:1)*d*3.2,z=41.2+2.4*d
   const yaw=served?(i?-.93:.93):(i?2.35:-2.42),y=.22+.12*abs(sin(9*t))*d
   put(i?'scholar':'diner',x,y,z,yaw,.06*d,.9)
   put(i?'teaCup':'fishPlate',x+.97*sin(yaw),y+1.91,z+.97*cos(yaw),yaw,0,.91,served)
 }
 put('vendor',60,.21,37.6,-.42,.11+.082*sin(t*2.8))
 put('patron',46.45,8.45,36.83,-.62,.094*sin(t*1.7),.85)
 put('walker',52+10*sin(t*.26),.25+.12*abs(sin(t*6)),45,cos(t*.26)>0?PI/2:-PI/2,.061,.85)
}
