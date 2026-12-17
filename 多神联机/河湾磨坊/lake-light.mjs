import * as T from 'three'

// Project the static meshes into the sun's frame and the reflected table view.
// Both bakes are export-only. Moving boats, walkers and highlights stay separate.
const {min,max,sin,cos,ceil,floor,abs,exp,pow}=Math
const clamp=v=>min(1,max(0,v))
const staticLake=([k])=>k.startsWith('lake')&&!/^lake(Water|Glints|Petals|Walk|Pilgrim|Companion|Wheel|Boat|Wake|Gate|Frame|Foliage|Cabin|Awning|Basket|Family|Pals|Child|Errand|Cake|Produce|Vendor|Buyer|Porter|Freight|Player|Toast|Pluck|Barge|Scull|Guests|Waiter|Friends|Lamp|Gold|Afterglow|Mist|Sprigs)/.test(k)

function project(objects,w,h,dx,dz,mirror){
 const height=new Float32Array(w*h).fill(-100)
 const rgb=mirror?new Float32Array(w*h*3):null
 const sx=w/192,sy=h/128
 const px=(x,y)=>(96+x+y*dx)*sx,py=(z,y)=>(64+z+y*dz)*sy
 for(const [,obj] of objects){
   const {position:p,color:c}=obj.geometry.attributes,idx=obj.geometry.index?.array
   const n=idx?.length??p.count
   for(let i=0;i<n;i+=3){
     const a=idx?idx[i]:i,b=idx?idx[i+1]:i+1,d=idx?idx[i+2]:i+2
     const ah=p.getY(a),bh=p.getY(b),dh=p.getY(d)
     if(max(ah,bh,dh)<0)continue
     const x=px(p.getX(a),ah),z=py(p.getZ(a),ah)
     const u=px(p.getX(b),bh),v=py(p.getZ(b),bh)
     const s=px(p.getX(d),dh),t=py(p.getZ(d),dh)
     const den=(u-x)*(t-z)-(s-x)*(v-z)
     if(abs(den)<.00001)continue
     const left=max(0,ceil(min(x,u,s))),right=min(w-1,max(x,u,s))
     const top=max(0,ceil(min(z,v,t))),bottom=min(h-1,max(z,v,t))
     for(let j=top;j<=bottom;j++)for(let k=left;k<=right;k++){
       const m=((k-x)*(t-z)-(j-z)*(s-x))/den
       const l=((j-z)*(u-x)-(k-x)*(v-z))/den
       if(m<0||l<0||m+l>1)continue
       const pos=j*w+k,y=ah+(bh-ah)*m+(dh-ah)*l
       // For the reflected ray, the closest surface to the water wins.
       const depth=mirror?-y:y
       if(y<0||depth<=height[pos])continue
       height[pos]=depth
       if(rgb)for(let q=0;q<3;q++)rgb[3*pos+q]=c.array[a*3+q]*(1-m-l)+c.array[b*3+q]*m+c.array[d*3+q]*l
     }
   }
 }
 function shadow(x,y,z){
   const u=Math.round(px(x,y)),v=Math.round(py(z,y))
   if(u<2||u>=w-2||v<2||v>=h-2)return 0
   let total=0
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)total+=clamp((height[(v+j)*w+u+i]-y-.19)*2)
   return total/9
 }
 return {height,rgb,shadow}
}
export function bakeLake(assets){
 const objects=Object.entries(assets).filter(staticLake)
 const light=project(objects,2304,1536,1.07,-.56,false)
 const w=1536,h=1024
 const mirror=project(objects,w,h,0,.96,true)
 for(const [k,o] of objects){
   const {position:p,normal:n,color:c}=o.geometry.attributes
   for(let i=0;i<p.count;i++){
     const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
     const fog=clamp((-z-21)/45)*.38
     const facing=clamp((n.getY(i)-n.getX(i)*1.07+n.getZ(i)*.56)*.68)
     const lit=facing*(1-light.shadow(x,y,z))
     const ambient=k==='lakeRelief'?.85:.78
     const shade=ambient+.57*lit
     c.setXYZ(i,c.getX(i)*(shade+.13*lit)*(1-fog)+.31*fog,
       c.getY(i)*(shade+.041)*(1-fog)+.53*fog,c.getZ(i)*(1.04+.075*lit)*(1-fog)+.55*fog)
     for(let a=0;a<3;a++){
       const value=c.array[i*3+a]
       if(!(value>=0&&Number.isFinite(value)))throw Error('Invalid light on '+k)
       c.array[i*3+a]=min(1,value)
     }
   }
 }
 const water=assets.lakeWater,g=water.geometry,p=g.attributes.position
 const data=new Uint8Array(w*h*4),uv=new Float32Array(2*p.count)
 for(let i=0;i<p.count;i++){
   uv[2*i]=p.getX(i)/192+.5;uv[2*i+1]=p.getZ(i)/128+.5
 }
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const x=i/8-96,z=j/8-64,k=j*w+i
   const wave=sin(z*9.9+x*.9)+.58*sin(z*18+x*2.45)+.34*cos(z*39+x*2.9)
   const u=i+Math.round(wave*1.28),v=j+Math.round(wave*1.78+cos(z*5+x*.46))
   const q=u+w*v
   const y=u<0||u>=w||v<0||v>=h?100:-mirror.height[q]
   const amount=y<45?.76*exp(-y*.067):0
   const shadow=light.shadow(x,0,z)
   const shine=pow(max(0,wave/1.92),6)*exp(-((x+18-z*.49)**2)/179)
   const tint=[.085,.36,.39]
   for(let a=0;a<3;a++){
     const reflected=amount?mirror.rgb[3*q+a]:0
     // Encode the water modulation as an sRGB base colour. Vertex colours
     // supply the separate depth tint and the shallow bands at the shore.
     const ratio=(1-amount+amount*min(2.7,(reflected*.67+.018)/tint[a]))*(1-shadow*(.51-.08*a))
     const value=ratio*(.98+.061*wave)+shine*(1.5-.51*a)
     data[k*4+a]=Math.round(255*pow(clamp(value/1.32),1/2.2))
   }
   data[k*4+3]=255
 }
 const c=g.attributes.color
 for(let i=0;i<c.count;i++)c.setXYZ(i,1.32*c.getX(i),1.32*c.getY(i),1.32*c.getZ(i))
 g.setAttribute('uv',new T.BufferAttribute(uv,2))
 const map=new T.DataTexture(data,w,h)
 map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true
 water.material.map=map
}
