import * as T from 'three'

// Semi-transparent ribbons follow the valley, with the same alpha texture
// on the native meshes and the WebGL scene. No camera-facing sky plane.
const {sin,cos,abs,min,max,floor}=Math
function hash(x,z){
 let a=Math.imul(x,1973)^Math.imul(z,9277)
 a=Math.imul(a^(a>>>15),0x45d9f3b)
 return ((a^(a>>>16))&65535)/65535
}
function noise(x,z){
 const u=floor(x),v=floor(z)
 let a=x-u,b=z-v
 a*=a*(3-2*a);b*=b*(3-2*b)
 return (1-b)*((1-a)*hash(u,v)+a*hash(u+1,v))+b*((1-a)*hash(u,v+1)+a*hash(u+1,v+1))
}
export function valleyFog(parts){
 for(let layer=0;layer<3;layer++){
   const w=512,h=128,pixels=new Uint8Array(w*h*4)
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){
     const x=i/w,y=j/h,k=4*(j*w+i)
     const warp=noise(x*7+layer*3,y*2)*.22+.047*sin(x*15)
     const n=.51*noise(x*8,y*4)+.32*noise(x*24,y*9)+.17*noise(x*56,y*13)
     const falloff=max(0,1-(x*2-1)**2)*max(0,1-((y-.39-warp)*2.95)**2)
     const alpha=falloff**1.7*max(0,n-.17)
     pixels.set([235,249,246,min(178,alpha*(layer?197:232))],k)
   }
   const map=new T.DataTexture(pixels,w,h)
   map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true
   map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true
   const pos=[],uv=[],idx=[]
   const bands=layer===2?[
     [20,4,-26,41,7,.04],[21,9,-31,34,8,-.17],[13,14,-35,39,8,.14],[33,6,-25,23,6,.3]
   ]:layer?[
     [-51,9,-16,41,7,-.74],[-15,13,-32,52,10,.07],[32,9,-23,48,8,.14],[66,12,-7,44,8,1.04]
   ]:[
     [-53,17,-35,48,9,-.42],[-26,19,-42,51,12,.13],[17,16,-39,61,10,-.09],
     [53,19,-36,49,11,.24],[73,8,9,47,7,1.3],[-60,7,7,36,6,-1.09]
   ]
   for(const [x,y,z,width,height,angle] of bands){
     for(let i=0;i<=24;i++){
       const t=i/24,d=(t-.5)*width
       for(let j=0;j<2;j++){
         const cross=sin(t*5+x)*1.6+(j-.5)*height*.91
         pos.push(x+d*cos(angle)+cross*sin(angle),y+height*((j-.5)*.81+.097*cos(t*7+z)),z+d*sin(angle)-cross*cos(angle))
         uv.push(t,j)
       }
       const b=pos.length/3-2
       if(i)idx.push(b-2,b,b+1,b-2,b+1,b-1)
     }
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(idx);g.computeVertexNormals()
   const material=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:T.DoubleSide})
   material.forceSinglePass=true
   const mesh=new T.Mesh(g,material)
   mesh.renderOrder=3+layer
   parts['lakeMist'+layer]=mesh
 }
}
