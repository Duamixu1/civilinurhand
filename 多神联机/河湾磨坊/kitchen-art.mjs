// Cutaway kitchens. Moving parts share their origins with the two renderers.
export function buildKitchen({box,cyl,lump,rod,save,wood,dark,gold,tile,cream,red}){
 const jade=0x429484,white=0xfff7dc,oak=0xd89351,coal=0x282234
 function jar(x,y,z,r,c){
   cyl(x,y+r*.57,z,r,r*.7,r*1.14,c)
   cyl(x,y+r*1.39,z,r*.58,r,r*.5,c)
   cyl(x,y+r*1.7,z,r*.64,r*.64,r*.18,cream)
   cyl(x,y+r*1.81,z,r*.49,r*.49,.04,dark)
 }
 function light(x,y,z){
   cyl(x,y+.8,z,.03,.03,1.5,dark)
   cyl(x,y,z,.32,.32,1.18,gold)
   lump(x,y,z,.6,.61,.6,0xff542c,1)
   cyl(x,y-.88,z,.08,.11,.6,red)
 }
 function guest(x,y,z,c){
   cyl(x,y+.76,z,.44,.68,1.5,c)
   cyl(x,y+.78,z,.55,.55,.16,gold)
   lump(x,y+2,z,.65,.71,.63,0xffba80,1)
   lump(x,y+2.34,z,.71,.49,.68,coal,1)
   lump(x,y+2.78,z,.37,.3,.36,coal)
   cyl(x,y+2.3,z,.72,.71,.14,c)
   for(const a of [-1,1]){
     lump(x+.21*a,y+2,z+.58,.05,.087,.047,coal)
     lump(x+.35*a,y+1.9,z+.5,.105,.059,.055,0xef805d)
     rod([x+.3*a,y+1.21,z],[x+.56*a,y+.99,z+.47],.23,c)
     lump(x+.56*a,y+1,z+.59,.19,.2,.17,0xffbc86)
     rod([x,y+1.81,z+.595],[x+.1*a,y+1.86,z+.595],.02,dark)
   }
 }
 box(0,-.54,0,16.4,.84,10.4,dark)
 box(0,-.47,0,16.47,.09,10.47,gold)
 for(let i=-8;i<8;i++)box(i+.5,-.09,0,.974,.18,10,[0xc58754,0xd69c64,0xc38b5a][(8+i)%3])
 box(0,3,-4.84,16,6,.28,cream)
 box(0,4,-4.65,12,3,.16,0xffdc8c)
 for(let i=-12;i<=12;i++)box(i*.5,4,-4.52,.066,3,.09,wood)
 for(let y of [2.5,3,5,5.5,6])box(0,y,-4.4,16,.16,.24,dark)
 for(let a of [-1,1]){
   for(let x of [2,6,7.8])box(a*x,3,-4.28,.33,6.5,.4,wood)
   box(a*7.8,1.1,0,.34,2.2,9.4,wood)
   for(let y of [1.5,3.1])box(a*5,y,-3.5,5,.16,1.45,dark)
   for(let i=0;i<5;i++)jar(a*(3+i),1.6,-3.46,.4,[jade,wood,tile][i%3])
   light(a*6.91,4.7,-3.5)
   for(let i=0;i<3;i++)jar(a*(5.9+i*.55),0,-1.6+i*1.22,.69,[tile,jade,wood][i])
 }
 box(0,6.21,-4,16.6,.42,1.64,tile)
 for(let x=-8;x<=8;x+=.5)cyl(x,6.46,-4,.17,.17,1.8,tile,8,1.68)
 box(0,.21,-2.74,3.25,.43,2.46,wood)
 guest(0,.45,-2.75,jade)
 for(let i=0;i<4;i++){
   cyl(-3,.25+i*.5,1,1.96,1.96,.49,i%2?0x87736a:0x99887a,16)
   for(let j=0;j<12;j++){
     const a=(j+i*.5)*Math.PI/6
     box(-3+1.94*Math.sin(a),.25+i*.5,1+1.94*Math.cos(a),.95,.46,.145,[0xad9585,0x967e73,0xb69d8a][j%3],0,a)
   }
 }
 box(-3,.81,3.02,1.92,1.28,.21,coal)
 for(let j=-1;j<=1;j++)cyl(-3+j*.39,.44,3.29,.19,.19,1.32,wood,8,1.57)
 cyl(-3,2.24,1,2.2,1.69,.64,coal,32)
 cyl(-3,2.57,1,2.05,2.05,.06,tile,32)
 box(3,1.47,1,4.95,.27,4,oak)
 for(let x of [1,5])for(let z of [-.6,2.6])box(x,.72,z,.31,1.44,.31,dark)
 save('kitchenShell')
 for(let i=0;i<2;i++){
   const c=i?red:jade
   for(let j=-1;j<=1;j++)box(j*1.04,5.04,-4,1,2.1,.14,c)
   box(0,5.06,-3.89,.86,.86,.08,cream,0,0,.785)
   for(let a of [-1,1])lump(a*.12,5.02+a*.1,-3.8,.11,.17,.06,c)
   box(3,1.66,1,4.61,.11,3.62,c)
   if(i){
     for(let a of [-1,1]){
       box(3+a*1.72,2.99,1,.24,2.67,.28,dark)
       box(3+a*1.52,2,1,.12,.61,2.54,oak)
       box(3,2,1+a*1.24,3.22,.61,.13,oak)
     }
     box(3,4.3,1,3.97,.24,.48,wood)
     jar(1.16,1.75,2.33,.39,jade)
   }else{
     jar(4.35,1.75,.1,.7,white)
     for(let j=0;j<5;j++){
       let x=1.62+(j<2?j:j-2)*1.29,z=.35+1.54*Number(j>=2)
       cyl(x,2,z,.59,.29,.53,white)
       cyl(x,2.24,z,.61,.61,.09,jade)
       cyl(x,2.3,z,.54,.54,.04,tile)
     }
   }
   save(i?'kitchenTofu':'kitchenMilk')
 }
 for(let j=0;j<5;j++)cyl(1.62+(j<2?j:j-2)*1.29,2.33,.35+1.54*Number(j>=2),.54,.54,.035,white,20)
 save('kitchenFilled')
 for(let i=-2;i<=2;i++)lump(i*.29,.9,0,.25,.52+.14*Math.cos(4*i),.24,i%2?0xff6821:0xffd54e)
 save('kitchenFire')
 cyl(-3,2.63,1,1.98,1.98,.09,white,32)
 for(let j=0;j<25;j++)lump(-3+Math.cos(j)*1.74,2.7,1+Math.sin(j)*1.74,.14,.082,.14,cream)
 save('kitchenSoup')
 rod([0,0,1],[.92,1.73,1.54],.09,wood)
 lump(0,0,1,.32,.19,.35,oak)
 save('kitchenSpoon')
 box(0,0,0,2.88,.22,2.31,wood)
 box(0,.53,0,.32,1.06,.32,dark)
 cyl(0,.37,0,.69,.84,.56,tile)
 save('kitchenPress')
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)box(3+i*.96,2.26,1+j*.77,.925,.48,.738,white)
 save('kitchenCurd')
 for(let i=0;i<3;i++){lump(0,0,0,.18,.27,.18,white);save('kitchenSteam'+i)}
 for(let x of [10,20])cyl(x,4,40,.12,.17,8,wood)
 for(let i=-4;i<=4;i++){
   let y=7+.05*i*i
   rod([14.5+i,y-.05*i,40],[15.5+i,y+.05*i,40],.055,dark)
   if(!(i%2))light(15+i,y-1,40)
 }
 save('prosperLights')
 for(let x of [-16,37]){
   box(x,1.22,46,3.2,.21,1.8,oak)
   for(let j of [-1,1]){
     box(x+j, .7,46,.23,1.15,.34,wood)
     cyl(x+j*.7,1.55,46,.38,.23,.38,cream)
   }
 }
 save('prosperGuests')
 for(let i=0;i<2;i++){
   guest(0,0,0,i?red:jade);save('prosperPatron'+i)
   jar(0,0,0,.84,i?red:jade);save('prosperCargo'+i)
 }
 // Each family builds a working stall on the strip behind the southern wharf.
 for(let i=0;i<4;i++){
   const c=[0x335b77,0xb23f44,0xe4802c,0x34866a][i]
   box(0,.42,0,5.3,.69,4.3,wood)
   for(let j=-2;j<=2;j++)box(j,.8,0,.98,.13,4.26,oak)
   for(let a of [-1,1]){
     for(let z of [-1.7,1.6])cyl(2.35*a,2.47,z,.11,.13,3.42,dark)
     box(0,4.08,a*1.06,5.69,.19,2.45,c,a*.38)
     box(0,3.66,a*2.15,5.78,.18,.2,gold)
   }
   box(0,4.58,0,5.83,.21,.22,dark)
   box(0,1.35,1.36,4.74,1,1.08,wood)
   box(0,1.91,1.36,4.95,.14,1.23,oak)
   for(let x=-1;x<=1;x++){
     if(i===0)rod([x-.5,1.99,1.55],[x+.51,3.45,.25],.09,gold)
     if(i===1)cyl(x,2.26,1.38,.3,.3,.94,[jade,red,cream][x+1],12,1.57)
     if(i===2){cyl(x,2.12,1.38,.49,.44,.25,oak);lump(x,2.35,1.38,.39,.21,.39,cream)}
     if(i===3)jar(x,2,1.38,.39,x?tile:jade)
   }
   // Bamboo ribs and hand-sewn hems keep the four awnings legible at table scale.
   for(let side of [-1,1]){
     for(let j=-3;j<=3;j++)rod([j*.89,4.62,0],[j*.89,3.72,side*2.17],.036,i===2?oak:dark)
     rod([side*2.29,3.47,1.6],[side*1.57,4.36,0],.074,wood)
     if(i===1){
       for(let j=0;j<3;j++){
         const x=side*(2.48-j*.44)
         box(x,3.36,2.16,.41,.51,.055,j===1?cream:red)
         box(x,3.14,2.2,.38,.045,.03,gold)
         box(x,3.38,2.21,.15,.15,.035,j===1?red:gold,0,0,.785)
       }
     }else if(i===3){
       for(let j=0;j<3;j++){
         const x=side*(2.3-j*.49)
         rod([x,3.6,2.22],[x,3.22,2.22],.035,oak)
         for(let a=-1;a<=1;a++)lump(x+.096*a,3.1,2.24,.097,.31,.12,j%2?0x799550:0x53744b)
       }
     }else if(i===2){
       for(let j=0;j<8;j++)rod([side*(j*.34+.1),4.63,0],[side*(j*.34+.1),3.66,2.3+.09*(j%3)],.16,j%2?gold:oak)
     }else{
       rod([side*2.26,3.8,2.13],[side*2.26,2.92,2.13],.035,dark)
       cyl(side*2.26,3.16,2.13,.27,.27,.56,red)
       for(const y of [2.87,3.45])cyl(side*2.26,y,2.13,.23,.23,.09,gold)
     }
   }
   save('prosperShop'+i)
   // Pushcart with a painted apron, spoked wheels and the junior's own stock.
   box(0,.9,0,2.38,.21,1.34,wood)
   box(0,1.12,0,2.28,.3,1.22,oak)
   box(0,1.18,.64,2.06,.49,.06,c)
   for(const s of [-1,1]){
     rod([s*.78,.78,-.4],[s*.78,1.25,-1.55],.067,dark)
     const x=s*1.21
     for(let j=0;j<12;j++){
       const v=j*Math.PI/6,w=v+Math.PI/6
       const end=[x,.64+.55*Math.cos(v),.55*Math.sin(v)]
       rod(end,[x,.64+.55*Math.cos(w),.55*Math.sin(w)],.073,dark)
       if(j%2===0)rod([x,.64,0],end,.037,oak)
     }
     cyl(x,.64,0,.13,.13,.24,gold,10,0,0,1.57)
     box(.72*s,1.18,.69,.19,.19,.04,cream,0,0,.785)
   }
   rod([.98,1,-.45],[.98,3.57,-.45],.048,wood)
   box(.68,3.01,-.45,.61,.93,.048,c)
   box(.68,3.05,-.41,.31,.31,.05,cream,0,0,.785)
   for(let j=-1;j<=1;j++){
     if(i===0){
       rod([j*.45-.37,1.3,.33],[j*.45+.15,2.32,-.41],.06,wood)
       box(j*.45+.18,2.35,-.44,.22,.52,.12,oak,-.6,0,-.47)
     }else if(i===1){
       for(let h=0;h<2;h++)cyl(j*.58,1.55+h*.44,0,.24,.24,.87,[jade,cream,red,gold][j+1+h],12,1.57)
     }else if(i===2){
       for(let h=0;h<=(j===0?1:0);h++)cyl(j*.61,1.4+.17*h,.15,.3,.29,.17,0xf5ba63,16)
     }else jar(j*.62,1.28,0,j?.26:.41,j?jade:tile)
   }
   save('prosperCart'+i)
   guest(0,0,0,c)
   if(i===1||i===3)for(const d of [-1,1])lump(d*.47,2.62,0,.24,.23,.25,coal)
   save('prosperJunior'+i)
   guest(0,0,0,[0x696859,0x985991,0x387c80,0xd16649][i])
   if(i===0){
     lump(0,1.59,.42,.4,.36,.26,0xb4b2a4)
     cyl(0,2.56,0,.65,.8,.39,tile)
   }else{
     for(const d of [-1,1]){
       lump(.51*d,2.49,0,.27,.32,.32,coal)
       lump(.59*d,2.64,.25,.13,.12,.13,i===2?cream:red)
     }
   }
   save('prosperKin'+i)
   if(i===0){
     rod([-.86,0,0],[.86,0,0],.065,oak)
     box(-.8,0,0,.46,.09,.34,wood)
   }else if(i===1){
     lump(0,0,0,.58,.14,.23,oak)
     cyl(0,.06,0,.13,.13,.52,red,12,0,0,1.57)
   }else if(i===2){
     cyl(0,0,0,.45,.42,.15,0xffce79,16)
     for(let j=-1;j<=1;j++)lump(j*.17,.09,0,.027,.02,.095,wood)
   }else{
     cyl(0,0,0,.36,.21,.34,jade)
     cyl(0,.18,0,.31,.31,.03,0x9b552a)
   }
   save('prosperLesson'+i)
   cyl(0,0,0,.42,.23,.38,white)
   cyl(0,.16,0,.44,.44,.05,jade)
   lump(0,.21,0,.38,.21,.38,cream)
   for(let j=-1;j<=1;j++)lump(j*.14,.36,0,.07,.06,.09,0x61944f)
   save('prosperMeal'+i)
   const tint=[0xff9f9e,0x82c047,0xffaf29,0xf1f8fc][i]
   for(let x=-2;x<=2;x++){
     rod([x,3.65,2.21],[x,3.42,2.21],.024,gold)
     lump(x,3.31,2.22,.24,.22,.24,tint)
   }
   // Season-specific trim is shared by both banks.
   save('prosperTrim'+i)
 }
 for(let i=0;i<4;i++){
   for(const x of [-11,-18,20,26])for(let j=-2;j<=2;j++)
     lump(x+j,4.55,24.98,.47,.31,.46,[0xff9da5,0x99ce55,0xe69a24,0xf1f8fc][i])
   save('prosperBloom'+i)
 }
 for(let j=-2;j<=2;j++)box(0,0,j*.41,5.2,.24,.39,oak)
 for(let s of [-1,1]){
   box(0,-.31,s*.84,5.1,.47,.3,wood)
   box(s*2.69,.12,0,.58,.23,2.02,dark,0,0,.37*s)
 }
 save('prosperFerry')
 // Bridge east. Planks and stone curbs replace one field at a time.
 for(let i=0;i<2;i++){
   const x=15+i*9,z=16.5,dye=i?0xc94828:0x226778
   for(let k=-8;k<=8;k++)box(x+k*.5,.18,z,.481,.29,6.3,i?(k%2?0xc8ae84:0xd4bf95):(k%3?wood:0xa96739))
   for(let s of [-1,1]){
     box(x+s*4.1,.37,z,.24,.25,6.35,dark)
     for(let h of [-1,1]){
       cyl(x+s*3.89,.8,z+2.8*h,.15,.2,1.28,wood)
       cyl(x+s*3.89,1.41,z+2.8*h,.19,.19,.16,gold)
     }
   }
   if(!i){
     for(let j=0;j<5;j++){
       const a=x-2.93+j%2*1.25,b=z+1.47-Math.floor(j/2)*1.47
       box(a,.98,b,1.17,1.29,1.35,oak)
       for(let s of [-1,1])box(a+.39*s,1,b,.12,1.34,1.39,dark)
       box(a,1,b+.69,.43,.53,.035,cream,0,0,.76)
     }
     for(let h=0;h<3;h++)jar(x+2.74,.34,z+1.5-h*1.57,.74,jade)
   }else{
     for(let h=0;h<3;h++)jar(x-2.96,.34,z+1.3-h*1.44,.64,h%2?red:wood)
     for(let h of [-1,1]){
       box(x+2.76,.82,z+h*1.22,1.51,.16,1.76,wood)
       for(let s of [-1,1])box(x+2.76,.53,z+h*1.22+s*.65,1.16,.54,.14,dark)
       for(let j=0;j<3;j++)lump(x+2.68+.29*Math.cos(j*2),1.18,z+h*1.22+.37*Math.sin(j*2),.43,.38,.48,j%2?0xe0a030:0x789043,1)
     }
   }
   save('prosperYard'+i)
   const counter=z+1.36
   for(let s of [-1,1])box(x+s*1.27,1,counter+.36,.21,1.42,1.42,dark)
   box(x,1.62,counter+.36,3.55,.22,1.61,oak)
   box(x,1.13,counter+1.1,2.49,1,.09,dye)
   for(let s of [-1,1])box(x,1.13+s*.36,counter+1.16,2.49,.055,.04,gold)
   if(i){
     cyl(x,2.12,counter+.44,.82,.49,.84,tile)
     cyl(x,2.56,counter+.44,.74,.74,.06,cream)
     for(let s of [-1,1])cyl(x+s*1.14,1.94,counter+.38,.32,.18,.39,white)
   }else{
     for(let s of [-1,1])for(let j=0;j<2;j++)cyl(x+s*.86,1.92+j*.37,counter+.36,.21,.21,1.28,j%2?cream:jade,12,0,0,Math.PI/2)
   }
   cyl(x-3.47,3.77,z-1.81,.09,.15,7.1,dark)
   lump(x-3.47,7.39,z-1.81,.24,.24,.24,gold)
   for(let h=0;h<9;h++)box(x-3.36+h*.24,6.59+.13*Math.sin(h*.84),z-1.81+.15*Math.sin(h),.27,1.08,.15,h===1||h===7?gold:dye)
   for(let h=-2;h<=2;h++)box(x+.47*h,.51,z-.22,.445,.39,1.83,wood)
   save('prosperCounter'+i)
   guest(0,0,0,i?0x597140:0x8a4565)
   save('prosperCaller'+i)
   if(i){cyl(0,0,0,.4,.21,.32,jade);cyl(0,.16,0,.37,.37,.03,cream)}
   else {box(0,0,0,.97,.48,.63,oak);box(0,0,0,.13,.51,.66,red)}
   save('prosperPurchase'+i)
   // High, narrow ridgeline leaves the workers visible from the table edge.
   for(let s of [-1,1]){
     cyl(x+s*3,2.85,z-.96,.14,.2,5.13,dark)
     rod([x+s*3,4,z-.96],[x+s*2.16,5.26,z-.96],.11,wood)
     light(x+s*2.96,3.95,z+.36)
   }
   box(x,5.21,z-.96,7.48,.22,.2,wood)
   for(let k=-8;k<=8;k++){
     const a=x+.44*k,y=5.28+(i?.09:.43)*(k/8)**4
     for(let s of [-1,1]){
       box(a,y+.48,z-1.54+s*.79,.46,.16,1.93,i?(k%2?0xd79245:0xe2a958):dye,s*.55)
       rod([a,y+1.02,z-1.54],[a,y,z-1.54+s*1.64],.064,i?0x945a2d:jade)
     }
     if(!i||Math.abs(k)>4)box(a,y-.25,z+.1,.43,.5,.09,k%4?dye:cream)
   }
   for(let s of [-1,1])rod([x,6.33,z-1.54],[x+s*3.86,i?6.39:6.74,z-1.54],.12,dark)
   if(i){
     for(let h=0;h<3;h++)rod([x-3.83,5.7+h*.25,z-.53-h*.39],[x+3.83,5.7+h*.25,z-.53-h*.39],.063,wood)
   }else{
     cyl(x+3,6.68,z-1,.094,.12,3.16,dark)
     for(let h=0;h<8;h++)box(x+3.12+h*.29,7.68+.17*Math.cos(h*.51),z-1+.21*Math.sin(h*.83),.31,1.12-.13*h,.12,h===1?gold:dye)
   }
   save('prosperEaves'+i)
   if(i)rod([0,0,0],[.54,1.22,-.32],.075,oak)
   else box(0,0,0,.96,.15,.52,cream)
   save('prosperHandwork'+i)
 }
 for(let h=0;h<3;h++){lump(0,0,0,.21,.32,.22,white,1);save('prosperPuff'+h)}
}
