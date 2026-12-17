import assert from 'node:assert/strict'
import {River} from './river.js'
import {Mill} from './play.js'
import {sceneTime} from './folk-motion.js'
import {LakeClock} from './lake-story.mjs'
let r=new River()
r.story.begin()
for(const j of [0,2,1]){
 for(let n=0;n<1600;n++)r.play(.0625)
 assert.equal(r.story.gate(r.f),j)
 const t=r.f.time
 r=River.read(r.encode('folk'))
 r.play(12)
 assert.equal(r.f.time,t)
 const view=new Mill()
 sceneTime(view,r.f,0)
 assert.equal(view.harbor,r.g.harbor)
 if(j===2)assert.equal(view.harbor.phase,'dock')
 assert.ok(r.f.assist(j))
 assert.ok(!r.f.assist(j))
}
assert.equal(r.story.earned,4)
r.tick(110)
const lake=new LakeClock()
lake.sync(r.f.day,r.f.time)
assert.equal(lake.day.day,r.f.day)
assert.equal(lake.live,r.f.time*180/32)
console.log('Three waits, resume, single payment, boat and lake OK')
