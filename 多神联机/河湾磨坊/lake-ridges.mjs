import * as T from 'three'
const {floor,abs,sin,cos,min,max,pow}=Math
const sat=v=>max(0,min(1,v))
const ease=t=>t*t*(3-2*t)
function hash(x,y){
 let s=Math.imul(100393,x)^Math.imul(2971931,y)
 s=Math.imul(s^(s>>>13),1597334677)
 return ((s^(s>>>16))&65535)/65535
}
function noise(x,y){
 const a=floor(x),b=floor(y),u=ease(x-a),v=ease(y-b)
 return (1-v)*((1-u)*hash(a,b)+u*hash(a+1,b))+v*((1-u)*hash(a,b+1)+u*hash(a+1,b+1))
}
// Warped, overlapping ridges instead of repeated round bumps. Fades out
// at the lake edge to keep paths, piers and the mill on their existing levels.
export function ridge(x,z,h){
 if(h<.8)return 0
 const warp=2.4*noise(.21*x,.18*z)
 const u=x+.44*z+warp,v=z+.72*cos(.46*x)
 const rib=1-abs(2*noise(u*.33,v*.14)-1)
 const scree=noise(.82*u,.46*v)
 return sat((h-.8)*.42)*(1.27*(rib-.58)+.68*(scree-.5)+.32*(noise(1.6*x,.93*z)-.5))
}
export function colourSlopes(terrain){
 const {position:p,normal:n,color:c}=terrain.attributes
 for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   if(y<1.28)continue
   const sun=sat(.57-.59*n.getX(i)+.27*n.getZ(i))
   const rock=sat((.84-n.getY(i))*2.12)*sat((y-1.28)*.48)
   const warp=noise(x*.4,z*.32)
   const vein=sin(3.2*y+.86*x+warp*7+.2*z)
   const slate=.14+.13*sun+.049*vein+.07*warp
   const haze=sat((-z-26)/37)*.24
   const light=.68+.36*sun+.14*warp
   const channel=(base,stone,air)=>((1-rock)*light*base+rock*stone)*(1-haze)+air*haze
   c.setXYZ(i,channel(c.getX(i),slate*.87,.39),channel(c.getY(i),slate*1.16,.59),channel(c.getZ(i),slate*1.09,.62))
 }
}
// Leaf groups have a flecked sunlit surface and a cool underside. Texture
// repeats seamlessly in a tilted projection over the solid tree geometry.
export function canopySurface(parts){
 const size=256,texels=new Uint8Array(size*size*4)
 const field=new Float32Array(size*size).fill(.65)
 for(let i=0;i<2800;i++){
   const x=hash(i,71)*size,y=hash(i,91)*size
   const r=1.6+4.7*hash(i,25),a=hash(i,16)*6.283
   const value=.46+.54*hash(i,81)
   for(let u=-7;u<=7;u++)for(let v=-7;v<=7;v++){
     const t=(u*cos(a)-v*sin(a))/r,b=(v*cos(a)+u*sin(a))/r
     if(t*t+3*b*b<1)field[((floor(y)+v+256)%256)*size+(floor(x)+u+256)%256]=value-.067*t
   }
 }
 for(let i=0;i<field.length;i++){
   const k=field[i]
   texels.set([min(255,255*k),min(255,248*k+9),min(255,199*k+45),255],4*i)
 }
 const map=new T.DataTexture(texels,size,size)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true
 for(const key of ['lakeSlopes','lakeWoods']){
   const mesh=parts[key],g=mesh.geometry,{position:p,color:c,normal:n}=g.attributes
   const uv=new Float32Array(p.count*2)
   for(let i=0;i<p.count;i++){
     const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
     uv[i*2]=.104*(x+.56*y);uv[i*2+1]=.104*(z-.73*y)
     const sun=sat(.48+.43*n.getY(i)-.48*n.getX(i)+.18*n.getZ(i))
     const moss=noise(x*.36,z*.43)
     const fog=sat((-z-22)/40)*.28
     const tint=.82+.51*sun+.19*moss
     c.setXYZ(i,c.getX(i)*tint*(1-fog)+.335*fog+.039*sun*moss,
       c.getY(i)*tint*(1-fog)+.575*fog,c.getZ(i)*(1.04+.13*sun)*(1-fog)+.62*fog)
   }
   g.setAttribute('uv',new T.BufferAttribute(uv,2))
   mesh.material.map=map
 }
}
