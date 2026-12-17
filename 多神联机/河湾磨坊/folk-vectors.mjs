import {drawings} from './folk-art.js'
import fs from 'node:fs'
const dir='app/src/main/res/drawable/'
fs.mkdirSync(dir,{recursive:true})
for(const [key,paths] of Object.entries(drawings)){
 const color=c=>c==='none'?'#00000000':c
 fs.writeFileSync(dir+'folk_'+key+'.xml','<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="48dp" android:height="48dp" android:viewportWidth="64" android:viewportHeight="64">\n'+paths.map(({d,fill,stroke,w})=>'    <path android:pathData="'+d+'" android:fillColor="'+color(fill)+'" android:strokeColor="'+color(stroke)+'" android:strokeWidth="'+w+'" android:strokeLineCap="round" android:strokeLineJoin="round"/>').join('\n')+'\n</vector>\n')
}
