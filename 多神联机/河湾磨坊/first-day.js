const goals=["修好漏船","买一条新船","让渡船行接到第一笔生意","买一把织梭","支起自己的织机","让织锦铺的布搭三趟船进城","买双新草鞋","帮送三趟饭，跟磨坊师傅学手艺","让自己的炊饼摊开张","置一只药炉","开一间药茶铺","给三位街坊留过药茶"]
const lines=["","长根「船底又漏了……修船得三十文。」","长根「这担豆过了河，还得赶去卸船。」","掌心托住断桥，等长根迈出第一步","长根「咦？脚底下……是谁托着？」","长根「赶上了！捎豆的三文有着落了。」","长根「船头还有一篓，搭把手就能多挣一文！」","长根「又是你？让我瞧瞧……」","长根「八文工钱，三文捎脚，另有一文赏！」","长根「吃完饭还差一文，再想想法子。」","长根「今儿没赶上捎豆，明早再来。」","长根「船补好啦！明早，请你看我下水。」","长根「船先系在岸边，明天接着攒。」","长根「看！一滴水都没漏进来。」","街坊「听说河湾里住着一位看不见的好心人。」","长根「你又来啦！」","长根「我得先赶去码头，回头再捎豆。」","长根「这篓稳了，多谢！」","长根「八文工钱到手了，还得攒几天。」"]
// Keep the introductory trip independent of the regular jobs and their wages.
export class FirstDay {
 guided=false
 started=false
 bridge=0
 cargo=false
 earned=0
 visits=[0,0,0,0]
 dates=Array(12).fill(0)
 tea=0
 meet=0
 when=0
 begin(){this.started=this.guided=true}
 first(f){return this.started&&f.day===1}
 pace(f){
   if(!this.guided||!this.first(f))return 1
   return f.time<5.3?3:f.time<14.2?4:1
 }
 gate(f){
   if(!this.guided||!this.first(f))return -1
   if(f.time>=5.4&&f.available(0))return 0
   if(f.time>=10&&f.available(2)&&f.orders[2]&&(f.river.g.harbor.phase==='dock'||f.time>=11.6))return 2
   if(f.time>=14.2&&f.available(1))return 1
   return -1
 }
 stage(f){
   if(!this.guided)return 5
   if(f.day>=3)return 5
   if(f.day===2)return 4
   if(f.phase>=6)return 3
   if(f.phase>=3)return 2
   return this.visits.some(Boolean)?1:0
 }
 aid(f,j){
   if(this.first(f)){
     if(j===0)this.bridge=f.time||.001
     if(j===2)this.cargo=true
   }
   const i=this.first(f)&&j===0?0:(j===1?f.guest:f.orders[j])?.id
   if(i===undefined)return
   this.visits[i]++
   this.meet=i+1;this.when=f.time
 }
 pay(f){
   if(!this.first(f)||!this.bridge||this.earned||f.orders[2]?.id!==0)return
   this.earned=this.cargo?4:3
   f.river.journey.note('长根赶上送豆，另得 '+this.earned+' 文')
   f.river.sale(this.earned)
   f.post(f.people[0],this.earned,this.cargo?'捎豆三文、卸篓赏一文':'清晨捎豆')
 }
 night(f){
   f.river.shrine.night(f)
   const {life:a,neighbors:n}=f.river
   if(a.opened[3]&&f.people[3].got&&a.opened[3]<f.day&&this.tea!==7){
     const p=f.people.slice(0,3).filter(p=>!(this.tea&(1<<p.id))).sort((x,y)=>x.cash-x.debt-y.cash+y.debt)[0]
     this.tea|=1<<p.id;f.river.change(f.people[3],p,1)
     f.say('桂婆给'+p.name+'留了盏药茶。「趁热喝。」')
   }
   for(const p of f.people)if(p.bought)f.river.journey.note(p.name+'如愿 · '+p.bought)
   if(this.first(f))f.river.journey.note(f.people[0].got?'长根补好了船':f.people[0].cash>=30?'长根还没修船':'长根还差 '+Math.max(0,30-f.people[0].cash)+' 文修船')
   const ok=[true,f.people[0].got>=2,a.income[0]>0,true,n.loomDay,a.opened[1]&&n.voyages>=3,true,n.carried>=3,a.opened[2],true,a.opened[3],this.tea===7]
   for(let i=0;i<4;i++){
     const p=f.people[i]
     if(!p.got)continue
     if(!i&&p.got===1)p.goal='买新船'
     for(let k=i*3;k<i*3+3;k++){
       if(this.dates[k])continue
       if(ok[k]){this.dates[k]=f.day;f.record(p.name+'如愿：'+goals[k])}
       break
     }
   }
 }
 wish(i){
   const list=this.dates.slice(i*3,i*3+3),k=list.indexOf(0)
   return k<0?'已如愿 · '+goals[i*3+2]:'心愿 · '+goals[i*3+k]
 }
 history(i){return goals.slice(i*3,i*3+3).map((s,k)=>(this.dates[i*3+k]?'第'+this.dates[i*3+k]+'日':'待圆')+' · '+s)}
 line(f){
   const t=f.time,p=f.people[0]
   const wish=f.river?.shrine.line(f)
   if(wish)return wish
   if(this.guided&&this.first(f)){
     const tip=['长根在断桥边等你。按住河面，或点「搭桥」。','桂婆没赶上活。推一圈磨，给她留碗饭。','船靠岸了。把货篓拖向岸边，或点「卸船」。'][this.gate(f)]
     if(tip)return tip
     if(t<2.7)return '跟着挑豆的长根，去河边看看。'

   }
   if(this.started&&f.day===2&&t<4)return lines[p.got?13:12]
   if(f.day===2&&this.visits.reduce((a,b)=>a+b,0)>=2&&t>=4&&t<5.4)return lines[14]
   if(!this.first(f))return ''
   const b=this.bridge
   return lines[t<2.7?0:t<4?1:t<5.3?2:t<9&&!b?3:t<10?!b?16:t<Math.max(b,5.3)+1.4?4:5:
      t<14?this.cargo?b?7:17:b?6:10:t<18?this.earned===4?8:this.earned===3?9:18:
      t<25?0:t<28?p.cash===29?9:0:p.got?11:12]
 }
 static read(data){
   const s=new FirstDay()
   if(data===undefined)return s
   for(const k of Object.keys(s)){
     const v=data[k]
     if(Array.isArray(s[k])?!Array.isArray(v)||v.length!==s[k].length||!v.every(n=>Number.isSafeInteger(n)&&n>=0):
       typeof s[k]==='boolean'?typeof v!=='boolean':!Number.isFinite(v)||v<0)throw Error('河湾旧事无效')
     s[k]=v
   }
   if(s.tea>7||!Number.isInteger(s.tea))throw Error('茶客记录无效')
   return s
 }
}
