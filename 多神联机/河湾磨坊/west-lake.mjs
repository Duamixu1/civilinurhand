import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

// West is at the top of the gazetteer plate. Local X points north, Z towards the city.
export function westLake(){
 const {PI,sin,cos,abs,max,min,exp,sqrt,hypot}=Math,TAU=2*PI
 let seed=1729
 const rnd=()=> (seed=seed*16807%2147483647)/2147483647
 const pick=items=>items[Math.floor(rnd()*items.length)]
 const sat=x=>min(1,max(0,x))
 const cache=new Map()
 const rgb=c=>{
   if(Array.isArray(c))return c
   if(!cache.has(c))cache.set(c,new T.Color(c).toArray())
   return cache.get(c)
 }
 const shade=(c,f)=>rgb(c).map(k=>k*f)
 const mix=(a,b,w)=>rgb(a).map((k,i)=>k+(rgb(b)[i]-k)*sat(w))
 const parts={}
 let positions=[],colours=[]
 function tri(a,b,c,col,cb=col,cc=col){
   positions.push(...a,...b,...c);colours.push(...rgb(col),...rgb(cb),...rgb(cc))
 }
 function quad(a,b,c,d,col){tri(a,b,c,col);tri(c,d,a,col)}
 function save(name){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
   g.setAttribute('color',new T.Float32BufferAttribute(colours,3))
   g.computeVertexNormals()
   parts['lake'+name]=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.93}))
   positions=[];colours=[]
 }
 // Ring winding is clockwise viewed from above.
 function ring(x,y,z,w,d,n=8,a=0){
   return Array.from({length:n},(_,i)=>[x+w*cos(TAU*i/n+a),y,z+d*sin(TAU*i/n+a)])
 }
 function skin(bot,top,c,upper=c){
   for(let i=0;i<bot.length;i++){
     const j=(i+1)%bot.length
     tri(bot[i],top[i],top[j],c,upper,upper)
     tri(top[j],bot[j],bot[i],upper,c,c)
   }
 }
 function cap(p,c){
   for(let i=1;i<p.length-1;i++)tri(p[0],p[i+1],p[i],c)
 }
 function box(x,y,z,w,h,d,c,a=0){
   const p=[[1,1],[-1,1],[-1,-1],[1,-1]].map(([s,t])=>[x+(s*w*cos(a)+t*d*sin(a))/2,y-h/2,z+(t*d*cos(a)-s*w*sin(a))/2])
   const u=p.map(([x,y,z])=>[x,y+h,z])
   skin(p,u,shade(c,.72),c);cap(u,c);cap(p.reverse(),shade(c,.62))
 }
 function drum(x,y,z,u,v,h,c,n=8){
   const t=ring(x,y+h/2,z,u,u,n)
   skin(ring(x,y-h/2,z,v,v,n),t,shade(c,.73),c);cap(t,c)
 }
 function stick(a,b,r,c,n=5){
   const u=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize()
   const v=new T.Vector3(abs(u.x)<.9?1:0,0,abs(u.x)<.9?0:1).cross(u).normalize().multiplyScalar(r)
   const w=v.clone().cross(u)
   const offsets=Array.from({length:n},(_,i)=>v.clone().multiplyScalar(cos(i*TAU/n)).addScaledVector(w,sin(i*TAU/n)).toArray())
   const at=a=>offsets.map(o=>o.map((k,j)=>k+a[j]))
   const t=at(b);skin(at(a),t,c);cap(t,c)
 }
 const dark=0x563327,wood=0x965c35,brick=0xad3c23,linen=0xffe8bf,red=0xdd4126,gold=0xebb151
 const roofInk=0x24444b,stone=0xbab59c
 const spin=PI*.5
 const boughs=[0x407548,0x7fa83a,0x31714c,0x83aa45,0x51924b,0x94b442]
 const crowns=[]
 function crown(x,y,z,w,h,d,c,n=6){
   if(n>=6||y>1.6&&w>.58)crowns.push([x,y,z,w,h,d,c])
   const angle=rnd()*6
   const m=ring(x,y,z,w,d,n,angle),u=ring(x+w*.09,y+h*.63,z,w*.71,d*.7,n,angle+.41)
   for(const p of m)p[1]+=h*(rnd()-.6)*.37
   for(let i=0;i<n;i++){
     const j=(i+1)%n
     tri([x,y-h*.7,z],m[i],m[j],shade(c,.54))
     tri(u[i], [x-w*.12,y+h,z],u[j],shade(c,.94+.16*rnd()))
   }
   skin(m,u,shade(c,.74),c)
 }
 const hilly=[
 [-70,-50,14,17,12],[-51,-54,14,12,16],[-30,-57,14,10,23],[-8,-59,18,10,19],
 [12,-55,17,14,16],[37,-53,19,12,24],[65,-53,22,14,14],[83,-43,13,23,18],
 [82,-13,12,16,13],[85,18,12,15,11],[-62,46,12,10,5],
 [-69,-38,14,12,14],[-56,-39,13,11,25],[-43,-41,17,9,14],[-27,-43,13,9,20],[-13,-40,12,10,13],
 [2,-42,12,9,19],[15,-39,15,8,12],[29,-41,11,9,17],[44,-41,11,10,11],[59,-38,13,11,15],[69,-28,8,9,12],
 [-69,-21,9,16,16],[-57,-16,9,12,10],[-47,-23,10,9,13],[-15,-31,10,7,8],[4,-26,9,8,8],
 [-66,0,11,12,11],[-52,4,8,10,6],[-68,22,12,15,9],[-54,31,10,12,9],
 [60,-20,7,10,10],[69,-7,8,13,14],[64,11,8,14,8],[56,21,8,6,4]]
 const hill=(x,z)=>{
   let sum=0
   const u=x+.92*sin(z*.46+x*.24)+.46*sin(x*.9+z*.3),v=z+.84*cos(x*.54+z*.3)+.35*sin(x*1.05+z*.88)
   for(const [a,b,w,d,h] of hilly){
     const r=((u-a)/w)**2+((v-b)/d)**2
     if(r<2.9)sum+=h*(exp(-1.8*r)-.0054)
   }
   return sum
 }

 const stream=z=>-38+2.5*sin(z*.38)+1.9*cos(z*.61)
 const lake=(x,z)=>{
   const rim=25*(1-sqrt(((x-3)/49)**2+((z-2)/27.4)**2))
   const bay=1.12*sin(x*.212+z*.115)+1.51*cos(z*.37-x*.13)+.41*sin(z*.95+x*.67)
   const creek=z<0&&z>-31?1.84-abs(x-stream(z)):-10
   const island=(a,b,w,d)=>d*(sqrt(((x-a)/w)**2+((z-b)/d)**2)-1)
   const point=8*exp(-(((x+33)/7)**2+((z+14)/6)**2))
   const river=7.7-abs(x+86+1.45*sin(z*.13))-max(0,abs(z)-60)*4
   const sluice=x>44&&x<76?1.83-abs(z-4.6-1.36*sin(x*.26)):-50
   const canal=z>44&&z<60&&x>-46&&x<64?1.88-abs(z-51-.036*x):-50
   const pond=(u,v,r,b)=>b*(1-hypot((x-u)/r,(z-v)/b))
   return max(pond(62,-12,3.8,3.5),pond(13,-26,4,2.6),river,sluice,canal,creek,min(rim+bay-point,island(32,13,9.9,4.19)+bay*.19,island(-4,-17,5,4.1)))
 }
 const level=(x,z)=>{
   const s=lake(x,z),valley=sat((x-47)*.33)*sat((80-x)*.26)*sat((15-abs(z-4))*.28)
   const h=hill(x,z)*sat(-s*.21)*(1-.985*valley)
   if(s>0)return -min(1.8,s*.89)
   return min(1.07,-s*1.05)+h+sat((-s-1)*.24)*sat(h*.49)*(.37*cos(x*.47+z*.29)+.23*sin(z*1.13-x))
 }
 // Relief continuous across sand, lake and forest, with vertex colour for the headset.
 const nx=228,nz=152,tileRows=[]
 function tone(x,z,y,s){
   const w=.5+.3*sin(x*.28+z*.31)+.2*cos(x*.43-z*.64)
   let c=mix(0x9aad5c,0xd8d58a,w)
   if(z>31&&x>-53&&x<69)c=mix(c,0xd5bb89,.83)
   c=mix(c,0xffdea8,1.04-abs(s))
   c=mix(c,mix(0x58904a,0x247060,.28+w*.69),y*.35-.45)
   c=mix(c,mix(0x3d7c79,0x8fb6a2,w),y*.15-.99)
   c=mix(c,0xb4d1c5,(-z-27)*.0335)
   return shade(c,.92+rnd()*.14)
 }
 const terrain=new T.PlaneGeometry(191.5,127.5,nx,nz).rotateX(-spin)
 const colors=[]
 for(let i=0;i<=nz;i++){
   const row=[]
   for(let j=0;j<=nx;j++){
     const x=(j/nx-.5)*191.5,z=(i/nz-.5)*127.5
     const y=level(x,z),s=lake(x,z)
     const p=[x,y,z]
     terrain.attributes.position.setXYZ(i*(nx+1)+j,x,y,z)
     colors.push(...tone(x,z,y,s));row.push(p)
   }
   tileRows.push(row)
 }
 terrain.computeVertexNormals()
 terrain.setAttribute('color',new T.Float32BufferAttribute(colors,3));terrain.deleteAttribute('uv')
 parts.lakeRelief=new T.Mesh(terrain,new T.MeshStandardMaterial({vertexColors:true}))
 parts.lakeRelief.userData.height=level
 const boundary=[...tileRows[0],...tileRows.slice(1).map(row=>row[nx]),...tileRows[nz].slice(0,nx).reverse(),...tileRows.slice(1,nz).reverse().map(row=>row[0])]
 skin(boundary.map(([x,,z])=>[x,-.86,z]),boundary,0x504031,0x97935b)
 for(const [y,w,d,h,c] of [[-2.82,151.2,99.2,1.82,0x542f29],[-1.87,152.2,100.2,.44,0xeabc70],[-1.15,152.5,100.5,1.19,0x663e2f],[-.63,152.45,100.45,.12,0xdfad60]]){
   const g=new RoundedBoxGeometry(w+40,h,d+28,2,.48).translate(0,y,0),p=g.attributes.position
   for(let i=0;i<p.count;i+=3)tri(...[i,i+1,i+2].map(j=>[p.getX(j),p.getY(j),p.getZ(j)]),c)
 }
 save('Frame')
 const water=new T.PlaneGeometry(189,125,224,152).rotateX(-spin)
 const dye=[]
 for(let i=0;i<water.attributes.position.count;i++){
   const p=water.attributes.position,x=p.getX(i),z=p.getZ(i)
   const s=lake(x,z)
   const v=.45+.14*cos(.24*x-.52*z)+.13*sin(z*.21+x*.12)+.062*sin(z*3+x*.31)+rnd()*.09
   const c=mix(mix(0x186579,0x3dabb1,v),0x97debd,exp(-max(0,s)*.27))
   const reflection=1-.23*exp(-((z-2.1-.073*x)**2)/2.4)-.085*exp(-((s-2.6)**2)/1.6)
   dye.push(...shade(x<-78?mix(c,0x557e87,.56):c,reflection));p.setXYZ(i,x,.018*sin(z*8+x*.42),z)
 }
 water.setAttribute('color',new T.Float32BufferAttribute(dye,3));water.deleteAttribute('uv')
 parts.lakeWater=new T.Mesh(water,new T.MeshStandardMaterial({vertexColors:true,roughness:.52}))
 for(let i=0;i<1640;i++){
   const x=rnd()*99-46,z=rnd()*57-26,s=lake(x,z)
   if(s<1.7)continue
   const l=.085+rnd()**3*.86,w=.016+rnd()*.077
   quad([x-l,.065,z],[x-.1,.064,z+w],[x+l,.065,z+.04],[x+.16,.061,z-w],pick([0x79ced0,0xa4e5d2,0x409ba6,0x358b98,0xeff4cf]))
 }
 save('Glints')

 // Hip roofs curve down from the ridge and turn up at each corner.
 function house(x,z,w,d,h,tiers=1,a=0,y=level(x,z),rich=false){
   const roof=rich?roofInk:pick([0x344954,0x405766,0x304455,0x425360,0x536269])
   const at=(u,v,b)=>[x+u*cos(a)+b*sin(a),y+v,z+b*cos(a)-u*sin(a)]
   const block=(u,v,b,l,t,s,c)=>box(...at(u,v,b),l,t,s,c,a)
   block(0,-.33,0,w+.33,.94,d+.33,stone)
   for(let k=0;k<tiers;k++){
     const t=k*h
     block(0,t+h*.47,0,w,h*.93,d,rich?0xcd6735:pick([linen,0xf9f4da,0xf5dfbc]))
     block(0,t+h*.12,0,w+.1,.18,d+.1,dark)
     block(0,t+h*.8,0,w+.18,h*.16,d+.16,rich?brick:wood)
     for(let i=-1;i<=1;i++){
       block(.31*i*w,t+.48*h,d*.5,.205*w,(i?.37:.67)*h,.07,dark)
       if(rich){
         block(.31*i*w,t+.52*h,d*.5+.04,.155*w,h*.27,.045,gold)
         for(const sign of [-1,1])block((.31*i+.125*sign)*w,t+.48*h,d*.53,.105,.9*h,.11,brick)
       }
     }
     const r=w*.66,s=d*.69,b=t+.9*h
     for(const sign of [-1,1]){
       const row=(u,v,f)=>[-1,-.69,0,.69,1].map(i=>at(i*r*u,b+v+abs(i)**6*s*(rich?.245:.12),f*s*sign))
       const low=row(1,0,1),edge=row(1,.14,1),mid=row(.8,.27*s,.51),ridge=row(.57,.61*s,0)
       for(const [p,q,col] of [[low,edge,rich?gold:stone],[edge,mid,roof],[mid,ridge,roof]]){
         for(let i=0;i<4;i++){
           const A=[p[i],p[i+1],q[i+1],q[i]]
           quad(...(sign>0?A:A.reverse()),col)
         }
       }
       for(const j of [0,4]){
         const btm=at((j?1:-1)*r,0+b+.14,0)
         const Q=[btm,edge[j],mid[j],ridge[j]]
         quad(...(sign*(j?1:-1)>0?Q:Q.reverse()),roof)
         if(rich){
           stick(edge[j],mid[j],.06,stone)
           stick(mid[j],ridge[j],.065,stone)
         }
       }
       if(sign>0){
         for(let i=0;i<4;i++)stick(ridge[i],ridge[i+1],.087,rich?gold:0x708087)
         if(rich)for(const u of [-1,1])drum(...at(u*r*.73,t+.58*h,s*.85),.24,.2,.52,red)
       }
     }
     w*=.85;d*=.86
   }
 }
 function tower(x,z,r,h,n){
   let y=level(x,z)
   drum(x,y-.56,z,r*1.1,r*1.24,2,stone)
   for(let j=0;j<n;j++){
     drum(x,y+h*.5,z,r*.59,r*.65,h,brick)
     drum(x,y+h*.4,z,r*.69,r*.69,h*.33,linen)
     for(let i=0;i<8;i++)drum(x+.68*r*cos(i*PI*.25),y+h*.5,z+.68*r*sin(i*PI*.25),.085,.09,h,brick,4)
     const rim=(s,t,lift)=>ring(x,y+t*h,z,r*s,r*s,16).map(([a,b,c],i)=>[a,b+(i%2?0:lift),c])
     const e=rim(1,.82,.12*r),m=rim(.73,.92,.04*r)
     skin(rim(1,.73,.12*r),e,gold)
     skin(e,m,roofInk);skin(m,rim(.21,1.3,0),roofInk)
     y+=h;r*=.937
   }
   drum(x,y+h*.78,z,.045,.53,h*1.6,gold)
   for(let i=0;i<5;i++)drum(x,y+h*(.47+i*.21),z,.49-.07*i,.48-.07*i,.13,gold)
 }
 tower(-53,31,4,2.66,5);tower(50,21,2.56,2.26,7)
 for(const [x,z,w,d,h,n,a] of [[-40,-19,5,3,2.25,1,.14],[-35,-16,4,3,2,1,-.3],[-4,-17,4,3,2.4,2,0],[30,13,5,3,2.24,2,.07],[37,13,2.6,2,1.67,1,-.22],[-57,17,5,3,2.3,1,.18],[-15,-32,4,3,2,2,.23],[47,-19,4,3,2.1,2,-.42],[-65,-10,4,3,2,2,.32]])house(x,z,w,d,h,n,a,level(x,z),true)
 // Eastern wall, two gatehouses, lanes and the morning market.
 box(5,1.82,39,109,2.52,1.44,0x908678)
 box(5,3.12,39,109,.22,1.57,0x545e5f)
 for(let x=-49;x<60;x+=1.15)box(x,3.47,39.58,.64,.59,.37,0xa99d88)
 for(const x of [-42,-4,14,39]){
   box(x,2.7,39,8,3.5,4.3,0x857469)
   box(x,2.48,41.22,2.31,3,.17,0x45291e)
   house(x,39,6,3.3,2.15,2,0,4.3,true)
 }
 for(let i=0;i<3;i++){
   for(let x=-68;x<68;){
     const w=2+rnd()*2.5,z=[45.9,34,27][i]+rnd()*1.8-.9
     const busy=i===0?[-42,-4,39].some(g=>abs(g-x)<5):x>-33&&x<36&&i===2||[-42,-23,-6,10,23,40].some(g=>abs(g-x)<4)
     if(level(x,z)>.9&&level(x,z)<2.2&&!busy)house(x,z,w,2.2+rnd()*.74,1.45+rnd()*.62,rnd()<.23?2:1,.19*rnd()-.1)
     x+=w*1.31+.75+rnd()*1.7
   }
 }
 house(39,29,6,4.6,2.59,3,-.17,1.12,true)
 house(23,34,5,3.5,2.3,1,.05,1.12,true)
 house(10,33,4,3.5,2.1,1,-.07)
 for(const [x,z] of [[-23,27],[-6,33],[10,34],[23,35],[39,27]]){
    const dock=x===-23
    if(dock){
      box(x,.62,z-3,2,.44,11,wood)
      box(x,.62,z-8,8,.44,2,wood)
      for(let j=-3;j<4;j++)drum(x+j,0,z-7,.1,.13,2,dark)
    }
    for(let j=-1;j<=1;j++){
      const u=x+j*2.28,v=z+1.89+sin(j*2)
      box(u,1.49,v,1.57,.8,.93,wood)
      drum(u,2.3,v,.071,.08,2.5,dark)
      drum(u,3.4,v,.12,1.49,.66,pick([0xeb5d35,0xffc64e,0xcd442a,linen,0x4ba399]),12)
    }
 }
 for(let i=0;i<8;i++){
   const x=-28.4+i*2.35,z=23.4+i*.6
   if(level(x,z)>.65)house(x,z,1.58,1.37,1.33,1,-.31)
 }
 for(let i=0;i<6;i++)for(let j=0;j<3;j++){
   const x=-70+4.33*i,z=39+3.75*j
   if(level(x,z)<1.42){
     box(x,1.04,z,4.15,.46,3.55,pick([0xccca54,0xe3ba51,0x8cb743,0xe4d161]))
     for(let n=-2;n<=2;n++)box(x+n*.75,1.3,z,.2,.072,3.55,0xe3d583)
   }
 }
 save('City')

 const blossoms=[0xe56679,0xff98a4,0xffc5b9,0xf48694,0xffadab]
 function tree(x,z,h,bloom=false,y=level(x,z),willow=false){
   const dx=(rnd()-.5)*h*.35, Y=y+h*.62
   stick([x,y-.33,z],[x+dx,Y,z],h*.049,dark)
   const c=willow?0xacc951:pick(bloom?blossoms:boughs)
   for(let j=0;j<5;j++){
     const a=j*2.4,w=h*(.18+rnd()*.087)
     const u=x+dx+cos(a)*h*.22,v=z+sin(a)*h*.2,b=Y+h*(j*.079-.08)
     stick([x+dx*.55,Y-h*.3,z],[u,b,v],h*.023,dark,4)
     crowns.push([u,b,v,w,w*.91,w,shade(c,.73+j*.09)])
     crown(u,b,v,w*.68,w*.62,w*.68,shade(c,.73+j*.09))
     if(willow){
       for(let i=0;i<5;i++){
         const f=a+rnd()*3-1.5,xx=u+w*cos(f),zz=v+w*sin(f)
         const d=h*(.26+rnd()*.34)
         const p=[xx+.24*cos(f),b-d,zz+.24*sin(f)]
         for(const s of [-1,1])tri([xx-.031*s,b,zz],p,[xx+.031*s,b,zz],c)
       }
     }
     if(bloom)for(let i=0;i<4;i++){
       const f=rnd()*TAU
       const cl=pick(blossoms)
       const loc=[u+cos(f)*w*.9,b+w*(rnd()-.15),v+sin(f)*w*.93]
       crowns.push([...loc,w*.47,w*.39,w*.46,cl])
       stick([u,b,v],loc,.017,dark,3)
     }
   }
 }
 function arch(x,z,w,d,a=0){
   const at=(u,v,r)=>[x+u*cos(a)-r*sin(a),v,z+r*cos(a)+u*sin(a)]
   for(let j=-8;j<8;j++){
     const edge=j=>{
       const u=j/8,t=1+1.48*(1-u*u),bottom=2.12*sqrt(max(0,1-u*u*2))-.18
       return [[bottom,-1],[bottom,1],[t,1],[t,-1]].map(([v,r])=>at(u*w*.5,v,r*d*.5))
     }
     const p=edge(j),q=edge(j+1)
     for(let k=0;k<4;k++)quad(p[k],q[k],q[(k+1)%4],p[(k+1)%4],k===0?0x8c8d82:k===2?0xf0ce9b:stone)
     for(const k of [2,3]){
       const up=t=>[t[0],t[1]+.51,t[2]]
       stick(up(p[k]),up(q[k]),.069,linen)
       stick(p[k],q[k],.061,0xc5bb9f)
       if(k===2){
         const low=[p[1][0],p[1][1],p[1][2]+.012]
         stick(low,p[2],.014,0x777361,4)
         stick(p[1],q[1],.07,0x917e65)
       }
       if(j%2===0)stick(p[k],up(p[k]),.101,linen)
     }
   }
 }
 const su=x=>2.1+x*.073
 let edge=-49
 for(const x of [-36,-21,-5,10,24,40,56]){
   const end=x===56?56:x-4,mid=(end+edge)*.5
   box(mid,.145,su(mid),end-edge+.3,1.54,2.46,0x90a24f,-.073)
   box(mid,.935,su(mid),end-edge+.28,.08,1.28,0xf3c68a,-.073)
   for(let i=edge+.55;i<end-.25;i+=1.37){
     for(const sign of [-1,1]){
       crown(i,.26,su(i)+sign*1.15,.88,.58,.68,pick([stone,0x86935d,0x6c8c51]),5)
       if(rnd()<.57)tree(i,su(i)+sign*.93,1.7+1.45*rnd(),rnd()<.57,.9,rnd()<.35)
     }
   }
   if(x<56)arch(x,su(x),8,1.91,.073)
   edge=x+4
 }
 arch(stream(-12),-12,7,2.1)
 arch(42,15,7,1.84,.38)
 box(48,.18,17.46,6.8,1.56,2.28,0xb9ad65,-.38)
 for(let i=0;i<4;i++)tree(45.9+1.6*i,17+.64*i,2.5,i%2===0,1,i%2!==0)
 save('Bridges')
 for(let i=0;i<5300;i++){
   if(i===2650)save('Slopes')
   const x=rnd()*172-78,z=rnd()*101-62,y=level(x,z)
   if(y<1.35||z>37||abs(z-su(x))<1.6&&abs(x)<53||abs(x-56)<2.6&&abs(z-21)<3)continue
   const size=.52+rnd()**2*1.68
   const c=mix(pick([0x174f49,0x266557,0x32744b,0x467e48,0x578748,0x275745]),0x89b6a6,.7*sat((-z-19)/28)+.19*sat(y/14))
   crown(x,y+size*.29,z,size,size*(.77+rnd()*.94),size*.94,c,5)
 }
 save('Woods')
 for(let i=0;i<586;i++){
   const x=rnd()*134-67,z=rnd()*74-36,y=level(x,z),s=lake(x,z)
   if(y<.66||y>4.5||abs(z-su(x))<2&&abs(x)<51||z>25&&abs(x)<44||s<-7&&rnd()<.55)continue
   if(x>49&&x<70&&z>-1&&z<13)continue
   const bloom=rnd()<.36
   tree(x,z,1.5+2.88*rnd(),bloom,y,!bloom&&s>-2.5)
 }
 for(let i=0;i<46;i++){
   const x=-66+2.91*i,z=pick([36.8,41.92,47.4])+rnd()*.81
   if([-42,-4,39].some(g=>abs(g-x)<2.8))continue
   tree(x,z,2+rnd()*2,rnd()<.35)
 }
 for(const [x,z,h] of [[22,13,5],[26,15,4],[36,15,4.6],[40,13,3.5],[-8,-17,4],[-2,-14,4],[-11,31,4],[-29,23,4],[44,27,5]])tree(x,z,h,true)
 save('Orchards')
 // The walled city looks inland over parallel courtyards and a navigable canal.
 for(const x of [-42,-4,14,39]){
   const z=51+.036*x
   box(x,1.06,45,2,.17,9,0xefca8a)
   box(x,1.07,57,2,.17,9,0xefca8a)
   arch(x,z,6,1.94,spin)
 }
 for(let row=0;row<2;row++)for(let x=-50;x<66;x+=5.7+rnd()*2.25){
   const z=55+5*row+x*.025
   if([-42,-4,14,39].some(g=>abs(x-g)<3))continue
   house(x,z,3.1+rnd()*1.32,2.34,1.72,rnd()<.24?2:1)
   if(rnd()<.53)tree(x+2.8,z-1,2.5,rnd()<.38)
 }
 for(const x of [-36,5,29,52]){
   const z=51+x*.036
   box(x,.16,z,4.6,.35,1.12,wood)
   for(let i=-1;i<=1;i++)drum(x+.87*i,.61,z,.33,.36,.59,gold)
   traveller(x-1.65,.35,z,roofInk)
 }
 house(17,29,5.9,3.4,2.41,2,.04,1.04,true)
 for(const x of [-8,-5,-2,8,10,21,24]){
   box(x,1.42,36,1.95,.71,.73,wood)
   for(let j=-1;j<=1;j++)drum(x+.52*j,1.9,36,.22,.17,.29,pick([gold,red,0x76ad42]))
   traveller(x+.3,1.07,36.85,pick([red,roofInk,0x467f57]))
 }
 // Long Bridge, the monastery court and the garden by the south gate.
 box(-38,1.05,20,10,.42,1.66,stone)
 for(let j=0;j<8;j++)for(const v of [-1,1])drum(-42.62+j*1.3,.7,20+v*.66,.1,.16,1.98,stone)
 for(let j=0;j<3;j++)house(-62,12+4*j,7-j,2.6,2.66,1,0,level(-62,12+4*j)+.36,true)
 for(const x of [-68,-56])house(x,16,7,2,1.42,1,spin)
 for(const x of [-33,-26]){
   box(x,1.84,32,.25,1.6,7,linen)
   box(x,2.65,32,.45,.21,7.2,roofInk)
 }
 house(-29,32,3.33,2.3,2.2,1,0,1.08,true)
 tree(-31,34,3.55,true)
 // Tidal river. A broad pagoda, mooring piles, boat sheds and triangular river sails.
 tower(-76,-6,3.98,2.01,7)
 for(let i=0;i<3;i++){
   const z=16+i*6
   box(-80,.81,z,6.5,.38,2.7,wood)
   for(let k=-2;k<=2;k++)drum(-80+k,.56,z+1.21,.15,.17,2,dark)
   house(-75,z,3.18,2.02,1.75,1,spin)
 }
 for(let i=0;i<14;i++){
   const x=-86+sin(3*i)*3.3,z=-50+7.6*i
   const p=ring(x,.47,z,1.16,3.45,10)
   skin(ring(x,-.2,z,.87,2.68,10),p,dark,wood);cap(p,wood)
   drum(x,3,z,.085,.11,5.6,dark)
   for(const r of [-1,1])tri([x,5.8,z],[x+1.11*r,.8,z+1.78*r],[x-1.07*r,.8,z-1.78*r],i%3?linen:0xce7737)
   traveller(x,.47,z+2.04,brick)
 }
 // Longjing and the caves.
 tower(-55,-39,1.86,1.34,5)
 for(let i=0;i<9;i++){
   for(let j=0;j<11;j++){
     const x=-35.6+j*.84+.56*sin(i*.64),z=-33+i*.97
     crown(x,level(x,z)+.39,z,.69,.52,.38,i%2?0x60963a:0x8fb64a)
   }
 }
 for(const [x,z] of [[-51,-24],[-47,-19]]){
   const y=level(x,z)
   crown(x,y+.43,z,3,3,2.47,0x878d78)
   crown(x,y+.6,z+1.51,1.5,1.63,1.48,0x182f31)
 }
 // Pilgrimage road with three rows of pines on each side.
 for(let j=0;j<3;j++){
   const x=20,z=-29-j*4
   house(x,z,7-j,3,2.6,j===1?2:1,0,level(x,z)+.3,true)
 }
 for(const [x,z] of [[9,-37],[1,-44],[-12,-51],[13,-26],[-18,-3],[15,.8],[28,16]]){
   const y=max(.94,level(x,z))
   for(const u of [-1.34,1.34])for(const v of [-.93,.93])drum(x+u,y-.45,z+v,.135,.19,2.6,dark)
   house(x,z,3.14,2,1.94,z<-30?2:1,0,y,true)
 }
 for(let i=0;i<11;i++)for(const sign of [-1,1])for(let j=0;j<3;j++){
   const x=28+1.78*i,z=-27+i*.43+sign*(1.15+j*.83)
   const y=level(x,z)
   if(y<.45)continue
   drum(x,y+.78,z,.1,.17,2.42,dark)
   for(let q=0;q<3;q++)drum(x,y+1.7+q*.65,z,.031,.91-q*.14,1.55,0x23604b)
 }
 tower(29,-41,1.65,1.47,5)
 box(19,.78,10,9,.58,1.48,stone,-.26)
 for(let i=0;i<7;i++)tree(23.6+i*.78,11+rnd(),2.16,true)
 // Watergate, paddle wheel and the mill lane.
 house(55,9.5,4.88,3.1,2.35,1,.06,level(55,9.5))
 for(const [x,z] of [[58,12],[64,9],[68,10],[71,2],[58,0],[51,12]])house(x,z,3,2,1.72,1,rnd()-.5)
 for(const x of [53,57,63,68,71])tree(x,1.1,3.68,x%3===0,level(x,1.1),x%3!==0)
 for(const x of [56,60,63,66,69])traveller(x,1.11,7.76,pick([roofInk,red,gold]))
 box(62,1.08,7.91,11,.09,.93,0xcdac71)
 box(55,.62,7.17,7,.32,1.24,wood)
 for(const x of [57.88,60.23]){
   box(x,1.2,4.71,.4,3,3.4,stone)
   box(x,1.88,4.77,.32,1.1,3.12,wood)
 }
 arch(64,3.61,7,1.63,spin)
 for(let i=0;i<7;i++)drum(62+1.86*cos(i),.05,-12+1.43*sin(i),.22,.27,.19,gold)
 save('Sites')
 for(let i=0;i<14;i++){
   const a=i*TAU/14
   stick([0,0,0],[1.68*cos(a),1.68*sin(a),0],.073,wood)
   stick([1.66*cos(a),1.66*sin(a),-.39],[1.66*cos(a),1.66*sin(a),.39],.2,dark)
   for(const r of [-.28,.28])stick([1.67*cos(a),1.67*sin(a),r],[1.67*cos(a+TAU/14),1.67*sin(a+TAU/14),r],.094,wood)
 }
 save('Wheel')

 function traveller(x,y,z,c){
   drum(x,y+.31,z,.12,.19,.55,c)
   drum(x,y+.677,z,.122,.12,.2,0xe8ad79)
   drum(x,y+.84,z,.044,.298,.17,0xe8b85b)
 }
 traveller(0,0,0,red);traveller(-.46,0,.22,0x387997)
 save('Walk')
 for(let j=0;j<6;j++){
   const sail=j%2===0
   const hull=(l,w,y)=>ring(0,y,0,l,w,12).map(([x,v,z])=>[x,v+.29*(x/l)**4,z])
   const deck=hull(2.42,.72,.44)
   skin(hull(1.98,.54,-.09),deck,dark,wood);cap(deck,0xb17843)
   skin(deck,hull(2.42,.725,.52),gold)
   for(const d of [-1,1]){
     stick([1.5,.052,d*.6],[-3,.052,d*1.03],.028,0xd3eee0)
     stick([-1,.049,d*.86],[-4,.049,d*1.37],.021,0x98d8cb)
   }
   if(sail){
     drum(.23,2.31,0,.035,.07,4.28,dark)
     for(let k=0;k<6;k++){
       const p=(i,d)=>[.21+d*(1.33-i*.1)+sin(PI*i/6)*.3,.91+i*.52,d*.48]
       quad(p(k,-1),p(k,1),p(k+1,1),p(k+1,-1),linen)
       quad(p(k,-1),p(k+1,-1),p(k+1,1),p(k,1),linen)
       stick(p(k,-1),p(k,1),.028,wood)
     }
     box(-.21,4.29,0,.89,.225,.042,red)
   }else{
     for(let i=0;i<8;i++){
       const a=(i+.5)*PI/8
       box(.28,.47+.8*sin(a),.76*cos(a),2.34,.12,.325,roofInk,0)
     }
   }
   traveller(-1.44,.48,0,j%3?brick:roofInk)
   stick([-1.41,.95,0],[-2.73,.045,.84],.052,dark)
   save('Boat'+j)
 }
 for(let i=0;i<640;i++){
   const x=rnd()*79-39,z=su(x)+rnd()*12-5,y=rnd()**3*4+.073
   const r=.021+rnd()*.057
   const p=[x-r,y,z],q=[x+.5*r,y+r*.45,z+r*.75],s=[x+r,y,z-.61*r]
   tri(p,q,s,pick(blossoms));tri(s,q,p,linen)
 }
 save('Petals')
 // Crossed cutouts break up the canopy without exporting a mesh per leaf.
 function leaves(){
   const size=256,data=new Uint8Array(size*size*4)
   for(let k=0;k<94;k++){
     const a=TAU*rnd(),r=94*sqrt(rnd()),u=128+cos(a)*r,v=128+sin(a)*r
     for(let q=0;q<33;q++){
       const t=rnd()*TAU,b=22*sqrt(rnd()),x=Math.floor(u+b*cos(t)),y=Math.floor(v+b*sin(t))
       const s=3+rnd()*4,c=126+118*rnd()
       for(let i=-7;i<=7;i++)for(let j=-7;j<=7;j++){
         if(i*i+j*j+1.3*i*j*cos(t)>s*s*.57)continue
         const o=((y+j)*size+x+i)*4
         data[o]=data[o+1]=data[o+2]=c;data[o+3]=255
       }
     }
   }
   const tex=new T.DataTexture(data,size,size)
   tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true
   const uv=[]
   for(const [x,y,z,w,h,d,c] of crowns){
     const a=rnd()*PI
     for(let j=0;j<3;j++){
       const v=a+j*PI/3
       const pt=(i,k)=>[x+1.58*w*(cos(v)*i+.54*sin(v)*k),y+h*(.28+k*1.39),z+1.58*d*(sin(v)*i-.54*cos(v)*k)]
       const A=pt(-1,-1),B=pt(1,-1),C=pt(1,1),D=pt(-1,1)
       const lo=shade(c,.8),hi=shade(c,1.42)
       tri(A,B,C,lo,lo,hi);tri(A,C,D,lo,hi,hi)
       uv.push(0,0,1,0,1,1,0,0,1,1,0,1)
     }
   }
   save('Foliage')
   const mesh=parts.lakeFoliage
   mesh.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   mesh.material.map=tex
   mesh.material.side=T.DoubleSide
   mesh.material.alphaTest=.38
 }
 leaves()
 return parts
}
