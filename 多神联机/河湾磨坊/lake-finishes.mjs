import * as T from 'three'

// One batch per finish. The same repeating relief and baked contact tones
// travel with the GLB, even on renderers without real-time scene shadows.
const {sin,cos,abs,floor,min,max,PI}=Math
function texture(data,w,h){
 const m=new T.DataTexture(data,w,h)
 m.wrapS=m.wrapT=T.RepeatWrapping
 m.generateMipmaps=true;m.minFilter=T.LinearMipmapLinearFilter;m.magFilter=T.LinearFilter
 m.anisotropy=4;m.needsUpdate=true
 return m
}
function grain(x,y){
 let n=Math.imul(x,134775813)^Math.imul(y,32798113)
 n=Math.imul(n^(n>>>15),0x45d9f3b)
 return ((n^(n>>>16))&255)/255
}
export function finish(parts,key,tiles){
 const p=[],c=[],uv=[]
 const size=256,data=new Uint8Array(size*size*4)
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
   const k=(j*size+i)*4,u=i%32,v=j%32
   let y
   if(tiles){
     const ridge=cos(2*PI*u/32)
     y=172+32*ridge+34*max(0,ridge)**5+15*grain(i>>5,j>>5)
     if(u===6||u===25)y-=51
     y*=v<3?.59:v<6?1.14:1
   }else{
     const x=(i+32*(j>>5))%64
     y=190+42*grain((i+32*(j>>5))>>6,j>>5)
     if(v<2||x<2)y*=.61
     else if(v<4||x<4)y+=21
   }
   y+=grain(i,j)*16-8
   data[k]=data[k+1]=data[k+2]=min(255,y);data[k+3]=255
 }
 return {
   face(points,coords,tones,reverse=false){
     const [a,b,d,e]=points
     const order=reverse?[2,1,0,0,3,2]:[0,1,2,2,3,0]
     // A hip ending at the ridge is a triangle.
     if(d.every((x,i)=>x===e[i]))order.length=3
     for(const i of order){
       p.push(...points[i]);c.push(...tones[i]);uv.push(...coords[i])
     }
   },
   save(){
     const g=new T.BufferGeometry()
     for(const [name,a,n] of [['position',p,3],['color',c,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(a,n))
     g.computeVertexNormals()
     parts[key]=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,map:texture(data,size,size),roughness:tiles?.72:.98}))
   }
 }
}

function stoneNoise(x,y){
 const i=floor(x),j=floor(y),u=x-i,v=y-j
 return (grain(i,j)*(1-u)+grain(i+1,j)*u)*(1-v)+(grain(i,j+1)*(1-u)+grain(i+1,j+1)*u)*v
}
export function landscape(){
 const w=1536,h=1024,data=new Uint8Array(w*h*4)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const x=(i/w-.5)*191.5,z=(j/h-.5)*127.5,k=4*(i+j*w)
   const n=grain(i,j),m=grain(i>>2,j>>2)
   let s=215+17*n+12*m+9*sin(x*3+z)*cos(z*2.7-x)
   const bank=z-51-.036*x
   const city=x>-52&&x<64&&z>31
   const lane=city&&(abs(bank)<3.35||abs(z-42.6)<1.46||abs(z-37)<1.05||abs(z-59-.025*x)<1||
     (abs(x+42)<1.35||abs(x+4)<1.35||abs(x-14)<1.35||abs(x-39)<1.35))
   if(lane){
     const a=i+4*((j>>2)%2)
     s=204+38*grain(a>>3,j>>2)+10*n
     if(j%4===0||a%8===0)s*=.78
   }else if(city)s*=.88+.08*cos(x*.9+z*.42)
   data[k]=s;data[k+1]=lane?s:s*.99;data[k+2]=lane?min(255,s*1.08):s*.97;data[k+3]=255
 }
 function shade(x,z,r,d,amount){
   const u=(.5+x/191.5)*w,v=(.5+z/127.5)*h
   r*=w/191.5;d*=h/127.5
   for(let i=max(0,floor(u-r));i<min(w,u+r);i++)for(let j=max(0,floor(v-d));j<min(h,v+d);j++){
     const t=max(0,1-((i-u)/r)**2-((j-v)/d)**2)*amount
     const k=4*(i+j*w)
     data[k]*=1-t;data[k+1]*=1-.9*t;data[k+2]*=1-.73*t
   }
 }
 return {shade,apply(terrain){
   const uv=terrain.geometry.attributes.uv
   for(let i=0;i<uv.count;i++)uv.setY(i,1-uv.getY(i))
   // On steep slopes run broken bands along bedding and fine fissures
   // down the fall line. Interpolate the existing relief, no new height queries.
   const {position:p,normal:n}=terrain.geometry.attributes
   const {widthSegments:nx,heightSegments:ny}=terrain.geometry.parameters
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){
     const x=i/w*nx,z=j/h*ny,a=floor(x),b=floor(z),q=b*(nx+1)+a
     if(p.getY(q)<1.45)continue
     const t=x-a,s=z-b
     const y=(p.getY(q)*(1-t)+p.getY(q+1)*t)*(1-s)+(p.getY(q+nx+1)*(1-t)+p.getY(q+nx+2)*t)*s
     const slope=min(1,max(0,(.92-n.getY(q))*1.92))
     const drift=stoneNoise(x*.45,z*.32)*2.3+stoneNoise(x*1.8,z*1.7)*.54
     const groove=stoneNoise(2.7*x+.83*z+drift,.68*z+.17*y+drift*.3)
     const layer=stoneNoise(.77*x+drift,2.65*y+x*.81+z*.63+drift)
     const chip=stoneNoise(x*4.2+z,3.9*z+.61*x)
     const rock=1+slope*(-.46+.29*groove+.25*layer+.13*chip-(groove<.22?.09:0))
     const k=4*(i+j*w)
     for(let l=0;l<3;l++)data[k+l]=min(255,data[k+l]*(rock+.028*l*slope))
   }
   terrain.material.map=texture(data,w,h)
 }}
}
