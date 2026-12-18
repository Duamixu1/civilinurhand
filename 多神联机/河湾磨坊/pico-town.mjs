import * as T from 'three'
import {models} from './art.mjs'
import {actor} from './townsfolk-view.js'
import {templeModel} from './temple.js'
import {PEOPLE,TRAVELERS} from './folk.js'
import {VILLAGERS,ITEMS} from './god.js'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import fs from 'node:fs'
const path='app/src/main/assets/'
const m=models(false,true),people=[...VILLAGERS,...TRAVELERS]
const save=async(name,g)=>{
 g.position.set(0,0,0);g.rotation.set(0,0,0)
 const bytes=await new GLTFExporter().parseAsync(g,{binary:true})
 fs.writeFileSync(path+name+'.glb',new Uint8Array(bytes))
}
const yard=new T.Group()
const piece=(geometry,c,x,y,z)=>{
 const obj=new T.Mesh(geometry,new T.MeshStandardMaterial({color:c,flatShading:true}))
 obj.position.set(x,y,z);yard.add(obj);return obj
}
const slab=(w,h,d,c,x,y,z)=>piece(new T.BoxGeometry(w,h,d),c,x,y,z)
for(const [y,h,c,w,d] of [[-.56,.44,0x5e3625,14,9],[-.32,.065,0xebb968,14.06,9.06],[-.19,.20,0x274d47,14,9],[-.06,.1,0x89a461,13.85,8.85]])
 slab(w,h,d,c,0,y,-1.5)
for(let i=0;i<7;i++)for(let j=0;j<3;j++)slab(1.02,.05,.94,[0xe9d6ae,0xd6bd9b,0xc4ad8b][(i+j)%3],i*1.06-3,.005,j*.98+.24)
const shrine=templeModel()
shrine.position.set(-2.45,0,-2.75);shrine.rotation.y=.21;yard.add(shrine)
for(const [x,z,h] of [[4.9,-2.8,1.29],[2.3,-4.3,.9],[-5.6,-3.4,.93]]){
 piece(new T.CylinderGeometry(.16,.3,3*h,7),0x663b28,x,1.5*h,z)
 for(let i=0;i<18;i++){
  const a=i*2.4,r=(i%5)*.31*h
  piece(new T.DodecahedronGeometry((.68+i%3*.13)*h),[0xf69d90,0xffd2b8,0xffe5d6,0xfbaca1][i%4],x+Math.sin(a)*r,3.8*h-r*.6+i%3*.22,z+Math.cos(a)*r)
 }
}
for(let i=0;i<44;i++){
 const x=(i%2?1:-1)*(4.25+(i%9)*.24)
 piece(new T.DodecahedronGeometry(.24+i%5*.065),[0x436c44,0x678432,0xb8c656][i%3],x,.17,2.25-(i%13)*.58)
}

await save('townTemple',yard)
for(const [i,p] of people.entries()){
 const body=actor(m,p.id)
 if(i<2)body.remove(...body.children.slice(1,i===0?3:2))
 await save('townFriend'+i,body)
}
yard.clear()
piece(new T.CylinderGeometry(.21,.245,1.09,8),0x343340,0,-.53,0)
piece(new T.DodecahedronGeometry(.24),0x392621,0,-1.05,.11).scale.set(1,.7,1.65)
await save('townShoeL',yard)
await save('townShoeR',yard)
yard.clear()
piece(new T.CylinderGeometry(.91,.91,.01,24),0xa98d68,0,0,0).scale.z=.55
await save('townShade',yard)
yard.clear()
// The spine is x=0. Stacked leaves face the reader along +Z.
const cloth=0x174c49,gold=0xd8a654,ivory=0xffedc4
function volume(side){
 slab(.368,.328,.006,cloth,.184,0,-side*.011)
 for(let j=0;j<4;j++)slab(.355-j*.001,.311-j*.001,.003,j%2?ivory:0xdfbe84,.181,0,side*(j*.003-.005))
 slab(.35,.305,.002,0xfff2ce,.181,0,side*.005)
 for(const y of [-.139,.139])slab(.322,.0015,.001,gold,.183,y,side*.0064)
 slab(.002,.278,.001,gold,.343,0,side*.0064)
}
volume(1)
slab(.038,.09,.003,0xac3522,.29,-.144,-.006)
await save('folioBase',yard)
yard.clear()
volume(-1)
for(const x of [.031,.351])slab(.002,.30,.001,gold,x,0,.015)
for(const y of [-.149,.149])slab(.322,.002,.001,gold,.191,y,.015)
for(let j=0;j<5;j++)slab(.032,.006,.003,ivory,.017,j*.061-.122,.016)
slab(.092,.237,.002,gold,.262,.011,.016)
slab(.084,.229,.002,ivory,.262,.011,.018)
slab(.037,.037,.003,0xb43520,.106,-.093,.017)
for(const j of [-1,1])slab(.003,.025,.002,ivory,.106+j*.007,-.093,.019)
// Hand-drawn title strokes on the cover.
const title=[
 [[0,2,10,2],[3,0,3,3],[7,0,7,3],[4,4,0,8],[2,6,2,10],[6,4,6,10,10,10,10,8],[10,4,6,7]],
 [[4,0,1,4],[3,2,9,2,6,5,0,7],[3,3,5,5],[3,6,3,10,9,10,9,6,3,6]],
 [[0,10,1,8,1,1,4,1,4,10,3,10],[5,10,6,8,6,1,9,1,9,10,8,10],[0,5,10,5]]
]
title.forEach((glyph,i)=>glyph.forEach(line=>{
 for(let j=2;j<line.length;j+=2){
  const x=line[j-2],y=line[j-1],dx=line[j]-x,dy=line[j+1]-y
  slab(.0057*Math.hypot(dx,dy)+.004,.005,.002,0x193933,.262+(x+dx/2-5)*.0057,.11-i*.071-(y+dy/2)*.0057,.020).rotation.z=Math.atan2(-dy,dx)
 }
}))
await save('folioCover',yard)
fs.writeFileSync(path+'townLives.json',JSON.stringify(people.map(p=>({...p,...PEOPLE[p.id],reaction:ITEMS.map(it=>p.loves.includes(it.id)?15+5*it.rank:p.dislikes.includes(it.tag)?-5:p.likes.includes(it.tag)?6+2*it.rank:2+it.rank)}))))
