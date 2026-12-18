import {ITEMS,SETS,item} from './offerings.js'
import lives from './villagers.json' with {type:'json'}
const favorites=[[0,3,12,17],[7,15,12,4],[1,8,9,13],[6,11,14,4]]
const common=[8,7,0,1,3,6,4,11,14,15,9,13,12,17]
const blank=()=>Array(ITEMS.length).fill(0)
const slot=id=>ITEMS.findIndex(x=>x.id===id)
export class Shrine{
 mealsFor=[0,0,0,0]
 canFeed(f,i){return f.phase>=4&&f.phase<6&&f.people[i]&&f.people[i]!==f.guest&&f.meals>=4-Number(!!f.guest)&&this.incense>=1&&!this.mealsFor.includes(f.day)}
 feed(f,i){
   if(!this.canFeed(f,i))return false
   this.incense--;f.meals--;this.mealsFor[i]=f.day
   f.record('你给'+f.people[i].name+'留了晚饭。')
   return true
 }
 talks=[0,0,0,0]
 chatted=[0,0,0,0]
 heard=[0,0,0,0]
 lastLine=[0,0,0,0]
 giver=blank()
 lineId=blank()
 waiting=blank()
 score(f,i){return 2*f.river.story.visits[i]+this.chatted[i]}
 rank(f,i){const n=this.score(f,i);return [3,6,10].filter(k=>n>=k).length}
 label(f,i){const a=this.rank(f,i);return ['初识','相熟','知己','家人般'][a]+' · 亲密 '+this.score(f,i)+(a<3?' / '+[3,6,10][a]:'')}
 get pending(){return this.waiting.findIndex(Boolean)}
 pick(i,g){
   const pool=(g===19?[9,10]:g===2?[11,12,7]:g===-1?[6,8]:[6,7,8]).filter(n=>n!==this.lastLine[i])
   return this.lastLine[i]=pool[Math.floor(Math.random()*pool.length)]
 }
 words(i,n){
   return n===13?['昨晚省了饭钱，攒船钱又快了一步。','昨夜吃了你留的饭，手上有劲，多织了两行。','昨天那碗饭我吃得一粒米都没剩！','昨儿竟轮到你给我留饭啦。坐，陪我喝口茶。'][i]:n===11?'那碗饭还是热的。碗洗净了，给你留个念想。':n===12?'多亏你推了磨。吃完这一碗，心里也踏实了。':lives[i][n]
 }
 chat(f,i){
   if(!f.people[i]||this.talks[i]===f.day)return false
   const old=this.rank(f,i)
   this.talks[i]=f.day;this.chatted[i]++
   const rank=this.rank(f,i)
   this.heard[i]=this.mealsFor[i]===f.day-1&&f.day>1?13:rank>old?rank+2:this.pick(i,-1)
   if(rank>=2)this.gain(f,[16,18,5,10][i],i)
   return true
 }
 profile(f,i){
   const rank=this.rank(f,i)
   const last=this.giver.map((v,g)=>v===i+1?g:-1).filter(g=>g>=0).sort((a,b)=>this.days[b]-this.days[a])[0]
   return {name:lives[i][0],job:lives[i][1],bio:lives[i][2],label:this.label(f,i),wish:f.river.story.wish(i),
     today:this.talks[i]===f.day,quote:this.heard[i]?this.words(i,this.heard[i]):'',history:lives[i].slice(3,3+rank),
     last:last==null?'':this.memory(ITEMS[last].id)}
 }
 incense=3
 route=''
 lastGift=-1
 blessed=0
 prayed=[0,0,0]
 days=blank()
 extra=blank()
 cells=blank()
 turns=blank()
 request(f){
   const s=f.river.story
   const j=s.guided&&s.first(f)?s.gate(f):[0,2,1].find(i=>f.available(i)&&f.time>=[4,11,10][i]&&(i!==2||f.river.g.harbor.phase==='dock'))
   if(!(j>=0))return null
   const guest=f.people.filter(p=>p.job<0).sort((a,b)=>a.cash-a.debt-b.cash+b.debt)[0]
   const name=(j===1?guest:s.first(f)&&j===0?f.people[0]:f.orders[j])?.name
   if(!name)return null
   const words=['桥断了，借我一步送豆过河吧。','今儿没领到活，能帮我磨碗浆吗？','这篓太沉，帮我托到岸上吧。'][j]
   const effect=['按住断桥，送豆能赶早。','推磨给'+name+'留饭。','上拖货篓，给街坊添一份饭。'][j]
   return {j,name,words,effect}
 }
 cast(f){
   const q=this.request(f)
   if(!q||this.incense<2)return false
   this.blessed=q.j+1
   try{return f.assist(q.j)}finally{this.blessed=0}
 }
 answer(f,j){
   if(this.prayed[j]===f.day)return
   this.prayed[j]=f.day
   f.river.district.aid(j)
   const miracle=this.blessed===j+1
   this.incense=miracle?this.incense-2:Math.min(9,this.incense+1+SETS.filter(s=>this.hasSet(s.id)).length)
   f.river.journey.note((miracle?'借香火 · ':'亲手 · ')+['搭桥送豆','给'+(f.guest?.name||'街坊')+'留饭','托篓卸货'][j])
   const who=(j===1?f.guest:j===0&&f.river.story.first(f)?f.people[0]:f.orders[j])?.id
   if(who==null)return
   if(j===1&&!this.days[2])this.gain(f,2,who)
   else if(f.day>1&&!miracle)this.gain(f,[...favorites[who],...common].find(i=>!this.days[i]),who)
 }
 gain(f,i,who){
   if(i==null||this.days[i])return
   this.days[i]=f.day;this.lastGift=i
   this.giver[i]=who+1;this.lineId[i]=this.pick(who,i);this.waiting[i]=1
   f.river.journey.note('供桌添了'+ITEMS[i].name)
 }
 night(f){if(f.people[0].got&&f.river.story.visits[0])this.gain(f,19,0)}
 delivery(f,i,route){if(i===0&&f.day===1&&!this.route)this.route=route}
 cooking(f){
   const r=f.river
   return r.story.guided&&r.story.first(f)&&f.time>=14.2&&f.time<25&&f.help[1]===1&&!r.shops.made[0]&&!this.route
 }
 line(f){
   const s=f.river.story,q=this.request(f)
   if(q)return q.name+'「'+q.words+'」'
   if(!s.guided||!s.first(f))return ''
   if(f.time<2.7)return '土地初临 · 挑豆的长根，还差几文修船。'
   if(this.cooking(f))return f.river.shops.stage[0]?'柳三娘「灶火还旺，来把这锅浆煮完吧。」':'饭留好了。柳三娘请你去煮一锅豆浆。'
   if(this.route&&f.time<21)return '第一锅 · '+this.route+'。'+(this.route.startsWith('托船')?'卖出才收钱。':'')+'傍晚看长根修船。'
   if(f.time>=28&&this.days[19])return '长根「船补好了！小院里那只小木船，是给你的。」'
   return ''
 }
 get court(){return this.cells.flatMap((c,i)=>c?[{id:ITEMS[i].id,x:(c-1)%7,z:Math.floor((c-1)/7),r:this.turns[i]}]:[])}
 get items(){return Object.fromEntries(ITEMS.flatMap(({id},i)=>this.days[i]&&1+this.extra[i]>Number(!!this.cells[i])?[[id,1+this.extra[i]-Number(!!this.cells[i])]]:[]))}
 get seen(){return Object.fromEntries(ITEMS.map(({id},i)=>[id,!!this.days[i]]))}
 hasSet(id){return SETS.find(s=>s.id===id).items.every(k=>this.cells[slot(k)])}
 free(x,z){return x>=0&&z>=0&&x<7&&z<7&&!(z===0&&x>=2&&x<=4)&&!this.cells.includes(1+x+7*z)}
 place(id,x,z){
   if(this.cells[slot(id)]||!this.items[id]||!this.free(x,z))return '请选一块空石板'
   this.cells[slot(id)]=1+x+7*z
   return ''
 }
 lift(i){const p=this.court[i];this.cells[slot(p.id)]=0;return p}
 turn(i){const n=slot(this.court[i].id);this.turns[n]=(this.turns[n]+1)%4}
 memory(id){const i=slot(id);if(this.giver[i])return '第'+this.days[i]+'日 · '+lives[this.giver[i]-1][0]+'送来'+ITEMS[i].name+'「'+this.words(this.giver[i]-1,this.lineId[i])+'」';return '第'+this.days[i]+'日 · '+(i===19?'长根补好漏船，削了这只小船送你。':i===2?'磨坊多磨出一碗，没领到活的人也有了晚饭。':item(id).name+'，街坊为你亲手帮忙送来的谢礼。')}
 static read(v){
   const s=new Shrine()
   if(!v)return s
   for(const [k,n] of Object.entries({prayed:1e9,days:1e9,cells:49,turns:3})){
     if(v[k]?.length!==s[k].length||!v[k].every(a=>Number.isInteger(a)&&a>=0&&a<=n))throw Error('供桌记录异常')
     s[k]=v[k]
   }
   if(v.extra!=null){
     if(v.extra.length!==s.extra.length||!v.extra.every((n,i)=>Number.isSafeInteger(n)&&n>=-1&&(!n||s.days[i])&&!(n<0&&s.cells[i])))throw Error('供桌数量异常')
     s.extra=v.extra
   }
   if(v.mealsFor!=null){
     if(v.mealsFor.length!==4||!v.mealsFor.every(n=>Number.isSafeInteger(n)&&n>=0))throw Error('留饭记录异常')
     s.mealsFor=v.mealsFor
   }
   if(v.giver!=null){
     for(const [k,max] of Object.entries({giver:4,lineId:12,waiting:1,talks:1e9,chatted:1e9,heard:13,lastLine:12})){
       if(v[k]?.length!==s[k].length||!v[k].every(n=>Number.isInteger(n)&&n>=0&&n<=max))throw Error('街坊记录异常')
       s[k]=v[k]
     }
     if(s.waiting.some((n,i)=>n&&(!s.days[i]||!s.giver[i])))throw Error('上供记录异常')
   }
   if(!Number.isInteger(v.incense)||v.incense<0||v.incense>9||typeof v.route!=='string'||!Number.isInteger(v.lastGift)||v.lastGift< -1||v.lastGift>=ITEMS.length||s.cells.some((c,i)=>c&&(!s.days[i]||[3,4,5].includes(c)||s.cells.indexOf(c)!==i)))throw Error('小院记录异常')
   s.incense=v.incense;s.route=v.route;s.lastGift=v.lastGift
   return s
 }
}
