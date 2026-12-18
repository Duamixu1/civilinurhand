import assert from 'node:assert/strict'
import {River} from './river.js'
const r=new River()
r.story.begin()
const {f,shrine:s}=r
for(const j of [0,2,1]){
 for(let i=0;i<1000;i++)r.play(.0625)
 assert.equal(s.request(f)?.j,j)
 if(j===0){
   assert.ok(s.cast(f))
   assert.equal(s.incense,1)
 }else{
   if(j===2)assert.equal(s.cast(f),false)
   if(j===2)assert.equal(f.assist(1),false)
   if(j===1)assert.equal(f.people.find(p=>p.name===s.request(f).name).job,-1)
   assert.ok(f.assist(j))
 }
 assert.equal(f.assist(j),false)
}
assert.equal(s.incense,3)
assert.equal(s.days[2],1)
assert.ok(s.place('bowl',2,0))
assert.equal(s.place('bowl',3,3),'')
s.turn(0)
r.tick(90)
assert.equal(s.days[19],1)
const v=JSON.parse(r.encode())
const a=River.read(r.encode()).shrine
assert.equal(a.cells[2],25)
assert.equal(a.turns[2],1)
v.meta.shrine.cells[19]=25
assert.throws(()=>River.read(JSON.stringify(v)))
delete v.meta.shrine
assert.equal(River.read(JSON.stringify(v)).shrine.incense,3)
console.log('shrine ok')
