import {createHash} from 'node:crypto'
import {build} from 'vite'
import fs from 'node:fs'
const {output}=await build({configFile:false,build:{write:false,rollupOptions:{input:'web.js',output:{entryFileNames:'assets/game-[hash].js',manualChunks:{three:['three']}}}}})
const dir='web-dist/'
fs.mkdirSync(dir+'assets',{recursive:true})
for(const file of output)fs.writeFileSync(dir+file.fileName,file.code??file.source)
let html=fs.readFileSync('河湾磨坊.html','utf8')
html=html.slice(0,html.lastIndexOf('<script>'))+'<script type="module" src="./'+output.find(f=>f.isEntry).fileName+'"></script></body></html>'
html=html.replace(/data:font\/ttf;base64,([A-Za-z0-9+/=]+)/g,(_,raw)=>{
 const data=Buffer.from(raw,'base64'),name='assets/'+createHash('sha256').update(data).digest('hex').slice(0,10)+'-'+data.length+'.ttf'
 fs.writeFileSync(dir+name,data)
 return './'+name
})
fs.writeFileSync(dir+'index.html',html)
