// PICO tabletop props, in the same units as the people and mill.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export function riverProps(){
 const out={},pieces=[]
 const wood=0x713821,ink=0x1f3b38,paper=0xffe5a4,red=0xbe3320,gold=0xffb637
 const {PI,sin,cos}=Math
 function add(g,c,x,y,z,rx=0,rz=0){
   if(g.index)g=g.toNonIndexed()
   g.deleteAttribute('uv');g.clearGroups()
   g.rotateX(rx).rotateZ(rz).translate(x,y,z)
   const rgb=new T.Color(c),n=g.attributes.position.count,colors=new Float32Array(3*n)
   for(let i=0;i<n;i++)rgb.toArray(colors,3*i)
   g.setAttribute('color',new T.BufferAttribute(colors,3))
   pieces.push(g)
 }
 const block=(x,y,z,w,h,d,c,a=0)=>add(new T.BoxGeometry(w,h,d),c,x,y,z,0,a)
 const dot=(x,y,z,r,c)=>add(new T.IcosahedronGeometry(r,1),c,x,y,z)
 function save(name){
   out['river'+name]=new T.Mesh(mergeGeometries(pieces.splice(0)),new T.MeshStandardMaterial({vertexColors:true,roughness:.84}))
 }
 // Mortised posts and two knotted tassels. Board turns on a vertical pin.
 for(const s of [-1,1]){
   block(s*2.34,2.84,0,.24,5.48,.28,wood)
   block(s*2.34,.48,0,.6,.86,.66,0x716254)
   block(s*2.34,4.88,0,.34,.21,.34,gold)
   dot(s*2.34,5.68,0,.24,red)
   block(s*2.83,4.84,0,.066,.97,.066,red)
   dot(s*2.83,4.4,0,.18,gold)
   add(new T.CylinderGeometry(.115,.24,.8,9),red,s*2.83,3.93,0)
 }
 block(0,5.38,0,6.25,.28,.37,wood)
 block(0,1.96,0,4.88,.27,.32,wood)
 block(0,3.6,0,.22,3.55,.24,gold)
 save('Frame')
 block(0,0,0,4.18,2.86,.32,wood)
 for(const s of [1,-1]){
   const color=s===1?ink:paper
   block(0,0,.17*s,3.92,2.58,.08,s===1?paper:red)
   for(const k of [-1,1]){
     block(0,1.17*k,.225*s,3.7,.05,.04,gold)
     block(1.81*k,0,.225*s,.05,2.37,.04,gold)
   }
   // Hand-drawn 五文 / 九文, mirrored on the rear face.
   function stroke(...pts){
     for(let i=2;i<pts.length;i+=2){
       const [x,y,u,v]=pts.slice(i-2,i+2)
       block((x+u)*s/2,(y+v)/2,.24*s,Math.hypot(u-x,v-y)+.085,.149,.05,color,Math.atan2(v-y,(u-x)*s))
     }
   }
   if(s===1){
     stroke(-1.51,.74,-.29,.74);stroke(-.89,.73,-1.22,-.76)
     stroke(-1.44,.14,-.49,.14,-.58,-.74);stroke(-1.61,-.76,-.18,-.76)
   }else{
     stroke(-1.1,.86,-1.14,.05,-1.3,-.48,-1.62,-.83)
     stroke(-1.56,.39,-.61,.44,-.72,-.68,-.58,-.79,-.24,-.79,-.18,-.46)
   }
   stroke(.76,.89,.94,.64);stroke(.15,.42,1.59,.42)
   stroke(.42,.29,.81,-.25,1.21,-.6,1.62,-.75)
   stroke(1.27,.32,1.04,-.13,.72,-.52,.22,-.84)
 }
 save('Rate')
 // Square-holed brass cash, raised rim and four marks.
 const shape=new T.Shape()
 shape.absarc(0,0,.85,0,2*PI,false)
 const hole=new T.Path()
 hole.moveTo(-.24,-.24);hole.lineTo(-.24,.24);hole.lineTo(.24,.24);hole.lineTo(.24,-.24);hole.closePath()
 shape.holes.push(hole)
 add(new T.ExtrudeGeometry(shape,{depth:.13,bevelEnabled:false,curveSegments:12}),gold,0,0,-.065)
 for(const s of [-1,1]){
   add(new T.TorusGeometry(.79,.07,6,26),0xffeb84,0,0,s*.07)
   for(let i=0;i<4;i++)block(.52*cos(i*PI/2),.52*sin(i*PI/2),s*.08,.24,.1,.05,wood,i*PI/2)
 }
 save('Cash')
 for(const s of [-1,1]){
   const arc=new T.TorusGeometry(1.47,.076,6,20,PI*.78)
   arc.rotateZ(s*PI/2-PI*.39)
   add(arc,0xffd36b,0,0,0,PI/2)
   block(s*1.49,0,0,.34,.08,.34,paper)
 }
 save('Ripple')
 for(const [x,y,z] of [[6,5,10],[12,4,31],[26,4.5,12],[34,4.5,8]]){
   block(x, y/2,z,.18,y+.8,.18,wood)
   block(x+.55,y+.32,z,1.5,.14,.2,wood)
   block(x+1,y-.46,z,.22,1.8,.18,red)
 }
 save('Poles')
 for(const [x,y,z] of [[7,4.54,10],[13,3.54,31],[27,4.04,12],[35,4.04,8],[15.2,7,2],[24.8,7,2],[-17.48,4.7,4.5],[-24.52,4.7,4.5]]){
   add(new T.CylinderGeometry(.68,.68,1.3,10),0xffac38,x,y,z)
   for(let s of [-1,1])add(new T.CylinderGeometry(.7,.7,.1,10),red,x,y+s*.63,z)
 }
 for(const x of [15,19,23])block(x,4.5,-10.35,3.26,3.82,.06,0xffcc72)
 save('Lights')
 out.riverLights.material.emissive.setHex(0xd67218)
 for(let i=0;i<155;i++){
   const x=34*sin(i*941.2),z=24*cos(i*21.3)
   for(let y=0;y<4;y++)block(x,(i*.137)%4+y*4,z,.051,.64,.051,0xb4d6e3,.19)
   if(i%4===0)add(new T.TorusGeometry(.28,.028,4,10),0xbfe2ef,4*sin(i*3),.04,z,PI/2)
 }
 save('Rain')
 for(let i=0;i<12;i++)add(new T.IcosahedronGeometry(1,1).scale(8,.73,3),0xfff7e8,sin(i*32)*7,i*.24,i*4-22)
 save('Mist')
 Object.assign(out.riverMist.material,{transparent:true,opacity:.15,depthWrite:false})
 // Lacquered ledger stand with stitched indigo cover and vermilion seal.
 block(0,.56,0,4,.78,3,wood)
 block(0,1,0,3.6,.3,2.6,paper)
 block(0,1.22,0,3.75,.13,2.75,0x204958)
 block(.77,1.31,0,.87,.06,2.1,paper)
 block(.77,1.36,.58,.46,.05,.42,red)
 for(let i=-2;i<=2;i++)block(-1.65,1.31,.49*i,.53,.09,.08,paper)
 save('Book')
 // Slatted drying racks with shallow bamboo baskets.
 for(const x of [13,17]){
   for(const z of [15,17])block(x,1.3,z,.2,2.6,.2,wood)
 }
 for(const y of [1,2.3]){
   for(let j=0;j<8;j++)block(15,y,15+j*.28,4.5,.11,.23,0xc78b46)
   for(const x of [14,16]){
     add(new T.CylinderGeometry(.89,.71,.28,16),0xd59b53,x,y+.17,16)
     add(new T.CylinderGeometry(.78,.78,.05,16),paper,x,y+.32,16)
   }
 }
 save('Shop0')
 for(let i=0;i<5;i++){
   add(new T.CylinderGeometry(1.12,1.13,.56,20),0xd99b50,25,.68+i*.59,4)
   add(new T.CylinderGeometry(1.14,1.14,.09,20),wood,25,.9+i*.59,4)
 }
 add(new T.CylinderGeometry(.36,1.16,.53,20),0xf3c77c,25,3.57,4)
 block(25,3.91,4,.5,.25,.19,wood)
 save('Shop1')
 for(let x of [6,12])for(let z of [29,32])block(x,2.55,z,.21,5.3,.21,wood)
 for(let j=0;j<24;j++){
   let x=5.4+j*.31
   block(x,5.55+.45*cos((x-9)*.79),30.5,.34,.21,4.9,j%4===0?0x8c4730:0xcf9344)
 }
 for(let x of [6,12])dot(x,4.48,32.3,.49,red)
 save('Shop2')
 return out
}
