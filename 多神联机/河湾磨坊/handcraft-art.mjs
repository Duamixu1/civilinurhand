// Each pickup has a local origin at the bottom of its stand.
export function handcraftArt({box,cyl,rod,save,wood,dark,gold,tile,cream,red}){
 const jade=0x197365,ink=0x233536,amber=0xe4a447,paper=0xffedc2
 const sides=[-1,1]
 function bench(width,depth,h){
   box(0,-.16,0,width,.3,depth,wood)
   box(0,-.33,0,width-.14,.12,depth-.14,dark)
   for(const s of sides){
     box(0,-.07,s*(depth/2-.1),width,.08,.19,gold)
     for(const t of sides)box(s*(width/2-.35),-h/2,t*(depth/2-.32),.22,h,.22,dark)
   }
 }
 bench(9.8,3.15,1.85);save('worksPickTable')
 for(let i=0;i<2;i++){
   box(0,.12,0,2.43,.23,1.91,paper)
   for(const s of sides)rod([-1.3,.25,s*.92],[1.3,.25,s*.92],.116,amber)
   box(-.83,.25,0,.22,.06,1.83,i?red:jade)
   for(let j=0;j<4;j++)box(-.4+.29*j,.25,-.22,.08,.05,.63+.12*(j%3),ink)
   box(.78,.28,.53,.46,.09,.46,red)
   if(i)for(const s of sides)box(s*.21,.47,.5,.39,.35,.56,cream)
   else {cyl(0,.38,.49,.41,.22,.34,jade);cyl(0,.55,.49,.35,.37,.04,cream)}
   save('worksPickLetter'+i)
 }
 cyl(0,.12,0,1.19,1.24,.21,gold,8)
 cyl(0,.25,0,1.07,1.12,.15,red,8)
 box(0,.36,0,1.2,.1,1.2,cream)
 box(0,.43,0,1,.08,1,red)
 for(const s of sides)box(.25*s,.49,0,.13,.05,.68,gold)
 box(0,.49,0,.5,.05,.12,gold);save('worksPickSeal')
 for(let j=0;j<3;j++){
   const y=j===2?.71:.28,z=(j-1)*.5+(j===2?-.75:.25)
   rod([-1.13,y,z],[1.13,y,z],.28,wood,10)
   for(const s of sides){
     rod([1.13*s,y,z],[1.16*s,y,z],.21,amber)
     rod([.65*s,y,z],[.75*s,y,z],.31,red)
   }
 }
 save('worksPickWood')
 for(let i=0;i<3;i++)for(let b=1;b<=2;b++){
   const cloth=b===1?red:jade
   box(0,.09,0,2.32,.18,1.88,dark)
   box(0,.2,0,2.16,.08,1.74,gold)
   if(i===0){
     for(const s of sides){
       box(0,.57,s*.56,2.1,.1,.12,red)
       for(const x of [-.84,0,.84])box(x,.51,s*.56,.11,.6,.11,wood)
     }
     if(b===1)for(const s of sides){
       box(s*.91,.96,-.5,.07,1.56,.07,dark)
       box(s*.66,1.37,-.5,.46,.62,.09,red)
     }
   }else{
     box(0,.67,0,1.73,.87,1.29,cream)
     for(let j=-1;j<=1;j++)box(j*.52,.65,.65,.32,.72,.06,wood)
     if(i===1)for(let j=0;j<6;j++)box(-.89,.67,0,.16,.92,.09,dark,j*Math.PI/6)
     else for(const s of sides)cyl(s*.6,.46,.77,.17,.2,.42,amber)
   }
   if(i||b===2){
     for(const s of sides){
       if(!i)for(const t of sides)box(s*.84,.77,t*.56,.1,1.1,.1,wood)
       box(0,1.3,s*.43,2.22,.11,.98,tile,s*.38)
       box(0,1.05,s*.84,2.13,.18,.08,cloth)
     }
     box(0,1.54,0,2.35,.11,.14,dark)
   }
   save('worksPickModel'+i+b)
 }
 for(const kitchen of [true,false]){
   for(let j=0;j<24;j++){
     const a=j*Math.PI/12
     box(Math.sin(a),.03,Math.cos(a),.26,.07,.075,j%3?gold:cream,0,a)
   }
   save(kitchen?'kitchenPickRing':'worksPickRing')
 }
 bench(11.5,1.92,1.24);save('kitchenPickTable')
 for(let i=0;i<2;i++){
   const c=i?red:jade
   box(0,.06,0,2.62,.12,1.67,c)
   for(const s of sides)box(0,.16,s*.78,2.6,.12,.09,gold)
   if(!i){
     for(const s of sides){box(s*.66,.53,0,.13,.96,.14,wood);box(0,1.03,s*.28,1.93,.14,.7,tile,s*.49)}
     box(0,.46,0,1.26,.7,.85,cream);box(0,.45,.44,.37,.68,.04,red)
   }else{
     box(0,.36,0,1.67,.26,.74,wood)
     for(const s of sides)box(s*.88,.47,0,.54,.24,.72,wood,0,0,s*.51)
     box(-.18,.94,0,.085,1.45,.08,dark);box(.21,1.12,0,.74,.84,.1,paper)
     for(let j=0;j<3;j++)box(.2,.82+.26*j,.07,.82,.048,.08,amber)
   }
   save('kitchenPickPort'+i)
   cyl(0,.39,0,.95,.73,.77,amber,16)
   for(let j=0;j<4;j++)cyl(0,.14+.2*j,0,.8+j*.06,.8+j*.06,.08,wood,16)
   for(let j=0;j<10;j++){
     const p=a=>[.87*Math.cos(a),.7+1.08*Math.sin(a),0]
     rod(p(j*Math.PI/10),p((j+1)*Math.PI/10),.068,dark)
   }
   if(i)for(const s of sides)for(const t of sides)box(s*.34,.91,t*.32,.63,.37,.59,cream)
   else {cyl(0,.92,0,.65,.39,.48,jade);cyl(0,1.16,0,.56,.58,.06,paper)}
   box(0,.53,.9,.52,.56,.07,c);box(0,.56,.95,.24,.24,.04,gold,0,0,.785)
   save('kitchenPickBasket'+i)
 }
}
