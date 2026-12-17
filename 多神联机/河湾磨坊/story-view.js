import * as T from 'three'
import {SHRINE} from './shrine-view.js'
import {HOME,MATS,SPOTS,TUT_DONE} from './god.js'

const V=(...a)=>new T.Vector3(...a)
// 开场：从西湖高空推到河湾，依次看过断桥、磨坊、东街、南埠的空地，最后落在土地庙。
const SHOTS=[
 {at:[18,0,18],from:[-30,190,250],text:'西湖边上，有个叫河湾的小水镇。',hold:2.6},
 {at:[4,1.5,4],from:[-10,20,32],text:'挑夫阿桂挑着黄豆过河，送去石老爹的磨坊。可桥缺了一截。',hold:3.2},
 {at:[47,2.5,2],from:[36,18,30],text:'东街只剩柳三娘一个浆摊。隔壁的铺面空了好些年。',hold:3},
 {at:[22,1,38],from:[10,34,80],text:'南埠也荒了。从前这里有船、有茶馆、有酒楼。',hold:3},
 {at:[SHRINE[0],2.4,SHRINE[2]],from:[SHRINE[0]+12,15,SHRINE[2]+24],text:'镇口有座小土地庙。老土地云游去了，香火快断了。',hold:3},
 {at:[SHRINE[0],2.6,SHRINE[2]],from:[SHRINE[0]+4,6,SHRINE[2]+12],text:'',title:true,hold:3.6}
]
const MOVE=1.8
const ease=x=>x<.5?4*x*x*x:1-(-2*x+2)**3/2
export function cinematic(cam,{burst,onDone}){
 document.body.insertAdjacentHTML('beforeend',`<div id="cine" hidden><i class="bar top"></i><i class="bar bottom"></i>
 <p id="cineText"></p><div id="cineTitle"><small>重生之我是</small><b>${HOME}土地</b><span>带着全镇，过上好日子</span></div>
 <button id="cineSkip">跳过</button></div>`)
 const $=id=>document.getElementById(id),el=$('cine')
 let t0=0,on=false,burstAt=-1
 const total=SHOTS.reduce((s,x,i)=>s+x.hold+(i?MOVE:0),0)
 function end(){if(!on)return;on=false;el.hidden=true;document.body.classList.remove('cine');onDone?.()}
 $('cineSkip').onclick=end
 return {
   get on(){return on},
   play(now){t0=now;on=true;burstAt=-1;el.hidden=false;document.body.classList.add('cine');$('cineTitle').classList.remove('show')},
   skip:end,
   tick(now){
     if(!on)return false
     let t=(now-t0)/1000,i=0,f=1
     for(;i<SHOTS.length;i++){
       const move=i?MOVE:0
       if(t<move){f=ease(t/move);break}
       t-=move
       if(t<SHOTS[i].hold){f=1;break}
       t-=SHOTS[i].hold
     }
     if(i>=SHOTS.length){end();return false}
     const a=SHOTS[Math.max(0,i-1)],b=SHOTS[i]
     const at=V(...a.at).lerp(V(...b.at),f),from=V(...a.from).lerp(V(...b.from),f)
     // 停留时镜头缓缓推近一点。
     const drift=f===1?Math.min(1,t/b.hold)*.06:0
     cam.position.copy(from.lerp(at,drift));cam.lookAt(at)
     const text=f===1?b.text:''
     if($('cineText').textContent!==text){$('cineText').textContent=text;$('cineText').classList.toggle('show',!!text)}
     $('cineTitle').classList.toggle('show',!!b.title&&f===1)
     if(b.title&&f===1&&burstAt<0){burstAt=now;burst?.(V(SHRINE[0],3,SHRINE[2]+1))}
     return true
   }
 }
}

