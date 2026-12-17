import * as T from 'three'
import {buyer} from './shops.js'
import {sites} from './works.js'
import {seconds} from './orders.js'

// Only the active pointer owns the piece. Hit tests use the render camera,
// including portrait view offsets. No simulation mutations until release.
export function handcraft(m,canvas,cam,room,state,finish){
 const props=Object.keys(m).filter(k=>/^(works|kitchen)Pick/.test(k))
 const note=document.createElement('div')
 note.id='gripNote';note.setAttribute('role','status');document.body.append(note)
 let held=null,items=[],targets=[],until=0,context='',view=cam
 const ray=new T.Raycaster(),shown=new Set()
 function suggest(key,text){
   if(!held&&!shown.has(key)&&performance.now()>until){shown.add(key);announce(text,3200)}
 }
 const dist=(p,e)=>Math.hypot(p.left-e.clientX,p.top-e.clientY)
 function announce(line,ms=2200){
   note.textContent=line;note.hidden=!line;until=line?performance.now()+ms:0
 }
 function point(key,x,y,z,size=1,label='',hit=1.55){
   const a=new T.Vector3(x,y,z).project(view)
   const p={key,x,y,z,size,label,left:(a.x+1)*innerWidth/2,top:(1-a.y)*innerHeight/2,
     radius:Math.max(18,innerHeight*hit/(2*Math.tan(view.fov*Math.PI/360)*view.position.distanceTo(new T.Vector3(x,y,z))))}
   if(key){
     const mesh=m[(view===cam?'works':'kitchen')+'Pick'+key]
     mesh.visible=true;mesh.position.set(x,y,z);mesh.scale.setScalar(size);mesh.rotation.set(0,0,0)
     p.mesh=mesh
   }
   return p
 }
 function nearest(list,e){
   return list.filter(p=>dist(p,e)<p.radius).sort((a,b)=>dist(a,e)-dist(b,e))[0]
 }
 function leave(){held=null;document.body.classList.remove('carrying')}
 function cancel(){if(held){leave();announce('已放回原处',1100)}}
 function layout(){
   const {r,scope,shop,i,b}=state(),w=r.works,f=r.f,d=r.deal
   return {r,scope,shop,i,b,w,f,d,key:[scope,shop,i,b,f.day].join('/')}
 }
 function draw(){
   const {r,scope,shop,i,b,w,f,d,key}=layout()
   room.aim=-1
   if(held&&held.context!==key)cancel()
   if(performance.now()>until&&!held)note.hidden=true
   if(context&&context.split('/')[0]!==scope)announce('')
   context=key;items=[];targets=[]
   for(const name of props)m[name].visible=false
   if(!scope)return
   view=scope==='cook'?room.cam:cam
   view.updateMatrixWorld()
   if(scope==='cook'){
     if(!r.shops.ready(shop))return
     items.push(point('Basket'+shop,0,1.29,4.15,1,'提起货篮 · 左递桂婆，右交船夫',1.3))
     targets.push(point('',-4.3,1.8,6.2,1,'桂婆 · '+r.shops.destination(f,shop),2.05),
       point('',4.3,1.6,6.5,1,r.shops.space(shop)?'船夫 · 送'+buyer[shop]+'，售出约'+r.shops.price(shop)+'文':'船舱已满，先别交货',2.05))
   }else if(scope==='street'){
     const stage=r.story.stage(f)
     if(stage>=3&&d.item<0&&seconds(f)<95){
       suggest('letter','田边有两封商帖 · 拖到朱印上签单')
       point('Table',15,1.9,22)
       for(let j=0;j<2;j++){
         const q=d.quote(f,j)
         items.push(point('Letter'+j,11.8+j*3.2,1.96,22,1.1,(j?'茶馆 · 豆腐':'桃娘 · 热浆')+q.qty+'份，货款'+q.gross+'文 · 拖到朱印签单',1.8))
       }
       targets.push(point('Seal',18.2,1.96,22,1,'松开签单 · 今日仅此一单',1.9))
     }
     if(stage>=4&&(d.item>=0||seconds(f)>=95))suggest('wood','田边木料拖到桥、磨坊或仓库，近看工地')
     if(stage>=4)items.push(point('Wood',12,1.23,27,1.65,'拖到桥、磨坊或仓库，近看工地',2.15))
   }else{
     const {x,z}=sites[i],ready=w.ready(i)
     const tx=x+(i===0?6:2),tz=z+(i===0?6.6:5.7)
     suggest(ready?'samples':'work',ready?'小样拖到原址试摆 · 送木料才改建':'把木料送到红旗处动工')
     point('Table',tx,1.85,tz,.92)
     if(ready)for(let j=1;j<=2;j++){
       const n=i*2+j-1
       items.push(point('Model'+i+j,tx+(j===1?-3:3),1.9,tz,1,w.paths[n]+' · 拖到原址试摆'))
     }
     items.push(point('Wood',tx,1.9,tz,1.08,ready?(b?w.need(f,i)||'送木料改建 · '+w.costs[i]+'文、木3根':'先把小样放在原址'):'拖到红旗'+sites[i].steps[w.stages[i]]+(w.stages[i]?'':' · '+sites[i].cost+'文')))
     targets.push(point('',x,ready?2:1,z,1,'松手放下',3))
   }
   if(!held)return
   const item=items.find(o=>o.key===held.id)
   if(!item){cancel();return}
   if(scope==='street'&&held.id==='Wood')targets=sites.map(s=>point('',s.x,1,s.z,1,'查看'+s.name,4))
   const target=dist(held.start,held.e)>10&&nearest(targets,held.e)
   const obj=item.mesh
   const h=item.y+1.25
   ray.setFromCamera({x:2*held.e.clientX/innerWidth-1,y:1-2*held.e.clientY/innerHeight},view)
   ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-h),obj.position)
   obj.rotation.z=.09
   if(target){
     if(scope==='cook'){
       room.aim=targets.indexOf(target)
       obj.position.set(target.x*.79,target.y+.24,target.z)
     }else{
     obj.position.set(target.x,target.y+1.45,target.z)
     point('Ring',target.x,target.y+.21,target.z,scope==='site'?2.55:1.48)
     }
   }
   const tip=scope==='street'&&held.id!=='Wood'&&target?item.label.split(' · 拖')[0]+' · 松开签单，今日仅一单':
     scope==='site'&&target&&held.id==='Wood'&&b?
     w.need(f,i)||'松手改作'+w.paths[2*i+b-1]+' · '+w.costs[i]+'文、木3根':
     scope==='site'?item.label:target?.label||item.label
   announce(tip)
 }
 function down(e){
   if(held||!e.isPrimary||e.button!==0||layout().key!==context)return
   const {scope}=layout()
   if(!scope||!(e.target===canvas||e.target.id==='works'))return
   ray.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},view)
   const hit=ray.intersectObjects(items.map(p=>p.mesh),false)[0]
   const item=items.find(p=>p.mesh===hit?.object)||nearest(items,e)
   if(!item)return
   held={id:item.key,context,pointer:e.pointerId,e,start:{left:e.clientX,top:e.clientY}}
   document.body.classList.add('carrying')
   e.preventDefault();e.stopImmediatePropagation();canvas.setPointerCapture(e.pointerId)
   draw()
 }
 window.addEventListener('pointerdown',down,true)
 window.addEventListener('pointermove',e=>{
   if(held&&held.pointer===e.pointerId){held.e=e;e.stopImmediatePropagation();draw()}
   else if(!held&&e.pointerType==='mouse'&&(e.target===canvas||e.target.id==='works')){
     const item=nearest(items,e)
     if(item)announce(item.label,1300)
   }
 },true)
 window.addEventListener('pointerup',e=>{
   if(!held||e.pointerId!==held.pointer)return
   e.stopImmediatePropagation()
   held.e=e;draw()
   if(!held)return
   const id=held.id,at=dist(held.start,e)>10&&nearest(targets,e)
   leave()
   announce(at?finish(id,targets.indexOf(at)):'已放回原处',2400)
 },true)
 for(const ev of ['lostpointercapture','pointercancel'])window.addEventListener(ev,e=>{if(e.pointerId===held?.pointer)cancel()},true)
 window.addEventListener('blur',cancel)
 window.addEventListener('keydown',e=>{if(e.key==='Escape')cancel()},true)
 document.addEventListener('visibilitychange',cancel)
 return {draw,cancel,get active(){return !!held}}
}
