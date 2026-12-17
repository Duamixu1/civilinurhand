import * as T from 'three'
export function southBank({r,pick,put,box,rod,cyl,lump,save,tree,resident,crock,bank,lattice,peach,pine,greens,cream,ink,tile,wood,dark,red,gold,jade,ochre,path}){
 const {PI,sin,cos}=Math, brick=0x903929, leaf=0x39725a
 const edge=z=>bank(z)+Math.min(3,Math.max(0,(z-22)*.24))
 const stream=new T.PlaneGeometry(22,34.08,26,65).rotateX(-PI/2)
 const pt=stream.attributes.position,colors=[]
 for(let i=0;i<pt.count;i++){
   const z=pt.getZ(i)+38.85,x=pt.getX(i)/11
   const c=new T.Color(0x196e7f).lerp(new T.Color(0x55b3a4),.39+.24*sin(.42*z+x*3)+r()*.09)
   c.lerp(new T.Color(0xafe2bc),Math.max(0,Math.abs(x)*2.3-1.56))
   if(Math.abs(z-44)<2.4)c.multiplyScalar(.65)
   colors.push(c.r,c.g,c.b)
   pt.setXYZ(i,x*edge(z),-1.451+.007*sin(11*z),z)
 }
 stream.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 // The base tint is baked by the shared mesh builder. Preserve the river gradient separately.
 stream.deleteAttribute('uv')
 put(stream,null,0,0,0)
 for(const s of [-1,1]){
   const end=s<0?-34:70
   const shore=new T.Shape()
   shore.moveTo(end,-21.52);shore.lineTo(end,-55.5)
   for(let i=55.5;i>=21.5;i--)shore.lineTo(s*edge(i),-i)
   shore.closePath()
   put(new T.ExtrudeGeometry(shore,{depth:1.45,bevelThickness:.22,bevelSize:.22,bevelSegments:1}),0x94ad59,0,-1.66,0,-PI/2)
   for(let i=22;i<=55;i+=1.06){
     const x=s*edge(i)
     lump(x,-.88,i,1.25,.93,1.33,pick([0x728780,0x91a69b,0x8c9084]))
     if(Math.abs(i-44)>3&&(s<0||Math.abs(i-34)>5)){
       lump(x,.23,i,.58,r()*.74,.87,pick(greens))
       if(i>48||i<30)for(let j=0;j<3;j++){
         const a=x-s*(1+r()*3.1),b=i+r()*1.42
         cyl(a,-1.32,b,.52,.57,.085,pick([0x59865c,0x7aaf62,0x488460]),9)
         if(j===0)lump(a,-1.08,b,.29,.27,.3,0xffaaa4)
       }
     }
   }
   path([s*11,44],[s<0?-30:66,44],.16)
 }
 for(let i=0;i<100;i++){
   const x=(r()-.5)*14,z=23+r()*31
   if(Math.abs(x)>edge(z)-.7)continue
   lump(x,-1.383,z,.18+r()*.59,.018,.063,pick([0xeaf8ca,0x90d6c2,0x409797]))
 }
 path([42,19],[42,23],.11)
 path([42,23],[29,24],.13)
 path([29,24],[27,44],.12)
 path([15,39],[15,42],.14)
 for(const x of [-19,41])path([x,39],[x,42],.124)
 for(let s of [-1,1]){
     const z=44+s*1.94
     box(0,.12,z,21,.42,.27,dark)
     box(0,1.31,z,21.2,.14,.17,wood)
     for(let x=-10;x<=10;x+=2.5){
       cyl(x,.16,z,.139,.19,2.99,dark,9);cyl(x,1.7,z,.18,.18,.19,ochre)
     }
 }
 for(let i=-17;i<=17;i++)box(i*.6,.32,44,.58,.17,4.18,pick([0xba7448,0xad683d,0xc78c4f]))
 for(const [x,z,n] of [[9.4,34.75,15],[-5.74,18.1,8]]){
   for(let i=0;i<n;i++)box(x+(i-n/2)*.51,.01,z,.49,.32,n>10?8.2:5,pick([0x975432,0xbd814c,0xb36c46]))
   for(let s of [-1,1])for(let t of [-1,1]){
     let a=x+s*n*.219,b=z+t*(n>10?3.72:2.14)
     cyl(a,-.33,b,.21,.26,3.2,dark,9)
     for(let j=0;j<3;j++)cyl(a,.65+.13*j,b,.252,.252,.085,ochre)
   }
 }
 function reed(x,z,h){
   rod([x,.02,z],[x+.64,h*.63,z],.31,dark)
   for(let i=0;i<8;i++){
     const a=i*2.37,u=x+.6+2.41*cos(a),v=z+2.39*sin(a),y=h-.56*(i%4)
     rod([x+.4,h*.5,z],[u,y-.39,v],.146,wood)
     lump(u,y,v,1.92,.87,1.62,pick([0x7a9e49,0x94b84b,0x67934a]))
     for(let j=-2;j<3;j++){
       const l=3+r()*3,b=u+cos(a+j*.54)*1.12,d=v+sin(a+j*.54)
       rod([b,y,d],[b+.53,y-l,d+.24],.047,0x658742)
       for(let k=0;k<5;k++)lump(b+.096*k,y-k*l*.21,d+.05*k,.23,.64,.19,pick([0x9fb956,0x8cad45,0xaac756]))
     }
   }
 }
 reed(-12,51,9.3);reed(11.8,51,7.3)
 for(const p of [[-32,33,11,pine],[-29,25,8,peach],[34,28,10,peach],[68,24,11,pine],[63,26,12,peach],[54,32,8,greens],[67.5,39,8,pine],[-31,50,6,greens],[64,51,6,greens],[29,52,5,pine]])tree(...p)
 for(let i=0;i<136;i++){
   const x=-33+r()*102,z=i%2?52+r()*3:22+r()*2.7
   if(Math.abs(x)<11||z<28&&x>26&&x<44)continue
   lump(x,.37,z,.47+r()*.58,.42+r()*.64,.77,pick(greens))
   if(i%3)lump(x,.94,z,.18,.22,.21,pick([0xfbd577,0xffe6c4,0xfe8970]))
 }
 save('quay')

 function lamp(x,y,z,size=1){
   cyl(x,y,z,.67*size,.71*size,1.36*size,0xe34724,12)
   for(const a of [-1,1]){
     cyl(x,y+a*.72*size,z,.53*size,.54*size,.13*size,gold)
     cyl(x,y+a*.89*size,z,.063,.076,.43,dark)
   }
   cyl(x,y-1.21*size,z,.064,.19,.47*size,red,8)
 }
 function roof(x,z,y,w,d){
   for(const s of [-1,1]){
     for(let k=0;k<3;k++){
       const a=s*[.635,.44,.237][k],b=z+s*d*(k+.5)/3,h=y+d*[.434,.232,.069][k],l=d/(3*cos(a))+.14
       box(x,h,b,w,.27,l,tile,a)
       for(let i=-w/2;i<=w/2;i+=.46){
         let up=Math.max(0,Math.abs(i)-w/2+2)
         cyl(x+i,h+.132+.085*up*up,b,.098,.103,l+.12,k===2?0x4b6763:0x41595c,6,PI/2+a)
       }
     }
     box(x,y-.17,z+s*(d-.48),w-.44,.33,.44,brick)
     rod([x+s*(w*.5-1.9),y+d*.57,z],[x+s*(w*.5+.57),y+d*.57+.69,z],.24,tile)
   }
   cyl(x,y+d*.57,z,.25,.25,w,tile,8,0,0,PI/2)
 }
 function blind(x,y,z,w,n){
   for(let i=0;i<n;i++)cyl(x,y-i*.15,z,.082,.085,w,ochre,6,0,0,PI/2)
   cyl(x,y-n*.15,z,.15,.15,w+.23,0xad6337,8,0,0,PI/2)
   for(const s of [-1,1])box(x+s*w*.33,y-n*.071,z+.1,.066,n*.17,.078,dark)
 }
 function plaque(x,y,z,c,strokes){
   box(x,y,z,2.79,3.87,.15,c)
   for(const j of [-1,1])box(x+j*1.31,y,z+.093,.07,3.66,.04,ochre)
   box(x,y+2,z,3.52,.13,.19,dark)
   box(x,y-1.95,z,2.98,.12,.18,ochre)
   for(let i=-2;i<=2;i++)box(x+i*.52,y-2.26,z,.46,.58+.13*cos(i*1.9),.092,c)
   for(const stroke of strokes)for(let j=2;j<stroke.length;j+=2){
     const pt=i=>[x-1.12+.227*stroke[i],y+1.27-.255*stroke[i+1],z+.104]
     rod(pt(j-2),pt(j),.098,cream,6)
   }
 }
 const cha=[[0,1.8,10,1.2],[2.5,.1,3.1,3],[7.6,0,7,2.9],[.2,6,3.2,4.3,5,2.63,7,4,10,5.1],[1.9,6.5,8,6.2],[5,5,5,10,4.1,9.5],[3.2,7.5,.8,9.6],[6.9,7.6,9,9.2]]
 const jiu=[[.6,.4,2,1.4],[0,3,1.4,4],[.6,9.6,2.4,6.2],[3,.76,9.9,.4],[3.35,3,3.6,10],[3.5,3,9.35,2.72,9.1,9.71,3.6,9.71],[5.5,.77,5.5,4,4.2,6],[7.4,.77,7.4,5.2,9,5.2],[3.5,7.18,9,7.18]]
 function room(x,z,h,w,d,base){
   box(x,base,z,w+.2,.42,d+.43,wood)
   box(x,base+h/2,z-d/2,w,h,.23,cream)
   box(x,base+h-.77,z+d/2,w+.55,.53,.43,dark)
   for(const s of [-1,1]){
     box(x+w*.495*s,base+h*.47,z,.27,h*.91,d-.32,cream)
     for(const j of [-1,1]){
       cyl(x+s*w*.484,base+h/2,z+j*d*.49,.22,.26,h,brick)
       cyl(x+s*w*.484,base+.46,z+j*d*.49,.38,.43,.69,0x898a7c)
     }
     lattice(x+s*w*.366,base+h/2,z+d*.49,w*.2,h-.39)
     for(let i=0;i<3;i++)box(x+s*w*.47,base+h-.86+i*.27,z+d*.5,.76+.53*i,.26,.8+.46*i,i===1?brick:wood)
   }
 }
 function table(x,z,w,h=2.4,base=0){
   box(x,h,z,w,.25,2.17,0xd79952)
   box(x,h-.34,z,w-.36,.49,1.89,dark)
   for(const s of [-1,1])for(const t of [-1,1])box(x+s*(w/2-.51),(base+h)*.5,z+t*.72,.24,h-base,.24,wood)
 }
 function bowl(x,y,z,c=jade){
   cyl(x,y+.21,z,.43,.19,.38,c,14)
   cyl(x,y+.412,z,.374,.374,.041,0x93491d,14)
 }
 room(-19.6,31.5,6.25,15.6,10.6,.39)
 roof(-19.6,31.5,6.62,18.72,7.23)
 blind(-24,5.84,37.23,5.15,10);blind(-14.93,5.84,37.23,3.95,7)
 plaque(-12.3,4.32,38.91,leaf,cha)
 table(-19,38.9,7.5)
 for(let s of [-1,1]){
   box(-19+s*4.7,2.21,34,3.2,.15,1.26,dark)
   for(let i=0;i<3;i++)crock(-20.05+s*4.7+i*1.04,2.28,34,.77,i===2?0x71614a:jade)
 }
 for(let i=0;i<3;i++)bowl(-22+i*.91,2.54,38.93,i===0?ink:jade)
 cyl(-19,2.85,38.9,1.04,.46,.6,ink)
 cyl(-19,3.17,38.9,.951,.951,.043,0x759453)
 crock(-16.5,2.5,38.9,.91,jade)
 for(const x of [-28,-13.95]){
   table(x,40,2.8,1.68);bowl(x-.6,1.83,40);bowl(x+.6,1.83,40)
   for(const s of [-1,1])cyl(x+s*.81,.62,41.74,.54,.42,1.1,wood)
 }
 for(let i=0;i<6;i++){
   const x=-30+r()*3,z=27+r()*4
   rod([x,0,z],[x+.37,8,z],.079,0x879643)
   for(let j=0;j<6;j++)lump(x+.49*sin(j*2),7-j*.46,z+.45*cos(j),.92,.18,.43,pick(greens))
 }
 save('teahouse')
 room(41,31.3,6.34,16,10,.28)
 roof(41,31.3,6.43,19.22,6.32)
 room(41,31,5.32,13.76,8.9,8.39)
 roof(41,31,13.73,17.24,6.07)
 box(41,8.27,36.48,15.2,.42,3.36,wood)
 for(let i=-10;i<=10;i++)box(41+i*.71,9.1,38,.126,1.53,.126,brick)
 for(const y of [8.66,9.7])box(41,y,38,14.9,.17,.19,brick)
 for(const s of [-1,1]){
   box(41+s*5.68,5.19,37.78,.32,6.03,.35,brick)
   lamp(41+s*5.76,6.7,38.3)
   lamp(41+s*4.84,12.37,36.61,.87)
   blind(41+s*2.76,12.7,35.86,4.17,7)
   for(let i=0;i<3;i++){
     const a=41+s*(6+i*1.56)
     crock(a,.18,39.65,1.39,0x69392c);cyl(a,2.48,39.65,.54,.56,.17,red)
     box(a,1.23,40.43,.62,.62,.094,red,0,0,PI*.25)
   }
 }
 table(41.36,36.15,4.62,9.61,8.43)
 crock(41.39,9.76,36.15,.92,0x78472d)
 for(let s of [-1,1]){
   bowl(41.39+1.22*s,9.76,36.28)
   box(41+s*3.56,2.23,33.78,3.92,.14,1.52,wood)
   for(let i=0;i<3;i++)crock(41+s*3.56+(i-1)*1.23,2.31,33.9,.89,i===1?0x854632:0x37534d)
 }
 rod([48,6,37],[51,9.98,38.5],.103,dark)
 plaque(51,8.68,38.8,0xa83020,jiu)
 table(41,38.9,8)
 cyl(41,2.89,38.9,1.25,1.47,.77,0x784330)
 cyl(41,3.4,38.9,1.48,.94,.56,ink,18)
 box(41,2.85,40.18,1.12,.49,.12,0x411f18)
 for(const x of [38.47,43.51])bowl(x,2.53,38.87)
 for(let i=0;i<3;i++)cyl(44,2.52+i*.18,39.57,.62,.55,.14,cream)
 save('winehouse')

 function fish(x,y,z,s=1){
   put(new T.SphereGeometry(1,9,6).scale(.77*s,.22*s,.28*s),0x84b3b4,x,y,z)
   cyl(x+.84*s,y,z,.06*s,.31*s,.62*s,0x516b72,5,0,0,PI/2)
   lump(x-.43*s,y+.08*s,z+.2*s,.077*s,.095*s,.077*s,ink)
   rod([x-.17*s,y+.16*s,z],[x+.17*s,y+.33*s,z],.085*s,0x507b78)
 }
 function tray(x,y,z,c){
   cyl(x,y+.28,z,.94,.74,.56,0xb47940,14)
   for(let j=1;j<=3;j++)cyl(x,y+.18*j,z,.79+.059*j,.79+.059*j,.058,ochre,14)
   for(let j=0;j<12;j++)lump(x+.63*cos(j*2.4),y+.61+r()*.19,z+.62*sin(j*2.4),.31,.33,.27,c)
   lump(x,y+.87,z,.45,.46,.44,c)
 }
 function shed(x,z,w,h){
   for(let s of [-1,1])for(let t of [-1,1]){
     cyl(x+s*(w/2-.42),h/2,z+t*1.83,.12,.19,h,dark)
     rod([x+s*(w/2-.4),h-1.7,z+t*1.83],[x+s*(w/2-2),h-.01,z+t*1.83],.087,wood)
   }
   for(let s of [-1,1]){
     box(x,h+.56,z+s*1.42,w+.91,.33,3.24,0xaf7940,s*.38)
     for(let k=-w/2-.32;k<=w/2+.34;k+=.181){
       const d=r()*.38
       cyl(x+k,h+.73,z+s*1.47,.108,.131,3.22+d,pick([0xc99145,0xedbb67,0xeab866]),5,PI/2+s*.38)
     }
     for(let i=-1;i<=1;i++)rod([x-w*.5-.69,h+.92-i*.45,z+s*(1.57+i*1.07)],[x+w*.5+.69,h+.92-i*.45,z+s*(1.57+i*1.07)],.078,dark)
   }
   box(x,h+1.36,z,w+1.61,.24,.28,dark)
 }
 shed(16.3,33.2,9,6.11)
 table(15.8,36.7,9.9,1.68)
 for(const z of [34.1,35.9])for(const x of [19.24,21.85])crock(x,.16,z,1,0x887352)
 for(let i=0;i<4;i++)fish(12.22+i*1.54,5.13,35.5,.84)
 rod([11.7,5.58,35.5],[18.19,5.58,35.5],.079,dark)
 for(let i=0;i<4;i++)rod([12.22+i*1.54,5.58,35.5],[12.22+i*1.54,5.22,35.5],.043,wood)
 cyl(17.8,3.25,36.61,.079,.094,3,dark)
 box(17.8,4.75,36.61,3.24,.11,.13,wood,0,0,.11)
 for(let s of [-1,1]){
   const x=17.8+s*1.32
   for(let j of [-1,1])rod([x,4.75+s*.15,36.61],[x+j*.57,3.74+s*.15,36.61],.027,dark)
   cyl(x,3.68+s*.15,36.61,.65,.4,.13,gold)
 }
 shed(59.8,36.2,9,5.5)
 table(59.8,39,9,1.53)
 for(let i=0;i<4;i++){
   tray(56.65+i*2.06,1.68,39,[0xd95229,0xf6ae30,0x669844,0x7e453e][i])
   tray(55.56+i*2.6,.29,41.27,[0x53944d,cream,0xffb036,0x9a4344][i])
 }
 for(const x of [21.2,24.6,31.7,34.2,49.5,54.3,57.3]){
   table(x,49.2,2.65,1.64)
   bowl(x-.6,1.79,49.2);bowl(x+.6,1.79,49.2)
   for(let s of [-1,1])cyl(x, .64,49.2+s*1.68,.66,.61,1.18,wood)
 }
 save('bazaar')
 // Shallow timber hull, bent bamboo canopy and a single sculling oar.
 for(let i=-6;i<=6;i++){
   const u=Math.abs(i)/6,w=4.36-2.1*u**3,y=.12+u**4*.78
   box(0,y,i*.82,w,.68,.86,0x805033)
   box(0,y+.366,i*.82,w-.17,.112,.78,0xbf8653)
   for(const s of [-1,1])box(s*(w*.5-.08),y+.49,i*.82,.19,.51,.89,dark)
 }
 for(let i=-5;i<=5;i++){
   const t=i*.288
   box(2.05*sin(t),1.55+1.94*cos(t),-1.3,.64,.16,3.8,i%2?0x4b5652:0x424d4d,0,0,-t)
 }
 for(const z of [-3.24,-1.31,.62])for(let i=-5;i<5;i++){
   const point=a=>[2.1*sin(a*.288),1.55+2.04*cos(a*.288),z]
   rod(point(i),point(i+1),.072,ochre)
 }
 box(-1.56,1.6,3.13,.1,2.72,.13,dark);lamp(-1.55,2.62,3.13,.48)
 save('skiff')
 rod([0,0,0],[2.81,-2.96,-1.16],.095,wood)
 rod([2.33,-2.4,-.97],[3,-3.28,-1.27],.219,ochre)
 save('oar')
 for(let j=0;j<11;j++)for(let s of [-1,1])lump(s*(2.27+.061*j),0,j*.57-4,.09+r()*.18,.038,.32,0xc9f4d8)
 save('wake')
 function basket(kind,x,y,z){
   cyl(x,y+.41,z,1.04,.83,.82,ochre,12)
   for(let i=1;i<=4;i++)cyl(x,y+.194*i,z,.83+.06*i,.83+.06*i,.063,0x8b522b)
   if(kind)for(let i=0;i<12;i++)lump(x+.49*cos(i*2.4),y+.95+r()*.34,z+.54*sin(i*2.4),.37,.4,.22,i%2?0x578a45:0x89ad4b)
   else for(let i=-1;i<=1;i++)fish(x,y+.89,z+i*.43,.81)
 }
 basket(0,-.87,0,0);basket(1,.87,0,0);save('consignment')
 for(let i=0;i<2;i++){
   basket(i,0,0,0);save(i?'leafLoad':'fishLoad')
 }
 fish(0,0,0,1.29);save('supper')
 cyl(0,-.08,0,.89,.73,.14,jade,16)
 fish(0,.09,0,.76);save('fishPlate')
 cyl(0,-.08,0,.52,.4,.1,dark)
 bowl(0,-.02,0);save('teaCup')
 for(let j=0;j<5;j++)cyl(-.38+j*.186,.18,0,.081,.145,j%2?.43:.66,j%2?gold:red,6)
 save('flame')
 cyl(0,.87,0,.071,.091,1.63,ochre,10)
 cyl(0,.18,0,.19,.28,.39,0xd2ad62,9)
 save('whisk')
 cyl(0,0,0,.88,.88,.052,0xf4e8b6,18)
 for(let i=0;i<9;i++)lump(.58*sin(i*2.4),.033,.58*cos(i*2.4),.138,.073,.14,cream)
 save('foam')
 for(const [name,c,hat,hair] of [
   ['ferryman',0x32606f,ink,false],['runner',0xc45d32,0x453632,false],['hawker',0x446b80,ink,true],
   ['host',0x7b3736,cream,false],['teaHost',0x558679,ink,true],['diner',0xd68632,ink,true],
   ['scholar',0x3d606e,ink,false],['vendor',0xcb7337,ink,true],['walker',0x695485,ink,false],
   ['patron',0x518277,ink,true]
 ]){
   resident(c,hat,hair)
   if(name==='ferryman'||name==='runner')cyl(0,4.01,0,.12,1.29,.62,name==='runner'?0xd69841:0xf5be66,17,.052)
   save(name)
 }
}
