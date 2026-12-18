import * as T from 'three'
import {ITEMS,COURT,SETS,RANKS,item} from './offerings.js'
// 供品的小模型，神界小院，以及供桌和图鉴用的小图标。
const mats={}
const mat=(c,o={})=>{const k=c+JSON.stringify(o);return mats[k]??=new T.MeshStandardMaterial({color:c,roughness:.72,flatShading:true,...o})}
function mesh(g,c,x=0,y=0,z=0,o){const m=new T.Mesh(g,c?.isMaterial?c:mat(c,o));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;return m}
const lathe=(pts,seg=14)=>new T.LatheGeometry(pts.map(([x,y])=>new T.Vector2(x,y)),seg)
const box=(w,h,d)=>new T.BoxGeometry(w,h,d)
const cyl=(a,b,h,s=10)=>new T.CylinderGeometry(a,b,h,s)
const ball=(r,w=8,h=6)=>new T.SphereGeometry(r,w,h)
const WOOD=0x7a4e30,RED=0xa8322a,GOLD=0xd8a23a
// 立着的扇子、灯这类东西下面垫一块小木座。
const foot=(g,w=.2,d=.12)=>g.add(mesh(box(w,.05,d),WOOD,0,.025,0))
const MODELS={
 punt(g){
   const hull=mesh(new T.SphereGeometry(.46,12,6,0,Math.PI*2,Math.PI/2,Math.PI/2),WOOD,0,.18,0)
   hull.scale.set(1,.37,.45);g.add(hull)
   g.add(mesh(box(.78,.04,.34),0xe1a654,0,.18,0))
   for(let i=0;i<6;i++){
     const a=i*Math.PI/6+Math.PI/12
     const piece=mesh(box(.31,.11,.036),i%2?0x325852:0x407166,-.08,.2+.18*Math.sin(a),.18*Math.cos(a))
     piece.rotation.x=-a;g.add(piece)
   }
   for(const x of [-.38,.38])g.add(mesh(box(.08,.07,.35),RED,x,.23,0))
   g.add(mesh(cyl(.014,.014,.34),WOOD,.29,.35,0),mesh(ball(.07),RED,.29,.5,0),mesh(cyl(.04,.04,.04),GOLD,.29,.58,0))
 },
 beans(g){
   g.add(mesh(lathe([[0,0],[.25,.02],[.3,.17],[.25,.33],[.12,.39],[.15,.46],[.05,.47],[0,.47]],9),0xc9a46a))
   const tie=mesh(new T.TorusGeometry(.12,.025,5,10),0x7a5530,0,.39,0);tie.rotation.x=Math.PI/2;g.add(tie)
   for(let i=0;i<7;i++){const a=i*.9;g.add(mesh(ball(.045,6,4),0xe8c65a,.3*Math.cos(a)+.05,.04,.25+.08*Math.sin(a)))}
 },
 sandals(g){
   for(const s of [-1,1]){
     const f=new T.Group();f.position.set(.11*s,0,.02*s);f.rotation.y=.12*s
     f.add(mesh(box(.15,.04,.42),0xd8c07a,0,.02,0))
     f.add(mesh(box(.17,.04,.03),0x9d7a3c,0,.06,.08),mesh(box(.03,.05,.12),0x9d7a3c,0,.06,-.02))
     g.add(f)
   }
 },
 bowl(g){g.add(mesh(lathe([[0,0],[.12,0],[.13,.02],[.25,.16],[.27,.2],[.25,.2],[.11,.05],[0,.05]],16),0xe9e2cf,0,0,0,{side:T.DoubleSide}))},
 cattail(g){
   foot(g)
   const f=mesh(cyl(.25,.25,.03,9),0xcfae6a,0,.5,0);f.rotation.x=Math.PI/2;g.add(f)
   g.add(mesh(cyl(.02,.025,.3,6),WOOD,0,.17,0))
   const rim=mesh(new T.TorusGeometry(.25,.015,4,18),0x8d6a32,0,.5,0);g.add(rim)
 },
 cake(g){
   ;[[.34,.0],[.28,.08],[.22,.16]].forEach(([w,y])=>g.add(mesh(box(w,.08,w),0xf3e2b3,0,y+.04,0)))
   for(let i=0;i<9;i++)g.add(mesh(box(.03,.02,.03),0xf0b52c,(i%3-1)*.06,.25,(Math.floor(i/3)-1)*.06))
 },
 cage(g){
   for(let i=0;i<10;i++){const a=i/10*Math.PI*2;g.add(mesh(box(.025,.32,.025),0xc8a55a,.19*Math.cos(a),.18,.19*Math.sin(a)))}
   for(const y of [.03,.33]){const r=mesh(new T.TorusGeometry(.19,.02,4,14),0xa98742,0,y,0);r.rotation.x=Math.PI/2;g.add(r)}
   g.add(mesh(new T.ConeGeometry(.24,.12,10),0xb99448,0,.4,0))
   const leaf=mesh(box(.04,.18,.01),0x6f9a42,0,.14,0);leaf.rotation.z=.3;g.add(leaf)
 },
 shoots(g){
   ;[[0,0,.42,0],[.13,.06,.32,-.2],[-.12,.08,.28,.25]].forEach(([x,z,h,t])=>{
     const c=mesh(new T.ConeGeometry(.08,h,7),0x8a7a3a,x,h/2,z);c.rotation.z=t;g.add(c)
     const tip=mesh(new T.ConeGeometry(.04,h*.3,6),0xb7c66a,x-Math.sin(t)*h*.42,h*.9,z);tip.rotation.z=t;g.add(tip)
   })
 },
 silkfan(g){
   foot(g)
   const f=mesh(cyl(.24,.24,.02,16),0xf6efe6,0,.52,0);f.rotation.x=Math.PI/2;g.add(f)
   g.add(mesh(new T.TorusGeometry(.24,.015,4,20),0x6a4a2a,0,.52,0))
   for(const [x,y] of [[-.06,.58],[.05,.5],[.08,.6]])g.add(mesh(ball(.035,6,4),0xe99aa8,x,y,.02))
   g.add(mesh(box(.015,.1,.01),0x6f8a4a,-.02,.54,.015))
   g.add(mesh(cyl(.018,.022,.32,6),WOOD,0,.16,0))
 },
 rabbit(g){
   const lit={emissive:0x6b3a10,emissiveIntensity:.35}
   const b=mesh(ball(.2,10,8),0xfaf6ee,0,.25,0,lit);b.scale.set(1,.85,1.4);g.add(b)
   g.add(mesh(ball(.13,10,8),0xfaf6ee,0,.38,.24,lit))
   for(const s of [-1,1]){const e=mesh(ball(.05,6,6),0xfaf6ee,.06*s,.56,.2,lit);e.scale.set(.7,2.2,.6);e.rotation.z=-.2*s;g.add(e)
     g.add(mesh(ball(.022,5,4),0xd62f2f,.07*s,.4,.35))
     for(const z of [-.2,.2]){const w=mesh(cyl(.06,.06,.03,10),WOOD,.17*s,.06,z);w.rotation.z=Math.PI/2;g.add(w)}}
   g.add(mesh(box(.02,.02,.4),RED,0,.33,-.05))
 },
 doll(g){
   g.add(mesh(cyl(.16,.16,.05,10),0x7a9a5a,0,.025,0))
   g.add(mesh(new T.ConeGeometry(.17,.34,9),0x6fae72,0,.22,0))
   g.add(mesh(ball(.1,9,7),0xf2d7bd,0,.44,0))
   g.add(mesh(ball(.04,6,4),0x2a2420,0,.53,-.03))
   const hat=mesh(cyl(.2,.17,.03,10),0x4f9a5a,0,.53,0);hat.rotation.x=.25;g.add(hat)
   g.add(mesh(cyl(.01,.01,.16,4),0x4f9a5a,.12,.58,0))
 },
 sachet(g){
   g.add(mesh(box(.22,.04,.14),WOOD,0,.02,0),mesh(cyl(.015,.015,.62,5),WOOD,-.08,.33,0))
   const arm=mesh(cyl(.012,.012,.22,5),WOOD,.02,.63,0);arm.rotation.z=Math.PI/2;g.add(arm)
   g.add(mesh(cyl(.004,.004,.1,4),GOLD,.1,.58,0))
   const s=mesh(lathe([[0,0],[.06,.03],[.1,.1],[.09,.17],[.03,.22],[0,.22]],9),0xc0392b,.1,.31,0);g.add(s)
   g.add(mesh(cyl(.1,.1,.025,9),GOLD,.1,.41,0))
   const tassel=mesh(new T.ConeGeometry(.03,.14,6),0xd44a3a,.1,.24,0);tassel.rotation.x=Math.PI;g.add(tassel)
 },
 teacake(g){
   for(const [y,x,r] of [[.04,0,0],[.11,.04,.4]]){
     const c=mesh(cyl(.22,.22,.07,14),0x5b4632,x,y,0);c.rotation.y=r;g.add(c)
   }
   g.add(mesh(cyl(.225,.225,.03,14),0xd9c28f,0,.05,0))
   g.add(mesh(box(.08,.01,.08),RED,.04,.15,0))
 },
 paper(g){
   g.add(mesh(box(.46,.07,.56),WOOD,0,.035,0))
   const p=mesh(box(.32,.01,.44),0xf3e3b0,0,.075,0);p.rotation.y=.08;g.add(p)
   for(let i=0;i<4;i++){const l=mesh(box(.012,.004,.3),0x3a3028,-.09+i*.06,.082,.02);l.rotation.y=.08;g.add(l)}
   g.add(mesh(box(.3,.03,.04),0x222222,0,.1,-.2))
 },
 cricket(g){
   g.add(mesh(lathe([[0,0],[.18,0],[.21,.06],[.21,.18],[.19,.2],[0,.2]],14),0x9a6a46))
   g.add(mesh(cyl(.2,.2,.04,14),0x7d5235,0,.22,0),mesh(ball(.04,6,4),0x7d5235,0,.25,0))
   g.add(mesh(box(.12,.005,.03),0x3a2a1a,0,.241,.08))
 },
 jian(g){
   g.add(mesh(cyl(.15,.17,.06,12),0x8e2b22,0,.03,0))
   g.add(mesh(lathe([[0,0],[.08,0],[.09,.03],[.21,.18],[.22,.2],[.2,.2],[.08,.05],[0,.05]],16),0x1e1a1a,0,.06,0,{roughness:.25,metalness:.2,side:T.DoubleSide}))
   for(let i=0;i<8;i++){const a=i/8*Math.PI*2,s=mesh(box(.008,.1,.008),0xb9b2a6,.16*Math.cos(a),.18,.16*Math.sin(a));s.rotation.z=.6*Math.cos(a);s.rotation.x=-.6*Math.sin(a);g.add(s)}
 },
 vase(g){g.add(mesh(lathe([[0,0],[.1,0],[.14,.1],[.17,.35],[.15,.5],[.06,.6],[.05,.66],[.07,.68],[0,.68]],16),0xbfe0d7,0,0,0,{roughness:.22}))},
 lantern(g){
   g.add(mesh(cyl(.23,.23,.05,6),RED,0,.025,0))
   g.add(mesh(cyl(.2,.2,.34,6),0xf7d9a0,0,.22,0,{emissive:0xd07a2a,emissiveIntensity:.7}))
   g.add(mesh(cyl(.23,.23,.04,6),RED,0,.41,0),mesh(new T.ConeGeometry(.1,.1,6),GOLD,0,.48,0))
   const horse=mesh(box(.12,.07,.01),0x3a2a1a,0,.24,.18);g.add(horse)
 },
 ink(g){
   g.add(mesh(box(.34,.08,.46),0x4d4350,0,.04,0))
   g.add(mesh(box(.24,.02,.2),0x2e2732,0,.08,.06),mesh(box(.2,.02,.08),0x1d1720,0,.075,-.15))
   const eye=mesh(ball(.035,6,4),0x8fa27a,.1,.085,-.15);eye.scale.y=.4;g.add(eye)
   g.add(mesh(box(.05,.16,.05),0x151515,-.24,.08,.1))
 },
 pin(g){
   g.add(mesh(box(.2,.05,.62),0xa83a3a,0,.025,0))
   const p=mesh(cyl(.014,.01,.56,6),0xe8efe0,0,.07,0,{roughness:.3});p.rotation.x=Math.PI/2;g.add(p)
   for(let i=0;i<5;i++){const a=i/5*Math.PI*2;g.add(mesh(ball(.03,6,4),0xf3eef0,.04*Math.cos(a),.09,-.28+.04*Math.sin(a)))}
   g.add(mesh(ball(.02,5,4),GOLD,0,.1,-.28))
 }
}
export function itemModel(id){const g=new T.Group();MODELS[id]?.(g);return g}

