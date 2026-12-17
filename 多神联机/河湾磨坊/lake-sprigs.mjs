import * as T from 'three'

// Small sprays face out from the branch tips, keeping their shape from the boat.
export function sprigs(parts,crowns){
 let state=325
 const rnd=()=> (state=state*16807%2147483647)/2147483647
 const {sin,cos,PI}=Math
 const size=256,pixels=new Uint8Array(size*128*4)
 function oval(x,y,w,h,a,value){
   const r=Math.ceil(Math.max(w,h)),s=sin(a),c=cos(a)
   for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
     const u=Math.round(i+x),v=Math.round(j+y)
     if(u<0||u>=size||v<0||v>=128)continue
     const t=(i*c+j*s)/w,b=(j*c-i*s)/h
     if(t*t+b*b>1)continue
     const f=Math.min(255,value*(.93+.08*b+.045*t))
     pixels.set([f,f,f,255],4*(v*size+u))
   }
 }
 for(let i=0;i<24;i++){
   const a=i*2.4,r=44*Math.sqrt(rnd()),x=63+r*cos(a),y=64+r*sin(a)
   for(let j=0;j<8;j++){
     const t=j*2.4+i,v=6+5*rnd()
     oval(x+v*cos(t),y+v*sin(t),v*.78,v*.32,t,164+83*rnd())
   }
 }
 for(let i=0;i<37;i++){
   const a=i*2.4,r=46*Math.sqrt(rnd()),x=192+r*cos(a),y=64+r*sin(a)
   const v=4+rnd()*3,b=186+rnd()*63
   for(let j=0;j<5;j++){
     const t=j*PI*.4+i
     oval(x+v*cos(t),y+v*sin(t),v*.88,v*.69,t,b)
   }
   oval(x,y,2,2,0,133)
 }
 const map=new T.DataTexture(pixels,size,128)
 map.generateMipmaps=true;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true
 const p=[],uv=[],colors=[],idx=[]
 for(const [x,y,z,w,h,d,c,kind] of crowns){
   if(kind==='pine'||Math.abs(z-2.1-.073*x)>2.4)continue
   const bud=kind==='bud',color=Array.isArray(c)?c:new T.Color(c).toArray()
   for(let j=0;j<(bud?3:7);j++){
     const a=2.4*j+.42*x,v=rnd()*.72+.2,u=cos(a),s=sin(a),r=bud?.88:.68
     const center=[x+u*w*v*.72,y+h*(.55-v*.38),z+s*d*v*.72]
     const n=p.length/3
     for(const [i,k] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
       p.push(center[0]+r*w*(s*i-u*k*.6),center[1]+r*h*k*.89,center[2]-r*d*(u*i+s*k*.6))
       const f=(.92+.21*k)*(.98+.14*j/6)
       colors.push(...color.map(t=>Math.min(1,f*t)))
       uv.push((bud?.5:0)+.25+i*.242,.5+k*.49)
     }
     idx.push(n,n+1,n+2,n+2,n+3,n)
   }
 }
 const g=new T.BufferGeometry()
 for(const [name,array,k] of [['position',p,3],['color',colors,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(array,k))
 g.setIndex(idx);g.computeVertexNormals()
 parts.lakeSprigs=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,map,alphaTest:.41,side:T.DoubleSide}))
}
