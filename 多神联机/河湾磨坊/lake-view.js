import {LakeClock,notebook,teaLine} from './lake-story.mjs'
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
 const shader={...base,uniforms:{...base.uniforms,time:{value:0},night:{value:0},amber:{value:0}},
 vertexShader:base.vertexShader.replace('void main()', 'varying vec3 wp; void main()').replace('vUv =','wp = (modelMatrix * vec4(position,1.)).xyz; vUv ='),
 fragmentShader:`uniform sampler2D tDiffuse;
 uniform float time,night,amber;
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
   float run=p.x+18.-.49*p.y;
   float glint=smoothstep(2.56,3.85,u+v+s)*(.17+.83*exp(-run*run*.006));
   float shimmer=mix(.013,.0025,night)*(u+.6*v+.36*s);
   vec3 sky=vec3(.026,.12,.13)*(.58+.42*cos(p.y*.17));
   refl=mix(refl,sky,smoothstep(.64,.93,refl.g)*.49);
   float f=normalize(cameraPosition-wp).y;
   glint*=1.-.84*night;
   refl+=vec3(.28,.072,.014)*amber*exp(-pow(abs(p.x+31.-.34*p.y)*.14,2.));
   gl_FragColor=vec4(refl*vec3(.73,.91,.97)+vec3(1.,.85,.57)*glint+vec3(shimmer),.305+.44*pow(1.-f,2.)+.32*glint);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`}
 const r=new Reflector(new T.PlaneGeometry(189,125),{textureWidth:960,textureHeight:640,multisample:0,shader})
 r.rotation.x=-Math.PI*.5;r.position.set(0,.033,0)
 r.material.transparent=true;r.material.depthWrite=false
 scene.add(r)
 return r.material.uniforms
}
export function lakeView(m,render,go,world){
 const canvas=render.domElement,scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.06,1600)
 for(const [key,obj] of Object.entries(m)){
   if(!key.startsWith('lake'))continue
   scene.add(obj)
   if(/^lake(Mist|Wake|Cabin|Gold|Lamp|Afterglow)/.test(key))continue
   obj.receiveShadow=true;obj.castShadow=!['lakeWater','lakeGlints','lakeFrame','lakePetals','lakeFoliage'].includes(key)
 }
 const sun=new T.DirectionalLight(0xffdeac,3.24)
 sun.position.set(-78,73,41);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-97,right:97,top:86,bottom:-86,near:1,far:220})
 sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.057;sun.shadow.bias=-.00013
 const skyLight=new T.HemisphereLight(0xfff6e6,0xb6deef,1.53)
 scene.add(sun,skyLight)
 const under=new T.Mesh(new T.PlaneGeometry(1800,1800),new T.ShadowMaterial({opacity:.2}))
 under.rotation.x=-Math.PI*.5;under.position.y=-3.86;under.receiveShadow=true;scene.add(under)
 scene.background=new T.Color(0xeaf1e4)
 scene.fog=new T.Fog(0xe2efed,92,268)
 const clock=reflection(m,scene)
 const jets=[[0,15,19,4],[13,-7,13,5],[-18,-8,8,3],[-24,10,5,3],[33,-5,7,4],[15,20,5,1.6]]
 let active=true,close=false,pins=false,x=0,z=0,zoom=1,yaw=0
 const overlay=$('lakeUI'),menu=$('places'),bar=$('mapbar'),tools=$('zoom'),points=$('pins')
 const open=button(bar,'showPlaces',Map,'去往',true)
 const mic=button(bar,'listen',Mic,'语音选地点')
 const sail=button(bar,'sail',Ship,'泛舟',true)
 const story=new LakeClock(),news=$('streetNews')
 const modes=['自动','晨雾','夕照','灯火','白昼']
 const hourButton=button(tools,'lakeHour',null,'自动',true)
 let mode=0,seconds=0,dawn=1,sunset=0,dusk=0
 function labelHour(){
   hourButton.textContent=modes[mode]
   hourButton.title='时辰 · '+modes[mode]+'，点击切换至'+modes[(mode+1)%modes.length]
   hourButton.setAttribute('aria-label',hourButton.title)
 }
 labelHour()
 hourButton.onclick=()=>{mode=(mode+1)%modes.length;story.seek(mode);labelHour();save()}
 const ramp=x=>T.MathUtils.smoothstep(x,0,1)
 const tint=new T.Color()
 function sky(t,dt){
   const instant=seconds===0
   seconds+=dt
   const hour=story.live
   const approach=(old,index,value,s)=>instant?(mode?Number(mode===index):value):old+T.MathUtils.clamp((mode?Number(mode===index):value)-old,-dt/1.4,dt/s)
   dawn=approach(dawn,1,1-ramp((hour-15)/27)+ramp((hour-166)/14),1.6)
   sunset=approach(sunset,2,ramp((hour-78)/25)-ramp((hour-114)/22),1.6)
   dusk=approach(dusk,3,ramp((hour-111)/30)-ramp((hour-158)/22),5)
   const n=ramp(dusk*1.46)
   const blend=(color,base,morn,evening,night)=>color.setHex(base).lerp(tint.setHex(morn),dawn).lerp(tint.setHex(evening),sunset).lerp(tint.setHex(night),n)
   blend(scene.background,0xeaf1e4,0xf1ecda,0xffc38a,0x0d1b31)
   blend(scene.fog.color,0xe2efed,0xdceae4,0xffbb87,0x193151)
   blend(sun.color,0xffdeac,0xffdaa3,0xff9349,0x8caaff)
   blend(skyLight.color,0xfff6e6,0xdff5ff,0xffc194,0x789dea)
   blend(skyLight.groundColor,0xb6deef,0x96ced6,0xae8196,0x345180)
   sun.position.set(-78+122*dawn-9*sunset,73-31*dawn-45*sunset,41+23*dawn-58*sunset)
   sun.intensity=(3.24-.55*dawn+1.03*sunset)*(1-.78*n)
   skyLight.intensity=1.53-.31*sunset-.79*n
   clock.night.value=n
   clock.amber.value=sunset
   if(document.body.classList.contains('lakeDark')!==(n>.46))document.body.classList.toggle('lakeDark',n>.46)
   const fade=(obj,a)=>{obj.visible=a>.004;obj.material.opacity=a}
   fade(m.lakeMist0,.58+.42*dawn-.43*n)
   fade(m.lakeMist1,.55+.45*dawn-.42*n)
   fade(m.lakeMist2,dawn)
   m.lakeSprigs.material.color.setRGB(1-.82*n,1-.24*sunset-.71*n,1-.44*sunset-.51*n)
   fade(m.lakeGold,sunset)
   fade(m.lakeAfterglow,sunset)
   m.lakeMist2.position.set(3.6*Math.sin(.139*t),.51*Math.cos(.23*t),.81*Math.sin(.15*t))
   m.lakeGold.position.set(.27*Math.sin(t),.006*Math.cos(t*2),.17*Math.cos(t*.93))
   for(let i=0;i<6;i++){
     const a=ramp((dusk-.18-.127*i)*6)
     fade(m['lakeLamp'+i],a)
     fade(m['lakeCabin'+i],a)
   }
 }
 const rounds=[
   [0,-6,34.6,1,'清波早市'],[1,-24.4,18.8,4,'南埠接货'],[0,-6,34.6,2,'日暮收摊'],
   [0,39,32.5,3,'酒楼夜宴'],[6,28,18.1,3,'孤山茶叙']
 ]
 let stop=-1,fold=0,sailing=0
 const visitStreet=button(bar,'streetTour',null,'观市',true)
 visitStreet.title='依次看早市、接货、收摊、夜宴和茶叙'
 visitStreet.onclick=()=>street(false)
 function street(restoring){
   if(!restoring)stop=(stop+1)%rounds.length
   const [district,u,v,index,name]=rounds[stop]
   focus(district);x=u;z=v;zoom=(innerWidth<innerHeight?8.6:13)*(stop===1?.8:1)
   if(!restoring){
     mode=index;story.seek(mode,true)
     story.tick(stop===4?9:0,mode)
     labelHour();save()
   }
   if(stop===2)fold=0
   displayPins(false);zoomBy(1)
   $('locale').textContent=name
 }
 function streetTime(dt){
   const {sin,cos,PI,abs}=Math
   const reveal=zoom>7&&z>26&&z<37
   m.lakeGates.visible=m.lakeGateRoof.visible=m.lakeGateStone.visible=!reveal
   const t=seconds
   const day=story.preview||story.day,now=mode?story.sample:story.live
   const open=now<95||now>171
   const event=story.frame
   const nearMarket=abs(x+6)<8&&abs(z-34)<6
   const atDock=abs(x+23)<9&&abs(z-19)<8
   const atInn=abs(x-39)<7&&abs(z-33)<7
   const atTea=abs(x-28)<6&&abs(z-18)<5&&now>=132&&now<171
   news.hidden=close||!menu.hidden||zoom<6||!(nearMarket||atDock||atInn||atTea)
   const line=atTea?'第'+day.day+'日 · '+teaLine(event):event.line
   if(!news.hidden&&news.textContent!==line)news.textContent=line
   fold=T.MathUtils.clamp(fold+(open?-dt/2.9:dt/8),0,1)
   const busy=(1-dusk)*(1-sunset)*(1-dawn)
   sailing+=dt*(.46+.71*busy)
   // The porter reaches the street seven seconds after unloading.
   const boatTime=Math.min(10,Math.max(0,now-day.delivery+13))
   const handoff=now-day.delivery
   const thanks=day.thanks&&day.opening[2]>0
   const child=day.previous>=0&&day.previous!==2?ramp((now-5)/2)*(1-ramp((now-(thanks?14:10))/2)):0
   const run=thanks?ramp((now-8)/5):0
   const cx=-2.45-6.09*run,cz=35.1+.55*sin(PI*run)+.94*(1-child)
   pose('Errand',cx,1.12+.04*abs(sin(t*9)),cz,PI+1.55*sin(PI*run),0,.69*child)
   pose('Cake',cx-.15,1.5,cz+.05,0,0,thanks?child*ramp((now-8)*3)*(1-ramp(now-13)):0)
   pose('Porter',-23,.86+.053*abs(sin(6*t)),19.74+6.97*ramp((handoff+6)/5),0,.035*sin(6*t),
     ramp(handoff+7)*(1-ramp(handoff+2)))
   const diverted=event.last&&event.last.time!==8&&event.last.shop>=0&&event.last.want!==event.last.shop?
     ramp((now-event.last.time)/2)*(1-ramp((now-event.last.time-4)/2)):0
   function pose(key,x,y,z,ry=0,rx=0,size=1){
     const obj=m['lake'+key]
     obj.visible=size>.015
     if(!obj.visible)return
     obj.position.set(x,y,z)
     obj.rotation.set(rx,ry,0)
     obj.scale.setScalar(size)
   }
   for(let i=0;i<3;i++){
     const x=-9+3*i,q=ramp((fold-.23*i)/.54)
     pose('Awning'+i,x,3.23,32.78,0,1.55*ramp((q-.2)/.8))
     const stock=event.stock[i],stockSize=1-ramp(q*2.2)
     pose('Produce'+i,x,1.83,34.13,0,0,stock?stockSize:0)
     for(const s of [-1,1])pose('Basket'+i+(s<0?'L':'R'),x+.731*s,1.83,34.13,0,0,stock>(s<0?1:2)?stockSize:0)
     pose('Vendor'+i,x,1.07,33.33,PI*q+.27*sin(t*1.94+i)+(i===0&&event.last?.want===0&&event.last.shop===1?diverted*.89:0),.09*sin(t*2+i),1-ramp((q-.8)*5))
   }
   for(let i=0;i<5;i++){
     const p=t*(.64+i*.051)+i*2.76,line=i>=3
     const move=event.last?.want===i?diverted:0
     const x=line?-6+4.35*sin(p*.43):-9+3*i+.36*sin(p)+(move?move*(3*(event.last.shop-i)-.89):0)
     const z=line?35.99+(i-3)*.73:35.1+.18*cos(p)+.33*move
     pose('Buyer'+i,x,1.116+.056*abs(sin(6*p)),z,line?1.56*Math.tanh(6*cos(p*.43)):PI+.29*sin(p),.06*cos(3*p),
       (line?dawn:1)*(1-ramp(fold*3.1-i*.21)))
   }
   const b=boatTime,approach=ramp(b/6)-ramp((b-12)/6)
   const bx=-33.5+10.5*approach,bz=17.33-.48*sin(PI*approach)
   const bob=.034*sin(2.7*t),oar=sin(boatTime*3)*(1-ramp((b-5)/2))
   pose('Barge',bx,.063+bob,bz)
   const load=1-ramp((b-6.2)/1.1)
   pose('Freight',bx,.063+bob+.49*(1-load),bz,0,0,load)
   pose('Scull',bx-1.58,1.04+bob,bz,-.41*oar,.13*cos(boatTime*3)*(1-ramp((b-5)/2)))
   const dinner=ramp((dusk-.39)*3.4)
   for(let i=0;i<3;i++)pose('Family'+i,40.87,1.16,33.16,.07*sin(t),.042*cos(t*2),event.family===i?dinner:0)
   pose('Child',40.87,1.17,33.91,PI+.16*sin(2*t),.09*sin(3*t),event.family>=0?.72*dinner:0)
   for(let j=0;j<3;j++)pose('Pals'+j,29.87,1.16,18.7,.1*sin(t*1.5+j),.08*cos(t*2+j),event.tea===j?ramp((dusk-.45)*3):0)
   const song=ramp((dusk-.44)*3.4),beat=sin(6*t)
   pose('Player',28,1.16,19.77,.06*sin(2*t),.034*sin(3*t),song)
   pose('Pluck',27.78,1.87+.054*beat,20.13,0,.31*beat,song)
   const cheer=.5+.5*sin(t*2.5)
   pose('Toast',37.73,1.554+.16*cheer,33.36,0,0,ramp((dusk-.23)*3))
   m.lakeToast.rotation.z=-.63*cheer
   for(let i=0;i<2;i++){
     const x=i?28:39,z=i?18.7:33.16,p=t*(i?.91:1.29)
     for(let k=0;k<2;k++){
       pose('Guests'+(2*i+k),x+(k?1.87:-1.87),1.16,z,.095*sin(p*1.87+k*3),.057*cos(2*p+k),
         (!i||event.tea>=0)&&k===1?0:ramp((dusk-.16-.23*k-.08*i)*3.4))
     }
     pose('Waiter'+i,x+.63*sin(p),1.16+.043*abs(sin(6*p)),z-.49+.49*cos(2*p),1.42*sin(p),0,ramp((dusk-.18)*3))
     pose('Friends'+i,x+(i?-.71:-.31),1.16,z+1.06+.14*sin(p),PI+.091*cos(p),.071*sin(2*p),ramp((dusk-.61)*3))
   }
 }
 const toolsKey=button(tools,'lakeTools',null,'更多',true)
 function expandTools(expanded){
   tools.classList.toggle('expanded',expanded)
   toolsKey.setAttribute('aria-expanded',String(expanded))
   toolsKey.textContent=expanded?'收起':'更多'
   toolsKey.setAttribute('aria-label',toolsKey.textContent)
   toolsKey.title=expanded?'收起地图工具':'地名、回正与缩放'
 }
 toolsKey.onclick=()=>expandTools(!tools.classList.contains('expanded'))
 expandTools(false)
 const mark=button(tools,'showPins',MapPin,'地名')
 const home=button(tools,'centerLake',Focus,'回到全览')
 const more=button(tools,'closer',Plus,'放大'),less=button(tools,'further',Minus,'缩小')
 const reset=()=>{yaw=0;focus(-1);displayPins(false)}
 function zoomBy(k){
   zoom=bound(zoom*k,.86,14)
   more.disabled=zoom>=14;less.disabled=zoom<=.86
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
 const viewTilt=()=>area>=0?.98-.08*ramp((zoom-5)/8):.74-.23*ramp((zoom-1)/4)
 const targetHeight=()=>area>=0?Math.max(3,m.lakeRelief.userData.height(x,z)+2)-1.36*ramp((zoom-5)/8):3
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
   if(book.open||!active||e.key!=='Escape')return
   if(rec)cancelSpeech()
   else if(!menu.hidden)showMenu(false)
   else if(close){toggle(false);panel()}
   else if(selected>=0)focus(area)
   else reset()
 })
 function draw(t,dt){
   if(book.open||document.hidden)dt=0
   const f=!mode&&world?.(dt)
   if(f)story.sync(f.day,f.time);else story.tick(dt,mode)
   if(story.frame.second!==savedSecond)save()
   sky(t,dt)
   streetTime(dt)
   clock.time.value=t
   m.lakeMist0.position.set(4.9*Math.sin(t*.071),.58*Math.sin(t*.15),1.3*Math.cos(t*.06))
   m.lakeMist1.position.set(3.7*Math.sin(t*.11+.84),.46*Math.cos(t*.17),.95*Math.sin(t*.1))
   m.lakeWheel.position.set(55,1.66,6.69);m.lakeWheel.rotation.z=t*.64
   for(let j=0;j<6;j++){
     const b=m['lakeBoat'+j],a=j*4+sailing*(.046+j*.004),[cx,cz,w,h]=jets[j]
     b.position.set(cx+w*Math.sin(a),.044*Math.sin(2*t+j),cz+h*Math.cos(a))
     b.rotation.y=Math.atan2(h*Math.sin(a),w*Math.cos(a))
     const cabin=m['lakeCabin'+j]
     cabin.position.copy(b.position);cabin.rotation.y=b.rotation.y
     b.rotation.x=.034*Math.cos(t*2.1+j)
     const wake=m['lakeWake'+j],lag=a-.052
     const heading=Math.atan2(h*Math.sin(lag),w*Math.cos(lag))
     const speed=Math.hypot(h*Math.sin(a),w*Math.cos(a))*(.046+j*.004)
     wake.position.set(cx+w*Math.sin(lag)-1.68*Math.cos(heading),.062,cz+h*Math.cos(lag)+1.68*Math.sin(heading))
     wake.rotation.y=heading
     wake.scale.setScalar(.53+.49*speed+.085*Math.sin(3*t+j))
   }
   m.lakeGlints.position.set(.22*Math.sin(t*.48),.021*Math.sin(t*1.79),.082*Math.cos(t*.74))
   m.lakePetals.position.set(1.33*Math.sin(t*.31),.08*Math.cos(t*1.52),Math.sin(t*.44))
   for(const [i,person] of [m.lakePilgrim,m.lakeCompanion].entries()){
     const p=1-Math.cos(.19*t+i*2.35),j=Math.min(1,Math.floor(p))
     const f=Math.min(1,Math.max(0,(p-j-.125)/.75)),ys=[1.778,6.287,12.688]
     // Match the tread tops, easing up over the last quarter of each stride.
     const steps=j?23:16,u=f*steps,step=Math.floor(u)
     const lift=Math.min(1,4*(u-step))
     const y=ys[j]+(ys[j+1]-ys[j])*(step+lift)/steps
     person.position.set(20+(i?4.48:-4.48),y+.047+.043*Math.sin(Math.PI*lift),-29-4*p)
     person.scale.setScalar(.83)
   }
   const u=3+2.46*Math.sin(t*.37)
   m.lakeWalk.position.set(u,.995+.04*Math.cos(t*11),2.1+u*.073)
   cam.aspect=innerWidth/innerHeight
   cam.near=close?.16:1.4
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
   points.hidden=zoom>7||close||area<0&&!pins||!menu.hidden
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
   if(!on){cancelSpeech();save()}
   else if(restoreStop){restoreStop=false;street(true)}
   else panel()
 }
 const book=$('streetBook'),key='hewan.westlake.v1'
 let savedSecond=-1,restoreStop=false,storageOK=true
 function save(){
   const now=mode?story.sample:story.live
   savedSecond=Math.floor(now)
   const atStop=stop>=0&&zoom>=6&&Math.hypot(x-rounds[stop][1],z-rounds[stop][2])<3
   try{
     localStorage.setItem(key,story.snapshot(mode,atStop?stop:-1))
     storageOK=true
   }catch{storageOK=false}
 }
 try{
   const raw=localStorage.getItem(key)
   if(raw){
     const saved=story.restore(raw)
     mode=saved.mode;stop=saved.stop;restoreStop=stop>=0
     labelHour()
     fold=T.MathUtils.clamp(((mode?story.sample:story.live)-95)/8,0,1)
   }
 }catch{storageOK=false}
 window.addEventListener('pagehide',save)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)save()})
 button(tools,'openNeighbors',null,'街坊',true).onclick=()=>{
   save()
   const day=story.preview||story.day
   const lines=notebook(day,mode?story.sample:story.live)
   book.querySelector('h2').textContent='街坊簿 · 第'+day.day+'日 · '+(mode?'预览':'自动')
   const page=book.querySelector('section')
   page.replaceChildren()
   function add(tag,text){const el=document.createElement(tag);el.textContent=text;page.append(el)}
   lines.slice(0,3).forEach(line=>add('p',line))
   add('h3','街坊旧事')
   if(lines.length===3)add('p','街坊还没打过照面。')
   lines.slice(3).forEach(line=>add('p',line))
   if(!storageOK)add('p','浏览器未能保存，关页后进度可能丢失。')
   $('resumeLake').hidden=!mode
   book.showModal()
 }
 $('resumeLake').onclick=()=>{mode=0;story.seek(0);labelHour();save();book.close()}
 return {draw,show}
}
