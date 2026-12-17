import * as T from 'three'

// Unlit quads share a radial falloff, including the small cores and the longer
// bands of light broken up by ripples. Keep all effects in table coordinates.
export function lamplight(parts,level){
 const pixels=new Uint8Array(64*64*4)
 for(let i=0;i<4096;i++){
   const r=((i%64-31.5)**2+(Math.floor(i/64)-31.5)**2)/1024
   pixels.set([255,255,255,Math.round(255*Math.max(0,1-r)**3)],4*i)
 }
 const map=new T.DataTexture(pixels,64,64)
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;map.needsUpdate=true
 const layers={}
 let seed=29863
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 function glow(key,x,y,z,w,h,col,opacity,tilt=.76,angle=0){
   const {p,c,uv,idx}=layers[key]??={p:[],c:[],uv:[],idx:[]}
   const n=p.length/3,tint=new T.Color(col)
   for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
     const a=u*w,b=-v*h*Math.sin(tilt)
     p.push(x+a*Math.cos(angle)+b*Math.sin(angle),y+v*h*Math.cos(tilt),z+b*Math.cos(angle)-a*Math.sin(angle))
     uv.push((u+1)/2,(v+1)/2)
     c.push(...tint.toArray(),opacity)
   }
   idx.push(n,n+1,n+2,n,n+2,n+3)
 }
 const flat=Math.PI/2
 function lamp(x,y,z,r=.34,group=Math.floor(rand()*6),angle=0){
   const key='Lamp'+group
   glow(key,x,y,z,r*4.8,r*4.4,0xff8321,.36,.69,angle)
   glow(key,x,y,z,r*2.15,r*1.96,0xffb636,.88,.56,angle)
   glow(key,x,y,z,r*1.21,r*1.5,0xfff5c2,1,.55,angle)
 }

 function reflection(group,x,z,d,len){
   const key='Lamp'+group
   for(let i=0;i<19;i++){
     const v=i/19,u=x+(rand()-.5)*(.4+v),b=z+d*(.1+len*v)
     if(level(u,b)>-.15)continue
     glow(key,u,.086,b,.48+rand()*.89,.102+rand()*.19,0xffc455,(1-v)*.75,flat)
   }
 }
 function window(x,y,z,r,a){
   const group=Math.floor(rand()*6)
   lamp(x,y,z,r,group,a)
   glow('Lamp'+group,x,y-.4,z+.28,1.52*r,3.9*r,0xff831d,.29,flat,a)
 }
 function rim(a,b){
   for(let i=0;i<8;i++){
     const [x,y,z]=a.map((v,j)=>v+(b[j]-v)*i/8)
     glow('Afterglow',x-.04,y+.055,z,.35,.096,0xffcf71,.56)
     glow('Afterglow',x-.04,y+.055,z,.76,.45,0xff8a21,.085)
   }
 }
 function finish(){
   for(let j=0;j<6;j++){
     const key='Cabin'+j
     glow(key,1.58,1.06,0,1.7,1.52,0xff7623,.42)
     glow(key,1.58,1.06,0,.61,.65,0xffad32,1)
     glow(key,1.58,1.06,0,.32,.4,0xfff7cb,1)
     for(let k=0;k<13;k++){
       const z=(k%2?1:-1)*(.77+k*.115)
       glow(key,1.55+rand()*.28,.115,z,.74,.173,0xffb541,.76-k*.049,flat)
     }
   }
   for(const [i,x] of [-36,-21,-5,10,24,40].entries()){
     const z=2.1+.073*x
     for(const d of [-1,1]){
       lamp(x+2*d,2.89,z+.98+d*.146,.294,i)
       reflection(i,x+2*d,z+1.11,1,5)
     }
     glow('Lamp'+i,x,1.81,z+1.07,2.37,1.58,0xff8a1b,.34,0)
     glow('Lamp'+i,x,.07,z+1.2,2.56,2.02,0xff9e29,.42,flat)
   }
   for(const x of [-36,-21,-5,10,24,40])for(const s of [-1,1]){
     const u=x+s*4.31,z=2.1+u*.073
     const group=(Math.floor((x+36)/14)+(s>0?1:0))%6
     lamp(u,1.93,z+.61,.44,group)
     glow('Lamp'+group,u,1.01,z,2.3,1.27,0xffaf46,.54,flat)
     reflection(group,u,z+1.43,1,3.65)
   }
   // Eaves, wharves and the inner canal throw short streaks across the lake.
   for(let x=-36;x<44;x+=2.15+rand()*2.5){
     let z=32
     while(z>7&&level(x,z)>0)z-=.19
     if(z<=7)continue
     const g=Math.floor(rand()*6)
     lamp(x,level(x,z+.9)+.58,z+.9,.41,g)
     glow('Lamp'+g,x,level(x,z+.9)+.1,z+.9,1.86,1.67,0xff9631,.44,flat)
     reflection(g,x,z,-1,2+rand()*4)
   }
   for(const [x,z] of [[14,-24],[20,-25],[25,-23],[28,16],[33,17],[37,16],[-4,-13],[-8,-14],[-30,-10],[-21,-17],[6,-23],[40,-12],[47,-4]]){
     const g=Math.floor(rand()*6)
     reflection(g,x,z,1,4.8)
   }
   // Low light catches the south-west ridge and breaks into tiny gold facets.
   for(let i=0;i<690;i++){
     const z=rand()*39-17,x=-31+.34*z+(rand()+rand()-1)*(5+.17*(z+17))
     if(level(x,z)>-.45||Math.abs(z-2.1-.073*x)<1.5)continue
     glow('Gold',x,.078,z,.24+rand()*1.18,.08+rand()*.15,rand()>.4?0xffd676:0xfff2b5,.19+rand()*.77,flat)
   }
   for(let i=0;i<19;i++)glow('Gold',-36+i*.74,.059,-16+2*i,9+i*.23,3,0xff8733,.26,flat)
   glow('Afterglow',-55,15,29,18,20,0xff7a24,.33)
   glow('Afterglow',-58,20,28,12,13,0xffbd51,.24)
   for(const [name,{p,c,uv,idx}] of Object.entries(layers)){
     const g=new T.BufferGeometry()
     for(const [key,data,n] of [['position',p,3],['uv',uv,2],['color',c,4]])g.setAttribute(key,new T.Float32BufferAttribute(data,n))
     g.setIndex(idx);g.computeVertexNormals()
     const mat=new T.MeshBasicMaterial({map,vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide})
     mat.forceSinglePass=true
     const obj=new T.Mesh(g,mat)
     obj.renderOrder=6
     parts['lake'+name]=obj
   }
 }
 return {window,finish,rim}
}
