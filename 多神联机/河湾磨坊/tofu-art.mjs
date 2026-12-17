// Shared river edge for the two kitchens.
export function tofuArt({box,cyl,rod,lump,save,wood,dark,tile,cream,gold,red}){
 const sides=[-1,1],jade=0x53978a,ink=0x303339,skin=0xf4b67e,reed=0xd59b4b
 const part=n=>save('kitchenBay'+n)
 let seed=71
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 // A shallow lacquer-edged tray, coursed stone landings and a short counter.
 box(0,-1.41,1.8,19.8,.86,15.5,dark)
 box(0,-1.23,1.8,19.85,.08,15.55,gold)
 box(0,-1,1.8,19.55,.19,15.3,0x328781)
 for(let j=0;j<3;j++)for(let i=0;i<5;i++)
   box(-8.68+i*1.82,-.59+j*.32,5.71,1.79,.3,1.44,[0xb1a590,0x978b7b,0xbdb19a][(i+j)%3])
 for(let i=0;i<4;i++)box(-8.6+i*1.67,-.42,6.92,1.65,.43,.88,0x857d70)
 for(const s of sides){
   for(let j=0;j<6;j++)box(8.96*s,-.38,-4.3+1.51*j,1.62,.97,1.47,j%2?0xa8a494:0x989888)
   box(1.22*s,.55,4.2,.21,1.27,.67,dark)
   for(let j=0;j<3;j++)box(0,1.14,3.72+.42*j,3.35,.2,.4,0x98562c)
   box(0,1,4.18,3.46,.08,1.36,gold)
   for(let j=0;j<3;j++)box(6.92*s,4.6+j*.15,-3.49,1.16,.033,.05,0x963a21)
 }
 for(let j=0;j<23;j++){
   const x=-9.36+rand()*2.4,z=7.7+rand()*1.48
   cyl(x,-.854+rand()*.04,z,.12+rand()*.26,.22,.04,j%2?0x658945:0x91ab53,9)
   if(j%5===0)lump(x,-.7,z,.17,.19,.15,0xf1a7a2,1)
 }
 // Willow and blossom branches frame the open front.
 for(const s of sides){
   const x=s*8.82
   rod([x,0,-2],[x+s*.52,4.3,-2.5],.31,dark)
   for(let j=0;j<7;j++){
     const a=[x+rand()*2-1,4.7+rand()*3.1,-3+rand()*5]
     rod([x+s*.4,3,-2.5],a,.09,wood)
     for(let h=0;h<10;h++){
       const u=a[0]+rand()*1.7-.9,v=a[1]+rand()*.7,w=a[2]+rand()*2-1
       lump(u,v,w,.6,.35,.58,s<0?[0x527857,0x87a654,0xb5c56a][h%3]:[0xf4bfab,0xffddc5,0xdb9083][h%3])
       if(s<0&&h%3===0)for(let p=0;p<9;p++)lump(u+.12*Math.sin(p*.5),v-p*.26,w,.095,.25,.1,0x93ad54)
     }
   }
 }
 for(let j=0;j<3;j++){
   const x=-7.9+j*.54
   cyl(x,.82,4.65,.56,.46,1.37,reed)
   for(let h=0;h<5;h++)cyl(x,.42+h*.22,4.65,.55,.53,.045,wood)
   for(let h=0;h<17;h++)lump(x+rand()*.68-.34,1.55+rand()*.11,4.65+rand()*.68-.34,.12,.11,.1,cream)
 }
 // Drying cloth, latticed eaves, twin striped awnings.
 for(const s of sides){
   for(let j=0;j<6;j++){
     const x=s*(2.31+j*.72)
     box(x,5.86,-3.19,.71,.1,1.98,j%2?0x9f422b:0xb65834,.24)
     box(x,5.36,-2.23,.7,.58,.1,j%2?0x9f422b:0xb65834)
     box(x,5.14,-2.17,.7,.06,.05,cream)
   }
   for(let j=0;j<6;j++){
     const x=s*(2.92+j*.53)
     cyl(x,3.3,-3.49,.21,.14,.29,j%2?jade:cream)
     cyl(x,3.46,-3.49,.17,.16,.03,ink)
   }
 }
 part('Shore')
 for(let i=0;i<94;i++)box(rand()*18.6-9.3,-.86,7.42+rand()*1.95,.12+rand()*.66,.016,.024+rand()*.046,i%4?0x79b6a3:cream)
 part('Ripples')
 // Flat-bottomed boat, bent bamboo hoops and a woven half canopy.
 box(0,0,0,6.45,.53,2.25,wood)
 for(let j=0;j<10;j++)box(j*.62-2.79,.28,0,.6,.11,2.02,0xc28a52)
 for(const s of sides){
   box(0,.48,s*1.05,6.94,.48,.15,dark)
   box(0,.74,s*1.05,6.95,.06,.16,reed)
   box(3.41*s,.33,0,1.21,.24,2.18,wood,0,0,s*.47)
 }
 for(let j=0;j<13;j++){
   const a=(j+.5)*Math.PI/13
   box(1.56,.63+1.27*Math.sin(a),1.17*Math.cos(a),2.56,.33,.13,j%2?0xb18046:0xd19c58,-a)
   for(const x of [.3,1.58,2.82])rod([x,.63+1.31*Math.sin(a-.13),1.25*Math.cos(a-.13)],[x,.63+1.31*Math.sin(a+.13),1.25*Math.cos(a+.13)],.047,dark)
 }
 rod([-2.65,1.07,.55],[.44,-.14,1.79],.074,wood)
 box(.22,-.1,1.72,1.1,.13,.39,wood,0,-.33,-.33)
 part('Boat')
 for(let j=0;j<2;j++){
   const c=j?0x385c72:0x8e4c51
   for(const s of sides){
     lump(s*.23,.14,.08,.2,.14,.35,ink,1)
     cyl(s*.23,.44,0,.18,.16,.53,0x433941)
   }
   cyl(0,.97,0,.44,.63,.99,c,14)
   cyl(0,1,0,.56,.57,.14,dark)
   for(let s of sides)rod([s*.3,1.49,.22],[-s*.12,1.12,.48],.062,cream)
   if(!j)box(0,.81,.54,.65,.65,.065,0xc48b65)
   part('Body'+j)
   lump(0,0,0,.72,.71,.67,skin,2)
   for(const s of sides){
     lump(s*.65,0,0,.135,.17,.14,skin,1)
     lump(s*.25,.04,.622,.062,.1,.057,ink,1)
     lump(s*.4,-.107,.54,.12,.055,.04,0xea8566,1)
     rod([s*.12,-.16,.64],[0,-.207,.653],.023,0x893d30)
     rod([s*.16,.215,.6],[s*.32,.24,.53],.028,j?ink:0x8d7565)
   }
   if(j){
     cyl(0,.57,0,.18,1.08,.56,reed,20)
     for(let h=0;h<4;h++)cyl(0,.31+h*.12,0,1.06-h*.19,1.09-h*.19,.04,0x996136,20)
     for(const s of sides)rod([s*.66,.32,.15],[0,-.62,.43],.021,dark)
   }else{
     lump(0,.3,-.16,.76,.59,.72,0x81796d,2)
     lump(0,.78,-.29,.36,.36,.34,0x999481,1)
     rod([-.51,.72,-.19],[.54,.85,-.19],.05,jade)
     lump(.53,.85,-.19,.13,.12,.12,cream)
   }
   part('Head'+j)
   for(const s of sides){
     rod([0,0,0],[s*.08,-.3,.39],.21,c)
     rod([s*.08,-.3,.39],[-s*.12,-.14,.91],.19,c)
     lump(-s*.14,-.12,1.04,.155,.15,.185,skin,1)
     part('Arm'+j+(s<0?'L':'R'))
   }
 }
 cyl(0,0,0,.48,.23,.35,jade)
 cyl(0,.18,0,.485,.49,.04,cream)
 cyl(0,.21,0,.432,.43,.02,0x426e68)
 part('Bowl')
 for(let j=0;j<4;j++)box((j%2-.5)*.49,.16,(Math.floor(j/2)-.5)*.49,.46,.32,.46,cream)
 part('Gift')
 cyl(0,.03,0,.33,.22,.32,jade)
 cyl(0,.21,0,.335,.33,.06,cream)
 cyl(0,.25,0,.28,.28,.04,0xffedc0)
 part('MilkGift')
}
