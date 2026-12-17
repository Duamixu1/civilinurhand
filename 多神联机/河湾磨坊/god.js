// 镇神：你是河湾的土地神。镇上的生意照旧按 play.js、market.js、harbor.js 运转，
// 这里只读它们的计数，算镇财、好感、供品、建设和每七日一次的赛会，不改原有规则。
export const WEEK=5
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
// 祈愿：居民遇到难处会求土地。亲手帮最得人心，施神迹最快，没人管就要吃亏。
export const PRAYERS={
 bridge:{who:'porter',text:'桥断了，谁来搭把手？',miracle:'虹桥',cost:3,go:0,how:'伸手让他踩着过河，或在断口画一座桥'},
 grind:{who:'master',text:'磨盘沉，老腰推不动了',miracle:'添力',cost:2,go:1,how:'进磨坊帮他推几圈'},
 cook:{who:'cook',text:'客人等急了，浆还没开！',miracle:'旺火',cost:2,go:2,how:'去朱伞下帮着煮浆',sale:0},
 maker:{who:'maker',text:'客人在催，豆腐还没压好',miracle:'旺火',cost:2,go:3,how:'去豆腐铺帮着压板',sale:1},
 wind:{who:'ferryman',text:'逆风，船走不动了',miracle:'顺风',cost:3,go:4,how:'去南埠帮他摇橹'},
 host:{who:'host',text:'灶火不旺，鱼还没熟',miracle:'旺火',cost:2,go:6,how:'去酒楼帮着扇火',sale:2},
 teaHost:{who:'teaHost',text:'茶沫打不起来，客人要走',miracle:'点化',cost:2,go:7,how:'去茶馆帮着点茶',sale:3}
}
// 繁华：按累计进账升级。等级越高，街上人越多，买卖越旺。
export const LEVELS=[[0,'冷清'],[250,'渐旺'],[800,'热闹'],[2000,'繁华'],[4500,'鼎盛']]
// 急报：每天一件要你拿主意的事。超时不理，按第二个选项算。
export const NEWS=[
 {id:'river',title:'江神压价',text:'龙山江口的江神派了商船来，要按八成价包下河湾今天的鲜鱼。',choices:[
   {text:'答应，先拿现钱',need:{},do:t=>{t.earn(120);t.raise('host',-8,'鱼被人包了去');return '进账 120 文。钱掌柜憋着一肚子气。'}},
   {text:'婉拒，鱼留给自家酒楼',need:{},do:t=>{t.raise('host',6,'你替酒楼留住了鱼');t.rivals[2].week+=120;return '钱掌柜很感激。江神转身把鱼卖给了别人，江口本周多赚 120。'}}]},
 {id:'rain',title:'乌云压城',text:'西边乌云压过来了，看样子要下一场大雨，东街的摊子怕是要收。',choices:[
   {text:'施法挡雨（香火 6）',need:{incense:6},do:t=>{t.incense-=6;return '雨绕着河湾下到了别处。'}},
   {text:'由它下',need:{},do:t=>{t.rain=true;return '下雨了。今天东街的热浆和豆腐只卖六成价。'}}]},
 {id:'poet',title:'书生题诗',text:'一位过路书生在茶馆喝多了，想在白墙上题一首诗，只要一顿饭钱。',choices:[
   {text:'请他题（30 文）',need:{cash:30},do:t=>{t.cash-=30;t.raise('teaHost',10,'墙上多了一首好诗');t.gain('paper');return '诗题好了，陆七高兴得把诗笺也供到了庙里。'}},
   {text:'打发他走',need:{},do:t=>{t.rivals[6].week+=60;return '书生去了孤山，在那边题了诗。'}}]},
 {id:'beggar',title:'庙前小乞儿',text:'庙门口蹲着一个小乞儿，盯着供桌上的糕点看。',choices:[
   {text:'赏他一碗热浆（10 文）',need:{cash:10},do:t=>{t.cash-=10;t.incense+=5;t.raise('runner',5,'你心善');return '小乞儿捧着碗给你磕了个头。香火 +5。'}},
   {text:'装作没看见',need:{},do:()=>'小乞儿走了。'}]},
 {id:'duel',title:'市神斗豆腐',text:'涌金市神来串门，非要拿自家的豆腐和周师傅比一比。',choices:[
   {text:'应战',need:{},do:t=>{
     if(t.hearts('maker')>=2){t.earn(80);t.raise('maker',8,'斗豆腐赢了');t.rivals[0].week-=60;return '周师傅的豆腐又嫩又韧，赢了！进账 80 文。'}
     t.cash=Math.max(0,t.cash-30);t.raise('maker',-3,'斗豆腐输了');return '周师傅还不够信你，手一抖，输了。赔了 30 文。（周师傅 2♥ 以上才稳赢）'}},
   {text:'推说改天',need:{},do:()=>'市神哼了一声走了。'}]},
 {id:'gamble',title:'赌摊',text:'有人想在南埠桥头摆个赌摊，愿意先交一笔地钱。',choices:[
   {text:'准了（得 100 文）',need:{},do:t=>{t.earn(100);for(const v of VILLAGERS)t.raise(v.id,-3,'');return '进账 100 文，可镇上的人都不太高兴。全镇好感 -3。'}},
   {text:'不准',need:{},do:t=>{t.incense+=5;return '镇上人说你这土地管得正。香火 +5。'}}]},
 {id:'harvest',title:'山脚丰收',text:'阿桂说山脚的豆子丰收了，多收一担得先垫 40 文。',choices:[
   {text:'多收（40 文）',need:{cash:40},do:t=>{t.cash-=40;t.bonus=4;t.raise('porter',6,'你收了他的豆');t.raise('master',4,'');return '新豆子香，接下来四份买卖多卖五成。'}},
   {text:'不收',need:{},do:t=>{t.raise('porter',-2,'豆子没人收');return '阿桂叹了口气。'}}]}
]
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
   this.day=1;this.clock=0;this.dayLength=120;this.seed=20261217
   this.cash=0;this.incense=3;this.earned=0;this.week=0;this.today=0
   this.built=[];this.points={};this.work={};this.gifted={};this.items={};this.seen={}
   this.wish=null;this.results=null;this.fairs=0;this.greeted=false;this.unread=0;this.tasks={}
   this.incense=10;this.spark=0;this.level=1;this.rain=false;this.bonus=0;this.newsAt=.35
   this.stats={answered:0,missed:0,miracles:0,hearts:0}
   this.rivals=RIVALS.map((r,i)=>({cash:0,week:0,built:[],hearts:i%3+1}))
   Object.assign(this,save)
   this.dayLength=120
   for(const v of VILLAGERS){this.points[v.id]??=0;this.work[v.id]??=0}
   this.events=[];this.touched={};this.g=null;this.seen0=null
   this.prayers=[];this.news=null;this.boost=0;this.cool=3;this.nextId=1;this.quiet=false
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
 get levelName(){return LEVELS[this.level-1][1]}
 get nextLevel(){return LEVELS[this.level]?.[0]}
 get faith(){return (.045+.009*this.totalHearts)*(this.shrine===3?2:1)}
 price(i,touched){
   const [,,base,who]=SALES[i]
   let p=base+(i<2&&this.has('lanterns')?2:0)+(i>=2&&this.has('yard')?3:0)
   p*=1+.08*this.hearts(who)
   if(touched)p*=1.3
   if(this.has('gate'))p*=1.1
   p*=1+.06*(this.level-1)
   if(this.rain&&i<2)p*=.6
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
 earn(n){this.cash+=n;this.earned+=n;this.week+=n;this.today+=n}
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
   this.g=g;this.prayers=[];this.boost=0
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
     const who=SALES[i][3],helped=this.recent(who,15),prayer=this.prayers.find(p=>PRAYERS[p.kind].sale===i)
     let p=this.price(i,helped)*sold
     if(this.bonus>0){this.bonus--;p=Math.round(p*1.5)}
     if(prayer&&!helped&&!prayer.cast){p=Math.round(p*.6);this.miss(prayer,'客人等太久，凉了')}
     else if(prayer)this.answer(prayer,prayer.cast?'miracle':'hand')
     this.earn(p);this.say('coin','+'+p,{who,amount:p})
     if(helped){this.like(who,5,'你帮着出了这份');if(i<2)this.finish('east')}
     else if(this.rand()<.03)this.offer(who,0)
   }
   this.seen0=now
   this.pray(g,dt)
   this.spark+=dt*this.faith
   if(this.spark>=1){const n=Math.floor(this.spark);this.spark-=n;this.incense+=n}
   while(this.level<LEVELS.length&&this.earned>=LEVELS[this.level][0]){
     this.level++;this.say('level','河湾升为「'+this.levelName+'」！街上的人多了，买卖多赚 6%。')
   }
   if(this.news){
     this.news.left-=dt
     if(this.news.left<=0)this.decide(1,true)
   }else if(!this.quiet&&this.greeted&&!this.newsDone&&this.clock>=this.dayLength*this.newsAt){
     const n=this.pick(NEWS);this.news={id:n.id,left:45};this.newsDone=true
     this.say('news','急报：'+n.title+'。点状态牌拿主意。')
   }
   this.clock+=dt
   while(this.clock>=this.dayLength){this.clock-=this.dayLength;this.dawn()}
 }
 // 每帧检查哪里起了难处。同时最多三件，两件之间至少隔几秒。
 pray(g,dt){
   const h=g.harbor,q=g.market
   for(const p of this.prayers){
     p.left-=dt
     const k=p.kind
     if(k==='bridge'){
       if(g.phase==='cross'&&(g.palm||g.bridge)){this.answer(p,p.cast?'miracle':'hand');if(g.palm)this.finish('palm')}
       else if(g.phase!=='wait'&&g.phase!=='cross')this.miss(p,'只好绕远桥')
     }else if(k==='grind'){
       if(g.power>.3&&!p.cast)p.work=(p.work||0)+dt
       if(p.work>=1.2)this.answer(p,'hand')
       else if(!g.stock)this.drop(p)
     }else if(k==='wind'){
       if(this.recent('ferryman',.5)&&h.phase==='sail')this.answer(p,'hand')
       else if(h.phase!=='sail')this.drop(p)
     }
     if(p.left<=0&&!p.done)this.miss(p,k==='bridge'?'只好绕远桥':'没等到帮手')
   }
   this.prayers=this.prayers.filter(p=>!p.done)
   if(this.boost>0){this.boost-=dt;if(g.stock)g.power=Math.max(g.power,3.6)}
   if(this.quiet||!this.greeted)return
   this.cool-=dt
   const open=k=>this.prayers.some(p=>p.kind===k)
   const add=(kind,left)=>{this.prayers.push({id:this.nextId++,kind,left,total:left});this.cool=5+5*this.rand()}
   // 挑夫在断口前只等 8 秒，这件事不排队。
   if(g.phase==='wait'&&!g.bridge&&!g.palm&&!open('bridge')&&g.wait<1)add('bridge',7.6)
   if(this.cool>0||this.prayers.length>=3)return
   const roll=this.rand()
   for(const [kind,i,list] of [['cook',0,q.waiting],['maker',1,q.waiting],['host',0,h.waiting],['teaHost',1,h.waiting]])
     if(list[i]>0&&!open(kind)&&roll<dt*.2){add(kind,12);return}
   if(g.stock&&g.filled<.85&&!open('grind')&&roll<dt*.03){add('grind',16);return}
   if(h.phase==='sail'&&h.travel<.55&&!open('wind')&&roll<dt*.06)add('wind',14)
 }
 // 施神迹：花香火，立刻见效。
 cast(id){
   const p=this.prayers.find(p=>p.id===id),g=this.g
   if(!p||p.done||p.cast)return '这件事已经了了。'
   const d=PRAYERS[p.kind]
   if(this.incense<d.cost)return '香火不够，还差 '+(d.cost-this.incense)+'。'
   this.incense-=d.cost;p.cast=true;this.stats.miracles++
   this.touch(d.who)
   if(p.kind==='bridge'){g.lay();g.boards=9}
   else if(p.kind==='grind'){this.boost=12;this.answer(p,'miracle')}
   else if(p.kind==='wind'){g.harbor.travel=1;this.answer(p,'miracle')}
   else{const [o,i]=d.sale<2?[g.market,d.sale]:[g.harbor,d.sale-2];o.work[i]=1}
   this.say('miracle','神迹·'+d.miracle+'！',{who:d.who})
   return ''
 }
 answer(p,how){
   if(p.done)return
   p.done=true;this.stats.answered++
   const d=PRAYERS[p.kind],v=villager(d.who)
   const hand=how==='hand'
   this.raise(d.who,hand?6:3,'')
   if(hand)this.incense+=2
   this.earn(8)
   this.say('answer',v.name+'：多谢土地爷！　好感 +'+(hand?6:3)+(hand?'　香火 +2':'')+'　谢礼 8 文',{who:d.who,amount:8})
 }
 miss(p,why){
   if(p.done)return
   p.done=true;this.stats.missed++
   const d=PRAYERS[p.kind]
   this.raise(d.who,-2,'')
   this.say('miss',villager(d.who).name+'：'+why+'……　好感 -2',{who:d.who})
 }
 drop(p){p.done=true}
 get newsCard(){return this.news&&NEWS.find(n=>n.id===this.news.id)}
 canChoose(i){
   const c=this.newsCard?.choices[i]
   if(!c)return false
   return (c.need.cash||0)<=this.cash&&(c.need.incense||0)<=this.incense
 }
 decide(i,late=false){
   const n=this.newsCard
   if(!n)return ''
   if(!this.canChoose(i))i=1
   this.news=null
   const text=(late?'你没拿主意。':'')+n.choices[i].do(this)
   this.say('decided',n.title+'：'+text)
   return text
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
   this.gifted={};this.wish=this.newWish();this.rain=false;this.newsDone=false;this.newsAt=.25+.4*this.rand()
   const hearts=this.totalHearts
   this.summary={day:this.day-1,income:this.today,...this.stats,hearts:hearts-(this.stats.hearts||0),level:this.levelName,incense}
   this.stats={answered:0,missed:0,miracles:0,hearts}
   this.say('summary','',{summary:this.summary})
   for(const [i,r] of this.rivals.entries())this.rival(RIVALS[i],r)
   const w=villager(this.wish.who)
   this.say('day','第 '+this.day+' 日。'+w.name+'想要'+TAGS[this.wish.tag]+'。')
   this.today=0
   if((this.day-1)%WEEK===0)this.fair()
 }
 // 算法镇按同一张建设表花钱，用性格决定先建什么。
 rival(t,r){
   const value=r.built.reduce((s,id)=>s+project(id).value,0)
   const income=Math.round((180+.15*value+5*r.hearts)*(1+.15*this.fairs)*t.trade*(1+t.swing*(2*this.rand()-1)))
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
   this.say('fair','第 '+this.fairs+' 届赛会：河湾列第 '+me.rank+' 名，得'+prize.name+'，香火 +'+incense+'。',{rank:me.rank,results:this.results})
   this.week=0
   for(const r of this.rivals)r.week=0
 }
 toJSON(){
   // 一天多长由版本决定，不进存档。
   const {events,touched,g,seen0,snapshot,prayers,news,boost,cool,quiet,dayLength,...rest}=this
   return rest
 }
 save(store){try{store.setItem(KEY,JSON.stringify(this))}catch{}}
 static load(store){
   try{const s=JSON.parse(store.getItem(KEY));if(s)return new Town(s)}catch{}
   return new Town()
 }
}
export const KEY='hewan-town-god-v1'
