// 镇神：你是河湾的土地神。镇上的生意照旧按 play.js、market.js、harbor.js 运转，
// 这里只读它们的计数，算镇财、好感、供品、建设和每七日一次的赛会，不改原有规则。
export const WEEK=7
export const TAGS={food:'吃食',wear:'衣饰',ware:'器物',fan:'扇子',toy:'玩意',lamp:'灯',letter:'文房'}
export const RANKS=['','常见','少见','珍品']
export const ITEMS=[
 {id:'beans',name:'一升黄豆',rank:1,tag:'food',text:'颗颗饱满，磨浆正好。'},
 {id:'sandals',name:'草鞋',rank:1,tag:'wear',text:'新打的稻草鞋，走远路不磨脚。'},
 {id:'bowl',name:'粗瓷碗',rank:1,tag:'ware',text:'碗沿有个小豁口，盛浆刚好。'},
 {id:'cattail',name:'蒲扇',rank:1,tag:'fan',text:'扇火、扇凉都使得。'},
 {id:'cake',name:'桂花糖糕',rank:1,tag:'food',text:'还温着，桂花落了一层。'},
 {id:'cage',name:'竹编虫笼',rank:1,tag:'toy',text:'里头没有虫，只有一片草叶。'},
 {id:'shoots',name:'鲜笋',rank:1,tag:'food',text:'清早从后山挖来，带着露水。'},
 {id:'silkfan',name:'团扇',rank:2,tag:'fan',text:'绢面上画着两枝桃花。'},
 {id:'rabbit',name:'兔子灯',rank:2,tag:'lamp',text:'竹骨纸糊，底下有四个小轮子。'},
 {id:'doll',name:'磨喝乐',rank:2,tag:'toy',text:'七夕供的泥娃娃，穿着小荷叶衣。'},
 {id:'sachet',name:'香囊',rank:2,tag:'wear',text:'装着艾叶和白芷，挂在腰上。'},
 {id:'teacake',name:'龙团茶饼',rank:2,tag:'food',text:'压得紧实的团茶，要碾开了点。'},
 {id:'paper',name:'诗笺',rank:2,tag:'letter',text:'浅黄笺纸，上面有人抄了半首词。'},
 {id:'cricket',name:'蟋蟀罐',rank:2,tag:'toy',text:'澄泥小罐，盖上刻着一只虫。'},
 {id:'jian',name:'兔毫盏',rank:3,tag:'ware',text:'黑釉里拉出细细的银毫，点茶最显白沫。'},
 {id:'vase',name:'青白瓷瓶',rank:3,tag:'ware',text:'釉色像湖水，薄得能透光。'},
 {id:'lantern',name:'走马灯',rank:3,tag:'lamp',text:'点上蜡烛，纸马就绕着跑。'},
 {id:'ink',name:'端砚',rank:3,tag:'letter',text:'石上天生一只眼，磨墨无声。'},
 {id:'pin',name:'玉簪',rank:3,tag:'wear',text:'白玉雕的簪头是一朵小梅。'}
]
export const item=id=>ITEMS.find(i=>i.id===id)
// 每人对应场景里的一个模型。loves 是物品，likes 和 dislikes 是类别。
export const VILLAGERS=[
 {id:'porter',name:'阿桂',role:'挑夫',where:'河湾',loves:['sandals','cake'],likes:['food','wear'],dislikes:['letter'],gives:['beans','sandals','shoots'],
  lines:['神仙也会伸手？那我可踩稳了。','那条裤腿总往下滑，是我娘缝的，舍不得换。','等攒够了钱，我想给闺女买盏兔子灯，赶在灯会前。']},
 {id:'master',name:'石老爹',role:'磨坊师傅',where:'磨坊',loves:['teacake','bowl'],likes:['ware','food'],dislikes:['toy'],gives:['beans','bowl','teacake'],
  lines:['磨盘转得匀，浆才细。你推得不赖。','这盘石磨是我爹凿的，四十年了，磨齿还利。','河湾的豆浆要是能卖到城里，我这把老骨头也值了。']},
 {id:'cook',name:'柳三娘',role:'豆浆摊',where:'东街',loves:['silkfan','pin'],likes:['fan','wear'],dislikes:['food'],gives:['cattail','silkfan','cake'],
  lines:['朱伞底下热，来，喝碗浆再走。','头上这朵花天天换，客人认花不认人。','我想在伞边再支一口锅，早上的客人总是等不及。']},
 {id:'maker',name:'周师傅',role:'豆腐铺',where:'东街',loves:['shoots','beans'],likes:['food','ware'],dislikes:['lamp'],gives:['beans','shoots','bowl'],
  lines:['压板要等，急不得。','对门三娘的浆煮得好，就是嘴太快。','我想做一回冻豆腐，冬天挑到城里去卖。']},
 {id:'ferryman',name:'老鲁',role:'船夫',where:'南埠',loves:['cage','lantern'],likes:['toy','lamp'],dislikes:['letter'],gives:['cage','rabbit','shoots'],
  lines:['顺水好走，逆水靠橹。','这条乌篷船比我儿子还大两岁。','听说涌金那边的船都换了新篷，咱们也不能输。']},
 {id:'runner',name:'小满',role:'伙计',where:'南埠',loves:['doll','cricket'],likes:['toy','food'],dislikes:['ware'],gives:['cricket','doll','cake'],
  lines:['一趟一筐，跑得快不如跑得稳！','我斗笠底下藏了块糖，别告诉掌柜。','以后我也想有自己的摊子，卖什么还没想好。']},
 {id:'host',name:'钱掌柜',role:'酒楼',where:'南埠',loves:['vase','jian'],likes:['ware','letter'],dislikes:['toy'],gives:['vase','paper','bowl'],
  lines:['鱼要鲜，火要旺，客人要哄。','二楼还空着，等生意好了再开。','赛会那天，酒楼要是能摆出一桌全鱼宴，河湾就有面子了。']},
 {id:'teaHost',name:'陆七',role:'茶馆',where:'南埠',loves:['jian','teacake'],likes:['letter','ware'],dislikes:['lamp'],gives:['teacake','paper','ink'],
  lines:['点茶要先烫盏，白沫才咬得住。','茶馆里的诗笺，都是过路的书生留的。','有朝一日，想在茶馆里办一场斗茶。']}
]
export const villager=id=>VILLAGERS.find(v=>v.id===id)
// [摊位, 每份基础价, 卖家]：豆浆、豆腐、鱼宴、茶。
export const SALES=[['market',0,4,'cook'],['market',1,6,'maker'],['harbor',0,9,'host'],['harbor',1,7,'teaHost']]
export const PROJECTS=[
 {id:'lanterns',name:'东街挂灯',cost:80,value:80,text:'热浆、豆腐每份多卖 2 文。'},
 {id:'peach',name:'镇前补种桃树',cost:120,value:110,text:'每天多收 2 份香火。'},
 {id:'yard',name:'南埠货栈',cost:160,value:150,text:'鱼宴、茶每份多卖 3 文。'},
 {id:'shrine2',name:'修缮土地庙',cost:60,incense:25,value:100,text:'居民上供的机会更高。'},
 {id:'gate',name:'镇口牌坊',cost:400,incense:20,friends:3,value:480,after:'shrine2',text:'所有买卖多赚一成。'},
 {id:'shrine3',name:'土地重塑金身',cost:200,incense:70,value:240,after:'shrine2',text:'每天香火加倍，供品更容易出珍品。'}
]
export const project=id=>PROJECTS.find(p=>p.id===id)
export const RIVALS=[
 {name:'涌金市廛',god:'市神',trade:1.28,piety:.6,swing:.12,plan:['lanterns','yard','gate','peach','shrine2','shrine3']},
 {name:'南屏塔影',god:'钟神',trade:.92,piety:1.35,swing:.1,plan:['shrine2','peach','shrine3','lanterns','yard','gate']},
 {name:'龙山江口',god:'江神',trade:1.18,piety:.7,swing:.35,plan:['yard','lanterns','gate','shrine2','peach','shrine3']},
 {name:'龙井烟霞',god:'茶神',trade:1,piety:1,swing:.08,plan:['peach','lanterns','shrine2','yard','shrine3','gate']},
 {name:'苏堤六桥',god:'堤神',trade:1.06,piety:.95,swing:.15,plan:['lanterns','peach','yard','shrine2','gate','shrine3']},
 {name:'灵隐天竺',god:'山神',trade:.82,piety:1.5,swing:.12,plan:['shrine2','shrine3','peach','lanterns','yard','gate']},
 {name:'孤山断桥',god:'梅神',trade:.88,piety:1.2,swing:.18,plan:['peach','shrine2','lanterns','gate','yard','shrine3']}
]
export const HOME='河湾'
// 开镇五事：第一次上任的引导，做完各有一份赏。
export const TASKS=[
 {id:'palm',text:'去河湾，伸手让阿桂踩着掌心过河',reward:{incense:3}},
 {id:'east',text:'去东街，帮着煮一碗浆或压一份豆腐',reward:{cash:20}},
 {id:'boat',text:'去南埠，帮老鲁把货篓托上岸',reward:{item:2}},
 {id:'gift',text:'回土地庙，给一位居民赐福',reward:{incense:3}},
 {id:'build',text:'攒够镇财，兴建第一处',reward:{cash:30}}
]
const CAP=12,PER=25