// 新手指引：一根手指指着该点的地方，旁边一句话。
const STEPS=[
 {text:'阿桂在断桥前犯了难。点他头顶的祈愿看看。',at:'prayer'},
 {text:'选「亲手去帮」，土地亲自出手最得人心。',at:'#prayGo'},
 {text:'按住「借手」，让阿桂踩着你的掌心过河。也可以直接在断口按住。',at:'#palm'},
 {text:'石老爹推不动磨了。这回试试神迹：点他的祈愿，选「施神迹」，花一点香火。',at:'prayer'},
 {text:'河里漂来一段木头，在发光。点它，收进庙里，修庙建铺都要用。',at:'pick'},
 {text:'这是西湖八镇的赛会榜，分数一直在涨。五日一届，别让河湾垫底。',at:'#board',button:'知道了，开始干活'}
]
export function coach(town,{find,onDone}){
 document.body.insertAdjacentHTML('beforeend',`<div id="coach" hidden><i id="finger"></i><div id="coachCard"><p class="iStep" id="coachStep"></p><p id="coachText"></p><div class="cBtns"><button id="coachSkip">跳过指引</button><button id="coachOk" hidden></button></div></div></div>`)
 const $=id=>document.getElementById(id)
 $('coachSkip').onclick=()=>{town.skipTutorial();onDone?.()}
 $('coachOk').onclick=()=>{town.tutNext(TUT_DONE);onDone?.()}
 let shown=-1
 return {
   tick(){
     const step=town.greeted&&!town.quiet&&town.tut<TUT_DONE?town.tut:-1
     const el=$('coach')
     el.hidden=step<0
     if(step<0)return
     const s=STEPS[step]
     if(shown!==step){
       shown=step
       $('coachStep').textContent='新手指引 '+(step+1)+' / '+STEPS.length
       $('coachText').textContent=s.text
       $('coachOk').hidden=!s.button;$('coachOk').textContent=s.button||''
     }
     const r=find(s.at)
     const f=$('finger')
     f.hidden=!r
     if(r){f.style.left=(r.left+r.width/2)+'px';f.style.top=(r.top+r.height)+'px'}
     el.classList.toggle('high',!!r&&r.top+r.height>innerHeight*.55)
   },
   step:()=>town.tut
 }
}

// 常驻赛会榜：分数实时在动，被超过时那一行闪一下。
export function board(town,{open}){
 document.body.insertAdjacentHTML('beforeend',`<button id="board" title="赛会榜，点开看详情" aria-label="赛会榜"><span class="bHead"><b>赛会榜</b><small id="bLeft"></small></span><ol id="bRows"></ol></button>`)
 const $=id=>document.getElementById(id)
 $('board').onclick=()=>open('fair')
 let last=0,prev={},html=''
 return {
   tick(now){
     if(now-last<400)return
     last=now
     const rows=town.table(),me=rows.find(r=>r.home)
     $('bLeft').textContent=town.daysToFair+' 日后开赛'
     const show=rows.filter(r=>r.rank<=3||Math.abs(r.rank-me.rank)<=1||r.home)
     const out=show.map(r=>{
       const moved=prev[r.name]&&prev[r.name]!==r.rank?(prev[r.name]>r.rank?' up':' down'):''
       const near=Math.abs(r.rank-me.rank)<=1||r.rank===1?' near':''
       return `<li class="${r.home?'home':''}${moved}${near}"><span>${r.rank}</span><b>${r.name}</b><em>${r.score}</em></li>`
     }).join('')
     for(const r of rows)prev[r.name]=r.rank
     if(out!==html){html=out;$('bRows').innerHTML=out}
     $('board').classList.toggle('danger',me.rank>=6)
   }
 }
}

// 拾灵：发光的灵材上方浮一个小按钮。点一下收进庙里。
export function pickups(town,{cam,visible,burst}){
 document.body.insertAdjacentHTML('beforeend','<div id="picks"></div>')
 const layer=document.getElementById('picks'),tags=new Map(),v=new T.Vector3()
 function tag(p){
   const kind=SPOTS[p.spot][0],e=document.createElement('button')
   e.className='pick k'+kind;e.textContent=MATS[kind];e.setAttribute('aria-label','拾取'+MATS[kind])
   e.addEventListener('pointerdown',ev=>ev.stopPropagation())
   e.onclick=ev=>{ev.stopPropagation();const [,x,y,z]=SPOTS[p.spot];if(town.collect(p.id))burst?.(V(x,y+1.5,z),0xfff0a0)}
   layer.append(e);return e
 }
 return {
   tick(){
     const show=visible()
     for(const [id,e] of tags)if(!town.picks.some(p=>p.id===id)){e.remove();tags.delete(id)}
     for(const p of town.picks){
       const e=tags.get(p.id)||tags.set(p.id,tag(p)).get(p.id)
       const [,x,y,z]=SPOTS[p.spot]
       v.set(x,y+2.6,z).project(cam)
       const ok=show&&v.z<1&&Math.abs(v.x)<1.02&&Math.abs(v.y)<1.02
       e.hidden=!ok
       if(ok)e.style.transform=`translate(${(1+v.x)*innerWidth/2}px,${(1-v.y)*innerHeight/2}px) translate(-50%,-100%)`
     }
   },
   first(){for(const e of tags.values())if(!e.hidden)return e.getBoundingClientRect();return null}
 }
}
