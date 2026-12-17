import * as T from 'three'
export function kitchen(m){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(38,1,.1,150)
 scene.background=new T.Color(0x264942)
 const sun=new T.DirectionalLight(0xffdeb0,2.17)
 sun.position.set(-6,12,8);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:.1,far:40})
 sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.015
 const fire=new T.PointLight(0xff6727,0,6)
 fire.position.set(-3,1.25,4)
 scene.add(sun,fire,new T.HemisphereLight(0xfff4df,0xb9cdd2,1.65))
 for(const [name,obj] of Object.entries(m))if(name.startsWith('kitchen')){
   obj.receiveShadow=obj.castShadow=true;scene.add(obj)
 }

 let paper
 const reach=[0,0]
 let side=-1,at=-5000
 function riverfront(i,n){
   scene.background=paper??=silk()
   {
     const ratio=cam.aspect*1024/1680
     paper.repeat.set(Math.min(1,ratio),Math.min(1,1/ratio))
     paper.offset.set((1-paper.repeat.x)/2,(1-paper.repeat.y)/2)
   }

   const now=performance.now(),t=now*.001,age=(now-at)*.001
   const place=(name,x,y,z,ry=0,rx=0)=>{
     const o=m['kitchenBay'+name]
     o.position.set(x,y,z);o.rotation.set(rx,ry,0,'YXZ')
   }
   const water=.045*Math.sin(t*2)
   place('Ripples',.24*Math.sin(t),0,0)
   place('Boat',5.91,-.53+water,6.35)
   m.kitchenBayGift.visible=!!i&&age<2.2
   m.kitchenBayMilkGift.visible=!i&&age<2.2
   for(let j=0;j<2;j++){
     const s=j?1:-1,given=age<2.2&&side===j
     const x=s*(5.28+(given?.36*(1-Math.cos(age*2.85)):0)),z=j?6.28:5.8,y=j?-.19+water:.21
     const a=-s*(1.04+.06*Math.sin(t+j)),sn=Math.sin(a),cs=Math.cos(a)
     reach[j]+=((room.aim===j||given?1:n===(i?5:3)?.38:0)-reach[j])*.19
     const h=reach[j],lift=1.3+.36*h
     place('Body'+j,x,y,z,a)
     place('Head'+j,x,y+2.04+.04*Math.sin(t*3+j),z,a*.78,-.12-.28*h+(given?.19*Math.sin(age*8):0))
     for(const d of [-1,1])place('Arm'+j+(d<0?'L':'R'),x+d*.42*cs,y+1.31,z-d*.42*sn,a,.42-.83*h)
     if(!j)place('Bowl',x+sn*1.06,y+lift-.16,z+cs*1.06,a)
     if(given)place(i?'Gift':'MilkGift',x+sn*1.06,y+lift+.06,z+cs*1.06,a)
   }
 }
 function fit(){
     cam.aspect=innerWidth/innerHeight
     cam.position.set(0,.53,.85).multiplyScalar(Math.max(innerHeight<530?32:28,31/cam.aspect))
     cam.lookAt(0,1,1);cam.updateProjectionMatrix()
     cam.updateMatrixWorld()
 }
 const room={
   fit,cam,aim:-1,delivered(j){side=j;at=performance.now()},reset(){at=-5000;room.aim=-1},
   hit(e,n){
     const ray=new T.Raycaster()
     ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam)
     return ray.ray.distanceToPoint(new T.Vector3(...(!n?[-3,.85,3.2]:n<3?[-3,2.7,1]:[3,3,1])))<(n?2.35:1.5)
   },
   draw(render,i,n,t){
     fit();riverfront(i,n)
     m.kitchenFilled.visible=!i&&n===3;m.kitchenMilk.visible=!i;m.kitchenTofu.visible=!!i
     m.kitchenFire.visible=n>0&&n<3
     m.kitchenFire.position.set(-3,0,3.22);m.kitchenFire.scale.y=.94+.1*Math.sin(13*t)
     fire.intensity=m.kitchenFire.visible?12+2*Math.sin(13*t):0
     m.kitchenSoup.visible=n>0&&(!i||n<4)
     m.kitchenSpoon.visible=n>0&&n<3
     m.kitchenSpoon.position.set(-3,2.72,1);m.kitchenSpoon.rotation.y=Math.sin(t*n*2)
     m.kitchenPress.visible=!!i
     m.kitchenPress.position.set(3,n===5?3.67:n===4?3.18:3.45,1)
     m.kitchenCurd.visible=i===1&&n>=4
     for(let j=0;j<3;j++){
       const a=m['kitchenSteam'+j],u=(t*.64+j/3)%1
       a.visible=n>=2&&n<4;a.position.set(-4+j+.22*Math.sin(u*6),2.8+u*2.5,1)
       a.scale.setScalar(Math.sin(u*Math.PI))
     }
     render.render(scene,cam)
   }
 }
 return room
}

// A quiet painted horizon behind the cutaway, never a wall in the headset.
function silk(){
 const el=document.createElement('canvas')
 el.width=1680;el.height=1024
 const c=el.getContext('2d')
 const wash=c.createLinearGradient(0,0,0,1024)
 wash.addColorStop(0,'#e7e7d3');wash.addColorStop(.44,'#e1e5d5');wash.addColorStop(.83,'#95b5a6');wash.addColorStop(1,'#cad1b9')
 c.fillStyle=wash;c.fillRect(0,0,1680,1024)
 let seed=42
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 for(let j=0;j<5;j++){
   const g=c.createLinearGradient(0,90+j*65,0,410+j*53)
   g.addColorStop(0,'rgba(49,101,98,'+(.23+j*.1)+')')
   g.addColorStop(1,'rgba(202,219,199,0)')
   c.fillStyle=g;c.beginPath();c.moveTo(0,820)
   for(let x=0;x<=1680;x+=2){
     const a=x*.008+j*2.36
     const y=205+66*j+69*Math.sin(a)+39*Math.cos(a*2.23)+17*Math.sin(a*3.58)+7*Math.cos(a*11)+rand()*7
     c.lineTo(x,y)
   }
   c.lineTo(1680,820);c.fill()
 }
 c.fillStyle='#46685e77'
 for(let j=0;j<6;j++){
   const w=10+2*j,y=202+j*19
   c.fillRect(1460-w*.54,y,w*1.08,19)
   c.beginPath();c.moveTo(1460,y-10);c.lineTo(1460+w,y);c.lineTo(1460+w+7,y-2);c.lineTo(1460+w-1,y+4);c.lineTo(1460-w,y+4);c.lineTo(1460-w-7,y-2);c.closePath();c.fill()
 }
 c.fillRect(1459,173,2,29)
 for(let i=0;i<850;i++){
   c.fillStyle=rand()<.4?'#fffbe33b':'#487f7118'
   c.fillRect(rand()*1680,557+rand()*465,rand()*117,rand()*2)
 }
 const im=c.getImageData(0,0,1680,1024)
 for(let p=0;p<im.data.length;p+=4){
   const h=rand()*10-5
   for(let j=0;j<3;j++)im.data[p+j]+=h
 }
 c.putImageData(im,0,0)
 const tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace
 return tex
}