// 小图标：用一块小画布把每件供品转一角拍下来，供桌和图鉴用。
let icons=null
export function itemIcon(id){
 if(!icons){
   icons={}
   try{
     const canvas=document.createElement('canvas')
     const r=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true})
     r.setSize(112,112,false)
     const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,20)
     scene.add(new T.HemisphereLight(0xfffaf0,0xb8a888,2.2))
     const sun=new T.DirectionalLight(0xffffff,1.6);sun.position.set(2,4,3);scene.add(sun)
     for(const it of ITEMS){
       const g=itemModel(it.id);scene.add(g)
       const b=new T.Box3().setFromObject(g),c=b.getCenter(new T.Vector3()),s=b.getSize(new T.Vector3()).length()
       cam.position.set(c.x+s*1.05,c.y+s*.85,c.z+s*1.45);cam.lookAt(c)
       r.render(scene,cam);icons[it.id]=canvas.toDataURL()
       scene.remove(g)
     }
     r.dispose();r.forceContextLoss()
   }catch{}
 }
 return icons[id]||''
}

// 神界小院：一方浮在云上的院子。供品搬进来摆着，拖动可以转着看。
const CELL=1.1,N=COURT.size,W=N*CELL+3.6
const cellPos=(x,z)=>new T.Vector3((x-(N-1)/2)*CELL,.32,(z-(N-1)/2)*CELL)
export function garden(){
 const scene=new T.Scene()
 scene.background=new T.Color(0xf4ead6);scene.fog=new T.Fog(0xf4ead6,26,60)
 const cam=new T.PerspectiveCamera(38,1,.1,120)
 scene.add(new T.HemisphereLight(0xfff7e8,0xcbb9a0,1.7))
 const sun=new T.DirectionalLight(0xfff1dc,2.1);sun.position.set(-6,14,8);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:40});sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0004
 scene.add(sun)
 const root=new T.Group();scene.add(root)
 // 院子：一块浮岛，铺石板，后排中间是小亭。
 const top=mesh(box(W,.5,W),0xbcd9a8,0,0,0);root.add(top)
 const under=mesh(new T.ConeGeometry(W*.66,4.2,7),0x9a9282,0,-2.35,0);under.rotation.set(Math.PI,.4,0);root.add(under)
 const tiles=new T.Group();root.add(tiles)
 for(let x=0;x<N;x++)for(let z=0;z<N;z++){
   if(COURT.block.some(([a,b])=>a===x&&b===z))continue
   const p=cellPos(x,z),t=mesh(box(CELL*.94,.06,CELL*.94),(x+z)%2?0xe9dfc6:0xe2d5b6,p.x,.28,p.z);t.castShadow=false;tiles.add(t)
 }
 const hall=new T.Group();hall.position.copy(cellPos(3,0));hall.position.y=.25;root.add(hall)
 hall.add(mesh(box(CELL*3.1,.22,CELL*1.05),0xcfc2a4,0,.11,0))
 for(const [x,z] of [[-1.5,-.4],[1.5,-.4],[-1.5,.4],[1.5,.4]])hall.add(mesh(cyl(.08,.08,1.5,8),RED,x,.95,z))
 // Two pitched roofs with raised grey tile ends and a gilt ridge.
 for(const side of [-1,1]){
   for(let i=-8;i<=8;i++){
     const x=i*.222,rise=Math.pow(i/8,4)
     const tile=mesh(box(.225,.115,1.22),i%2?0x365654:0x294845,x,1.98+.18*rise,side*.49)
     tile.rotation.x=side*(.49-.1*rise);hall.add(tile)
     hall.add(mesh(ball(.064),0x54716b,x,1.7+.22*rise,side*1.03))
   }
   hall.add(mesh(cyl(.06,.09,.5),GOLD,1.82*side,2.46,0))
   const x=side*1.26
   hall.add(mesh(cyl(.19,.19,.34,8),0xd44522,x,1.36,.58),mesh(cyl(.13,.13,.05),GOLD,x,1.17,.58),mesh(cyl(.022,.04,.21),RED,x,1.03,.58))
   const wall=mesh(box(.14,.55,6.8),0xf6e7c4,side*5.3,.52,-1.6)
   root.add(wall,mesh(box(.33,.1,6.96),0x405554,side*5.3,.82,-1.6))
   for(const z of [-4.38,3.95]){
     const x=side*4.47
     root.add(mesh(cyl(.09,.19,1.35,7),WOOD,x,.9,z))
     for(let i=0;i<10;i++){
       const a=i*2.4,rad=i*.072
       root.add(mesh(new T.IcosahedronGeometry(.62-i*.022),z<0?[0xee9587,0xffccac,0xf9afa8][i%3]:[0x566f46,0x9bae46,0x779956][i%3],x+rad*Math.cos(a),1.95-i*.095,z+.78*rad*Math.sin(a)))
     }
   }
   for(let i=0;i<20;i++){
     const x=(i*.773%4.65)*side,z=4.12+.49*(1+Math.sin(i*2))
     root.add(mesh(new T.IcosahedronGeometry(.11+(i%5)*.038),[0x659151,0x99b543,0xd68866][i%3],x,.31,z))
   }
 }
 hall.add(mesh(box(3.9,.14,.24),0x60817b,0,2.31,0),mesh(box(1.08,.37,.08),0x762514,0,1.46,.62))
 for(const x of [-.29,0,.29])hall.add(mesh(box(.14,.16,.09),GOLD,x,1.47,.64))
 root.add(mesh(box(10.65,.85,.22),0xffe9c4,0,.65,-5),mesh(box(11,.15,.4),0x2a4949,0,1.11,-5))
 for(const edge of [-1,1])root.add(mesh(box(W,.12,.09),GOLD,0,-.05,edge*W/2))

 hall.add(mesh(box(3.7,.08,1.5),0x3d5f5c,0,1.68,0))
 const god=new T.Group();god.position.set(0,.22,-.1);hall.add(god)
 const beard=mesh(new T.ConeGeometry(.1,.2,6),0xf8f8f2,0,.56,.07);beard.rotation.x=Math.PI
 god.add(mesh(new T.ConeGeometry(.24,.6,8),0xd9a13a,0,.3,0),mesh(ball(.13,8,6),0xf1dcc4,0,.68,0),beard)
 // 云
 const clouds=new T.Group();scene.add(clouds)
 const white=mat(0xffffff,{emissive:0xfff6ea,emissiveIntensity:.35,roughness:1})
 for(let i=0;i<16;i++){
   const c=new T.Group(),a=i/16*Math.PI*2+(i%3)*.2,r=W*.55+(i%4)*1.6
   c.position.set(r*Math.cos(a),-1.4-(i%5)*.5,r*Math.sin(a))
   for(let k=0;k<4;k++){const s=mesh(ball(.9+.5*((i+k)%3),9,7),white,(k-1.5)*1.1,((k*7)%3)*.25,((k*5)%3-1)*.5);s.castShadow=false;c.add(s)}
   c.userData.phase=i;clouds.add(c)
 }
 // 摆齐一套，院里添一样景。
 const extra={}
 const edge=W/2-.95
 {
   const g=extra.farm=new T.Group();g.position.set(-edge,.25,1.2)
   g.add(mesh(box(1.3,.1,2.6),0x7a5a3a,0,.05,0))
   for(let r=0;r<3;r++)for(let k=0;k<5;k++)g.add(mesh(ball(.13,6,4),0x6fae4a,(r-1)*.4,.15,(k-2)*.5))
 }
 {
   const g=extra.tea=new T.Group();g.position.set(edge,.25,1.2)
   g.add(mesh(cyl(.45,.35,.12,10),0xa8a39a,0,.62,0),mesh(cyl(.14,.2,.56,8),0x9a958c,0,.28,0))
   for(const [x,z] of [[-.7,0],[.2,.7],[.2,-.7]])g.add(mesh(cyl(.17,.2,.34,8),0xa8a39a,x,.17,z))
 }
 {
   const g=extra.lamp=new T.Group();g.position.set(0,.25,edge+.2)
   for(const x of [-3.4,3.4])g.add(mesh(cyl(.05,.06,1.8,6),WOOD,x,.9,0))
   g.add(mesh(box(6.8,.03,.03),0x5a3a20,0,1.7,0))
   for(let i=0;i<7;i++)g.add(mesh(ball(.17,8,6),0xd8402e,-2.7+i*.9,1.45-.12*Math.sin(i/6*Math.PI),0,{emissive:0xff6a2a,emissiveIntensity:.8}))
 }
 {
   const g=extra.kids=new T.Group();g.position.set(-edge,.25,-2.4)
   for(const z of [-.7,.7])g.add(mesh(cyl(.05,.06,1.7,6),WOOD,0,.85,z))
   g.add(mesh(box(.08,.08,1.6),WOOD,0,1.7,0))
   for(const z of [-.25,.25])g.add(mesh(cyl(.01,.01,1.1,4),0xd8c9a0,0,1.15,z))
   g.add(mesh(box(.3,.05,.7),0xa8322a,0,.6,0))
 }
 {
   const g=extra.elegant=new T.Group();g.position.set(edge,.25,-2.4)
   g.add(mesh(cyl(.85,.85,.06,14),0x6fb0c0,0,.05,0,{roughness:.15}))
   const rock=mesh(new T.DodecahedronGeometry(.4,0),0xb8b4aa,.2,.6,-.2);rock.scale.set(.8,1.6,.7);rock.rotation.set(.3,.6,.2);g.add(rock)
   for(let i=0;i<3;i++)g.add(mesh(cyl(.14,.14,.02,8),0x5c9a4a,-.4+i*.25,.09,.3-i*.15))
 }
 for(const [id,g] of Object.entries(extra)){g.visible=false;root.add(g)}
 return {scene,cam,root,clouds,extra}
}
export function exhibit(id){
 const g=new T.Group(),m=itemModel(id)
 const size=new T.Box3().setFromObject(m).getSize(new T.Vector3())
 m.scale.setScalar(Math.min(1.6,.85/Math.max(size.x,size.z,size.y*.8)))
 m.position.y=.1
 g.add(mesh(box(CELL*.72,.1,CELL*.72),WOOD,0,.05,0),m)
 return g
}
export function gardenAssets(){
 const {root,extra,clouds}=garden(),assets={yardBase:root}
 root.add(clouds)
 Object.values(extra).forEach((g,i)=>{root.remove(g);g.visible=true;const wrapper=new T.Group();wrapper.add(g);assets['yardSet'+i]=wrapper})
 ITEMS.forEach(({id},i)=>{assets['yardGift'+i]=exhibit(id)})
 assets.yardCursor=mesh(box(1,.035,1),GOLD)
 return assets
}
export function courtView(getShrine,{onChange}={}){
 const {scene,cam,root,extra,clouds}=garden()
 const exhibits=new Map()
 let town
 // 摆上去时的一团光点
 const sparks=Array.from({length:24},()=>{const m=new T.Mesh(new T.OctahedronGeometry(.12,0),new T.MeshBasicMaterial({color:0xffd36b,transparent:true}));m.visible=false;scene.add(m);return {m,life:0,v:new T.Vector3()}})
 function burst(pos,color=0xffd36b,n=12){
   for(const p of sparks){if(p.life>0)continue;if(n--<=0)break
     p.life=1;p.m.visible=true;p.m.position.copy(pos);p.m.material.color.setHex(color)
     const a=Math.random()*6.28;p.v.set(Math.cos(a)*(.6+Math.random()),2+Math.random()*2.5,Math.sin(a)*(.6+Math.random()))}
 }
 // 摆着的供品
 const placed=new T.Group();root.add(placed)
 const hl=mesh(box(CELL*.96,.04,CELL*.96),mat(0x63c08a,{transparent:true,opacity:.55}),0,.33,0);hl.visible=false;hl.castShadow=false;root.add(hl)
 function sync(){
   placed.clear()
   town.court.forEach((p,i)=>{
     if(!exhibits.has(p.id))exhibits.set(p.id,exhibit(p.id))
     const g=exhibits.get(p.id)
     g.position.copy(cellPos(p.x,p.z));g.position.y=.31;g.rotation.y=p.r*Math.PI/2;g.userData.i=i
     placed.add(g)
   })
   for(const s of SETS)extra[s.id].visible=town.hasSet(s.id)
 }
 // 画面上面是标题和几套的进度，下面是供桌，点一件再点空格就摆上去。
 document.body.insertAdjacentHTML('beforeend',`<div id="court" hidden>
 <div class="cTop"><div><p class="iStep">神界小院</p><h2>土地的小院</h2></div><button id="courtClose">回河湾</button></div>
 <ul id="courtSets"></ul>
 <p id="courtHint"></p>
 <div id="courtPop" hidden><b id="courtName"></b><button id="courtTurn">转一转</button><button id="courtLift">收回供桌</button></div>
 <div id="courtBag"></div></div>`)
 const $=id=>document.getElementById(id),el=$('court')
 let on=false,hold=null,pick=-1,spin=0,want=0,hint=''
 function say(t){hint=t;$('courtHint').textContent=t}
 function ui(){
   $('courtSets').innerHTML=SETS.map(s=>{const n=s.items.filter(it=>town.court.some(p=>p.id===it)).length
     return `<li class="${n===s.items.length?'done':''}" data-set="${s.id}"><b>${s.name}</b> ${n}/${s.items.length}</li>`}).join('')
   const inv=Object.entries(town.items)
   $('courtBag').innerHTML=inv.length?inv.map(([id,n])=>{const it=item(id)
     return `<button class="r${it.rank}${hold===id?' on':''}" data-item="${id}" title="${it.name}（${RANKS[it.rank]}）"><img alt="" src="${itemIcon(id)}"><span>${it.name}</span>${n>1?`<i>×${n}</i>`:''}</button>`}).join(''):'<p class="empty">点院中旧物，听听街坊的故事。</p>'
 }
 el.addEventListener('click',e=>{
   const b=e.target.closest('[data-item]');if(b){if(town.court.some(x=>x.id===b.dataset.item)){say('院里已有一件，多的可以去街坊处回礼。');return}
     hold=hold===b.dataset.item?null:b.dataset.item;pick=-1;$('courtPop').hidden=true
     say(hold?town.memory(hold)+' 点空石板摆放。':'');ui();return}
   const s=e.target.closest('[data-set]');if(s){const d=SETS.find(x=>x.id===s.dataset.set)
     const miss=d.items.filter(it=>!town.court.some(p=>p.id===it)).map(it=>town.seen[it]?item(it).name:'？')
     say('「'+d.name+'」'+(miss.length?'还差 '+miss.join('、'):'摆齐了')+'。摆齐了添'+d.scene+'，'+d.text+'。')}
 })
 $('courtClose').onclick=()=>close()
 $('courtTurn').onclick=()=>{town.turn(pick);sync();onChange?.()}
 $('courtLift').onclick=()=>{const p=town.lift(pick);pick=-1;$('courtPop').hidden=true;sync();ui();onChange?.();if(p)say('「'+item(p.id).name+'」收回供桌了。')}
 // 点和拖：拖动转院子，点一下摆放或选中。
 const ray=new T.Raycaster(),ndc=new T.Vector2(),plane=new T.Plane(new T.Vector3(0,1,0),-.32)
 let down=null
 function cellAt(e){
   ndc.set(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1);ray.setFromCamera(ndc,cam)
   const hit=ray.intersectObjects(placed.children,true)[0]
   if(hit){let o=hit.object;while(o.parent!==placed)o=o.parent;return {i:o.userData.i}}
   const v=ray.ray.intersectPlane(plane,new T.Vector3());if(!v)return null
   root.worldToLocal(v)
   return {x:Math.round(v.x/CELL+(N-1)/2),z:Math.round(v.z/CELL+(N-1)/2)}
 }
 const layer=$('court')
 layer.addEventListener('pointercancel',()=>{down=null})
 layer.addEventListener('pointerdown',e=>{if(e.target===layer)down={x:e.clientX,y:e.clientY,spin:want,moved:false}})
 layer.addEventListener('pointermove',e=>{
   if(down){const dx=e.clientX-down.x;if(Math.abs(dx)>6)down.moved=true;if(down.moved)want=down.spin+dx*.008}
   if(hold&&e.target===layer){const c=cellAt(e);hl.visible=!!c&&c.i==null&&town.free(c.x,c.z);if(hl.visible)hl.position.copy(cellPos(c.x,c.z)).setY(.34)}
 })
 addEventListener('pointerup',e=>{
   if(!down)return
   const tap=!down.moved;down=null
   if(!tap||!on)return
   const c=cellAt(e);if(!c)return
   if(c.i!=null){pick=c.i;hold=null;$('courtName').textContent=item(town.court[pick].id).name;$('courtPop').hidden=false;say(town.memory(town.court[pick].id));ui();return}
   pick=-1;$('courtPop').hidden=true
   if(!hold){say(town.free(c.x,c.z)?'先从下面的供桌挑一件。':'');return}
   const before=SETS.filter(s=>town.hasSet(s.id))
   const name=item(hold).name,err=town.place(hold,c.x,c.z)
   if(err){say(err);return}
   if(!town.items[hold])hold=null
   sync();ui();onChange?.();hl.visible=false
   const g=placed.children.find(g=>item(town.court[g.userData.i].id).name===name);g.scale.setScalar(.01);g.userData.pop=0
   const v=g.getWorldPosition(new T.Vector3());v.y+=.6;burst(v)
   const done=SETS.find(s=>!before.includes(s)&&town.hasSet(s.id))
   if(done){say(done.name+'齐了，院里添了'+done.scene+'。'+done.text);return}
   say(hold?'「'+name+'」摆好了。还可以接着摆。':'「'+name+'」摆好了。点它可以转一转，或者收回供桌。')
 })
 function open(){
   town=getShrine();on=true;el.hidden=false;document.body.classList.add('inCourt')
   hold=null;pick=-1;$('courtPop').hidden=true;sync();ui()
   say(town.court.length?'拖动可以转着看。点一件摆设，可以转向或收回供桌。':'从下面的供桌挑一件，点院里的空石板摆上去。摆齐一套有好处。')
 }
 function close(){on=false;el.hidden=true;document.body.classList.remove('inCourt');hl.visible=false}
 const tmp=new T.Vector3()
 return {
   get on(){return on},open,close,sync,scene,
   take(e){if(on&&e.type==='surprise'&&e.set){sync();ui();const g=extra[e.set];g.scale.setScalar(.01);g.userData.pop=0;burst(g.getWorldPosition(new T.Vector3()).setY(1.5),0xff8a5a,24)}},
   render(r,now){
     const t=now*.001,aspect=innerWidth/innerHeight
     cam.aspect=aspect;cam.fov=aspect<.8?52:38;cam.updateProjectionMatrix()
     const d=aspect<.8?24:19.5
     cam.position.set(0,d*.7,d*.78);cam.lookAt(0,aspect<.8?-.6:-1.1,0)
     spin+=(want-spin)*.15;root.rotation.y=spin
     root.position.y=.12*Math.sin(t*.6)
     clouds.children.forEach(c=>{c.position.y+=Math.sin(t*.5+c.userData.phase)*.002;c.rotation.y+=.0006})
     // 新摆上的东西弹一下出来。
     for(const g of [...placed.children,...Object.values(extra)])if(g.userData.pop!=null){
       const k=g.userData.pop=Math.min(1,g.userData.pop+.05),q=k-1
       g.scale.setScalar(1+2.7*q*q*q+1.7*q*q)
       if(k>=1)delete g.userData.pop
     }
     for(const p of sparks){if(p.life<=0)continue
       p.life-=.02;p.v.y-=.07;p.m.position.addScaledVector(p.v,.016);p.m.rotation.y+=.1
       p.m.material.opacity=Math.max(0,p.life);if(p.life<=0)p.m.visible=false}
     if(pick>=0&&placed.children[pick]){
       const g=placed.children[pick];g.getWorldPosition(tmp);tmp.y+=1.2;tmp.project(cam)
       const pop=$('courtPop');pop.style.left=Math.max(pop.offsetWidth/2+5,Math.min(innerWidth-pop.offsetWidth/2-5,(tmp.x+1)/2*innerWidth))+'px';pop.style.top=((1-tmp.y)/2*innerHeight)+'px'
     }
     r.render(scene,cam)
   }
 }
}
