// Coordinates are local to each moving group. The standing figure faces +Z.
export function street({box,drum,stick,save,lights}){
 const {sin,cos,PI}=Math
 const ink=0x273641,wood=0x744027,bamboo=0xe1a854,skin=0xffca8d,rice=0xffeac0
 const dye=[0xce4528,0x278181,0xe29329,0x47649a,0x90415e,0x6a944f]
 function person(x,y,z,id,a=0,job=''){
   const c=dye[id%6],hat=id%3===0,seat=job==='seat',h=seat?-.18:0
   const at=(u,v,w)=>[x+u*cos(a)+w*sin(a),y+v+h,z+w*cos(a)-u*sin(a)]
   const rod=(p,q,r,col)=>stick(at(...p),at(...q),r,col,6)
   const pot=(p,r,b,d,col,n=8)=>drum(...at(...p),r,b,d,col,n)
   for(const s of [-1,1]){
     box(...at(.079*s,.054-h,seat?.17:.018*s),.106,.085,.19,ink,a)
     rod([.079*s,.075-h,seat?.16:.02*s],[.08*s,.31,0],.061,ink)
   }
   pot([0,.31,0],.149,.21,.255,c)
   pot([0,.548,0],.186,.161,.264,c)
   pot([0,.439,0],.171,.174,.066,ink)
   rod([-.09,.663,.131],[.09,.47,.147],.023,rice)
   rod([.083,.654,.126],[-.034,.571,.16],.02,rice)
   pot([0,.81,0],.181,.161,.282,skin,10)
   pot([0,.96,-.024],.135,.202,.152,ink,10)
   pot([0,.883,-.1],.152,.124,.21,ink)
   if(hat){
     pot([0,1.037,0],.057,.345,.162,bamboo,12)
     pot([0,.96,0],.343,.348,.027,0xaa6633,12)
   }else{
     pot([0,1.074,-.064],.08,.095,.118,ink)
     pot([0,1.031,-.064],.091,.104,.04,id%2?rice:0xf36439)
   }
   for(const s of [-1,1]){
     box(...at(.068*s,.821,.161),.031,.045,.027,ink,a)
     const lift=job==='call'&&s>0?.86:seat?.65:job==='tray'?.58:.399
     const reach=seat||job==='tray'?.285:.145
     rod([s*.152,.596,0],[s*.236,lift,reach],.087,c)
     pot([s*.236,lift,reach],.074,.066,.102,skin)
   }
   if(job==='carry'){
     rod([-.78,.721,.058],[.78,.721,.058],.027,bamboo)
     for(const s of [-1,1]){
       for(const v of [-.15,.15])rod([s*.655,.72,.058],[s*.655,.386,.058+v],.012,wood)
       pot([s*.655,.29,.058],.191,.132,.2,0xab6830)
       pot([s*.655,.395,.058],.202,.196,.032,bamboo)
       pot([s*.655,.454,.058],.105,.156,.112,id%2?0x88ae3f:rice)
     }
   }
   if(job==='tray'){
     box(...at(0,.651,.292),.62,.052,.34,wood,a)
     for(const u of [-.15,.15])pot([u,.733,.3],.113,.064,.123,rice)
   }
   if(seat){
     pot([0,.146,0],.19,.18,.24,wood)
     if(id!==1)pot([.229,.751,.29],.073,.056,.111,rice)
   }
 }
 function table(x,y,z,tea){
   drum(x,y+.23,z,.14,.218,.47,wood)
   drum(x,y+.51,z,.57,.57,.116,tea?0xc89154:0x9e4426,12)
   drum(x,y+.59,z,.301,.216,.057,rice)
   drum(x,y+.65,z,.169,.221,.088,tea?0x839541:0xdc772c)
   if(tea){
     for(let k=0;k<4;k++)drum(x+.11*cos(k*1.57),y+.731,z+.11*sin(k*1.57),.073,.076,.049,0xe4bc67)
   }else{
     for(let k=0;k<6;k++)drum(x+.155*cos(k*1.047),y+.709,z+.155*sin(k*1.047),.064,.071,.088,0xd44a22)
   }
   for(const s of [-1,1])drum(x+.37*s,y+.639,z,.083,.051,.14,0xc4dfd0)
   drum(x,y+.694,z-.37,.119,.106,.24,tea?0x619482:ink)
   drum(x,y+.833,z-.37,.068,.068,.09,bamboo)
 }
 // The stone apron ends at the gate and the raised timber terrace.
 for(const [x,z,rows] of [[-6,34.68,9],[39,35.85,4]]){
   for(let j=0;j<rows;j++)for(let k=-6;k<=6;k++){
     const c=[0xc9b794,0xccbb9d,0xd4bf9b,0xd0be9e,0xc4b59c][(j*13+k*7+50)%5]
     box(x+k*.92+(j%2)*.46,1.075,z+j*.46,.899,.074,.442,c)
   }
 }
 // Low counters stay in the street after the hawkers leave.
 for(let i=0;i<3;i++){
   const x=-9+3*i
   box(x,1.42,34.13,2.38,.66,.73,wood)
   box(x,1.78,34.13,2.49,.099,.84,0xc28442)
   for(let j=-4;j<=4;j++)box(x+j*.25,1.416,34.51,.207,.57,.043,0x985832)
   for(const s of [-1,1])drum(x+s*1.09,2.15,32.78,.049,.074,2.2,wood)
 }
 // Tea deck and inn terrace, with an open aisle down the middle.
 for(const tea of [false,true]){
   const x=tea?28:39,z=tea?18.7:33.16
   for(let k=-6;k<=6;k++)box(x,1.058,z+k*.253,6.53,.19,.244,tea?(k%2?0x995a37:0xb57442):(k%2?0x965233:0x803f29))
   if(!tea){
     // Wine pennant, a forked hem with a simple lozenge marking.
     box(35.82,2.42,32.34,.067,2.71,.067,wood)
     box(35.45,3.67,32.34,.91,.065,.065,bamboo)
     box(35.38,3.06,32.34,.65,1.16,.057,0xb83b2c)
     for(const s of [-1,1]){
       stick([35.38,3.43,32.39],[35.38+s*.218,3.09,32.39],.03,rice)
       stick([35.38,2.75,32.39],[35.38+s*.218,3.09,32.39],.03,rice)
       box(35.38+s*.196,2.41,32.34,.23,.27,.057,0xb83b2c)
     }
     for(const d of [-1,1]){
       const u=x+d*3.43
       for(let k=0;k<3;k++){
         const v=z-.84+k*.72
         drum(u,1.387,v,.27,.184,.59,0x743427)
         drum(u,1.778,v,.16,.27,.21,0x9a4d2a)
         drum(u,1.909,v,.209,.21,.085,0xdc3c21)
       }
     }
   }
   for(const s of [-1,1]){
     for(let j=-1;j<=1;j++)drum(x+s*3.11,.61,z+j*1.47,.092,.119,1.88,wood)
     box(x+s*3.11,1.51,z,.095,.089,3.1,bamboo)
     table(x+s*1.87,1.155,z,tea)
     const u=x+s*2.87,v=z+1.24
     drum(u,2.05,v,.045,.066,1.91,wood)
     drum(u,2.86,v,.18,.19,.41,0xce3020)
     drum(u,3.15,v,.061,.31,.18,ink)
     lights.window(u,2.85,v+.18,.43,0)
     lights.window(x+s*1.87,1.89,z-.35,.44,0)
   }
 }
 // Unloading bollards and a gangplank above the water.
 box(-23,.80,18.53,1.22,.12,1.15,wood)
 for(let i=0;i<6;i++){
   drum(-26+i*.56,.995,19.05,.235,.205,.33,0x9c632b)
   drum(-26+i*.56,1.165,19.05,.247,.243,.051,bamboo)
 }
 save('Street')
 for(let i=0;i<3;i++){
   for(let k=-4;k<=4;k++){
     const c=k%2===0?dye[i]:[0xf67b41,0x5ba798,0xf3c360][i]
     box(k*.307,-.16,.892,.31,.08,1.82,c,0)
     box(k*.307,-.296,1.774,.307,.24,.071,c)
   }
   for(const s of [-1,1])stick([1.09*s,-.225,0],[1.09*s,-.225,1.77],.041,wood)
   box(0,-.116,1.787,2.83,.066,.086,bamboo)
   box(-.96,-.52,1.78,.38,.55,.05,dye[i])
   for(let j=-1;j<=1;j++)box(-.96,-.52+j*.114,1.814,.21,.035,.018,rice)
   save('Awning'+i)
   for(let j=-1;j<=1;j++){
     drum(0,.086,0,.313,.27,.168,bamboo)
     for(let k=0;k<6;k++){
       const u=.165*cos(k*1.05),v=.165*sin(k*1.05)
       drum(u,.22,v,.065,.101,.134,[0xe84924,0x8abc48,0xffd777][i])
     }
     save(j===0?'Produce'+i:'Basket'+i+(j<0?'L':'R'))
   }
   person(0,0,0,i,0,i===1?'call':'')
   save('Vendor'+i)
 }
 for(let i=0;i<5;i++){
   if(i<3){
     drum(.293,.344,.163,.123,.095,.17,bamboo)
     for(const s of [-1,1])stick([.293,.443,.163],[.293+s*.114,.528,.164],.034,0x639635)
   }
   person(0,0,0,i+1,0,i===3?'carry':'')
   if(i===0||i===4)person(.56,0,.18,i+3,.3)
   save('Buyer'+i)
 }
 person(0,0,0,3,0,'carry')
 save('Porter')
 // A familiar coat and hat identify the vendor at the inn.
 for(let i=0;i<3;i++){
   person(-.824,0,0,i,PI/2,'seat')
   person(.824,0,0,i+4,-PI/2,'seat')
   save('Family'+i)
 }
 person(0,0,0,4,0,'seat')
 save('Child')
 person(0,0,0,4,0)
 save('Errand')
 drum(0,0,0,.101,.099,.08,rice,8)
 save('Cake')
 // A low cargo skiff on its own approach lane.
 box(0,.236,0,4.26,.35,1.16,wood)
 for(const s of [-1,1]){
   box(0,.49,s*.57,4.43,.17,.081,bamboo)
   for(let k=0;k<3;k++)box(s*(2.14+.14*k),.313+.068*k,0,.23,.32,1.07-.245*k,wood)
 }
 person(-1.58,.43,0,0,1.41)
 save('Barge')
 for(let i=-1;i<=1;i++){
   drum(i*.59,.64,0,.257,.217,.45,0xb47335)
   drum(i*.59,.872,0,.269,.26,.064,bamboo)
   drum(i*.59,.935,0,.191,.22,.088,i?0xa7ba40:rice)
 }
 save('Freight')
 stick([0,0,0],[-1.43,-1.05,1.03],.044,wood)
 box(-1.34,-.977,.964,.27,.075,.22,bamboo)
 save('Scull')
 // A round-bodied lute and a separate strumming hand on the tea deck.
 person(0,0,0,4,.07)
 drum(0,.668,.267,.209,.166,.312,bamboo,10)
 stick([.06,.74,.291],[.354,1.213,.27],.045,wood)
 for(let k=-1;k<=1;k++)stick([k*.027,.59,.47],[.348+k*.016,1.187,.32],.008,rice,4)
 save('Player')
 stick([0,0,0],[.197,-.053,.116],.078,dye[4])
 drum(.208,-.053,.118,.079,.067,.11,skin)
 save('Pluck')
 for(let i=0;i<3;i++){
   person(-.824,0,0,i,PI/2,'seat')
   person(.824,0,0,(i+1)%3,-PI/2,'seat')
   save('Pals'+i)
 }
 // A guest at the wine table lifts a cup and puts it down.
 stick([0,0,0],[-.176,.077,0],.067,dye[1])
 drum(-.181,.145,0,.077,.051,.115,rice)
 save('Toast')
 for(let j=0;j<2;j++){
   for(let k=0;k<2;k++){
     for(let s of [-1,1])person(s*.824,0,0,j*3+k+(s>0?1:0),-s*PI/2,'seat')
     save('Guests'+(j*2+k))
   }
   person(0,0,0,j?1:0,0,'tray')
   save('Waiter'+j)
   if(!j)person(0,0,0,2,0,'call')
   person(.58,0,.12,j?3:5,-.47)
   save('Friends'+j)
 }
}
