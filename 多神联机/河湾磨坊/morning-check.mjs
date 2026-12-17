import {strict as assert} from 'node:assert'
import {Mill} from './play.js'
import {Morning} from './morning.js'

function run(hz,{wage=5,bridge=-1,push=false,palm=false,rush=false,drop=false}){
 const day=new Morning(wage),g=new Mill(day)
 for(let n=0;n<hz*105&&!day.ended;n++){
   if(n===bridge*hz)g.lay()
   if(n===33*hz&&push)g.push(4/3)
   g.palm=palm&&n>=5*hz&&n<9*hz||drop&&g.phase==='wait'
   if(rush&&day.job==='walk'&&(n%hz===0||g.harbor.phase==='dock'))g.harbor.boat()
   g.inside=n%122<60
   g.tick(1/hz)
   if(day.job==='walk')assert.equal(day.wallet,28)
   assert.equal(Object.values(day.cash).reduce((a,b)=>a+b),45)
   assert(Object.values(day.cash).every(n=>n>=0))
   assert.equal(g.harbor.trips,g.harbor.stock[0]+Number(g.harbor.going&&g.harbor.target===0)+g.harbor.waiting[0]+g.harbor.done[0])
 }
 assert(day.ended)
 assert.equal(g.delivered,1)
 assert.equal(day.wallet,day.mealBalance-(day.fixed?30:0))
 const snapshot=JSON.stringify(day)
 for(let i=0;i<120;i++)g.tick(1/hz)
 assert.equal(JSON.stringify(day),snapshot)
 return [day.job,day.mealBalance,day.wallet,day.ontime]
}
for(const hz of [15,30,60,90]){
 const cases=[
   [{},['paidMill',29,29,true]],
   [{bridge:0},['paidBoat',32,2,false]],
   [{bridge:8,push:true},['paidBoat',32,2,true]],
   [{bridge:11},['paidBoat',32,2,false]],
   [{palm:true},['paidBoat',32,2,false]],
   [{bridge:0,wage:9},['paidMill',33,3,true]],
   [{bridge:11,rush:true},['missed',24,24,false]]
 ]
 for(const [config,expected] of cases)assert.deepEqual(run(hz,config),expected)
 run(hz,{drop:true})
}
console.log('32 early market scenarios passed')
