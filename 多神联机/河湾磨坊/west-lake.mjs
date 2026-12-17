import {street} from './lake-life.mjs'
import {lamplight} from './lake-lamps.mjs'
import {sprigs} from './lake-sprigs.mjs'
import {valleyFog} from './lake-haze.mjs'
import {ridge,colourSlopes,canopySurface} from './lake-ridges.mjs'
import {finish,landscape} from './lake-finishes.mjs'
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
 const ground=landscape()
 let tiles=finish(parts,'lakeTilework',true),stones=finish(parts,'lakeAshlar',false)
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
   // Blend facets within each crown without smoothing the hard architectural edges.
   const v=new T.Vector3(),face=new T.Vector3(),normal=g.attributes.normal
   for(const [start,end,x,y,z,w,h,d] of canopies){
     for(let i=start;i<end;i++){
       v.set((positions[i*3]-x)/w,(positions[i*3+1]-y)/h+.38,(positions[i*3+2]-z)/d).normalize()
       v.multiplyScalar(.82).addScaledVector(face.fromBufferAttribute(normal,i),.18).normalize()
       normal.setXYZ(i,v.x,v.y,v.z)
     }
   }
   canopies.length=0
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
 const roofInk=0x34515a,stone=0xbab59c
 const spin=PI*.5
 const boughs=[0x407548,0x7fa83a,0x31714c,0x83aa45,0x51924b,0x94b442]
 const crowns=[],canopies=[]
 function crown(x,y,z,w,h,d,c,n=6){
   const start=positions.length/3
   if(y>1.6&&w>.65&&n===7)crowns.push([x,y,z,w,h,d,c,'pine'])
   if(w>.57)ground.shade(x+w*.43,z-w*.25,w*1.48,d*1.42,.235)
   const angle=rnd()*6
   const m=ring(x,y,z,w,d,n,angle),u=ring(x+w*.09,y+h*.63,z,w*.71,d*.7,n,angle+.41)
   for(const p of m)p[1]+=h*(rnd()-.6)*.37
   for(let i=0;i<n;i++){
     const j=(i+1)%n
     tri([x,y-h*.7,z],m[i],m[j],shade(c,.54))
     tri(u[i], [x-w*.12,y+h,z],u[j],shade(c,.94+.16*rnd()))
   }
   skin(m,u,shade(c,.74),c)
   canopies.push([start,positions.length/3,x,y,z,w,h,d])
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
   const creek=1.84-hypot(x-stream(z),max(0,z,-31-z))
   const island=(a,b,w,d)=>d*(sqrt(((x-a)/w)**2+((z-b)/d)**2)-1)
   const point=8*exp(-(((x+33)/7)**2+((z+14)/6)**2))
   const river=7.7-abs(x+86+1.45*sin(z*.13))-max(0,abs(z)-60)*4
   const sluice=x>44&&x<76?1.83-abs(z-4.6-1.36*sin(x*.26)):-50
   const canal=z>44&&z<60&&x>-46&&x<64?1.88-abs(z-51-.036*x):-50
   const pond=(u,v,r,b)=>b*(1-hypot((x-u)/r,(z-v)/b))
   return max(pond(62,-12,3.8,3.5),pond(13,-26,4,2.6),river,sluice,canal,creek,min(rim+bay-point,island(32,13,9.9,4.19)+bay*.19,island(-4,-17,5,4.1)))
 }
 const rawLevel=(x,z)=>{
   const s=lake(x,z),valley=sat((x-47)*.33)*sat((80-x)*.26)*sat((15-abs(z-4))*.28)
   const h=hill(x,z)*sat(-s*.21)*(1-.985*valley)
   if(s>0)return -min(1.8,s*.89)
   return min(1.07,-s*1.05)+h+ridge(x,z,h)+sat((-s-1)*.24)*sat(h*.49)*(.37*cos(x*.47+z*.29)+.23*sin(z*1.13-x))
 }
 // Cut a narrow shelf into the hillside beneath each hall and its side flights.
 const courts=[-29,-33,-37].map(z=>rawLevel(20,z)+.3)
 function level(x,z){
   const h=rawLevel(x,z)
   if(x<13||x>27||z< -41||z> -27)return h
   const side=abs(x-20)
   const j=min(2,Math.floor((-27-z)/4))
   const shelf=courts[j]-.22
   const stair=courts[0]+(courts[2]-courts[0])*sat((-29-z)/8)-.85
   const cut=min(shelf,side>3.55?stair:shelf)
   return h-max(0,h-cut)*sat(6.8-side)*sat(z+41)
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
 terrain.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 colourSlopes(terrain)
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
   const c=mix(mix(0x1e6775,0x46acac,v),0x9edfc3,exp(-max(0,s)*.27))
   const reach=2.6+1.6*sin(x*.72)+.75*cos(x*2.1+z*.41)+.49*sin(z*6.7)
   const tint=sat(1-max(0,s-.43)/max(.8,reach+2.3))*sat(s+.05)
   const bank=mix(c,0x235958,tint*(.43+.16*sin(z*4.75+x)))
   const reflection=1-.32*exp(-((z-2.1-.073*x)**2)/2.4)-.085*exp(-((s-2.6)**2)/1.6)
   dye.push(...shade(x<-78?mix(c,0x557e87,.56):bank,reflection));p.setXYZ(i,x,.018*sin(z*8+x*.42),z)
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

 // A narrow ridge for the timber halls, long gables for the shop houses.
 const lights=lamplight(parts,level)
 function house(x,z,w,d,h,tiers=1,a=0,y=level(x,z),rich=false){
   const roof=rich?roofInk:pick([0x435865,0x56717a,0x384c60,0x4f5e69,0x637175])
   const at=(u,v,b)=>[x+u*cos(a)+b*sin(a),y+v,z+b*cos(a)-u*sin(a)]
   const block=(u,v,b,l,t,s,c)=>box(...at(u,v,b),l,t,s,c,a)
   const style=Math.floor(abs(sin(x*73+z*61))*11)
   const shop=!rich&&z>31&&w>2.4&&style%3!==0
   const temple=rich&&z<0
   const post=rich?0xa13b22:0x623f2d
   const gild=rich?0xc99451:0x83908c
   ground.shade(x,z,w*.98,d*1.1,z===39?.16:.79)
   ground.shade(x+tiers*h*.32,z-.44*h,w*1.06,d,z===39?.08:.34)
   block(0,-.34,0,w+.27,.9,d+.32,0x837e6e)
   block(0,.105,0,w+.44,.12,d+.49,stone)
   if(rich||w>3.6)for(let i=0;i<2;i++)block(0,.08-i*.078,d*.5+.28+i*.22,w*.45+.2*i,.09,.4,stone)
   for(let k=0;k<tiers;k++){
     const t=k*h,sill=t+.14*h
     const wall=rich?(temple?0xe9b769:0xf4cd96):pick([linen,0xf9f4da,0xf5dfbc])
     block(0,t+h*.46,0,w,h*.88,d,wall)
     block(0,sill,0,w+.06,.12,d+.08,post)
     block(0,t+h*.81,0,w+.15,h*.17,d+.14,post)
     const edgeZ=d*.5
     for(let i=-1;i<=1;i++){
       const u=.31*i*w,door=i===0&&!k
       block(u,t+(door?.455:.525)*h,edgeZ+.02,.247*w,(door?.63:.42)*h,.075,0x352725)
       if(!door||rich){
         if(z!==39)lights.window(...at(u,t+.54*h,edgeZ+.19),min(.61,.115*w+.08),a)
         block(u,t+.538*h,edgeZ+.066,.208*w,h*.31,.035,rich?0xffbb58:0xc79860)
         for(const sign of [-1,1])block(u+sign*.045*w,t+h*.536,edgeZ+.097,.039,h*.35,.046,post)
         if(rich)block(u,t+.54*h,edgeZ+.108,.22*w,.048,.04,post)
       }
     }
     for(const s of [-1,1]){
       block(s*w*.493,t+.47*h,-edgeZ,.1,h*.77,.1,post)
       block(s*w*.505,t+.55*h,0,.057,h*.29,d*.54,dark)
       for(const r of [.155,.467]){
         const u=w*s*r
         block(u,t+.46*h,edgeZ+.115,rich?.139:.089,h*.8,.123,post)
         if(rich){
           block(u,t+.748*h,edgeZ+.19,.25,.23,.29,0x80452b)
           block(u,t+.812*h,edgeZ+.24,.46,.1,.42,0xda9554)
         }
       }
     }
     if(rich||shop){
       block(0,t+h*.69,edgeZ+.161,w*.24,h*.19,.12,0x203b39)
       for(let q=-1;q<=1;q++)block(q*.062*w,t+h*.69,edgeZ+.235,w*.028,.136,.024,gold)
     }
     if(k&&rich){
       block(0,t+.19,edgeZ+.27,w*1.17,.17,.58,wood)
       block(0,t+.69,edgeZ+.53,w*1.17,.086,.087,brick)
       for(let i=-5;i<=5;i++)block(i*w*.11,t+.43,edgeZ+.53,.065,.5,.066,brick)
     }
     if(k===0&&shop){
       const dye=[0xb94c2f,0x226963,0xd5933b,0x43556b][style%4]
       block(0,t+h*.65,edgeZ+.49,w*.93,.095,.79,dye)
       for(let i=-2;i<=2;i++)block(w*.184*i,t+h*.59,edgeZ+.88,w*.174,.25,.042,dye)
       block(.28*w,t+.37,edgeZ+.58,w*.41,.47,.42,wood)
     }
     const r=w*(rich?.669:.625),s=d*(rich?.714:.663),b=t+.88*h
     const width=rich?.52:style%3===0?.91:.71
     const lift=rich?.265:.105
     const slices=rich?[-1,-.84,-.62,0,.62,.84,1]:[-1,-.76,0,.76,1]
     const profile=rich?[[1,0,1],[.87,.1,.71],[.715,.285,.36],[width,.604,0]]:
       [[1,0,1],[.88,.159,.54],[width,.53,0]]
     for(const sign of [-1,1]){
       const rows=profile.map(([u,v,f])=>slices.map(i=>at(i*r*u,b+.108+s*(v+abs(i)**7*lift*(.32+.68*f)),f*s*sign)))
       const edge=rows[0],ridge=rows.at(-1)
       for(let i=0;i<slices.length-1;i++){
         const u=edge[i],v=edge[i+1],low=p=>[p[0],p[1]-.119,p[2]]
         const face=[low(u),low(v),v,u]
         quad(...(sign>0?face:face.reverse()),rich?0x986037:0x363e3f)
         if(sign>0)stick(ridge[i],ridge[i+1],rich?.097:.07,gild,4)
         for(let j=1;j<rows.length;j++){
           const p=rows[j-1],q=rows[j]
           const coord=(i,j)=>[slices[i]*r*.58,profile[j][2]*s*.49]
           const c=shade(roof,1.16-.21*j/rows.length+.065*cos(i*7+x))
           tiles.face([p[i],p[i+1],q[i+1],q[i]],[coord(i,j-1),coord(i+1,j-1),coord(i+1,j),coord(i,j)],[c,c,shade(c,.85),shade(c,.85)],sign<0)
         }
       }
       const end=sign<0?0:slices.length-1
       const front=rows.map(row=>row[end])
       const middle=profile.map(([u,v,f])=>at(sign*r*u,b+.108+s*(v+.32*lift),0))
       for(const side of [-1,1]){
         const rim=side===sign?front:profile.map(([u,v,f])=>at(sign*r*u,b+.108+s*(v+lift*(.32+.68*f)),f*s*side))
         for(let j=1;j<rows.length;j++){
           const c=shade(roof,.91)
           tiles.face([middle[j-1],rim[j-1],rim[j],middle[j]],[[0,j*.3],[profile[j-1][2]*s*.54,j*.3],[profile[j][2]*s*.54,(j+1)*.3],[0,(j+1)*.3]],[c,c,c,c],sign*side>0)
           if(rich||style%3)stick(rim[j-1],rim[j],rich?.056:.036,gild,4)
         }
       }
       if(rich){
         const e=ridge[end]
         stick(e,[e[0]+sign*.31*cos(a),e[1]+.31,e[2]-sign*.31*sin(a)],.09,gild)
         const p=at(sign*r*.63,t+.565*h,edgeZ+.43)
         drum(...p,.165,.17,.398,red)
         drum(p[0],p[1]-.25,p[2],.082,.045,.16,gold,5)
       }
     }
     w*=.85;d*=.86
   }
 }
 function tower(x,z,r,h,n){
   let y=level(x,z)
   const slender=x===50,grand=x===-76
   const tilt=PI/8
   const base=r
   ground.shade(x+.5,z,1.84*r,1.79*r,.83)
   if(z< -35){
     const foothold=ring(x,y-.58,z,1.17*r,1.17*r,9)
     const ledge=ring(x,y-2.17,z,1.47*r,1.53*r,9)
     for(const p of ledge)p[1]+=.62*sin(p[0]*3)
     skin(ring(x,y-10,z,2*r,1.87*r,9),ledge,0x445e52,0x727e6e)
     skin(ledge,foothold,0x627257,0x7d9957)
     const old=seed
     for(let i=0;i<8;i++){
       const a=.32+i*.35
       const u=x+1.33*r*cos(a),v=z+1.36*r*sin(a)
       if(level(u,v)<y-.5)crown(u,y-1.54-rnd()*.65,v,.95,.88,.89,pick([0x416544,0x597844,0x396957]),6)
     }
     seed=old
   }
   for(let i=0;i<3;i++)drum(x,y-.56+i*.41,z,r*(1.14-.075*i),r*(1.18-.075*i),i?.4:(z< -35?.46:2.4),i===1?0x7d7366:stone)
   y+=.47
   for(let j=0;j<n;j++){
     const top=j===n-1,core=slender?.51:.6
     const rim=(s,t,lift=0)=>ring(x,y+t*h,z,r*s,r*s,16,tilt).map(([a,b,c],i)=>
       [x+(a-x)*(i%2?.925:1),b+(i%2?0:lift*h),z+(c-z)*(i%2?.925:1)])
     const low=rim(core,.055),high=rim(core,.86)
     skin(low,high,slender?0xd6bfa0:0xc37b48,slender?0xb8a688:0x8c4126)
     skin(rim(core+.112,.015),rim(core+.112,.12),dark,brick)
     skin(rim(core+.112,.12),rim(core,.14),0xcf9b5d)
     for(let i=0;i<16;i+=2){
       const a=i*PI/8+tilt,b=a+tilt
       const post=(s,t,f)=>[x+r*s*cos(f),y+h*t,z+r*s*sin(f)]
       const u=core*.931
       box(...post(u,.409,b),r*.258,h*.45,.065,0x392a25,PI/2-b)
       lights.window(...post(u+.074,.41,b),r*.131+.13,PI/2-b)
       if(!slender)box(...post(u+.012,.41,b),r*.128,h*.34,.083,0xf6af4b,PI/2-b)
       stick(post(core,.06,a),post(core,.83,a),min(.097,r*.041),slender?wood:brick,5)
       if(!slender){
         stick(post(core+.105,.31,a),post(core+.105,.31,a+2*tilt),.046,brick,4)
         stick(post(core+.105,.09,a),post(core+.105,.33,a),.056,red,4)
       }
     }
     const e=rim(1,.72,.158),m=rim(.768,.806,.073),u=rim(top?.105:core*.81,top?1.47:1.069)
     skin(rim(1,.677,.158),e,wood,grand?stone:gold)
     skin(rim(.71,.61,.04),rim(1,.677,.158),dark,wood)
     for(let i=0;i<16;i++){
       const k=(i+1)%16
       if(x===-53&&e[i][0]<x+.08)lights.rim(e[i],e[k])
       const shadeA=shade(roofInk,1.31+.15*cos(i*PI/8)),shadeB=shade(shadeA,.78)
       for(const [p,q,v,t] of [[e,m,0,.3],[m,u,.3,top?1.35:.7]]){
         tiles.face([p[i],q[i],q[k],p[k]],[[0,v],[0,t],[r*.245,t],[r*.245,v]],[shadeA,shadeB,shadeB,shadeA])
       }
       if(i%2===0){
         const trim=grand?0x8d9b95:0xdfae66
         stick(e[i],m[i],.055,trim,4);stick(m[i],u[i],.047,trim,4)
         const [a,b,c]=e[i]
         drum(a,b-.124,c,.039,.074,.193,gold,5)
       }
     }
     if(top)cap(u,roofInk)
     y+=h;r*=slender?.892:grand?.966:.936
   }
   const size=base/4
   drum(x,y+h*.88,z,.04,.58*size,h*1.45,0xb57535)
   for(let i=0;i<6;i++)drum(x,y+h*(.46+i*.17),z,(.56-.07*i)*size,(.59-.07*i)*size,.13,gold)
   drum(x,y+h*1.59,z,.09,.165*size,.24,gold)
 }
 tower(-53,31,4,2.66,5);tower(50,21,2.56,2.26,7)
 for(const [x,z,w,d,h,n,a] of [[-40,-19,5,3,2.25,1,.14],[-35,-16,4,3,2,1,-.3],[-4,-17,4,3,2.4,2,0],[30,13,5,3,2.24,2,.07],[37,13,2.6,2,1.67,1,-.22],[-57,17,5,3,2.3,1,.18],[-15,-32,4,3,2,2,.23],[47,-19,4,3,2.1,2,-.42],[-65,-10,4,3,2,2,.32]])house(x,z,w,d,h,n,a,level(x,z),true)
 save('Hillside')
 const roofBook=tiles,wallBook=stones
 tiles=finish(parts,'lakeGateRoof',true);stones=finish(parts,'lakeGateStone',false)
 // Through gates, dressed masonry, shaded recessed doors and watch platforms.
 const gates=[-42,-4,14,39]
 function masonry(x,y,z,w,h,d){
   const c=rgb(0xa19d8e),l=shade(c,.71)
   box(x,y,z,w,h,d,c)
   for(const s of [-1,1]){
     const p=(i,j)=>[x+i*w*.5,y+j*h*.5,z+s*(d*.5+.012)]
     stones.face([p(-1,-1),p(1,-1),p(1,1),p(-1,1)],[[0,0],[w*.225,0],[w*.225,h*.47],[0,h*.47]],[l,l,c,c],s<0)
   }
   ground.shade(x,z,w*.87,d*1.48,z===39?.14:.58)
 }
 let wallStart=-49
 for(const x of [...gates,63.5]){
   const w=x-3.92-wallStart,mid=wallStart+w/2
   masonry(mid,1.82,39,w,2.52,1.44)
   box(mid,3.12,39,w,.22,1.57,0x545e5f)
   for(let u=wallStart+.48;u<x-4;u+=1.05)box(u,3.47,39.56,.62,.59,.41,0xb4aa95)
   wallStart=x+3.92
   if(x===63.5)break
   for(const s of [-1,1]){
     masonry(x+s*2.56,2.7,39,2.88,3.5,4.3)
     for(let j=0;j<8;j++)box(x+s*3.89,1.25+j*.396,41.12,.39,.36,.33,stone)
     box(x+s*1.06,2.25,39,.12,2.55,2.27,0x613328)
     box(x+s*1.28,2.17,41.19,.31,2.27,.24,0xc8bda3)
   }
   masonry(x,3.976,39,2.3,.96,4.3)
   box(x,4.46,39,8.25,.19,4.58,roofInk)
   box(x,3.53,41.27,3.24,.32,.36,wood)
   box(x,3.97,41.27,1.65,.55,.23,0x21403d)
   for(let i=-1;i<=1;i++)box(x+.41*i,3.98,41.42,.2,.29,.09,gold)
   const main=x===14
   house(x,39,main?6.38:5.6,3.19,main?2.54:2.14,main||x===-4?2:1,0,4.48,true)
   for(const s of [-1,1]){
     const u=x+s*3.47
     drum(u,5.94,40.88,.05,.069,3.3,wood,5)
     box(u+.39,7.22,40.88,.8,.48,.065,main?red:0x395d65)
   }
 }
 save('Gates')
 tiles.save();stones.save();tiles=roofBook;stones=wallBook
 for(let i=0;i<3;i++){
   for(let x=-68;x<68;){
     const w=2+rnd()*2.5,z=[45.45+.016*x,34,27][i]+rnd()*1.25-.625
     const busy=i===0?gates.some(g=>abs(g-x)<3.6):x>-33&&x<36&&i===2||[-42,-23,-6,10,23,40].some(g=>abs(g-x)<4)
     if(level(x,z)>.9&&level(x,z)<2.2&&!busy){
       const params=[x,z,w,2.2+rnd()*.74,1.45+rnd()*.62,rnd()<.23?2:1,.19*rnd()-.1]
       if(!(i===1&&((x>-12&&x<1)||(x>33&&x<45))||i===2&&x>=36&&x<44)) house(...params)
       else for(let k=0;k<=params[5];k++)rnd() // reserve the roof and wall colour draws
     }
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
      if(x===-6||x===39){rnd();continue}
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

 const fronds=[]
 const blossoms=[0xe56679,0xff98a4,0xffc5b9,0xf48694,0xffadab]
 function tree(x,z,h,bloom=false,y=level(x,z),willow=false){
   ground.shade(x+.24*h,z-.17*h,h*.65,h*.55,.52)
   const dx=(rnd()-.5)*h*.35, Y=y+h*.62
   stick([x,y-.33,z],[x+dx,Y,z],h*.049,dark)
   const c=willow?0xacc951:pick(bloom?blossoms:boughs)
   for(let j=0;j<5;j++){
     const a=j*2.4,w=h*(.18+rnd()*.087)
     const u=x+dx+cos(a)*h*.22,v=z+sin(a)*h*.2,b=Y+h*(j*.079-.08)
     stick([x+dx*.55,Y-h*.3,z],[u,b,v],h*.023,dark,4)
     crowns.push([u,b,v,w,w*.91,w,shade(c,.73+j*.09),'branch'])
     crown(u,b,v,w*.68,w*.62,w*.68,shade(c,.73+j*.09))
     if(willow){
       for(let i=0;i<5;i++){
         const f=a+rnd()*3-1.5,xx=u+w*cos(f),zz=v+w*sin(f)
         const d=h*(.26+rnd()*.34)
         fronds.push([u,b,v,w,d,f,c])
       }
     }
     if(bloom)for(let i=0;i<4;i++){
       const f=rnd()*TAU
       const cl=pick(blossoms)
       const loc=[u+cos(f)*w*.9,b+w*(rnd()-.15),v+sin(f)*w*.93]
       crowns.push([...loc,w*.47,w*.39,w*.46,cl,'bud'])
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
     quad(p[0],q[0],q[1],p[1],0x77796d)
     quad(p[2],q[2],q[3],p[3],0xd7c5a0)
     for(const side of [-1,1]){
       const k=side===1?1:0
       const face=[p[k],q[k],q[3-k],p[3-k]]
       const col=face.map(v=>mix(0x686e56,0xe5d5b7,v[1]*.92))
       stones.face(face,face.map(([u,v,r])=>[(u*cos(a)+r*sin(a))*.34,v*.72]),col,side<0)
       if(j>=-6&&j<6){
         const end=(pt,i,h)=>{
           const angle=i*PI/12
           return [pt[0]+sin(angle)*h*cos(a)-side*.038*sin(a),pt[1]+cos(angle)*h,pt[2]+sin(angle)*h*sin(a)+side*.038*cos(a)]
         }
         const b=end(p[k],j,0),c=end(q[k],j+1,0),r=end(q[k],j+1,.26),l=end(p[k],j,.26)
         const arch=[b,c,r,l]
         quad(...(side<0?arch.reverse():arch),shade(stone,.81+.13*cos(3*j)))
         stick(b,l,.014,0x5b584a,4)
         stick(l,r,.021,0x8c7d68,4)
       }
     }
     for(const k of [2,3]){
       const up=t=>[t[0],t[1]+.51,t[2]]
       stick(up(p[k]),up(q[k]),.069,linen)
       stick(p[k],q[k],.061,0xc5bb9f)
       if(k===2){
         const low=[p[1][0],p[1][1],p[1][2]+.012]
         stick(low,p[2],.014,0x777361,4)
         stick(p[1],q[1],.07,0x917e65)
       }
       if(j%2===0){
         const [u,v,r]=up(p[k])
         stick(p[k],up(p[k]),.081,stone)
         drum(u,v+.028,r,.094,.121,.09,linen,6)
         drum(u,v+.132,r,.035,.083,.132,0xd2c8af,6)
       }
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
   if(x<56){
     arch(x,su(x),8,1.91,.073)
     for(const s of [-1,1]){
       const u=x+2*s,v=su(u)+.955
       drum(u,2.8,v,.123,.123,.29,0xb44822,6)
       drum(u,3.015,v,.039,.19,.14,roofInk,6)
     }
   }
   edge=x+4
 }
 arch(stream(-12),-12,7,2.1)
 arch(42,15,7,1.84,.38)
 box(48,.18,17.46,6.8,1.56,2.28,0xb9ad65,-.38)
 for(let i=0;i<4;i++)tree(45.9+1.6*i,17+.64*i,2.5,i%2===0,1,i%2!==0)
 for(const x of [-36,-21,-5,10,24,40])for(const s of [-1,1]){
   const u=x+4.31*s,z=su(u)+.61
   drum(u,1.33,z,.055,.082,.81,dark)
   drum(u,1.91,z,.164,.164,.38,0xe9ad54,6)
   drum(u,2.18,z,.032,.281,.19,roofInk,6)
 }
 save('Bridges')
 const bankSeed=seed
 for(let i=-48;i<51;i+=.39){
   if([-36,-21,-5,10,24,40].some(x=>abs(x-i)<4.08))continue
   for(const sign of [-1,1]){
     const x=i+.15*rnd(),z=su(x)+sign*(1.21+.075*rnd())
     const w=.22+.23*rnd()
     crown(x,.59,z,w,.19+.21*rnd(),.25,pick([0x95896b,0x7b825c,0x797c65,0x60734d]),5)
     for(let q=0;q<8;q++){
       const a=TAU*rnd(),dx=.17*cos(a),dz=.13*sin(a),b=x+.41*rnd(),h=.08+.27*rnd()
       const A=[b-.032,.79,z-.05*sign],B=[b+.038,.79,z-.05*sign],C=[b+dx,.82+h,z+dz]
       const tint=pick([0x91ab47,0xb5be57,0x688937,0x6c933c])
       tri(A,B,C,0x4c732f,tint,0xb8c962);tri(B,A,C,tint,0x536c33,0xa9c04c)
     }
   }
 }
 seed=bankSeed
 save('Banks')
 const approach=(x,z)=>abs(x+53)<3.28&&z>32&&z<42.3||abs(x-50)<3.3&&z>21&&z<31||abs(x+76)<3.3&&z>-6&&z<5
 for(let i=0;i<5300;i++){
   if(i===2650)save('Slopes')
   const x=rnd()*172-78,z=rnd()*101-62,y=level(x,z)
   if(y<1.35||z>37||abs(z-su(x))<1.6&&abs(x)<53||abs(x-56)<2.6&&abs(z-21)<3)continue
   const size=.66+rnd()**1.54*1.63
   const c=mix(pick([0x174f49,0x266557,0x32744b,0x467e48,0x578748,0x275745]),0x89b6a6,.7*sat((-z-19)/28)+.19*sat(y/14))
   const ht=size*(.47+rnd()*.51)
   if(approach(x,z)||abs(x+53)<4.24&&abs(z-31)<4.1||abs(x-50)<2.7&&abs(z-21)<2.7||
      abs(x+62)<4.1&&abs(z-16)<6||abs(x-20)<5&&abs(z+33)<5||abs(x+76)<4.1&&abs(z+6)<4.5)continue
   const s=seed
   const mist=sat((y-3)/22)
   const pine=mix(c,0x88b6a7,.18*mist)
   const dx=level(x-.53,z)-level(x+.53,z),dz=level(x,z-.53)-level(x,z+.53)
   const grade=hypot(dx,dz)
   if(y>3&&grade>1.28&&i%3!==0){
     // Jointed outcrops leave gaps of bare cliff between groves.
     if(i%5===0){
       const r=size*.82,rock=mix(0x566963,0x97aaa3,.28+mist*.5)
       for(let k=0;k<2;k++){
         const u=x+r*k,v=z+k*.14*r,h=level(u,v),a=r*(1-.37*k)
         const rim=ring(u,h-.28*a,v,a*1.38,a*.64,7,x)
         const top=ring(u-.2*a,h+.42*a,v-.26*a,a*.98,a*.45,7,x)
         for(const p of top)p[1]+=.28*(p[0]-u)+.16*a*sin(7*p[0])
         skin(ring(u,h-a*1.43,v-.45*a,a*.82,a*.52,7,x),rim,shade(rock,.67),rock)
         skin(rim,top,rock,shade(rock,1.18))
         cap(top,mix(rock,0x89a46e,.38))
       }
     }
   }else if(y>2.2&&i%5===0){
     // Crooked trunks bend downslope, then turn back up into the light.
     const a=grade>.4?Math.atan2(dz,dx):x+z
     const p=[x+.48*size*cos(a),y+.78*size,z+.48*size*sin(a)]
     const q=[p[0]+.17*size*sin(a),p[1]+size*.97,p[2]-.17*size*cos(a)]
     stick([x,y-size*.72,z],p,.102*size,0x493f32,4)
     stick(p,q,.064*size,0x544635,4)
     for(let k=0;k<3;k++){
       const r=size*(.81-.13*k),b=a+2.41*k
       const tip=[q[0]+r*cos(b),p[1]+size*(.28+.31*k),q[2]+r*sin(b)]
       stick([p[0],tip[1]-.29*size,p[2]],tip,.044*size,0x504632,4)
       crown(...tip,r,r*.43,r*.82,shade(pine,.81+.15*k),6)
     }
     crown(q[0],q[1]+.11*size,q[2],size*.63,size*.34,size*.52,pine,6)
   }else if(i%4===0){
     // Small staggered tiers leave slope and ridge visible between pines.
     const lean=.21*sin(x+z)
     for(let k=0;k<3;k++){
       const radius=size*(.71-k*.146)
       const t=y+ht*(.16+.55*k)
       const rim=ring(x+k*lean,t,z,radius,radius*.93,6,x)
       const high=ring(x+(k+.81)*lean,t+ht*.89,z,radius*.086,radius*.09,6,x)
       skin(rim,high,shade(pine,.74+.11*k),shade(pine,1.48))
     }
   }else{
     crown(x,y+size*.32,z,size,ht,size*.94,pine,7)
     if(i%3===0)crown(x+.68*size,y+ht*.66,z+.33*size,size*.69,ht*.68,size*.63,shade(pine,1.22),6)
   }
   seed=s
 }
 save('Woods')
 for(let i=0;i<586;i++){
   const x=rnd()*134-67,z=rnd()*74-36,y=level(x,z),s=lake(x,z)
   if(y<.66||y>4.5||abs(z-su(x))<2&&abs(x)<51||z>25&&abs(x)<44||s<-7&&rnd()<.55)continue
   if(x>49&&x<70&&z>-1&&z<13||approach(x,z)||abs(x-20)<5&&abs(z+33)<6.4)continue
   const bloom=rnd()<.36
   tree(x,z,1.5+2.88*rnd(),bloom,y,!bloom&&s>-2.5)
 }
 for(let i=0;i<46;i++){
   const x=-66+2.91*i,z=pick([36.8,41.92,47.4])+rnd()*.81
   if(gates.some(g=>abs(g-x)<2.75)||approach(x,z))continue
   tree(x,z,2+rnd()*2,rnd()<.35)
 }
 for(const [x,z,h] of [[22,13,5],[26,15,4],[36,15,4.6],[40,13,3.5],[-8,-17,4],[-2,-14,4],[-11,31,4],[-29,23,4],[44,27,5]])tree(x,z,h,true)
 save('Orchards')
 // A continuous quayside. Break the coping for the stairs opposite each pier.
 const landings=[-36,5,29,52]
 const canal=x=>51+x*.036
 for(const sign of [-1,1]){
   for(let i=-45;i<63;i++){
     const x=i+.5,z=canal(x)+sign*2.04
     const step=landings.some(u=>abs(x-u)<1.1)&&sign<0
     if(step){
       for(let j=0;j<4;j++)box(x,.91-j*.216,z+j*.34,1,.24,.49,stone,-.036)
     }else{
       box(x,.368,z,1.02,1.33,.61,0x77776a,-.036)
       box(x,1.051,z,1.017,.154,.78,shade(stone,.87+.19*cos(i*6.8)),-.036)
     }
     if(i%3===0&&!step&&!gates.some(g=>abs(x-g)<1.6)){
       drum(x,1.28,z,.096,.13,.49,0x867564,5)
       if(i%9===0)drum(x,1.57,z,.16,.15,.18,stone,5)
     }
   }
 }
 for(const x of gates){
   const z=canal(x)
   for(const [a,b] of [[30.4, z-2.65],[z+2.65,62.9]]){
     for(let i=0;i<Math.ceil((b-a)/.7);i++){
       const v=a+.35+i*.7
       box(x,1.068,v,2.22,.077,.692,shade(0xd6bf9c,.93+.067*cos(i*8)))
     }
     for(const s of [-1,1])box(x+s*1.15,1.105,(a+b)/2,.095,.082,b-a,0xb49978)
   }
   arch(x,z,6,1.94,spin)
 }
 for(let row=0;row<2;row++)for(let x=-50;x<66;x+=5.7+rnd()*2.25){
   const z=56.62+4.74*row+x*.025+.42*cos(x*230)
   if(gates.some(g=>abs(x-g)<3.25))continue
   house(x,z,3.1+rnd()*1.32,2.34,1.72,rnd()<.24?2:1,row?.04*cos(x):PI+.061*sin(x))
   if(rnd()<.53)tree(x+2.8,z-1,2.5,rnd()<.38)
 }
 save('Quays')
 // Low limewashed compound walls, side sheds, boats, wood piles and dyeing yards.
 const resumeSeed=seed
 for(let i=0;i<2;i++){
   for(let x=-48;x<64;x+=3.4){
     if(gates.some(g=>abs(x-g)<3))continue
     const z=i?58.9+x*.025:43.74+.12*cos(x)
     if(rnd()<.64){
       box(x,1.56,z,3.31,.93,.176,0xe9dbba)
       box(x,2.07,z,3.45,.146,.31,roofInk)
       if(rnd()<.6)box(x+1.48,1.63,z,.19,1.16,.29,stone)
     }
     if(rnd()<.51)tree(x+.92,z-.52,1.91+rnd()*1.92,rnd()<.21)
     else{
       for(let k=-1;k<=1;k++)drum(x+k*.49,1.29,z-.48,.16,.22,.46,pick([wood,0x705443,0x345858]))
     }
   }
 }
 for(const x of [-43,-32,-25,-13,-8,2,10,19,25,35,47,55,61]){
   const z=canal(x)
   const sign=x%2===0?-1:1
   if(!landings.some(k=>abs(x-k)<3.4)){
     const v=z+sign*1.04
     const rail=ring(x,.43,v,1.81,.52,10).map(([a,y,b])=>[a,y+.24*((a-x)/1.81)**4,b])
     skin(ring(x,-.15,v,1.55,.39,10),rail,dark,wood);cap(rail,0x925831)
     const hood=(u,r)=>Array.from({length:9},(_,i)=>[x+u,.43+r*sin(i*PI/8),v+r*cos(i*PI/8)])
     const p=hood(-.73,.515),q=hood(.56,.515)
     for(let j=0;j<8;j++)quad(p[j],q[j],q[j+1],p[j+1],0x405151)
     for(const a of [-.73,-.09,.56]){
       const line=hood(a,.54)
       for(let j=0;j<8;j++)stick(line[j],line[j+1],.028,0xe0b17b,4)
     }
     stick([x+1.09,.67,v],[x+2.19,.07,v+.61],.043,wood,4)
   }
   if(!gates.some(u=>abs(u-x)<2.8)){
     tree(x, z-2.62,2.5+rnd(),false,1.07,true)
     traveller(x+.68,1.09,z-2.73,brick)
   }
 }
 // Extra blocks at the outer edges of the city.
 for(const [x,z] of [[-58,56],[-55,61],[70,44],[76,48],[69,55],[81,51],[75,59]]){
   const y=level(x,z)
   if(y>1.53)continue
   house(x,z,4.8,3,2.04,1,.13,y)
   for(let i=0;i<5;i++)tree(x+3.2*cos(i*1.62),z+2.5*sin(i*1.62),2.18+rnd()*2,i===3)
 }
 // A lakeside promenade under willows with stone steps and a landing.
 for(let i=-20;i<=22;i++){
   const x=1.82*i
   let z=19
   while(z<32&&lake(x,z)>-.86)z+=.18
   if(z<21||abs(x+23)<2||abs(x-17)<3||abs(x+29)<3)continue
   if(i%2===0)tree(x,z,2.9+rnd()*1.7,i%6===0,level(x,z),i%6!==0)
   for(let j=0;j<4;j++){
     const a=x+rnd()*1.6,b=z-rnd()*1.09
     crown(a,max(0,level(a,b))+.08,b,.55,.33,.52,pick([0x747e5e,stone,0x829450]),5)
   }
 }
 for(const x of [-17,-10,3,12,28,35]){
   let z=18
   while(z<32&&lake(x,z)>-.8)z+=.15
   for(let k=0;k<9;k++)box(x,.64+.036*k,z-3.15+k*.42,1.68,.29,.404,shade(wood,.95+.13*sin(k)))
   for(const d of [-1,1])for(const j of [0,1])drum(x+d*.78,.45,z-3.14+j*2.13,.092,.118,1.56,dark)
   traveller(x,.865,z-2.64,red)
 }
 seed=resumeSeed
 save('Lanes')
 for(const x of [-36,5,29,52]){
   const z=51+x*.036
   box(x,.16,z,4.6,.35,1.12,wood)
   for(let i=-1;i<=1;i++)drum(x+.87*i,.61,z,.33,.36,.59,gold)
   traveller(x-1.65,.35,z,roofInk)
 }
 house(17,29,5.9,3.4,2.41,2,.04,1.04,true)
 for(const x of [-8,-5,-2,8,10,21,24]){
   if(x<0){rnd();rnd();rnd();rnd();continue}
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
 for(const [i,[x,z,scale]] of [[-86,-47,1],[-82,-41,.7],[-89,-27,.86],[-85,-22,.93],[-90,-3,1.08],[-87,9,.75],[-83,16,.7],[-85,24,.76],[-82,28,.68],[-90,36,1.1],[-87,49,.81],[-82,54,.62]].entries()){
   const at=(u,y,v)=>[x+u*scale,y*scale,z+v*scale]
   const p=ring(x,.51*scale,z,1.21*scale,3.45*scale,12).map(([x,y,u])=>[x,y+.26*((u-z)/(scale*3.45))**4,u])
   skin(ring(x,-.23,z,.87*scale,2.68*scale,12),p,dark,wood);cap(p,0xb47842)
   for(let j=0;j<12;j++)stick(p[j],p[(j+1)%12],.063,dark,4)
   if(i>=6&&i<=8||i===1){
     for(let j=0;j<3;j++)for(const s of [-1,1])box(...at(.41*s,.86,j*.92-1),.71*scale,.6*scale,.82*scale,j===1?0xbf8944:0x926333)
   }else{
     stick(at(0,.42,0),at(0,6.54,0),.094,dark)
     const sail=(u,k)=>at(.73*u+.59*sin(k*.52),1.23+k*.797,u*(1.89-.145*k))
     for(let j=0;j<6;j++){
       const q=[sail(-1,j),sail(1,j),sail(1,j+1),sail(-1,j+1)]
       const cloth=i%3===0?0xc66031:linen
       quad(...q,cloth);quad(...q.reverse(),cloth)
       stick(sail(-1,j),sail(1,j),.041,wood,4)
     }
     stick(at(0,6.25,0),at(0,.75,-2.96),.026,wood,3)
     box(...at(.33,6.32,0),.76*scale,.3*scale,.067,red)
   }
   traveller(x,.55*scale,z+2.05*scale,brick)
 }
 // Narrow planted strips follow the lower slopes beyond the gates.
 for(const [cx,cz] of [[-68,46],[-59,52],[-66,56],[76,39],[85,45],[85,55]]){
   for(let i=-4;i<=4;i++){
     const strip=(j,s)=>{
       const x=cx+j,z=cz+.95*i+.52*cos(j*.44+cx)+s
       return [x,level(x,z)+.19,z]
     }
     for(let j=-5;j<5;j++){
       const a=strip(j,.37),b=strip(j+1,.37),c=strip(j+1,-.37),d=strip(j,-.37)
       quad(a,b,c,d,shade(cx<0?0xa8b74a:0xbfaa46,1+.17*cos(i*4+cx)))
       stick(strip(j,0),strip(j+1,0),.121,i%3?0x91ab39:0xecc962,4)
     }
   }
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
 // A stone landing at the water gate, sheltered by windswept pines.
 const groveSeed=seed
 for(let i=0;i<9;i++)box(20,courts[0]-.14-.199*i,-26.85+.23*i,3.62+.15*i,.3,.28,stone)
 for(const s of [-1,1]){
   for(let k=0;k<3;k++){
     const u=20+s*(2.12+k*.14),v=-26.89+.86*k,b=courts[0]-.72*k
     drum(u,b-.49,v,.16,.21,2.15,stone,6)
     drum(u,b+.69,v,.26,.26,.31,gold,6)
     drum(u,b+.94,v,.04,.42,.23,roofInk,6)
   }
   for(let k=0;k<7;k++){
     const u=20+s*(5.54+.58*rnd()),v=-28.7-1.48*k+.53*s,b=level(u,v)
     const r=.85+rnd()*.52
     crown(u,b+.16,v,r,.7*r,r*.93,pick([0x82983e,0x407342,0x306148]),6)
     if(k%2===(s>0?1:0))continue
     const limb=[u+s*.31,b+1.69*r,v+.28]
     stick([u,b-.65,v],limb,.13,dark)
     for(let i=0;i<4;i++){
       const tip=[u+s*cos(i*2.32)*r,b+r*(1.81+.42*i),v+.55*sin(i*2.32)]
       stick(limb,tip,.086,dark,4)
       crown(...tip,r*(1.09-i*.11),r*.46,r*.77,shade(0x256749,.8+i*.22),6)
     }
   }
 }
 seed=groveSeed
 // Stone flights flank the halls. Tie every landing back into its terrace.
 for(const side of [-1,1]){
   const x=20+side*4.48
   for(let j=0;j<3;j++){
     const y=courts[j],z=-29-4*j
     box(20+side*3.64,y-.23,z,3.05,.51,1.06,stone)
     for(const s of [-1,1]){
       const u=x+s*.47
       drum(u,y+.32,z,.091,.12,.66,stone,5)
       drum(u,y+.76,z,.144,.138,.31,0xe7a454,6)
       drum(u,y+.99,z,.036,.29,.2,roofInk,6)
     }
     if(j===2)continue
     const rise=courts[j+1]-y
     const n=Math.ceil(rise/.29)
     for(let i=0;i<n;i++){
       const t=(i+1)/n,b=y+t*rise,v=z-.5-3*(i+.5)/n
       box(x,b-1.6,v,1.24,3.2,3/n+.014,0x867e6b)
       box(x,b,v,1.28,.095,3/n+.044,stone)
     }
     for(const s of [-1,1]){
       const u=x+s*.59
       stick([u,y+.45,z-.42],[u,y+rise+.45,z-3.45],.055,red,4)
       for(let k=0;k<=6;k++)drum(u,y+rise*k/6+.16,z-.42-k*.505,.059,.072,.65,dark,4)
     }
   }
 }
 // Pilgrimage road with three rows of pines on each side.
 for(let j=0;j<3;j++){
   const x=20,z=-29-j*4
   const y=courts[j]
   const base=min(level(x-3,z+2),level(x,z+2),level(x+3,z+2),y-1)
   masonry(x,(y+base)/2-.35,z,7.45-j,y-base+.61,3.91)
   box(x,y-.06,z,7.68-j,.17,4.06,stone)
   for(const s of [-1,1])for(let k=0;k<5;k++){
     const u=x+s*((7-j)/2-.44*k)
     drum(u,y+.29,z+1.92,.068,.091,.58,stone,4)
     if(k<4)box(u-s*.22,y+.49,z+1.92,.48,.083,.091,linen)
   }
   house(x,z,7-j,3,2.6,j===1?2:1,0,y,true)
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
 // A timber landing, tied to the island by its bank-side row of piles.
 for(let j=-10;j<=10;j++){
   const x=19+j*.429,z=10+j*.112
   box(x,.78,z,.419,.24,1.51,j%2?wood:0x85532d,-.26)
   if(j%4===2||j%4===-2)for(const s of [-1,1]){
     drum(x-.18*s,.49,z+.69*s,.094,.11,1.47,dark,5)
     drum(x-.18*s,1.21,z+.69*s,.105,.105,.08,stone,5)
   }
 }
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
 // Terraced tower approaches, low balustrades and a stair following the slope.
 for(const [x,z,r] of [[-53,31,4],[50,21,2.56],[-76,-6,3.98]]){
   const y=level(x,z)
   const base=r*1.16
   for(let i=0;i<8;i++){
     const a=i*PI/4
     const p=(a,h)=>[x+base*.95*cos(a),y+h,z+base*.95*sin(a)]
     if(i!==1&&i!==2){
       stick(p(a,.83),p(a+PI/4,.83),.073,linen,5)
       stick(p(a,.56),p(a+PI/4,.56),.094,stone,5)
     }
     stick(p(a,.34),p(a,.97),.12,stone)
     const [u,v,w]=p(a,1)
     drum(u,v,w,.07,.163,.21,linen,6)
   }
   const top=y+.47
   const ramp=i=>z+base*.86+i*.295
   const end=level(x,ramp(18))
   for(let i=0;i<19;i++){
     const t=i/18,v=top*(1-t)+end*t,u=ramp(i)
     const b=min(v-.21,level(x,u)-.66)
     box(x,(v+b)/2,u,2.1,v-b,.312,i%2===0?0xc3b7a0:0xacaa99)
     for(const sign of [-1,1]){
       box(x+sign*1.14,v,u,.216,.28,.317,0x887e6d)
       if(i%3===0)drum(x+sign*1.14,v+.23,u,.095,.11,.54,stone,5)
     }
   }
   for(const s of [-1,1]){
     stick([x+s*1.14,top+.51,ramp(0)],[x+s*1.14,end+.51,ramp(18)],.076,linen)
     for(let i=0;i<4;i++){
       const u=x+s*(2.58+i*.77),v=z+base+1.23-.71*i
       const h=level(u,v)
       crown(u,h+.29,v,.91,.86,.74,0x747864,6)
       crown(u+.51,h+.73,v,.71,.55,.77,i%2===0?0x55854d:0x7c9a50,6)
     }
   }
 }
 // Sluice lintels, paddles, grain stores and an open-sided shed over the flume.
 for(let i=0;i<9;i++)box(58.9,1.68,3.39+i*.344,2.87,.108,.32,shade(wood,1+i%2*.19))
 for(const x of [57.88,60.23]){
   for(const z of [3.46,5.97])box(x,2.64,z,.186,2.24,.18,dark)
   box(x,3.55,4.72,.24,.21,3.18,brick)
 }
 for(let i=-6;i<=6;i++){
   const t=i*.27
   box(59.05+t,4.43-.51*abs(t),4.71,.296,.15,3.95,i%2===0?0x415763:0x344c55)
 }
 box(59.05,4.56,4.71,.16,.21,4.22,stone)
 for(const z of [5.93,6.52])box(56.54,2.82,z,3.54,.36,.116,wood)
 box(56.54,2.72,6.22,3.5,.09,.52,0x88bfc0)
 for(let i=0;i<9;i++){
   const x=60.6+i*.56
   drum(x,1.44,10,.234,.244,.69,wood)
   drum(x,1.78,10,.226,.247,.08,gold)
 }
 // Pier with an awning, belaying posts, laden baskets and waiting passengers.
 for(let j=-8;j<=8;j++)box(-23+j*.467,.867,19,.433,.1,1.95,shade(wood,.85+.21*(j%2)))
 for(let j=-3;j<=3;j++){
   drum(-23+j*1.21,.53,18.24,.105,.13,1.59,dark)
   drum(-23+j*1.21,1.24,18.24,.13,.13,.16,stone)
 }
 for(const x of [-26.72,-25.35])for(const z of [18.38,19.76])box(x,1.91,z,.12,2,.12,dark)
 for(let i=-6;i<=6;i++)box(-26.03+i*.132,2.6+.22*cos(i*.26),19,.146,.101,2.24,i%3?0xc38849:0xdeac65)
 for(let i=0;i<7;i++){
   drum(-22.2+i*.39,1.124,18.96,.189,.158,.38,0xd28f46)
   drum(-22.2+i*.39,1.324,18.96,.16,.185,.067,0xf0c264)
 }
 for(let j=0;j<2;j++)traveller(-20.6+j*.65,.919,19.59,j?brick:roofInk)
 save('Approaches')
 // Low banks of stone, reed blades and pads break the regular sand band.
 const shoreSeed=seed
 for(let k=0;k<520;k++){
   const a=k*TAU/520
   let lo=.47,hi=1.24
   for(let j=0;j<9;j++){
     const f=.5*(lo+hi)
     if(lake(3+49*f*cos(a),2+27.4*f*sin(a))>0)lo=f
     else hi=f
   }
   const x=3+49*hi*cos(a),z=2+27.4*hi*sin(a)
   if(sin(a*14)+.54*cos(a*31)<-.27||abs(z-su(x))<1.75||abs(x+23)<1.5)continue
   const r=.16+rnd()*.48
   crown(x,.033,z,r*1.48,r*.84,r,pick([0x797965,0x9a997c,0x778973,0x607b66]),5)
   if(rnd()<.64)for(let j=0;j<6;j++){
     const angle=rnd()*TAU,l=.25+rnd()*.51
     const u=x+.43*cos(a)+.4*cos(angle),v=z+.43*sin(a)+.4*sin(angle)
     const v0=max(.01,level(u,v)-.18)
     const p=[u-.052,v0,v],q=[u+.052,v0,v+.046],tip=[u+.22*cos(angle),v0+l,v+.22*sin(angle)]
     tri(p,tip,q,0x486745,0xd2d774,0x91ac48);tri(q,tip,p,0x65833e,0xd0d669,0x598242)
   }
 }
 for(const [u,v] of [[25,17],[33,17],[19,9],[-29,-12],[-34,17],[-12,-21],[-3,-21],[11,-23],[32,-15],[41,10],[-22,4]]){
   for(let j=0;j<52;j++){
     const a=j*2.39996,r=3.9*sqrt(rnd()),x=u+cos(a)*r,z=v+sin(a)*r*.5
     if(lake(x,z)<.11||abs(z-su(x))<1.4)continue
     const w=.096+.21*rnd(),y=.046+.046*rnd()
     const pad=ring(x,y,z,w,w*.83,7,a)
     cap(pad,pick([0x528346,0x93b652,0x678e44,0x5a995c]))
     if(j%9===0){
       drum(x,.151,z,.152,.037,.19,0xf78886,6)
       drum(x,.259,z,.048,.129,.081,0xffd2ad,6)
     }
   }
 }
 seed=shoreSeed
 save('Reeds')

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
 traveller(0,0,0,0xaa4928)
 save('Pilgrim')
 traveller(0,0,0,0x3e7373)
 save('Companion')
 for(let j=0;j<6;j++){
   const sail=j%2===0
   const hull=(l,w,y)=>ring(0,y,0,l,w,12).map(([x,v,z])=>[x,v+.29*(x/l)**4,z])
   const deck=hull(2.42,.72,.44)
   skin(hull(1.98,.54,-.09),deck,dark,wood);cap(deck,0xb17843)
   skin(deck,hull(2.42,.725,.52),gold)
   // Small bow curls travel with the hull.
   for(const d of [-1,1])for(let i=0;i<9;i++){
     const pt=t=>[1.8-3.6*t,.071,d*(.49+.5*t+.12*sin(PI*t))]
     stick(pt(i/9),pt((i+.92)/9),.017+.017*sin(PI*i/9),0xc7e3cd,4)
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
   drum(1.58,.79,0,.029,.049,.66,dark)
   drum(1.58,1.06,0,.146,.149,.29,red,6)
   traveller(-1.44,.48,0,j%3?brick:roofInk)
   stick([-1.41,.95,0],[-2.73,.045,.84],.052,dark)
   save('Boat'+j)
   // A broken fan at the stern, separate from hull pitch and heave.
   for(const d of [-1,1])for(let row=0;row<4;row++){
     for(let k=0;k<16;k++){
       if((k+row*3+j)%7===0)continue
       const point=t=>[-.56*row-1.48*t,.006*row,d*(.41+.22*row+.76*t-.43*t*t)]
       stick(point(k/16),point((k+.84)/16),(.012+.023*sin(k*PI/16))*(1-.12*row),
         [0xd8efda,0xadddca,0x8fcbbd,0x72b6af][row],3)
     }
   }
   save('Wake'+j)
 }
 for(let i=0;i<640;i++){
   const x=rnd()*79-39,z=su(x)+rnd()*12-5,y=rnd()**3*4+.073
   const r=.021+rnd()*.057
   const p=[x-r,y,z],q=[x+.5*r,y+r*.45,z+r*.75],s=[x+r,y,z-.61*r]
   tri(p,q,s,pick(blossoms));tri(s,q,p,linen)
 }
 save('Petals')
 // Short overlapping fans around each branch. Their radial normals avoid
 // the dark intersecting planes of camera-facing cutouts at grazing angles.
 // Willow sprays share one double-sided mesh. Only the causeway needs
 // individual lanceolate leaves at the near-water boat camera.
 for(const [x,y,z,w,d,a,c] of fronds){
   const near=abs(z-su(x))<2.6&&abs(x)<31
   const n=near?8:4
   const at=t=>{
     const r=w*(.51+.69*sin(t*2.15))+.06*sin(t*5+a)
     return [x+r*cos(a)+.087*t,y+w*.42-d*t*t,z+r*sin(a)]
   }
   let p=at(0)
   for(let i=1;i<=n;i++){
     const t=i/n,q=at(t),r=.018*(1-.57*t)
     const s=p=>[p[0]+r,p[1],p[2]+r*.51]
     quad(p,q,s(q),s(p),0x778c36)
     const k=a+(i%2===0?1:-1)*1.21
     const leaf=near?.19:.27
     const end=[q[0]+cos(k)*leaf,q[1]-leaf*1.19,q[2]+sin(k)*leaf]
     const m=[(q[0]+end[0])*.5,q[1]-leaf*.3,(q[2]+end[2])*.5]
     const side=t=>[m[0]+.041*t*sin(k),m[1],m[2]+.042*t*cos(k)]
     const tone=mix(c,0x537e3a,t*.69)
     tri(q,side(1),end,shade(tone,1.45),tone,tone)
     tri(end,side(-1),q,tone,tone,shade(tone,1.28))
     p=q
   }
 }
 save('Willows')
 parts.lakeWillows.material.side=T.DoubleSide
 sprigs(parts,crowns)
 const leafNormals=[]
 for(const [x,y,z,w,h,d,c,kind] of crowns){
   const angle=rnd()*TAU
   const blossom=kind==='bud'
   const nearBank=kind!=='pine'&&abs(z-su(x))<2.4
   const count=nearBank?1:blossom?2:kind==='branch'?8:3
   for(let j=0;j<count;j++){
     const a=angle+j*2.4
     const t=blossom?.12:.48+rnd()*.29
     const u=cos(a),v=sin(a),b=blossom?.04:.08+.53*(1-t*t)+.25*rnd()
     const size=blossom?.92:kind==='pine'?.28+rnd()*.16:.35+rnd()*.16
     const pt=(s,r,k)=>[x+w*(u*(t+r*size)-v*s*size),y+h*(b+size*k),z+d*(v*(t+r*size)+u*s*size)]
     const color=shade(c,.93+.32*rnd())
     const edge=mix(color,blossom?0xffedd9:0xc0d972,blossom?.28:.082)
     const hub=pt(0,-.61,-.11)
     const nodes=[pt(-.86,.11,.13),pt(-.22,.69,.31),pt(.45,.75,.16),pt(.89,-.04,.27)]
     for(let k=0;k<3;k++){
       tri(hub,nodes[k+1],nodes[k],shade(color,.76),k===1?color:edge,edge)
       for(let l=0;l<3;l++)leafNormals.push(.44*u,.9,.44*v)
     }
   }
 }
 save('Foliage')
 const foliage=parts.lakeFoliage
 foliage.geometry.setAttribute('normal',new T.Float32BufferAttribute(leafNormals,3).setUsage(T.StaticDrawUsage))
 foliage.geometry.normalizeNormals()
 foliage.material.side=T.FrontSide
 street({box,drum,stick,save,lights})
 for(const [name,mesh] of Object.entries(parts)){
   if(/^lake(Family|Pals|Child|Waiter|Friends|Guests|Toast|Pluck|Player)/.test(name))mesh.material=new T.MeshBasicMaterial({vertexColors:true})
 }
 lights.finish()
 valleyFog(parts)
 canopySurface(parts)
 tiles.save();stones.save();ground.apply(parts.lakeRelief)
 return parts
}
