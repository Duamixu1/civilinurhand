import {models} from './art.mjs'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
import {build} from 'esbuild'
import fs from 'node:fs'
globalThis.FileReader=class {async readAsArrayBuffer(b){this.result=await b.arrayBuffer();this.onloadend()}}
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
if(fs.existsSync('web.js')){
 const js=(await build({bundle:true,entryPoints:['web.js'],minify:true,write:false})).outputFiles[0].text
 fs.writeFileSync("河湾磨坊.html",fs.readFileSync("page.html","utf8").replace('/*bundle*/',()=>js))
}
