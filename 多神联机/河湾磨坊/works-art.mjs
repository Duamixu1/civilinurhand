// Each lift has its own mesh so an unfinished job remains visible after loading.
export function buildWorks({box,cyl,rod,lump,save,wood,dark,gold,tile,cream,red}){
 const sides=[-1,1],pine=0xc78146,green=0x23655b
 function lamp(x,y,z){
   cyl(x,y,z,.32,.32,.59,red,8)
   for(const s of sides)cyl(x,y+s*.32,z,.21,.21,.1,gold,8)
   cyl(x,y-.52,z,.04,.075,.31,red)
 }
 function roof(w,d,y){
   const h=d*.39
   for(const s of sides){
     box(0,y+h/2,s*d/2,w,.16,d*1.08,tile,.37*s)
     for(let j=0;j<=Math.floor(w*3);j++){
       const x=w*(j/Math.floor(w*3)-.5)
       rod([x,y+h+.09,0],[x,y+.09,s*d],.066,0x567579)
     }
     box(0,y-.14,s*(d-.1),w,.18,.19,dark)
     rod([s*(w/2-.55),y+h+.13,0],[s*(w/2+.06),y+h+.52,0],.12,tile)
     lamp(s*(w/2-.48),y-.59,d-.2)
   }
   box(0,y+h+.14,0,w,.24,.27,tile)
 }
 for(const [i,w,d] of [[0,5,2.3],[1,1.8,1.7],[2,3,2.4]]){
   for(const s of sides){
     box(s*w,.54,0,.11,.09,d*2,gold)
     box(0,.54,s*d,2*w,.09,.11,gold)
     for(const t of sides){
       cyl(s*w,1.55,t*d,.085,.1,3.1,dark)
       box(s*w+.47,2.66,t*d,.94,.68,.08,red)
       box(s*w+.39,2.66,t*d,.27,.27,.1,cream,0,0,.785)
     }
   }
   save('worksMark'+i)
 }
 for(const z of [-2,2]){
   for(const x of [-4,-1.5,1.5,4])cyl(x,-.21,z,.21,.26,1.32,dark)
   box(0,.03,z,10,.28,.31,wood)
 }
 save('works00')
 for(let i=-9;i<=9;i++)box(i*.51,.252,0,.49,.33,4.62,i%2?pine:0xae6333)
 save('works01')
 for(const s of sides){
   for(const x of [-4.6,-2.3,0,2.3,4.6]){
     box(x,1,s*2,.24,1.48,.24,wood)
     cyl(x,1.75,s*2,.12,.23,.2,gold,4)
     if(Math.abs(x)>4)lamp(x,1.19,s*2.48)
   }
   for(const y of [.77,1.44])box(0,y,s*2,9.6,.16,.19,red)
   for(let j=-3;j<=3;j+=2)for(const t of sides)
     rod([1.15*j,.78,s*2],[1.15*j+t,1.42,s*2],.063,wood)
 }
 save('works02')
 // Trade houses carry cinnabar pennants. Common houses have green cloth and a rest bench.
 for(let i=0;i<3;i++)for(let b=1;b<=2;b++){
   const tone=b===1?red:green,z=[2,1.94,2.62][i],x=[3.9,1.48,2.48][i]
   if(!i&&b===2){
     for(const a of [-x,x])for(const c of [-z,z])cyl(a,2.79,c,.13,.17,4.87,dark)
     roof(9.5,2.57,5.28)
   }
   for(const s of sides){
     const y=i?4.18:4.92
     cyl(s*x,y/2,z,.082,.115,y,wood)
     cyl(s*x,y,z,.08,.18,.39,gold)
     if(b===1){
       for(let j=0;j<7;j++){
         const u=s*(x-.1-.19*j),v=y-.89+.07*Math.sin(j)
         box(u,v,z+.12*Math.sin(j),.21,1.43,.1,j===0||j===6?gold:tone)
       }
       box(s*(x-.67),y-.85,z+.23,.48,.48,.07,cream,0,0,.785)
       lamp(s*x,y-2.08,z+.19)
     }else{
       box(s*(x-.54),1.22,z+.42,1.48,.17,.66,pine)
       for(const t of sides)box(s*(x-.54)+t*.53,.84,z+.42,.14,.75,.54,dark)
       cyl(s*x,2.68,z,.31,.26,.64,green)
       cyl(s*x,2.68,z,.32,.32,.12,gold)
     }
   }
   if(i&&b===2)for(let j=-4;j<=4;j++){
     box(x*j/4,3.79,z+.34,x*.25,.12,1.22,j%2?green:0x508c7a,.28)
     box(x*j/4,3.39,z+.91,x*.24,.48,.09,j%2?green:0x508c7a)
     box(x*j/4,3.22,z+.97,x*.24,.07,.05,cream)
   }
   save('worksPath'+i+b)
 }
 for(const s of sides){
   box(1.5,2.1,s*1.28,.29,4.2,.29,wood)
   box(-.85,2.1,s*1.28,.27,4.2,.27,dark)
   box(.32,4,s*1.28,3.4,.28,.3,pine)
 }
 save('works10')
 rod([-2,2.32,-1.9],[.48,2.32,.1],.25,dark)
 rod([.48,2.32,.1],[2.8,2.32,.1],.22,wood)
 box(.4,1.03,.1,.48,2,.55,green)
 save('works11')
 roof(3.9,1.77,4.22)
 save('works12')
 for(let j=0;j<12;j++){
   const a=j*Math.PI/6
   box(Math.sin(a),Math.cos(a),0,.24,.42,.36,pine,0,0,-a)
   if(j%2===0)rod([0,0,0],[Math.sin(a),Math.cos(a),0],.12,wood)
 }
 cyl(0,0,0,.31,.31,.61,gold,10,Math.PI/2)
 save('worksGear')
 for(const x of [-2.6,0,2.6])for(const s of sides)cyl(x,.55,s*1.93,.23,.3,1,dark)
 for(let i=-5;i<=5;i++)box(i*.54,1,0,.53,.24,4.8,i%2?wood:pine)
 for(let i=0;i<3;i++)box(0,.37+i*.21,3-i*.29,2,.26,.42,pine)
 save('works20')
 box(0,2.57,-1.97,5.4,3,.18,cream)
 for(const x of [-2.63,0,2.63])for(const s of sides)box(x,2.64,s*1.95,.26,3.36,.26,dark)
 for(const s of sides){
   box(2.6*s,2.52,0,.2,3,3.9,cream)
   for(let j=-3;j<=3;j++)box(2.72*s,2.5,j*.5,.12,3,.11,wood)
   for(let j=0;j<3;j++)cyl(s*(.69+j*.57),1.55,-1,.34,.42,.85,0xad713f,9)
 }
 box(0,3.94,2,5.8,.42,.32,wood)
 box(0,3.65,2.2,2,.78,.16,green)
 for(let j=-1;j<=1;j++)box(j*.48,3.65,2.31,.25,.25,.06,gold,0,0,.78)
 save('works21')
 roof(6.6,2.58,4.23)
 save('works22')
 // A green glazed flask for milk, two stacked bamboo trays for tofu.
 for(let i=0;i<2;i++){
   cyl(0,1.84,1.14,.65,.57,1.36,green)
   cyl(0,2.6,1.14,.4,.66,.24,green)
   cyl(0,2.78,1.14,.45,.38,.13,cream)
   box(0,2.83,1.14,.14,.13,1,red)
   for(let j=0;j<3;j++)cyl(0,1.34+j*.46,1.14,.67,.67,.064,gold)
   save('worksStock'+i)
   for(const y of [1.4,2]){
     box(0,y,1.14,1.54,.46,1.4,pine)
     box(0,y+.14,1.14,1.58,.07,1.44,dark)
     for(const s of sides)for(const t of sides)box(.35*s,y+.31,1.14+t*.32,.64,.21,.6,cream)
   }
   save('worksCurd'+i)
 }
 // The weaver's bench and the warp suspended between two rollers.
 for(const s of sides){
   box(1.48*s,1,0,.18,1.95,2.12,wood)
   for(const z of [-.88,.88]){
     box(1.48*s,1.62,z,.19,3.1,.2,dark)
     box(1.48*s,3.19,z,.24,.17,.25,gold)
   }
   box(1.48*s,3.05,0,.25,.16,2.26,pine)
   rod([-1.66,2.02,s*.92],[1.66,2.02,s*.92],.17,wood,10)
 }
 box(0,3.06,-.7,3.38,.18,.16,wood)
 for(let j=-13;j<=13;j++){
   const c=j%4===0?gold:cream
   rod([.096*j,2.15,-.96],[.096*j,2.19,.82],.024,c,4)
   if(j%2===0)rod([.096*j,2.16,-.04],[.096*j,3,-.65],.021,cream,4)
 }
 for(let j=0;j<13;j++){
   box(0,2.14-j*.123,1.08,2.58,.134,.074,j%6===0?gold:j%6===1?cream:green)
   if(j%6===4)for(let k=-2;k<=2;k++)box(.49*k,2.12-j*.123,1.14,.18,.18,.05,cream,0,0,.785)
 }
 for(let j=-6;j<=6;j++)rod([j*.19,.64,1.1],[j*.19,.44,1.12],.028,gold)
 save('worksLoom')
 box(0,0,0,1.13,.15,.23,red)
 for(const s of sides)lump(.5*s,0,0,.23,.08,.115,gold)
 cyl(0,0,0,.12,.12,.56,cream,8,0,0,Math.PI/2)
 save('worksBobbin')
 // A light bamboo steamer with woven bands and a cord handle.
 cyl(0,0,0,.72,.67,.66,0xe2a354,16)
 for(let j=-1;j<=1;j++)cyl(0,j*.29,0,.735,.735,.057,wood,16)
 for(let j=-3;j<=3;j++)box(.17*j,.351,0,.145,.067,Math.sqrt(1.75-.115*j*j),pine)
 for(const s of sides)rod([.65*s,.1,0],[0,.76,0],.045,dark)
 box(0,.4,0,.23,.034,1.24,red)
 save('worksSteamer')
 for(const s of sides){
   box(0,.15*s,0,1.14,.29,.85,s<0?red:green)
   box(.34*s,0,0,.1,.64,.91,gold)
 }
 save('worksSilk')
 // The independent mill courier walks the live supply route.
 const coat=0x38657a,skin=0xf0ad73,shoe=0x392722
 cyl(0,1.13,0,.44,.54,1,coat,10)
 cyl(0,1.21,0,.5,.49,.14,0x743f2c)
 rod([-.25,1.58,.36],[.23,1.25,.44],.056,cream)
 lump(0,2,0,.57,.57,.55,skin,1)
 lump(0,2.2,-.09,.6,.47,.58,shoe)
 cyl(0,2.38,0,.52,.65,.19,green)
 cyl(0,2.51,0,.24,.53,.16,green)
 lump(-.29,2.51,-.24,.18,.18,.18,gold)
 for(const s of sides){
   lump(.21*s,2,.49,.044,.079,.047,shoe)
   lump(.31*s,1.89,.41,.099,.052,.036,0xe68159)
   if(s<0){
     rod([s*.41,1.47,0],[s*.56,1.14,.33],.16,coat)
     lump(s*.56,1.12,.34,.145,.15,.15,skin)
   }
   rod([s*.35,1.54,-.42],[s*.31,1.58,.35],.055,gold)
 }
 save('worksRunner')
 rod([0,0,0],[.16,-.42,.21],.16,coat)
 lump(.18,-.49,.24,.152,.17,.16,skin)
 save('worksHand')
 for(let j=0;j<3;j++){
   lump(0,0,0,.17,.24,.17,0xfff6de)
   lump(.12,.16,0,.12,.13,.13,cream)
   save('worksSteam'+j)
 }
 for(const s of sides){
   cyl(s*.225,-.27,0,.17,.13,.59,0x393b42)
   box(.225*s,-.59,.07,.33,.22,.54,shoe)
   box(.225*s,-.69,.07,.34,.063,.55,pine)
   save(s<0?'worksFoot0':'worksFoot1')
 }
 cyl(0,1.37,-.67,.54,.38,1.09,pine,10)
 for(let j=0;j<4;j++)cyl(0,.98+j*.29,-.67,.42+j*.045,.42+j*.045,.059,dark)
 for(let j=0;j<12;j++){
   const a=j*2.4,r=.12+j*.026
   lump(Math.cos(a)*r,1.99-r*.19,-.67+Math.sin(a)*r,.145,.125,.145,gold)
 }
 save('worksBeans')
 // Small chips scatter only when the player sets a layer.
 for(let j=0;j<18;j++){
   const a=j*2.4
   box(Math.sin(a)*(1+j%3*.4),.2+.16*(j%5),Math.cos(a)*1.7,.09,.24,.12,j%2?gold:pine,a,0,.7)
 }
 save('worksChips')
}
