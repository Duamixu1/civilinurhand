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
 if(process.argv.includes("--town")||process.argv.length===2)await import("./pico-town.mjs")
 if(process.argv.includes("--town"))process.exit(0)
 const garden=(await import('./court-view.js')).gardenAssets()
 for(const [name,model] of Object.entries(garden)){
   const data=await new GLTFExporter().parseAsync(model,{binary:true})
   fs.writeFileSync(dir+name+'.glb',new Uint8Array(data))
 }
 if(process.argv.includes('--garden'))process.exit(0)
 const props=(await import('./river-art.mjs')).riverProps()
 const assets=process.argv.includes('--river')?props:{...models(true),...props}
 if(!process.argv.includes('--river')&&!process.argv.includes('--actors')){
   for(const key of ['land','village','street','quay','winehouse','bazaar','teahouse']){
     const mesh=assets[key].clone()
     mesh.geometry=mesh.geometry.clone()
     const {position:p,color:c}=mesh.geometry.attributes
     for(let i=0;i<c.count;i++){
       const x=p.getX(i),z=p.getZ(i)
       const warmth=Math.max(...[[15,2],[24,2],[29,10],[6,10],[9,31],[-21,4],[42,-3],[17,33],[40,33],[-18,34],[0,39]].map(([u,v])=>Math.exp(-((x-u)**2+(z-v)**2)/26)))
       c.setXYZ(i,c.getX(i)*(.115+1.1*warmth),c.getY(i)*(.22+.45*warmth),c.getZ(i)*(.42+.06*warmth)+.024)
     }
     assets['riverNight'+key]=mesh
   }
 }
 if(assets.lakeWater&&!['--tofu','--hands','--night','--actors','--morning','--folk','--works','--orders','--kitchen','--lineage'].some(opt=>process.argv.includes(opt))){
   const {bakeLake}=await import('./lake-light.mjs')
   bakeLake(assets)
 }
 for (const [name,mesh] of Object.entries(assets)){
   if(process.argv.includes('--lineage')&&!/^(land$|riverNightland$|quay$|riverNightquay$|prosper)/.test(name))continue
   if(process.argv.includes('--kitchen')&&!/^(kitchen|prosper)/.test(name))continue
   if(process.argv.includes('--tofu')&&!name.startsWith('kitchenBay'))continue
   if(process.argv.includes('--hands')&&!/^(works|kitchen)Pick/.test(name))continue
   if(process.argv.includes('--works')&&!name.startsWith('works'))continue
   if(process.argv.includes('--orders')&&!name.startsWith('order'))continue
   if(process.argv.includes('--lake')&&!name.startsWith('lake'))continue
   if(process.argv.includes('--night')&&!name.startsWith('riverNight'))continue
   if(process.argv.includes('--actors')&&!/^(porter|folk(Head|Body|Arm).+)$/.test(name))continue
   if(process.argv.includes('--morning')&&!name.startsWith('day'))continue
   if(process.argv.includes('--folk')&&!name.startsWith('folk')&&name!=='porter')continue
   mesh.geometry=mergeVertices(mesh.geometry)
   const data=await new GLTFExporter().parseAsync(mesh,{binary:true})
   fs.writeFileSync(dir+name+'.glb',new Uint8Array(data))
   console.log(name,data.byteLength)
 }
}
if(!process.argv.includes('--night')&&!process.argv.includes('--actors')&&!process.argv.includes('--river')&&fs.existsSync('web.js')){
 const js=(await build({bundle:true,entryPoints:['web.js'],minify:true,write:false})).outputFiles[0].text
 const template=fs.readFileSync("page.html","utf8")
 const entry=/<script id="game-entry">[^<]*<\/script>/
 if(!entry.test(template))throw Error('page.html 缺少游戏入口')
 const tofuFonts=['figures','brush','voice','ledger'].map(face=>{
   const data=fs.readFileSync('app/src/main/res/font/tofu_'+face+'.ttf','base64')
   return '@font-face{font-family:tofu-'+face+';src:url(data:font/ttf;base64,'+data+') format("truetype");font-display:swap}'
 }).join('\n')
 const notices=fs.readFileSync('app/src/main/assets/tofu-fonts.txt','utf8')
 const html=template
   .replace('<!--morning-->',()=>fs.readFileSync('morning.html','utf8'))
   .replace('<!--households-->',()=>fs.readFileSync('households.html','utf8'))
   .replace('/*tofu-fonts*/',()=>tofuFonts+'\n/*'+notices+'*/')
   .replace(entry,()=>'<script>'+js+'</script>')
 fs.writeFileSync("河湾磨坊.html",html)
 // One playable document. Preserve bookmarks only where old builds exist.
 for(const name of ['差一文','四家生计','初入河湾','出师以后']){
   const file=name+'.html'
   if(!fs.existsSync(file))continue
   const target='河湾磨坊.html'
   fs.writeFileSync(file,'<!doctype html><meta charset="utf-8"><title>掌上文明</title><a href="'+target+'">进入掌上文明</a><script>location.replace('+JSON.stringify(target)+')</script>')
 }
}