export class Town{
 constructor(save={}){
   this.day=1;this.clock=0;this.dayLength=180;this.seed=20261217
   this.cash=0;this.incense=3;this.earned=0;this.week=0;this.today=0
   this.built=[];this.points={};this.work={};this.gifted={};this.items={};this.seen={}
   this.wish=null;this.results=null;this.fairs=0;this.greeted=false;this.unread=0;this.tasks={}
   this.rivals=RIVALS.map((r,i)=>({cash:0,week:0,built:[],hearts:i%3+1}))
   Object.assign(this,save)
   for(const v of VILLAGERS){this.points[v.id]??=0;this.work[v.id]??=0}
   this.events=[];this.touched={};this.g=null;this.seen0=null
   this.wish??=this.newWish()
 }
 rand(){this.seed=this.seed*16807%2147483647;return (this.seed-1)/2147483646}
 pick(a){return a[Math.floor(this.rand()*a.length)]}
 say(type,text,extra={}){this.events.push({type,text,...extra})}
 get task(){return TASKS.find(t=>!this.tasks[t.id])}
 finish(id){
   const t=TASKS.find(t=>t.id===id)
   if(!t||this.tasks[id]||!this.greeted)return
   this.tasks[id]=true
   const {cash=0,incense=0,item:rank}=t.reward
   this.cash+=cash;this.incense+=incense
   let prize=''
   if(rank){const it=this.pick(ITEMS.filter(i=>i.rank===rank));this.gain(it.id);prize=it.name}
   this.say('task','完成：'+t.text.replace(/^[^，]*，/,'')+'。赏'+[cash&&cash+' 文',incense&&'香火 '+incense,prize].filter(Boolean).join('、')+'。')
   if(!this.task)this.say('story','开镇五事都办完了。往后河湾怎么过，全看你。')
 }
 // 上任：老土地留下一块糖糕，保证第一次赐福有东西可送。
 welcome(){
   if(this.greeted)return
   this.greeted=true;this.gain('cake');this.unread=0
   this.say('story','老土地在供桌上留了一块桂花糖糕。先去河湾看看阿桂吧。')
 }
 hearts(id){return Math.min(5,Math.floor(this.points[id]/PER))}
 get totalHearts(){return VILLAGERS.reduce((s,v)=>s+this.hearts(v.id),0)}
 get friends(){return VILLAGERS.filter(v=>this.hearts(v.id)>=3).length}
 get shrine(){return this.has('shrine3')?3:this.has('shrine2')?2:1}
 has(id){return this.built.includes(id)}
 get buildValue(){return this.built.reduce((s,id)=>s+project(id).value,0)}
 score(){return this.week+this.buildValue+10*this.totalHearts}
 get daysToFair(){return WEEK-(this.day-1)%WEEK}
 price(i,touched){
   const [,,base,who]=SALES[i]
   let p=base+(i<2&&this.has('lanterns')?2:0)+(i>=2&&this.has('yard')?3:0)
   p*=1+.08*this.hearts(who)
   if(touched)p*=1.3
   if(this.has('gate'))p*=1.1
   return Math.round(p)
 }
 touch(id){this.touched[id]=this.clock+this.day*1e4}
 recent(id,s){const t=this.touched[id];return t!=null&&this.clock+this.day*1e4-t<=s}
 // 帮忙的结果才算好感，每人每天最多从干活里得 CAP 点，送礼另算。
 like(id,n,why){
   const room=Math.max(0,CAP-this.work[id]),add=Math.min(n,room)
   if(!add)return 0
   this.work[id]+=add;this.raise(id,add,why);this.offer(id,.03)
   return add
 }
 raise(id,n,why){
   const before=this.hearts(id)
   this.points[id]=Math.max(0,Math.min(5*PER,this.points[id]+n))
   const v=villager(id),after=this.hearts(id)
   if(why)this.say('heart',v.name+' '+(n>0?'好感 +'+n:'好感 '+n)+'　'+why,{who:id})
   if(after>before){
     const line=v.lines[after===5?2:after>=3?1:0]
     this.say('story',v.name+'（'+'♥'.repeat(after)+'）：'+line,{who:id})
   }
 }
 offer(id,chance){
   const h=this.hearts(id)
   if(this.rand()>=chance+.02*h+(this.shrine-1)*.04)return null
   const r=this.rand(),rank=r<.02+.03*h+(this.shrine===3?.06:0)?3:r<.3+.05*h?2:1
   const v=villager(id),own=v.gives.map(item).filter(i=>i.rank===rank)
   const it=own.length&&this.rand()<.5?this.pick(own):this.pick(ITEMS.filter(i=>i.rank===rank))
   this.gain(it.id)
   this.say('gift',v.name+' 在庙前供上了'+it.name+(rank===3?'，是件珍品！':'。'),{who:id,item:it.id})
   return it.id
 }
 gain(id,n=1){this.items[id]=(this.items[id]||0)+n;if(!this.seen[id]){this.seen[id]=true;this.unread++}}
 newWish(){
   const v=this.pick(VILLAGERS),tags=[...new Set([...v.likes,...v.loves.map(i=>item(i).tag)])]
   return {who:v.id,tag:this.pick(tags)}
 }
 react(who,id){
   const v=villager(who),it=item(id)
   if(v.loves.includes(id))return [15+5*it.rank,'love']
   if(v.dislikes.includes(it.tag))return [-5,'dislike']
   if(v.likes.includes(it.tag))return [6+2*it.rank,'like']
   return [2+it.rank,'meh']
 }
 // 每人每天收一份礼。合了今日心愿，好感翻倍，再添香火。
 give(who,id){
   if(this.gifted[who])return {ok:false,text:villager(who).name+'今天已经收过礼了。'}
   if(!this.items[id])return {ok:false,text:'供桌上没有这件东西。'}
   const v=villager(who),it=item(id)
   let [n,mood]=this.react(who,id)
   const wished=this.wish&&this.wish.who===who&&this.wish.tag===it.tag
   if(wished){n=Math.max(n,4)*2;this.incense+=3;this.wish=null}
   if(--this.items[id]===0)delete this.items[id]
   this.gifted[who]=true
   const text=v.name+(mood==='love'?'眼睛一亮：“'+it.name+'！你怎么知道我想要这个？”':
     mood==='like'?'笑着收下了'+it.name+'。':mood==='dislike'?'接过'+it.name+'，客气地道了声谢。':'收下了'+it.name+'。')+
     (wished?'正合心愿，香火 +3。':'')
   this.raise(who,n,'')
   this.say('heart',v.name+(n>0?' 好感 +'+n:' 好感 '+n),{who})
   this.finish('gift')
   return {ok:true,text,mood,n,wished}
 }
 canBuild(id){
   const p=project(id)
   if(this.has(id))return '已建成'
   if(p.after&&!this.has(p.after))return '要先'+project(p.after).name
   if(p.friends&&this.friends<p.friends)return '要 '+p.friends+' 位居民 3♥（现 '+this.friends+'）'
   if(this.cash<p.cost)return '镇财不足'
   if((p.incense||0)>this.incense)return '香火不足'
   return ''
 }
 build(id){
   const why=this.canBuild(id)
   if(why)return why
   const p=project(id)
   this.cash-=p.cost;this.incense-=p.incense||0;this.built.push(id)
   this.say('build','河湾 '+p.name+'落成。'+p.text)
   this.finish('build')
   return ''
 }
 // 接上当前这局的磨坊。重开一局会换新的 Mill，计数从零重新对齐。
 attach(g){
   this.g=g
   const seen=()=>({cups:g.cups,phase:g.phase,trips:g.harbor.trips,done:[...g.market.done,...g.harbor.done],wait:[...g.harbor.waiting]})
   this.seen0=seen();this.snapshot=seen
   // 只算玩家的出手。船夫、伙计在 tick 里自己调用的同名方法不算。
   let auto=false
   const tick=g.tick.bind(g);g.tick=dt=>{auto=true;try{return tick(dt)}finally{auto=false}}
   const wrap=(o,name,fn)=>{const f=o[name].bind(o);o[name]=(...a)=>{if(!auto)fn(...a);return f(...a)}}
   wrap(g.market,'help',i=>{if(g.market.waiting[i])this.touch(i?'maker':'cook')})
   wrap(g.harbor,'help',i=>{if(g.harbor.waiting[i])this.touch(i?'teaHost':'host');else this.touch('runner')})
   wrap(g.harbor,'prefer',()=>this.touch('runner'))
   wrap(g.harbor,'boat',()=>this.touch('ferryman'))
   wrap(g.harbor,'raise',()=>this.touch('ferryman'))
   wrap(g,'lay',()=>this.touch('porter'))
 }
 observe(g,dt){
   if(this.g!==g)this.attach(g)
   const was=this.seen0,now=this.snapshot()
   if(g.palm&&g.phase==='cross')this.touch('porter')
   if(g.power>.3)this.touch('master')
   // 桥只能由玩家铺，走一趟算一次；没有桥能走到对岸，就是踩着掌心过去的。
   if(was.phase==='cross'&&now.phase==='end'){
     if(g.bridge)this.like('porter',2,'走过你铺的桥')
     else if(this.recent('porter',30)){this.like('porter',8,'踩着你的掌心过了河');this.finish('palm')}
   }
   if(now.cups>was.cups&&this.recent('master',8))this.like('master',4,'一起推出一碗浆')
   if(now.trips>was.trips&&this.recent('ferryman',25)){this.like('ferryman',5,'你托上了两篓货');this.finish('boat')}
   for(let i=0;i<2;i++)if(now.wait[i]>was.wait[i]&&this.recent('runner',40))this.like('runner',3,'照你说的顺序送到了')
   for(let i=0;i<4;i++){
     const sold=now.done[i]-was.done[i]
     if(sold<=0)continue
     const who=SALES[i][3],helped=this.recent(who,15),p=this.price(i,helped)*sold
     this.cash+=p;this.earned+=p;this.week+=p;this.today+=p
     if(helped){this.like(who,5,'你帮着出了这份');if(i<2)this.finish('east')}
     else if(this.rand()<.03)this.offer(who,0)
   }
   this.seen0=now
   this.clock+=dt
   while(this.clock>=this.dayLength){this.clock-=this.dayLength;this.dawn()}
 }
 dawn(){
   this.day++
   let incense=1+Math.floor(this.totalHearts/2)+(this.has('peach')?2:0)
   if(this.shrine===3)incense*=2
   this.incense+=incense
   for(const v of VILLAGERS){
     this.work[v.id]=0
     if(this.hearts(v.id))this.offer(v.id,.1+.04*this.hearts(v.id))
   }
   this.gifted={};this.wish=this.newWish()
   for(const [i,r] of this.rivals.entries())this.rival(RIVALS[i],r)
   const w=villager(this.wish.who)
   this.say('day','第 '+this.day+' 日。昨日进账 '+this.today+' 文，香火 +'+incense+'。'+w.name+'想要'+TAGS[this.wish.tag]+'。')
   this.today=0
   if((this.day-1)%WEEK===0)this.fair()
 }
 // 算法镇按同一张建设表花钱，用性格决定先建什么。
 rival(t,r){
   const value=r.built.reduce((s,id)=>s+project(id).value,0)
   const income=Math.round((125+.15*value+5*r.hearts)*t.trade*(1+t.swing*(2*this.rand()-1)))
   r.cash+=income;r.week+=income
   if(r.hearts<40&&this.rand()<.55*t.piety)r.hearts++
   const next=t.plan.find(id=>!r.built.includes(id))
   const p=next&&project(next)
   if(p&&r.cash>=p.cost&&(!p.friends||r.hearts>=4*p.friends)&&(!p.after||r.built.includes(p.after))){r.cash-=p.cost;r.built.push(next)}
 }
 table(){
   const rows=RIVALS.map((t,i)=>{const r=this.rivals[i];return {name:t.name,god:t.god,
     score:r.week+r.built.reduce((s,id)=>s+project(id).value,0)+10*r.hearts,built:r.built.length,hearts:r.hearts}})
   rows.push({name:HOME,god:'土地（你）',score:this.score(),built:this.built.length,hearts:this.totalHearts,home:true})
   return rows.sort((a,b)=>b.score-a.score).map((r,i)=>({...r,rank:i+1}))
 }
 fair(){
   const rows=this.table(),me=rows.find(r=>r.home)
   this.fairs++
   const [incense,rank]=me.rank===1?[15,3]:me.rank<=3?[8,2]:[3,1]
   this.incense+=incense
   const prize=this.pick(ITEMS.filter(i=>i.rank===rank))
   this.gain(prize.id)
   this.results={fair:this.fairs,rows,rank:me.rank,prize:prize.id,incense}
   this.say('fair','第 '+this.fairs+' 届赛会：河湾列第 '+me.rank+' 名，得'+prize.name+'，香火 +'+incense+'。',{rank:me.rank})
   this.week=0
   for(const r of this.rivals)r.week=0
 }
 toJSON(){
   const {events,touched,g,seen0,snapshot,...rest}=this
   return rest
 }
 save(store){try{store.setItem(KEY,JSON.stringify(this))}catch{}}
 static load(store){
   try{const s=JSON.parse(store.getItem(KEY));if(s)return new Town(s)}catch{}
   return new Town()
 }
}
export const KEY='hewan-town-god-v1'
