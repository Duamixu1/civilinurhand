import {buildKitchen} from './kitchen-art.mjs'
import {tofuArt} from './tofu-art.mjs'
import {handcraftArt} from './handcraft-art.mjs'
import {buildWorks} from './works-art.mjs'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {routes} from './market.js'
import {southBank} from './south.mjs'
import {westLake} from './west-lake.mjs'
export function models(rig=false,walkingVisitors=false){
 let seed=711, parts={}, pieces=[]
 const r=()=> (seed=seed*16807%2147483647)/2147483647, pick=a=>a[Math.floor(r()*a.length)]
 const {sin,cos,PI}=Math, V=(...a)=>new T.Vector3(...a)
 const wood=0x914c2e,dark=0x502f29,gold=0xe7a54e,tile=0x2d464b,cream=0xffebc2,red=0xc43b24,ink=0x232531
 const rocks=[0x79918a,0x6c7972,0x95a498,0x5b726b], greens=[0x437547,0x77a244,0x98b552,0xc3c65c]
 function put(g,c,x,y,z,rx=0,ry=0,rz=0){
   if(g.index)g=g.toNonIndexed()
   g.deleteAttribute('uv');g.clearGroups()
   g.rotateX(rx).rotateZ(rz).rotateY(ry).translate(x,y,z)
   if(c===null){pieces.push(g);return}
   const n=g.attributes.normal, colors=new Float32Array(n.count*3), col=new T.Color(c)
   for(let i=0;i<n.count;i++){
     let f=.79+.15*n.getY(i)-.14*n.getX(i)+.08*n.getZ(i)
     colors[i*3]=col.r*f;colors[i*3+1]=col.g*f;colors[i*3+2]=col.b*f
   }
   g.setAttribute('color',new T.BufferAttribute(colors,3));pieces.push(g)
 }
 function save(name){
   const geo=mergeGeometries(pieces); pieces=[]
   parts[name]=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.93}))
 }
 const box=(x,y,z,w,h,d,c,...rot)=>put(new T.BoxGeometry(w,h,d),c,x,y,z,...rot)
 const lump=(x,y,z,w,h,d,c,l=0)=>put(new T.DodecahedronGeometry(1,l).scale(w,h,d),c,x,y,z,0,r()*6)
 const cyl=(x,y,z,a,b,h,c,n=12,...rot)=>put(new T.CylinderGeometry(a,b,h,n),c,x,y,z,...rot)
 function rod(a,b,size,c,n=6){
   const A=V(...a),B=V(...b),D=B.clone().sub(A)
   const g=new T.CylinderGeometry(size,size,D.length(),n)
   g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),D.normalize()))
   put(g,c,...A.lerp(B,.5).toArray())
 }
 for(const [y,h,w,d,c] of [[-4.8,1,68,43,dark],[-4.1,.42,69,44,gold],[-3.15,1.6,70,45,0x703f2d],[-2.2,.4,69.8,44.8,0xd59e64],[-1.8,.52,69.4,44.4,0x3eaaa1]]){
   put(new RoundedBoxGeometry(w+36,h,d+34,1,.36),c,18,y,17)
 }
 // The little river cuts into both banks. Each chipped edge is traced twice.
 const bank=z=>6.4+.95*sin(z*.31)+.4*cos(z*.7)
 // Continuous colour across the river, with darker pools under the crossings.
 const surface=new T.PlaneGeometry(13.8,43.8,46,108).rotateX(-PI/2)
 const pos=surface.attributes.position, pigments=[]
 for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),z=pos.getZ(i)
   const d=Math.abs(x)/bank(z)
   const ripple=sin(8*z+.9*sin(x*1.3))*.05+.04*r()
   const c=new T.Color(0x146577).lerp(new T.Color(0x48a8a1),.5+.33*sin(z*.4+x*.35)+ripple)
   c.lerp(new T.Color(0xa4ddba),Math.max(0,Math.min(.95,(d-.45)*1.48+ripple)))
   c.multiplyScalar(1.05-.57*Math.exp(-((z+9)**2)/8)-.27*Math.exp(-((x-5)**2+z*z)/9))
   pigments.push(c.r,c.g,c.b);pos.setY(i,-1.46+.013*sin(z*11+x))
 }
 surface.setAttribute('color',new T.Float32BufferAttribute(pigments,3))
 surface.deleteAttribute('uv')
 pieces.push(surface.toNonIndexed())
 for(let i=0;i<40;i++){
   const a=r()*6.28
   lump(5.5+cos(a)*r()*2,-1.381,sin(a)*r()*1.8,.06+r()*.28,.06,.07,0xe6f4ce)
 }
 for(let s of [-1,1]){
   const edge=s<0?-34:70
   const shape=new T.Shape();shape.moveTo(edge,-21.5);shape.lineTo(edge,21.5)
   for(let i=-21;i<=21;i++)shape.lineTo(s*bank(i),-i)
   shape.closePath()
   const land=new T.ExtrudeGeometry(shape,{depth:1.45,bevelThickness:.22,bevelSize:.22,bevelSegments:1})
   put(land,0x94ad59,0,-1.66,0,-PI/2)
   for(let i=-21;i<=21;i+=.9){
     const x=bank(i)
     lump(s*x,-.95,i,1.1+r(),.5+r()*.65,1.3,pick(rocks))
     if(Math.abs(i-10)>3)lump(s*x,.04,i,.5+r(),r()*.7,.75,pick(greens))
   }
   for(let i=0;i<12;i++){
     const x=i*2.9
     const h=4+r()*5+(s>0?10:8)*Math.abs(sin(i*.48+s*.92))
     const crag=new T.SphereGeometry(1,14,15).scale(4.65,h,3.1)
     const v=crag.attributes.position
     for(let k=0;k<v.count;k++){
       const u=v.getY(k)/h
       const a=v.getX(k),b=v.getZ(k)
       v.setX(k,a*(1-.26*u)+sin(5*u+i)*.96+u*sin(7*i)*1.35)
       v.setY(k,v.getY(k)+.49*sin(2*a+u+i)+.41*cos(a+b))
       v.setZ(k,b+.46*sin(3*a+u)+.25*sin(4*a+9*u))
     }
     crag.computeVertexNormals()
     put(crag,pick([0x75a59e,0x9abcac,0x5e9089,0x81b0a1]),s*x,0,-19.4)
     if(h>12)for(let k=1;k<4;k++){
       const X=s*x+sin(k*8+i)*1.85,Y=h*(.62+.057*k),Z=-17.4
       rod([X,Y-1.5,Z],[X+.25,Y+.48,Z],.065,0x425c50)
       lump(X+.24,Y+.54,Z,1.13,.43,.79,0x376962)
       lump(X-.25,Y+.86,Z,.76,.34,.65,0x558578)
     }
   }
 }
 function tree(x,z,h,palette){
   const y=h*.63
   if(palette===peach){
     const base=[x+(x<0?1:-1)*1.35,y*.58,z]
     rod([x,.1,z],base,h*.045,dark)
     for(let j=0;j<8;j++){
       const a=j*2.4, b=y*(.85+.11*(j%4)), reach=.31*h
       const fork=[base[0]+cos(a)*reach*.66,b-1.1,base[2]+sin(a)*reach*.55]
       rod(base,fork,h*.016,dark)
       for(let s of [-1,1]){
         const p=fork[0]+cos(a+s*.75)*reach*.54,q=fork[2]+sin(a+s*.75)*reach*.54
         const top=b+.7+r()*1.6
         rod(fork,[p,top,q],.09,dark)
         lump(p,top,q,1.65,1,1.46,pick(palette))
         for(let i=0;i<13;i++){
           const theta=i*2.4,R=1.75*r(),X=p+cos(theta)*R,Z=q+sin(theta)*R,Y=top+.98-R*.39+r()*.65
           lump(X,Y,Z,.38+r()*.52,.37+r()*.27,.56,pick([0xffc6aa,0xffd9c9,0xffe7ca,0xfd9889,0xffb4ab]))
         }
       }
     }
     return
   }
   rod([x,0,z],[x+.4,y,z],.052*h,dark)
   for(let j=0;j<6;j++){
     const a=j*2.4,p=x+cos(a)*h*.22,q=z+sin(a)*h*.2,b=y+h*(j%3)*.11
     rod([x+.2,y*.5,z],[p,b,q],h*.023,wood)
     lump(p,b,q,h*.23,h*.19,h*.23,palette[j%palette.length])
     lump(p-.4,b+h*.11,q+.4,h*.18,h*.14,h*.17,pick(palette))
   }
 }
 const peach=[0xf29581,0xffb799,0xf78577,0xffd4ae],pine=[0x224e49,0x226354,0x357766,0x438354]
 for(let i=0;i<23;i++)tree(-32+i*2.9,-14-r()*3,4+r()*6,i%4?pine:greens)
 for(const p of [[-29,2,14,peach],[-14,-4,9,greens],[30,-3,14,peach],[30,16,4,pine],[-30,15,7,greens],[-9,-13,9,peach],[9,-13,8,greens],[32,17,4,greens]])tree(...p)
 for(let i=0;i<450;i++){
   const x=(r()-.5)*66,z=-14+35*r()
   if(x>21&&Math.abs(z-6)<2.4)continue
   if(x>11&&x<27&&z>-12&&z<2)continue
   if(Math.abs(x)<8||Math.abs(z-10)<2||Math.abs(Math.abs(x)-11)<2)continue
   lump(x,.12,z,.25+r()*.65,.18+r()*.55,.34+r()*.56,pick(greens))
   if(i%3===0)lump(x,.75,z,.23,.28,.25,pick([cream,0xffbb39,0xf38151]))
 }
 // Rice paddies, stakes, scattered flowers along the cut edge
 for(let s of [-1,1]){
   for(let j=0;j<2;j++){
     const bed=pieces
     if(s>0)pieces=[]
     const x=s*(15+j*9)
     box(x,.12,16.5,8.9,.23,6.5,0x607c44)
     box(x,.27,16.5,8.35,.11,5.9,0x779b64)
     for(let i=0;i<11;i++)for(let k=0;k<8;k++) {
       const a=x-3.75+i*.72+r()*.15,b=13.86+k*.726+r()*.18
       const top=1.41+r()*.39+.15*cos(a*.69+b*.54)
       const c=pick([0xe3ab31,0xffde67,0xf3c853,0xffde6f])
       for(const d of [-1,1])cyl(a+d*.12,.79,b,.04,.149,1.07,pick([0xa9b73f,0xc0be39,0xe9bc33]),4,.19*d,0,-.47*d)
       rod([a,.4,b],[a+.21,top,b],.055,0x9a9f39,4)
       rod([a+.2,top,b],[a+.49,top-.07,b],.105,c,4)
       rod([a+.49,top-.07,b],[a+.65,top-.36,b],.088,c,4)
     }
     if(s>0){save("prosperField"+j);pieces=bed}
   }
   for(let i=0;i<19;i++){
     const x=s*(6.5+i)
     box(x,.09,10+r()*.2,1.12,.2,3.6+r()*.6,pick([0xe8bd7a,0xe2af67,0xf0c586]),0,.04*r())
     box(s*10,.075,9-i,3.1+r()*.4,.17,1.2,0xdcb573)
     if(i<8)box(s*19,.08,9-i,3.3,.18,1.1,0xe9be80)
   }
   for(let i=0;i<7;i++)box(s*(5+i*.59),.22,10,.58,.35,4.7,i%2?wood:0xb36a41)
   for(let z of [7.9,12.1]){
     cyl(s*5.25,-.1,z,.34,.39,3.2,dark);cyl(s*5.25,1.22,z,.38,.38,.29,gold)
   }
 }
 for(let i=-9;i<=9;i++){
   const y=2.6*(1-i*i/81)
   box(i,y-.29,-9,1.1,1,3.6,0xabb5a5,0,0,-i*.057)
   for(let z of [-10.7,-7.3]){
     if(i%3===0)box(i,y+.76,z,.38,1.42,.38,0xdfd4bb)
     box(i,y+1.06,z,1.12,.24,.29,0xccbda4,0,0,-i*.057)
   }
 }
 save('land')
 function hut(x,z,w,d,h,open){
   box(x,.14,z,w,.32,d,0x985632)
   box(x,h*.5,z-d/2,w,h,.28,cream)
   for(let s of [-1,1]){
     box(x+s*w*.49,h*.5,z,.28,h,d,cream)
     for(let b of [-1,1])box(x+s*w*.47,h*.5,z+b*d*.49,.52,h,.52,dark)
     box(x+s*w*.38,h*.46,z+d/2,w*.21,h*.9,.3,wood)
     for(let j=-2;j<=2;j++)box(x+s*w*.38+j*w*.038,h*.65,z+d/2+.18,w*.024,h*.32,.09,0xffcf70)
     for(let j=0;j<3;j++){
       const slope=s*(.68-j*.18), k=d/2+1.5
       const y=h+k*[.56,.265,.073][j],q=z+s*k*(j+.5)/3
       box(x,y,q,w+2.4,.45,k*.45,tile,slope)
       for(let i=-w/2-1;i<=w/2+1;i+=.54)
         cyl(x+i,y+.17,q,.115,.115,k*.443,0x526662,6,slope+PI/2)
     }
     // Upturned ridge caps
     rod([x+s*(w/2-.5),h+d*.37+1,z],[x+s*(w/2+1.7),h+d*.37+1.7,z],.28,tile)
   }
   box(x,h-.6,z+d/2,w+.65,1,.67,dark)
   box(x,h+d*.37+.8,z,w+2,.56,.63,tile)
   for(let k of [-1,1]){
     let a=x+k*w*.32,b=z+d/2+1
     cyl(a,h-2,b,.64,.64,1.45,red,10)
     for(let u of [-1,1])cyl(a,h-2+.74*u,b,.53,.53,.17,gold)
     cyl(a,h-3,b,.07,.15,.6,red)
   }
   if(!open)box(x,h*.45,z+d/2-.1,w*.56,h*.9,.2,0x502f24)
 }
 hut(19,-5,15,12,9,true);hut(-21,-1,11,9,6.7,false)
 for(let i=0;i<18;i++)box(19,.308,-10.65+i*.65,14.2,.04,.623,pick([0xb67242,0xa45c33,0xc68050]))
 for(let x of [13,17,21,25])box(x,4,-10.7,.33,8,.43,dark)
 for(let x of [15,19,23]){
   box(x,4.5,-10.49,3.34,3.95,.23,0xffcf82)
   for(let k=-3;k<=3;k++)box(x+k*.51,4.5,-10.28,.08,4,.22,wood)
   for(let y of [2.5,3.2,5.6,6.5])box(x,y,-10.27,3.6,.13,.22,dark)
 }
 for(let x of [13.4,14.9,23,24.8]){
   cyl(x,1.42,-7,.85,.79,2.13,0xb2713b,15)
   for(let y of [.62,2.17])cyl(x,y,-7,.88,.88,.14,dark)
   cyl(x,2.54,-7,.9,.9,.13,0xe5b567)
 }
 hut(-28,-9,7,6,8,false)
 for(let i=0;i<8;i++)lump(-25+r()*7,.92,4+r()*2,.95,1.1,.82,pick([0xf1cc8e,0xd3a566,0xf4d797]))
 for(let i=0;i<5;i++){
   let x=24+i*.64
   cyl(x,5,2,.23,.23,3.6,0x30646a);box(x,5,2,.65,3.5,.14,0x305c66)
 }
 for(let i=0;i<16;i++) {
   let x=-24+i*.86
   cyl(x,1.1,13,.08,.08,2.2,wood)
 }
 box(-17.5,1.6,13,13.2,.16,.16,wood)
 save('village')
 for(let i=0;i<18;i++){
   const a=i*PI/9
   box(4*cos(a),4*sin(a),0,.95,.3,2.3,wood,0,0,a)
   for(let z of [-.85,.85]){
     box(3.85*cos(a),3.85*sin(a),z,.46,1.46,.35,0x743b24,0,0,a)
     if(!(i%2))box(1.95*cos(a),1.95*sin(a),z,4,.26,.32,0xb56833,0,0,a)
   }
 }
 cyl(0,0,0,.62,.62,3.45,dark,12,PI/2);save('wheel')
 for(let i=0;i<115;i++)lump((r()-.5)*9,-1.39,-19+r()*38,.13+r()*.52,.016,.025+r()*.074,pick([0xfff7cd,0x92e3cf,0x459c9c]))
 save('water')
 for(let i=0;i<38;i++){
   const a=r()*PI*2
   lump(cos(a)*r()*1.3,r()*.65,sin(a)*r()*1.32,.06+r()*.11,.11,.09,0xe7fcf3)
 }
 save('spray')
 for(let i=0;i<8;i++)lump((r()-.5)*3,0,r()*2,.16,.028,.095,pick(peach))
 save('petals')
 box(0,0,0,1.11,.35,4.55,0xdf9354)
 for(let s of [-1,1])cyl(0,.18,s*1.85,.08,.08,.05,dark)
 save('board')
 cyl(0,.4,0,.43,.43,.33,red);save('knot')
 function basket(x,y,z){
   cyl(x,y,z,.75,.52,1.21,0xc18035)
   for(let k=0;k<4;k++)cyl(x,y-.43+k*.32,z,.59+.06*k,.59+.06*k,.065,0x825029)
   for(let k=0;k<30;k++){
     let a=r()*6.28,b=r()*.68
     lump(x+cos(a)*b,y+.62+.2*(.65-b),z+sin(a)*b,.11,.1,.11,pick([cream,gold,0xd28f38]))
   }
   box(x,y+.22,z+.69,.46,.87,.12,red)
 }
 basket(0,0,0);save('bag')
 // Preserve the baked web meshes. PICO actors rotate about local neck and shoulder pivots.
 function joint(name,start,x,y,z){
   if(!rig)return
   const chunk=pieces.splice(start)
   const geo=mergeGeometries(chunk).translate(-x,-y,-z)
   parts[name]=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.93}))
 }
 const skin=0xf1ab76
 function head(h,hat){
   lump(0,h,0,.78,.78,.74,skin,1)
   lump(0,h+.36,-.1,.84,.62,.78,ink,1)
   if(hat){
     cyl(0,h+.85,0,.14,1.34,.69,0xf5b854,19,0,0,.1)
     cyl(0,h+.54,0,1.34,1.32,.07,0xbd712e,19,0,0,.1)
   }else{
     lump(.14,h+.99,0,.35,.32,.36,ink,1)
     cyl(0,h+.38,0,.84,.84,.25,0x50788b,15)
     lump(0,h-.43,.51,.38,.32,.17,0x57514d,1)
     for(let j of [-1,1])lump(j*.17,h-.19,.71,.23,.1,.1,ink)
   }
   for(let j of [-1,1]){
     lump(j*.7,h-.02,0,.16,.2,.12,skin)
     box(j*.3,h+.19,.68,.26,.055,.06,ink,0,.21*j,.12*j)
     lump(j*.42,h-.11,.60,.14,.068,.07,0xda6d51)
   }
   lump(0,h-.103,.735,.11,.108,.12,0xe78b59)
   box(.02,h-.271,.683,.19,.04,.048,0x963c32)
 }
 for(let i=0;i<2;i++){
   const c=i?0x21566a:0xc74024
   cyl(0,2,0,.64,.8,1.86,c,12)
   cyl(0,1.76,0,.77,.81,.22,ink)
   box(-.03,2.52,.626,.16,1.08,.08,cream,0,0,-.69)
   box(.19,2.71,.64,.14,.63,.08,cream,0,0,.73)
   for(let j of [-1,1]){
     const shoulder=pieces.length
     rod([j*.5,2.59,0],[j*.89,2.04,.49],.29,c)
     const handY=i?2.88:2.34
     rod([j*.89,2.04,.49],[j*.54,handY,.88],.21,c)
     lump(j*.54,handY,.9,.21,.22,.25,skin,1)
     if(!i)joint('folkArm0'+(j<0?'L':'R'),shoulder,j*.5,2.59,0)
     if(i)rod([j*.86,2.15,.56],[j*.81,2.31,.64],.23,cream)
   }
   if(i)rod([-.97,2.88,.9],[.97,2.88,.9],.09,wood,12)
   const neck=pieces.length
   head(3.32,!i)
   if(!i)joint('folkHead0',neck,0,2.79,0)
   save(i?'master':'porter')
 }
 for(let j of [-1,1]){
   cyl(j*.34,.76,j*.15,.32,.19,1.27,ink)
   lump(j*.34,.15,j*.15+.1,.26,.19,.45,dark)
 }
 save('boots')
 // Rod runs from the eccentric to the middle of the miller's crossbar.
 rod([0,0,0],[0,0,2.92],.083,wood,12)
 cyl(0,0,0,.16,.16,.21,gold)
 cyl(0,-.084,2.92,.117,.117,.36,dark)
 save('link')
 for(let j of [-1,1]){
   cyl(0,-.65,0,.19,.15,1.01,skin)
   cyl(0,-.35+.11*j,0,.31,.27,.76-.25*j,0x344953)
   lump(0,-1.11,.12,.24,.17,.41,ink)
   save(j===1?'legA':'legB')
 }
 rod([0,2.83,-2.65],[0,2.83,2.65],.081,0x693824)
 for(let j of [-1,1]){
   basket(0,1.04,j*2.24)
   for(let s of [-1,1])rod([s*.72,1.56,j*2.24],[0,2.85,j*2.24],.038,dark)
 }
 save('load')
 // Centre of mill at (19,0,-2). Fixed stone, spout, collection crock.
 for(let s of [-1,1])for(let j of [-1,1])box(s*1,.86,j*1,.3,1.55,.3,wood)
 cyl(0,1.52,0,1.87,1.82,.38,dark,20)
 cyl(0,1.92,0,1.75,1.67,.48,0x818480,26)
 box(-1.76,1.82,1.06,1.46,.18,.46,0x858985,0,.54,.17)
 cyl(-2.44,.65,1.45,.83,.57,1.12,0x3a7979,24)
 cyl(-2.44,1.21,1.45,.86,.86,.09,cream,24)
 cyl(-2.44,1.264,1.45,.75,.75,.022,0x244348,24)
 save('stand')
 cyl(0,2.55,0,1.57,1.57,.76,0xb4aaa0,28)
 for(let i=0;i<26;i++){
   let a=i*PI/13
   box(1.56*cos(a),2.48,1.56*sin(a),.04,.32,.065,0x786f6a,0,-a)
   box(1.05*cos(a),2.934,1.05*sin(a),.82,.014,.023,0x8f8176,0,-a+.26)
 }
 cyl(0,3.055,0,.59,.43,.23,wood,15)
 cyl(0,3.174,0,.53,.53,.016,dark)
 cyl(.375,3.27,0,.085,.085,.31,gold)
 save('grind')
 rod([0,2.64,1.28],[0,2.64,2.76],.126,wood)
 cyl(0,2.96,2.76,.135,.17,.91,0xb9743b)
 cyl(0,3.38,2.76,.164,.164,.15,red)
 save('grip')
 for(const name of ['porterEyes','masterEyes']){
   for(const j of [-1,1]){
     lump(j*.29,0,0,.074,.115,.048,ink,1)
     lump(j*.29-.017,.047,.036,.023,.021,.015,cream)
   }
   save(name)
 }
 for(let i=0;i<29;i++){
   const theta=i*2.4,rad=.448*Math.sqrt(i/29)
   lump(rad*cos(theta),3.226,rad*sin(theta),.087,.068,.084,pick([0xe8aa46,0xffdb80,0xe9b142]))
 }
 save('beans')
 cyl(0,0,0,.72,.7,.06,cream,24);save('milk')
 cyl(0,0,0,.055,.035,.64,cream);save('flow')
 cyl(0,1.44,0,.032,.032,2.45,dark,8)
 cyl(0,.28,0,.12,.24,.23,red,10)
 cyl(0,0,0,.21,.36,.47,0xffbc39,12)
 cyl(0,-.21,0,.38,.38,.08,0xd4862f)
 lump(0,-.29,0,.11,.12,.11,dark)
 cyl(0,-.57,0,.05,.13,.45,red,8)
 save('bell')
 // East street. Keep this after the old village so its seed stays stable.
 for(let i=0;i<12;i++){
   const x=35+i*2.91
   lump(x,0,-18.8,3.8,5+r()*9,3.6,pick([0x649489,0x86a99a,0x528779]),1)
   tree(x,-15,5+r()*6,i%3?pine:greens)
 }
 hut(57,-10.6,12.2,8,10.3,false)
 hut(35.5,-10,6,6,6,false)
 for(const p of [[64,-6,11,peach],[66,9,10,pine],[37,18,5,peach],[66,16,7,greens],[32,-12,9,greens]])tree(...p)
 for(let i=0;i<85;i++){
   const x=34+r()*35,z=r()*.55+(i%2?19:-14)
   lump(x,.45,z,.94,.83,.87,pick(greens))
   lump(x,1,z,.27,.27,.31,pick(peach))
 }
 function path([x,z],[a,b],height){
   const length=Math.hypot(a-x,b-z),angle=Math.atan2(a-x,b-z)
   box((x+a)/2,height,(z+b)/2,3.8,.17,length+1.8,0xd8b279,0,angle)
   for(let i=0;i<length;i+=1.18){
     for(const j of [-1,1]){
       const u=x+(a-x)*i/length+j*.82*cos(angle),v=z+(b-z)*i/length-j*.82*sin(angle)
       box(u,height+.096,v,1.35+r()*.32,.038,.88+.21*r(),pick([0xe0c594,0xdbc295,0xc6b287,0xeacb96]),0,angle+.12*r())
     }
   }
 }
 path([19,6],[34,6],.118)
 path(routes[0][1],routes[0][2],.143)
 path(routes[1][1],routes[1][2],.17)
 path([41,18],[50,13],.055)
 const jade=0x8cc4b0,ochre=0xdca85a,inkBlue=0x225665
 function crock(x,y,z,size,color){
   cyl(x,y+.6*size,z,.59*size,.46*size,1.1*size,color)
   cyl(x,y+1.23*size,z,.34*size,.59*size,.28*size,color)
   cyl(x,y+1.46*size,z,.34*size,.29*size,.28*size,color)
   cyl(x,y+1.607*size,z,.22*size,.22*size,.026*size,dark)
 }
 function lattice(x,y,z,w,h){
   for(let j=0;j<=8;j++)box(x-w/2+w*j/8,y,z,.085,h,.09,wood)
   for(let k of [-1,-.65,.63,1])box(x,y+h*k/2,z,w,.102,.12,dark)
 }
 function ham(x,z){
   cyl(x,1.12,z,.92,.65,1.62,ochre,14)
   for(let i=0;i<6;i++)cyl(x,.45+i*.28,z,.707+i*.05,.705+i*.05,.082,0x91522b,14)
   for(let j of [-1,1])rod([x+j*.87,1.7,z],[x+j*.7,3.64,z],.073,dark)
   box(x,3.64,z,1.64,.17,.14,wood)
 }
 // A portable paraphernalia stand beneath a single vermilion parasol.
 const ux=41,uz=-5.56
 cyl(ux,4.52,uz,.125,.16,9,wood)
 cyl(ux,.42,uz,.44,.77,.84,0x71695c)
 for(let j=0;j<24;j++){
   const a=j*PI/12
   const ring=(radius,y)=>[ux+radius*cos(a),y,uz+radius*sin(a)]
   rod(ring(0,6.01),ring(2.62,7.52),.038,ochre)
   rod(ring(0,8.61),ring(2.62,7.86),.035,0xffc778)
   rod(ring(2.62,7.86),ring(4.52,6.99),.042,0xf4a552)
 }
 cyl(ux,8.17,uz,.12,2.66,.76,0xe54622,24)
 cyl(ux,7.37,uz,2.65,4.52,.86,0xdf411f,24)
 cyl(ux,6.92,uz,4.55,4.56,.119,0x9e2820,24)
 cyl(ux,6.97,uz,4.55,4.56,.058,0xffbd63,24)
 cyl(ux,8.68,uz,.14,.43,.51,dark)
 lump(ux,9,uz,.18,.19,.18,gold)
 for(const x of [41.22,43.85])for(const z of [-4.03,-2.83])box(x,1.03,z,.22,1.84,.22,wood)
 box(42.55,1.99,-3.42,3.95,.28,1.87,dark)
 box(41.85,2.16,-3.48,2.28,.12,1.24,0xa92f1b)
 for(let j=0;j<3;j++){
   const a=41.12+j*.76
   cyl(a,2.41,-3.43,.355,.14,.36,j===2?ink:jade,16)
   cyl(a,2.59,-3.43,.32,.32,.024,cream,16)
 }
 for(const x of [38.37,39.74])box(x,.58,-1.6,.26,.98,.55,dark,0,-.44)
 box(39.05,1.07,-1.6,2.27,.18,.69,wood)
 cyl(44,1.24,-3.42,.97,1.18,2.29,0x80513d,10)
 box(44,1,-2.34,.92,.64,.14,dark)
 box(44,.84,-2.256,.67,.23,.084,0xff6618)
 cyl(44,2.81,-3.42,1.08,.71,.92,0x353537,18)
 cyl(44,3.27,-3.42,.98,.98,.074,0x191e24,18)
 for(let x of [42.96,45.04])rod([x,3.12,-3.76],[x,3.12,-3.12],.109,ink)
 ham(47.5,-4.2);ham(47.5,-7.26)
 rod([47.5,3.78,-8.41],[47.5,3.78,-3.06],.096,wood)
 crock(46.2,.26,-2.59,1.04,jade)
 crock(39.75,.17,-3,.84,0x964631)
 for(let i=0;i<7;i++){
   const a=39.76+r()*1.71-.86,y=2.68+r()*.95,z=-3+r()-.5
   rod([39.75,1.21,-3],[a,y,z],.031,0x659240)
   lump(a,y,z,.29,.3,.25,pick([cream,0xffc442,0xf6764f]))
 }
 // Low tiled workshop. Leave a clear bay in front for the press.
 box(55,.092,6.44,13,.17,11,0xb69f73)
 box(55,.24,5.7,11.4,.28,7,0x9f663c)
 box(55,3.45,2.52,11,.28+6,.33,cream)
 for(const s of [-1,1]){
   for(const z of [2.48,5.05,7.73]){
     cyl(55+s*5.24,3.5,z,.16,.22,6.6,dark)
     cyl(55+s*5.24,.48,z,.35,.43,.82,0x888376)
   }
   box(55+s*5.26,2.18,4.85,.28,4,4.78,cream)
   lattice(55+s*3.47,3.86,2.82,2.89,3.56)
   lattice(55+s*4.48,3.73,7.56,1.48,5.14)
   for(const [span,dy,sl] of [[1.21,8.18,.49],[3.48,7.19,.32]]){
     const z=5.1+s*span
     box(55,dy,z,12.63,.22,2.7,tile,sl*s)
     for(let i=-16;i<=16;i++){
       const lift=Math.max(0,Math.abs(i)-13)**2*.038
       cyl(55+i*.39,dy+.149+lift,z,.109,.109,2.7,i%3===0?0x44605e:0x394f54,7,PI/2+sl*s)
     }
   }
 }
 cyl(55,8.96,5.1,.19,.19,13,dark,9,0,0,PI/2)
 for(const x of [49.85,60.15])box(x,5.9,6.15,.45,.42,4.82,wood)
 box(55,6.38,7.7,11.7,.37,.28,dark)
 for(let i=0;i<10;i++)cyl(52.3,6.04-i*.125,7.87,.072,.072,3.88,ochre,6,0,0,PI/2)
 cyl(52.3,4.86,7.9,.16,.16,4.1,0xa47037,9,0,0,PI/2)
 for(let x of [50.85,53.82])box(x,5.57,7.97,.08,1.6,.11,dark)
 // Hanging shop sign. Stroke outlines stay legible on both the GLB and web versions.
 rod([60.18,6.31,7.71],[64.42,6.31,9.2],.104,dark)
 cyl(64.38,6.32,9.2,.13,.15,.32,ochre)
 rod([60.18,5.01,7.71],[61.78,6.31,8.27],.078,wood)
 const signAngle=.34
 function banner(x,y,z,w,h,d,c){
   box(62.63+x*cos(signAngle)-z*sin(signAngle),y,8.58+x*sin(signAngle)+z*cos(signAngle),w,h,d,c,0,-signAngle)
 }
 banner(0,3.67,0,2.46,4.86,.085,inkBlue)
 for(const k of [-1,1]){
   banner(k*.83,6.17,0,.29,.5,.14,inkBlue)
   banner(k*1.14,3.65,.05,.043,4.67,.017,ochre)
 }
 banner(0,5.97,.051,2.32,.06,.018,ochre)
 banner(0,1.51,.051,2.32,.06,.018,ochre)
 banner(0,1.26,0,2.7,.12,.13,wood)
 for(let i=-3;i<=3;i++)banner(i*.33,1.03+.064*cos(i*2),0,.26,.42,.07,i%2?inkBlue:0x307986)
 function brush(top,strokes){
   for(const pts of strokes){
     const shape=new T.Shape(pts.map(([x,y])=>new T.Vector2(.188*(x-5),top-.21*y)))
     put(new T.ShapeGeometry(shape),0xffedbe,62.6,0,8.67,0,-signAngle)
   }
 }
 // 豆
 brush(5.89,[
   [[.4,1],[7.7,.35],[8.5,0],[9.7,.89],[9.2,1.2],[1.2,1.8]],
   [[1.4,2.6],[3,2.99],[3.3,5.9],[2.24,6.2]],
   [[2,2.88],[7.14,2.29],[7.73,1.95],[9,2.87],[8.57,3.2],[7.89,5.52],[6.7,5.72],[7.13,3.21],[2.6,3.67]],
   [[2.3,5],[7.5,4.49],[8,5.34],[2.9,5.95]],
   [[2.5,6.27],[4.08,6.9],[4.35,7.86],[3.6,8.38]],
   [[6.7,5.96],[8.18,6.48],[5.6,8.77],[5,8.85]],
   [[.15,9],[7.96,8.21],[8.83,7.82],[10,8.79],[9.8,9.18],[1.04,9.89]]
 ])
 // 腐
 brush(3.69,[
   [[4.96,0],[6.28,.38],[6.34,1.09],[5.5,1.25]],
   [[1.3,1.4],[2.7,1.55],[2.33,5.88],[1.55,8.08],[.04,9.49],[.99,6.7],[1.46,3.28]],
   [[1.6,1.65],[8.19,1.08],[8.78,.78],[9.72,1.51],[9.5,1.76],[2,2.39]],
   [[4.16,2.22],[5.19,2.7],[3.7,3.99],[2.1,4.69]],
   [[3.52,3.6],[4.48,3.35],[4.4,5.52],[3.55,5.78]],
   [[4.82,3.1],[8.88,2.55],[9.72,3.13],[5.22,3.66]],
   [[5.2,3.78],[6.46,4.05],[6.54,4.72],[5.91,4.8]],
   [[7.04,2],[8.21,2.11],[8.1,5.12],[7.56,5.54],[6.27,4.87],[7.15,4.8]],
   [[2.6,5.83],[3.7,6.07],[3.48,9.74],[2.68,10]],
   [[3.34,6.04],[8.36,5.49],[9.49,6.16],[9.18,9.58],[8.59,10],[7.22,9.14],[8.31,9.16],[8.39,6.31],[3.4,6.86]],
   [[5.36,5.02],[6.4,5.43],[5.74,7.02],[3.66,7.86],[5.09,6.48]],
   [[5.64,6.92],[7.36,6.85],[7.83,7.46],[7.37,7.74]],
   [[5.65,7.38],[6.51,7.71],[5.2,8.99],[3.56,9.6]],
   [[5.86,8.34],[7.49,8.2],[7.83,8.79],[7.33,9.07]]
 ])
 for(let x of [51.3,54.1,58.7])for(let z of [8.91,10.28])box(x,1.11,z,.26,2.11,.26,dark)
 box(55,2.22,9.58,8.48,.32,2.02,0xe2b075)
 box(55,.92,9.61,8,.14,1.59,wood)
 box(55,2.54,9.58,2.62,.32,1.66,0xe7c182)
 for(let s of [-1,1]){
   box(55+s*1.28,2.86,9.58,.13,.53,1.81,wood)
   box(55,2.78,9.58+s*.86,2.61,.31,.12,0xad623b)
   box(55+s*.55,2.79,10.53,.82,.52,.09,0xffeac3,0,0,.15*s)
 }
 for(let i=0;i<3;i++)for(let j=0;j<2;j++)box(57.03+i*.66,2.62,9.17+j*.7,.61,.45,.61,cream)
 for(let i=0;i<4;i++)cyl(52.41,2.52+i*.275,9.52,.956,.86,.21,i%2?ochre:0x96633b,18)
 crock(60,.1,10,1.8,0x446a5e);crock(61.4,.1,10.55,1,0x8c4929)
 for(let i=0;i<4;i++){
   let x=62+i*1.35
   cyl(x,.62,13.8,.56,.46,1.27,wood)
   for(let k=0;k<7;k++)lump(x+cos(k)*.38,1.36,13.8+sin(k)*.38,.27,.28,.28,i%2?red:gold)
 }
 for(let i=0;i<12;i++){
   const x=62+r()*4,z=3+r()*2,h=4+r()*5
   rod([x,0,z],[x+.38,h,z],.076,0x899042)
   for(let j=0;j<6;j++)lump(x+.29+sin(j*2.6)*.53,h-j*.57,z+cos(j)*.6,.76,.22,.29,pick(greens))
 }
 save('street')
 function resident(coat,cap,hair=false,job=''){
   for(const s of [-1,1]){
     if(!walkingVisitors){
       cyl(.31*s,.63,.12*s,.21,.25,1.14,ink,7)
       lump(.31*s,.15,.13+.12*s,.26,.17,.39,dark)
     }
     if(job==='press'){
       rod([.49*s,2.48,0],[.84*s,2.6,.61],.31,coat)
       lump(.84*s,2.59,.6,.31,.43,.34,coat)
     }else if(job==='ladle'&&s===1){
       rod([.48,2.47,0],[.86,2.53,.61],.26,coat)
       rod([.86,2.53,.61],[.48,3.27,1.16],.19,coat)
       rod([.58,3.05,1.03],[.48,3.27,1.16],.21,cream)
       lump(.47,3.26,1.17,.21,.21,.21,skin)
       rod([.62,3.5,.8],[-.01,2.96,2.19],.065,0xc07c44,9)
       cyl(-.01,2.98,2.19,.28,.19,.18,wood,12)
     }else{
       rod([.52*s,2.51,0],[.77*s,1.97,.48],.24,coat)
       rod([.77*s,1.97,.48],[.56*s,2.1,.94],.18,coat)
       lump(.56*s,2.1,.94,.19,.19,.19,skin)
     }
   }
   cyl(0,1.87,0,.58,.78,1.9,coat,10)
   cyl(0,1.68,0,.74,.78,.23,dark)
   box(0,2.32,.64,.17,1,.087,cream,0,0,.68)
   lump(0,3.22,0,.73,.75,.72,skin,1)
   lump(0,3.63,-.07,.79,.58,.78,cap,1)
   if(hair)lump(.38,4,-.39,.41,.31,.39,ink)
   else cyl(0,3.56,0,.79,.83,.14,cap)
   for(let j of [-1,1])lump(j*.28,3.19,.68,.064,.1,.055,ink)
   if(job){
     for(let j of [-1,1]){
       lump(j*.4,3.04,.603,.136,.056,.062,0xd97557)
       box(j*.24,3.37,.691,.19,.041,.06,ink,0,j*.28,j*(job==='press'?.27:-.2))
     }
     box(0,2.98,.69,.17,.037,.046,0x923e36)
     if(job==='ladle'){
       rod([-.37,3.83,-.43],[.93,4.22,-.37],.049,ochre)
       for(let i=0;i<5;i++)lump(.91+.135*sin(i*1.257),4.2+.135*cos(i*1.257),-.37,.1,.1,.08,cream)
       lump(.91,4.2,-.3,.09,.09,.09,gold)
     }else{
       for(let j of [-1,1])lump(j*.71,3.53,-.21,.16,.14,.19,cream)
       lump(.68,3.26,-.4,.14,.33,.12,cream)
       box(0,1.69,.73,1.02,1.43,.11,0x638884)
     }
   }
 }
 resident(0xeeb148,0x234d59)
 for(let j of [-1,1])rod([j*.56,2.1,.93],[j*.56,1.18,2.67],.088,wood)
 box(0,1.11,2.63,2,.25,2.03,wood)
 for(let j of [-1,1])box(j*.92,1.44,2.63,.16,.55,2,dark)
 save('cart')
 for(let j of [-1,1]){
   put(new T.TorusGeometry(.733,.093,5,16),dark,1.06*j,0,0,0,PI/2)
   for(let i=0;i<4;i++)box(1.06*j,0,0,.11,1.43,.11,wood,PI*i/4)
 }
 save('wheels')
 cyl(0,1.87,2.63,.57,.69,1.26,0x337985)
 cyl(0,2.54,2.63,.67,.68,.15,gold)
 box(0,2.12,2.63,1.12,.14,1.12,red)
 save('jar')
 resident(red,ink,true,'ladle');save('cook')
 resident(0x307582,cream,false,'press');save('maker')
 resident(0x8f4c62,ink,true);save('guest')
 resident(0x6b9c50,0x67442b);save('buyer')
 cyl(0,0,0,.85,.82,.06,cream);save('hot')
 for(let i=0;i<3;i++)for(let j=0;j<5-i%2;j++)
   lump((i-1)*.51+.13*sin(j*1.7+i),j*.32+.19*(i%2),0,.085+j*.016,.2+j*.014,.103,0xfff6dd)
 save('steam')
 box(0,0,0,2.49,.19,1.56,wood)
 for(const s of [-1,1]){
   box(s*.33,.16,0,.16,.31,.18,dark)
   rod([s*.84,-.51,-1.1],[s*.63,.21,-.15],.22,0x307582)
   rod([s*.67,.05,-.34],[s*.63,.21,-.15],.23,cream)
   lump(s*.59,.26,0,.215,.18,.2,skin)
 }
 rod([-.96,.26,0],[.96,.26,0],.109,dark,10)
 save('press')
 for(let i=-1;i<=1;i++)for(let j of [-1,1])box(i*.79,0,j*.35,.755,.47,.68,cream)
 save('curds')
 for(let n of ['cup','parcel']){
   if(n==='cup'){
     cyl(0,0,0,.56,.35,.48,0x356361)
     cyl(0,.25,0,.51,.51,.06,cream)
   }else box(0,0,0,1.09,.65,.89,cream)
   save(n)
 }
 // The two arrows share a pivot. The little lacquer fan points to the next trip.
 cyl(0,0,0,.13,.13,2.25,dark)
 box(0,.87,.75,.32,.65,1.98,wood)
 box(0,.87,1.7,.32,.45,.45,wood,PI/4)
 for(const side of [-1,1])box(side*.167,.87,.91,.022,.14,1.34,cream)
 cyl(0,1.26,0,.19,.2,.34,red)
 save('sign')
 southBank({r,pick,put,box,rod,cyl,lump,save,tree,resident,crock,bank,lattice,peach,pine,greens,cream,ink,tile,wood,dark,red,gold,jade,ochre,path})
 // Changgen's punt is smaller than the merchant's roofed ferry.
 for(let i=-7;i<=7;i++){
   const f=Math.abs(i)/7,w=3.25-1.86*f**3,h=.17+.65*f**4
   box(0,h,i*.5,w,.47,.51,i%2?0x985338:0xa95e35)
   for(const s of [-1,1]){
     box(s*(w-.2)/2,h+.36,i*.5,.23,.57,.53,dark)
     box(s*(w-.2)/2,h+.66,i*.5,.23,.055,.53,ochre)
   }
 }
 for(let z of [-2,2])box(0,.66,z,2.64,.16,.61,wood)
 rod([1.42,1,1.96],[1.42,1.02,-3.64],.068,cream)
 cyl(0,.412,.5,.61,.61,.014,0x2a413e,9)
 save('dayPunt')
 box(0,.452,.5,1.49,.076,1.61,0xffbd6e,0,.18)
 for(const x of [-.52,.52])for(const z of [-.04,1.04])cyl(x,.503,z,.07,.07,.046,dark)
 save('dayPatch')
 lump(0,0,0,.36,.37,.29,0x8f2c21,1)
 cyl(0,.32,0,.25,.125,.23,0xc54525,9)
 cyl(0,.236,0,.197,.195,.066,gold)
 cyl(0,0,.265,.144,.144,.044,gold,10,PI/2)
 box(0,0,.29,.085,.085,.02,dark)
 save('dayPurse')
 rod([0,.18,0],[.37,5.5,0],.105,0xc37c34)
 for(const h of [.6,1,4.8,4.9,5.1])cyl(.067*h,h,0,.112,.112,.06,dark)
 save('dayPole')
 box(0,.88,0,3.75,.22,1.94,wood)
 for(const s of [-1,1]){
   box(s*1.32,.46,0,.24,.89,1.32,dark)
   cyl(s*.84,1.26,0,.71,.36,.56,0xf9efcf,18)
   cyl(s*.84,1.55,0,.705,.7,.043,0x255774,18)
   cyl(s*.84,1.578,0,.615,.61,.029,0x8bb0a7,18)
 }
 save('dayTray')
 for(let i=0;i<2;i++){
   cyl(i? .84:-.84,1.6,0,.64,.64,.046,0xfff4cf,18)
   save('dayMilk'+i)
 }
 // Three neighbours share the porter's gait, with their own silhouettes.
 for(let i=1;i<=3;i++){
   const coat=[0,0x187e7c,0xe39d2d,0x72426d][i],hair=i===3?0x90857b:ink
   cyl(0,1.98,0,.57,i===2?.71:.93,1.95,coat)
   cyl(0,1.78,0,.77,.82,.23,i===1?red:dark)
   box(.01,2.44,.65,.14,1.05,.08,cream,0,0,-.65)
   box(.17,2.66,.64,.14,.68,.08,cream,0,0,.64)
   const neck=pieces.length
   lump(0,3.24,0,.79,.76,.74,skin,1)
   lump(0,3.62,-.09,.85,.59,.79,hair,1)
   for(const j of [-1,1]){
     const shoulder=pieces.length
     rod([j*.52,2.54,0],[j*.78,2,.38],.28,coat)
     rod([j*.78,2,.38],[j*.52,2.2,.91],.223,i===2?skin:cream)
     lump(j*.51,2.19,.94,.21,.23,.2,skin)
     joint('folkArm'+i+(j<0?'L':'R'),shoulder,j*.52,2.54,0)
     lump(j*.72,3.28,0,.15,.22,.16,skin)
     lump(j*.269,3.24,.681,.072,.098,.072,ink)
     box(j*.28,3.41,.68,.24,.05,.04,hair,0,.18*j,j*(i===2?.32:-.18))
     lump(j*.43,3.09,.591,.139,.06,.068,0xd77557)
     if(i===1){
       lump(j*.67,4.03,-.16,.37,.4,.39,ink,1)
       cyl(j*.65,3.87,-.12,.33,.34,.103,red)
     }
     if(i===3)box(j*.44,3.21,.62,.21,.025,.03,dark,0,.48*j,-.1*j)
   }
   box(.04,2.99,.697,i===2?.24:.13,.048,.052,0xa73d26,0,0,i===3?-.12:.17)
   if(i===1){
     const rolls=pieces.length
     for(let z=0;z<3;z++)rod([-.3,1.42+z*.25,-.76],[.77,3.05+z*.25,-.61],.185,[cream,red,0x86bab3][z])
     const fabric=rig?pieces.splice(rolls):[]
     lump(-.76,3.87,.18,.16,.15,.13,gold)
     joint("folkHead1",neck,0,2.73,0);pieces.push(...fabric)
   }else if(i===2){
     cyl(0,3.64,0,.819,.857,.37,0xb63626,12,0,0,.12)
     for(let s of [0,1])box(.92,3.67-.34*s,-.13,.82,.208,.19,red,0,0,-.3-.35*s)
     joint("folkHead2",neck,0,2.73,0)
     box(-.39,1.53,.653,.39,.36,.09,0x2c6a7c,0,-.37,.18)
   }else{
     lump(.11,4.09,-.28,.58,.48,.5,hair,1)
     rod([-.63,3.9,-.23],[.95,4.27,-.28],.058,wood)
     lump(.95,4.27,-.28,.164,.165,.165,jade)
     joint("folkHead3",neck,0,2.73,0)
     box(0,1.58,.78,.94,1.04,.085,0x697c6a)
   }
   save('folkBody'+i)
 }
 for(let i=0;i<4;i++){
   if(i)for(const j of [-1,1]){
     cyl(0,-.58,0,.25,.17,1.08,0x374856,8)
     cyl(0,-.85,0,.21,.18,.28,i===2?cream:0x62676e,8)
     lump(0,-1.11,.12,.26,.17,.42,i===2?wood:ink)
     save('folkFoot'+i+(j<0?'L':'R'))
   }
   cyl(0,0,0,.41,.19,.344,cream,12)
   cyl(0,.166,0,.357,.372,.04,0xd59b49)
   rod([-.19,.16,0],[.52,.32,.31],.036,dark)
   save('folkBowl'+i)
 }
 for(let i=0;i<3;i++)box(29.6,1.84,9.1+i*.9,3.3,.24,.89,i===1?0xc07336:wood)
 for(let j of [-1,1])for(let k of [-1,1])box(29.6+j*1.24,.97,10+k*.96,.26,1.78,.26,dark)
 cyl(29.6,2.19,10,.62,.48,.48,0x396675)
 cyl(29.6,2.44,10,.54,.54,.044,cream)
 for(const x of [27.5,31.7]){
   cyl(x,2.87,8,.101,.11,5.54,dark)
   cyl(x,4.72,8,.49,.49,.84,red,10)
   for(const y of [4.25,5.16])cyl(x,y,8,.4,.41,.12,gold)
 }
 box(29.6,5.41,8,4.98,.14,.16,wood)
 save('folkTable')
 // The first purchases stay in the world even after their hiring bonus expires.
 for(const j of [-1,1]){
   lump(0,-1.11,.12,.275,.195,.442,0xcda05b)
   for(const x of [-1,1])rod([.186*x,-1.11,.38],[0,-.96,.33],.05,0xb3321f)
   cyl(0,-.91,0,.227,.21,.11,0xb3321f)
   save('folkShoe'+(j<0?'L':'R'))
 }
 rod([-.6,1.65,-.88],[.67,3.1,-.94],.147,0x98532a,7)
 rod([-.28,2.01,-.88],[.27,2.62,-.91],.18,gold,8)
 for(let j=0;j<5;j++)rod([-.22+.1*j,2.08+.11*j,-.89],[-.18+.1*j,2.13+.11*j,-.89],.188,cream,8)
 save('folkShuttle')
 cyl(0,.85,0,.71,.81,1.12,0x8c4736,10)
 for(const y of [.36,1.31])cyl(0,y,0,.815,.815,.11,ink,10)
 box(0,.74,.69,.66,.55,.105,0x47362f)
 for(let j=0;j<3;j++)lump(.16*(j-1),.63,.762,.1,.14,.09,0xff922d)
 cyl(0,1.68,0,.61,.36,.68,0x2d525a,12)
 cyl(0,2.08,0,.35,.68,.22,0x633931,12)
 lump(0,2.23,0,.143,.131,.144,gold)
 rod([.3,1.71,0],[.91,2.13,0],.125,0x2d525a)
 save('folkStove')
 // A narrow red-trimmed dispatch boat occupies the western channel.
 for(let i=-10;i<=10;i++){
   const z=i*.36,f=Math.abs(i/10),w=2.67-2.18*f**2.7,y=.56*f**3
   box(0,y,z,w,.51,.37,i%2?wood:0xa55e38)
   for(const s of [-1,1]){
     box(s*(w-.14)/2,y+.38,z,.17,.56,.37,dark)
     box(s*(w-.14)/2,y+.68,z,.19,.11,.37,red)
     box(s*(w-.14)/2,y+.54,z,.19,.05,.37,gold)
   }
 }
 for(const z of [-1.9,.15,1.9])box(0,.59,z,2.23,.14,.37,ochre)
 // Boatman, bamboo rain hat, pennant and brass lantern.
 cyl(0,1,-1.64,.46,.57,1.13,jade)
 cyl(0,1.43,-1.64,.46,.48,.11,cream)
 lump(0,1.95,-1.6,.46,.51,.45,0xf0ba82,1)
 for(const s of [-1,1]){
   lump(.16*s,1.97,-1.19,.042,.065,.045,ink)
   rod([s*.29,1.4,-1.5],[s*.44,1.11,-1.04],.15,jade)
 }
 cyl(0,2.48,-1.62,.06,.78,.44,gold,16)
 cyl(0,2.25,-1.62,.79,.77,.066,ochre,16)
 rod([-.85,.46,-2.1],[-.85,3.4,-2.1],.052,dark)
 box(-.85,2.94,-2.78,.06,.72,1.35,red)
 box(-.85,2.94,-2.7,.08,.36,.36,cream,PI/4)
 cyl(0,1.22,2.88,.19,.19,.55,red)
 cyl(0,1.52,2.88,.23,.23,.095,gold)
 save('orderHull')
 rod([-.32,0,0],[1.92,-1.44,-1.46],.067,ochre)
 rod([1.9,-1.44,-1.46],[2.4,-1.78,-1.8],.17,wood)
 save('orderOar')
 for(const side of [-1,1]){
   cyl(side*.52,.45,0,.48,.39,.85,ochre,10)
   for(let i=0;i<3;i++)cyl(side*.52,.13+.32*i,0,.43+i*.04,.43+i*.04,.062,dark,10)
   cyl(side*.52,.93,0,.37,.51,.16,cream,12)
   box(side*.52,1.03,0,.13,.052,.8,red)
 }
 save('orderParcel')
 tofuArt({box,cyl,rod,lump,save,wood,dark,gold,tile,cream,red})
 handcraftArt({box,cyl,rod,save,wood,dark,gold,tile,cream,red})
 buildWorks({box,cyl,rod,lump,save,wood,dark,gold,tile,cream,red})
 buildKitchen({box,cyl,rod,lump,save,wood,dark,gold,tile,cream,red})
 return {...parts,...westLake()}
}
