import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import districts from './app/src/main/assets/west-lake.json'
import {Map,MapPin,Mic,Plus,Minus,Ship,Compass,Focus,MapPinOff,createElement} from 'lucide'

export const destinations=[
 ['河湾',66,3,3],['磨坊',55,6,8],['豆浆摊',10,5,33],['豆腐铺',23,5,34],
 ['南埠',-23,4,24],['集市',-6,5,33],['酒楼',39,10,29],['茶馆',30,6,13]
]
const words=[['搭桥','过桥'],['磨房','推磨'],['豆浆'],['豆腐'],['南部','船运','码头'],['早市','市场'],['饭店','酒家'],['点茶','茶楼']]
export function identify(sentence){
 return destinations.findIndex(([name],i)=>[name,...words[i]].some(w=>sentence.includes(w)))
}
const $=id=>document.getElementById(id)
const bound=(x,min,max)=>Math.max(min,Math.min(max,x))
function button(parent,id,icon,label,text=false){
 const b=document.createElement('button')
 b.id=id;b.title=label;b.setAttribute('aria-label',label)
 if(icon)b.append(createElement(icon))
 if(text)b.append(label)
 parent.append(b);return b
}
function reflection(m,scene){
 const base=Reflector.ReflectorShader
 const shader={...base,uniforms:{...base.uniforms,time:{value:0}},
 vertexShader:base.vertexShader.replace('void main()', 'varying vec3 wp; void main()').replace('vUv =','wp = (modelMatrix * vec4(position,1.)).xyz; vUv ='),
 fragmentShader:`uniform sampler2D tDiffuse;
 uniform float time;
 varying vec4 vUv;
 varying vec3 wp;
 void main(){
   vec2 uv=vUv.xy/vUv.w;
   vec2 p=wp.xz;
   float u=sin(p.y*11.+p.x*1.53+time*2.)+sin(p.x*3.1-p.y*16.+time*2.7);
   float v=sin(p.x*.96+sin(p.y*6.+time)*.65+time*.77);
   float s=sin(p.y*45.+p.x*5.+time*3.6);
   uv.y+=.0028*(u+v+.45*s);
   uv.x+=.0016*v;
   vec3 refl=texture2D(tDiffuse,uv).rgb;
   float glint=smoothstep(3.5,4.,u+v+s);
   float f=normalize(cameraPosition-wp).y;
   gl_FragColor=vec4(refl*vec3(.72,.87,.91)+vec3(1.,.94,.73)*glint,.18+.56*pow(1.-f,2.)+.15*glint);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`}
 const r=new Reflector(new T.PlaneGeometry(189,125),{textureWidth:960,textureHeight:640,multisample:0,shader})
 r.rotation.x=-Math.PI*.5;r.position.set(0,.033,0)
 r.material.transparent=true;r.material.depthWrite=false
 scene.add(r)
 return r.material.uniforms.time
}
export function lakeView(m,render,go){
 const canvas=render.domElement,scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.06,1600)
 for(const [key,obj] of Object.entries(m)){
   if(!key.startsWith('lake'))continue
   scene.add(obj)
   obj.receiveShadow=true;obj.castShadow=!['lakeWater','lakeGlints','lakeFrame','lakePetals'].includes(key)
 }
 const sun=new T.DirectionalLight(0xffe2ad,3.05)
 sun.position.set(-67,74,34);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-97,right:97,top:86,bottom:-86,near:1,far:220})
 sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.057;sun.shadow.bias=-.00013
 scene.add(sun,new T.HemisphereLight(0xfff9ef,0xc0dbef,1.46))
 const under=new T.Mesh(new T.PlaneGeometry(1800,1800),new T.ShadowMaterial({opacity:.2}))
 under.rotation.x=-Math.PI*.5;under.position.y=-3.86;under.receiveShadow=true;scene.add(under)
 scene.background=new T.Color(0xeaf1e4)
 scene.fog=new T.Fog(0xe4f1ed,100,280)
 const clock=reflection(m,scene)
 const jets=[[0,15,19,4],[13,-7,13,5],[-18,-8,8,3],[-24,10,5,3],[33,-5,7,4],[15,20,5,1.6]]
 let active=true,close=false,pins=false,x=0,z=0,zoom=1,yaw=0
 const overlay=$('lakeUI'),menu=$('places'),bar=$('mapbar'),tools=$('zoom'),points=$('pins')
 const open=button(bar,'showPlaces',Map,'去往',true)
 const mic=button(bar,'listen',Mic,'语音选地点')
 const sail=button(bar,'sail',Ship,'泛舟',true)
 const mark=button(tools,'showPins',MapPin,'地名')
 const home=button(tools,'centerLake',Focus,'回到全览')
 const more=button(tools,'closer',Plus,'放大'),less=button(tools,'further',Minus,'缩小')
 const reset=()=>{yaw=0;focus(-1);displayPins(false)}
 function zoomBy(k){
   zoom=bound(zoom*k,.86,5)
   more.disabled=zoom>=5;less.disabled=zoom<=.86
 }
 home.onclick=reset;more.onclick=()=>zoomBy(1.32);less.onclick=()=>zoomBy(1/1.32)
 function toggle(value){
   close=value
   sail.replaceChildren(createElement(value?Compass:Ship),value?'全览':'泛舟')
   sail.setAttribute('aria-label',value?'全览':'泛舟');sail.title=sail.textContent
   more.hidden=less.hidden=mark.hidden=home.hidden=value
   document.body.classList.toggle('afloat',value&&active)
 }
 let area=-1,selected=-1
 function displayPins(value){
   pins=value
   mark.replaceChildren(createElement(pins?MapPinOff:MapPin))
   mark.setAttribute('aria-pressed',String(pins))
   mark.title=pins?'收起地名':'展开地名'
 }
 const overview=button(bar,'regions',Compass,'八区',true)
 const original=destinations.map(([name],i)=>{
   const b=button(menu,'go'+i,null,name,true)
   b.onclick=()=>go(i)
   return b
 })
 const town=button(menu,'goTown',null,'全镇',true)
 town.onclick=()=>go(8)
 function sites(){
   return area<0?districts.map(a=>[a.name,a.x,a.z]):districts[area].sites
 }
 const pinsList=[]
 function panel(){
   const a=districts[area]
   const title=document.querySelector('h1')
   title.textContent=close?'苏堤舟行':a?a.name:'西湖春晓'
   overview.lastChild.textContent=a?'全湖':'八区'
   overview.title=overview.lastChild.textContent
   overview.setAttribute('aria-label',overview.title)
   $('locale').textContent=close||!a?'':selected<0?a.about:a.sites[selected][0]+' · '+a.name
   zoomBy(1);displayPins(pins)
   points.replaceChildren();pinsList.length=0
   sites().forEach(([name,,,id],j)=>{
     const b=button(points,'pin'+j,id!=null?MapPin:null,name,true)
     b.className=id!=null?'actionPin':area<0?'areaPin':'sightPin'
     // Pointer input shares the map drag threshold. Keep native keyboard activation.
     b.onclick=e=>{if(e.detail===0)select(j)}
     pinsList.push(b)
   })
 }
 function focus(i){
   toggle(false);area=i;selected=-1
   const a=districts[i]
   x=a?.x??0;z=a?.z??0;zoom=a?.zoom??1
   pins=i<0||!a.sites.some(s=>s[3]!=null);showMenu(false);panel()
 }
 function select(i){
   if(area<0)return focus(i)
   const [name,u,v,id]=sites()[i]
   if(id!=null)return go(id)
   x=u;z=v;zoom=5;selected=i;zoomBy(1)
   $('locale').textContent=name+' · '+districts[area].name
   showMenu(false)
 }
 function showMenu(b,regions=false){
   menu.hidden=!b;open.setAttribute('aria-expanded',String(b&&!regions))
   overview.setAttribute('aria-expanded',String(b&&regions&&area<0))
   walk.setAttribute('aria-expanded',String(b&&regions&&area>=0))
   if(!b)return
   menu.replaceChildren()
   if(!regions){menu.append(...original,town);return}
   sites().forEach(([name,,,id],j)=>{
     button(menu,'place'+j,id!=null?MapPin:null,name,true).onclick=()=>select(j)
   })
 }
 overview.onclick=()=>area<0?showMenu(menu.hidden||!$('place0'),true):focus(-1)
 open.onclick=()=>showMenu(menu.hidden||!$('go0'))
 mark.onclick=()=>{showMenu(false);displayPins(!pins)}
 sail.onclick=()=>{toggle(!close);showMenu(false);panel()}
 const walk=button(tools,'districtList',Map,'本区名录')
 walk.onclick=()=>showMenu(menu.hidden||!$('place0'),true)
 function projectSite(i){
   const [,u,w]=sites()[i]
   const h=m.lakeRelief.userData.height(u,w)
   const p=new T.Vector3(u,h+(area<0?4:2),w).project(cam)
   return [(p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2]
 }
 const Recognize=window.SpeechRecognition||window.webkitSpeechRecognition
 mic.hidden=!Recognize
 let rec,timeout
 function hint(s){$('heard').textContent=s;clearTimeout(timeout);timeout=setTimeout(()=>$('heard').textContent='',3400)}
 mic.onclick=()=>{
   if(rec){cancelSpeech();return}
   try{
     const request=new Recognize()
     rec=request;rec.lang='zh-CN';rec.maxAlternatives=1
     rec.onresult=e=>{
       if(rec!==request)return
       const i=identify(e.results[0][0].transcript)
       const region=districts.findIndex(a=>e.results[0][0].transcript.includes(a.name))
       if(!active)return
       if(i!==-1)go(i)
       else if(region>=0)focus(region)
       else{hint('没听清地名');showMenu(true)}
     }
     rec.onerror=()=>{if(active&&rec===request){hint('语音暂不可用');showMenu(true)}}
     rec.onend=()=>{if(rec===request){mic.removeAttribute('aria-pressed');rec=null}}
     rec.start();mic.setAttribute('aria-pressed','true');hint('在听…')
   }catch{rec=null;hint('语音暂不可用');showMenu(true)}
 }
 function cancelSpeech(){
   const pending=rec;rec=null;mic.removeAttribute('aria-pressed')
   pending?.abort();hint('')
 }
 const touch=new globalThis.Map()
 let tap=null

 const viewDistance=()=>Math.max(225,Math.min(area<0?750:315,359*innerHeight/innerWidth+49))/zoom
 const viewTilt=()=>area>=0?.98:.74-.23*(zoom-1)/4
 const targetHeight=()=>area>=0?Math.max(3,m.lakeRelief.userData.height(x,z)+2):3
 // Intersect the screen ray with the horizontal plane through the target.
 function offset(px,py){
   const tilt=viewTilt(),scale=2*Math.tan(16*Math.PI/180)/innerHeight
   const dx=(px-innerWidth/2)*scale,dy=(py-innerHeight/2)*scale
   const s=Math.sin(tilt),distance=viewDistance()*s/(s+Math.cos(tilt)*dy)
   return [dx*distance,dy*distance/s]
 }
 function move(px,py,u,v,k=1){
   if(close){yaw=bound(yaw-(u-px)*.004,-1.06,1.06);return}
   const [a,b]=offset(px,py)
   if(k!==1)zoomBy(k)
   const [c,d]=offset(u,v)
   x=bound(x+a-c,-92,92);z=bound(z+b-d,-62,62)
 }
 for(const surface of [points,canvas])surface.addEventListener('wheel',e=>{
   if(!active)return
   e.preventDefault()
   if(!close)move(e.clientX,e.clientY,e.clientX,e.clientY,Math.exp(-e.deltaY*.0014))
 },{passive:false})
 function cancelTouch(){touch.clear();tap=null}
 window.addEventListener('blur',cancelTouch)
 window.addEventListener('resize',cancelTouch)
 for(const surface of [points,canvas])surface.addEventListener('pointerdown',e=>{
   if(!active)return
   e.stopImmediatePropagation()
   if(e.button!==0)return
   const dismissed=!menu.hidden
   if(rec)cancelSpeech()
   showMenu(false);canvas.setPointerCapture(e.pointerId)
   touch.set(e.pointerId,e);tap=!dismissed&&touch.size===1?e:null
 },true)
 canvas.addEventListener('pointermove',e=>{
   const prev=touch.get(e.pointerId)
   if(!prev||!active)return
   if(tap&&Math.hypot(tap.clientX-e.clientX,tap.clientY-e.clientY)<=7)return
   tap=null
   if(touch.size===1)move(prev.clientX,prev.clientY,e.clientX,e.clientY)
   else if(touch.size===2&&!close){
     const other=[...touch.values()].find(t=>t.pointerId!==e.pointerId)
     const gap=p=>Math.max(9,Math.hypot(p.clientX-other.clientX,p.clientY-other.clientY))
     const mid=p=>[(p.clientX+other.clientX)/2,(p.clientY+other.clientY)/2]
     move(...mid(prev),...mid(e),gap(e)/gap(prev))
   }
   touch.set(e.pointerId,e)
 })
 for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{
   if(!touch.delete(e.pointerId))return
   const start=tap
   tap=null
   if(!start||type!=='pointerup'||close||e.timeStamp-start.timeStamp>600||
      Math.hypot(e.clientX-start.clientX,e.clientY-start.clientY)>7)return
   const label=pinsList.indexOf(start.target.closest('button'))
   if(label>=0){select(label);return}
   let closest=-1,best=bound(innerHeight*42/viewDistance()*.13,19,39)
   for(let i=0;i<sites().length;i++){
     const [u,v]=projectSite(i),d=Math.hypot(e.clientX-u,e.clientY-v-6)
     if(d<best){best=d;closest=i}
   }
   if(closest>=0)select(closest)
 })
 window.addEventListener('keydown',e=>{
   if(!active||e.key!=='Escape')return
   if(rec)cancelSpeech()
   else if(!menu.hidden)showMenu(false)
   else if(close){toggle(false);panel()}
   else if(selected>=0)focus(area)
   else reset()
 })
 function draw(t){
   clock.value=t
   m.lakeWheel.position.set(55,1.66,6.69);m.lakeWheel.rotation.z=t*.64
   for(let j=0;j<6;j++){
     const b=m['lakeBoat'+j],a=j*4+t*(.046+j*.004),[cx,cz,w,h]=jets[j]
     b.position.set(cx+w*Math.sin(a),.044*Math.sin(2*t+j),cz+h*Math.cos(a))
     b.rotation.y=Math.atan2(h*Math.sin(a),w*Math.cos(a))
     b.rotation.x=.034*Math.cos(t*2.1+j)
   }
   m.lakeGlints.position.set(.22*Math.sin(t*.48),.021*Math.sin(t*1.79),.082*Math.cos(t*.74))
   m.lakePetals.position.set(1.33*Math.sin(t*.31),.08*Math.cos(t*1.52),Math.sin(t*.44))
   const u=3+2.46*Math.sin(t*.37)
   m.lakeWalk.position.set(u,.995+.04*Math.cos(t*11),2.1+u*.073)
   cam.aspect=innerWidth/innerHeight
   cam.fov=close?59:32
   const distance=viewDistance()
   if(close){
     cam.position.set(4+1.28*Math.sin(.13*t),1.31+.046*Math.sin(t),11.5)
     cam.lookAt(cam.position.x+12*Math.sin(yaw+.49),2.11,11.5-12*Math.cos(yaw+.49))
     scene.fog.near=6;scene.fog.far=83
   }else{
     const tilt=viewTilt()
     const y=targetHeight()
     cam.position.set(x,y+distance*Math.sin(tilt),z+distance*Math.cos(tilt))
     cam.lookAt(x,y,z)
     scene.fog.near=distance-8;scene.fog.far=distance+108
   }
   cam.updateProjectionMatrix();cam.updateMatrixWorld()
   points.hidden=close||area<0&&!pins||!menu.hidden
   walk.hidden=close||area<0
   if(!points.hidden){
     const shown=[]
     const order=pinsList.map((_,i)=>i).sort((i,j)=>Number(sites()[j][3]!=null)-Number(sites()[i][3]!=null))
     for(const i of order){
       const [u,v]=projectSite(i)
       const b=pinsList[i],w=area<0?90:83
       if((!pins&&sites()[i][3]==null)||u<-5||v<16||u>innerWidth+5||v>innerHeight-28){
         b.hidden=true;continue
       }
       let placed=false
       for(const dy of [-19,20,-57,58,-94,95]){
         const px=bound(u,50,innerWidth-53),py=v+dy
         const narrow=innerWidth<=600&&innerHeight>=580
         if(py<28||py>innerHeight-(narrow?170:99)||px<315&&py<(area<0?108:165)||!narrow&&px>innerWidth-107&&Math.abs(py-innerHeight/2)<145)continue
         if(shown.some(([a,h])=>Math.abs(a-px)<w+6&&Math.abs(h-py)<37))continue
         b.style.left=px+'px';b.style.top=py+'px'
         placed=true;shown.push([px,py]);break
       }
       b.hidden=!placed
     }
   }
   render.render(scene,cam)
 }
 function show(on){
   active=on;overlay.hidden=!on;showMenu(false);touch.clear();tap=null
   document.body.classList.toggle('onLake',on)
   document.body.classList.toggle('afloat',close&&on)
   if(!on)cancelSpeech()
   else panel()
 }
 return {draw,show}
}
