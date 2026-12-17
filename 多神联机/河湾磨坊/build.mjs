import {models} from './art.mjs'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
import {build} from 'esbuild'
import fs from 'node:fs'
import {PNG} from 'pngjs'
globalThis.FileReader=class {async readAsArrayBuffer(b){this.result=await b.arrayBuffer();this.onloadend()}}
// GLTFExporter uses this subset of Canvas to embed RGBA DataTextures in a binary GLB.
globalThis.ImageData??=class {constructor(data,width,height){Object.assign(this,{data,width,height})}}
globalThis.OffscreenCanvas??=class {
 getContext(){return {putImageData:({data})=>{this.data=Buffer.from(data)}}}
 async convertToBlob(){return new Blob([PNG.sync.write(this)],{type:'image/png'})}
}
if(!process.argv.includes('--web')){
 const dir="app/src/main/assets/"
 fs.mkdirSync(dir,{recursive:true})
 for (const [name,mesh] of Object.entries(models())){
   mesh.geometry=mergeVertices(mesh.geometry)
   const data=await new GLTFExporter().parseAsync(mesh,{binary:true})
   fs.writeFileSync(dir+name+'.glb',new Uint8Array(data))
   console.log(name,data.byteLength)
 }
}
// 网页版打两份：玩家版只走现实时间；管理员版多一个时间面板，能快进、跳到明早或开榜，存档另放。
if(fs.existsSync('web.js')){
 const page=fs.readFileSync("page.html","utf8")
 for(const [entry,out] of [['web.js','河湾磨坊.html'],['admin.js','河湾磨坊-管理.html']]){
   const js=(await build({bundle:true,entryPoints:[entry],minify:true,write:false})).outputFiles[0].text
   fs.writeFileSync(out,page.replace('/*bundle*/',()=>js))
 }
}
