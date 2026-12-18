// 镇神：你是河湾的土地神。镇上的生意照旧按 play.js、market.js、harbor.js 运转，
// 这里只读它们的计数，算镇财、好感、供品、建设和每七日一次的赛会，不改原有规则。
import {TRAVELERS,BONDS,PEOPLE,script} from './folk.js'
export {TRAVELERS,BONDS} from './folk.js'
export const WEEK=7
// 时间和现实同步：每天早上 5 点换日，每周日晚上 8 点赛会开榜。
// 下面的时刻都按本地时间算；ms 是 Date.now() 那样的毫秒数（管理员版会快进）。
export const HOUR=3600e3,DAYMS=24*HOUR,RESET=5
const local=ms=>ms-new Date(ms).getTimezoneOffset()*60e3
const FAIR0=3*DAYMS+20*HOUR // 1970-01-04 是星期日
export const dayIndex=ms=>Math.floor((local(ms)-RESET*HOUR)/DAYMS)
export const weekIndex=ms=>Math.floor((local(ms)-FAIR0)/(7*DAYMS))
export const nextDawn=ms=>ms+((dayIndex(ms)+1)*DAYMS+RESET*HOUR-local(ms))
export const nextFair=ms=>ms+((weekIndex(ms)+1)*7*DAYMS+FAIR0-local(ms))
// 离线：镇子照常做生意，按开着的铺子每小时进账；一次最多补算三天。
export const AWAY_CAP=72*3600
export const IDLE_RATE=[30,40,50,40]
export function span(ms){
 const m=Math.max(0,Math.round(ms/60e3)),d=Math.floor(m/1440),h=Math.floor(m%1440/60)
 return d?d+'天'+(h?h+'时':''):h?h+'时'+(m%60?m%60+'分':''):m%60+'分'
}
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
// 神界小院：7×7 的格子，最后一排中间三格是小亭。供品从供桌搬进院里摆着，摆齐一套有好处；收起来又回到供桌。
export const COURT={size:7,block:[[2,0],[3,0],[4,0]]}
export const SETS=[
 {id:'farm',name:'农家',items:['beans','shoots','cake','sandals','cattail'],text:'浆、豆腐每份多卖 1 文',scene:'菜畦'},
 {id:'tea',name:'茶席',items:['bowl','teacake','jian','vase'],text:'茶每份多卖 2 文',scene:'石桌'},
 {id:'lamp',name:'灯市',items:['rabbit','lantern','silkfan'],text:'香火回得快两成五',scene:'灯串'},
 {id:'kids',name:'童趣',items:['doll','cricket','cage'],text:'居民上门更勤',scene:'秋千'},
 {id:'elegant',name:'雅集',items:['paper','ink','pin','sachet'],text:'冒出的灵材更常是金光的',scene:'小池'}
]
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
const EVERYONE=[...VILLAGERS,...TRAVELERS]
export const villager=id=>EVERYONE.find(v=>v.id===id)
// 赛会垫底时可能想走的老居民：三位店主。挑夫、磨坊、浆摊、船夫和伙计是镇子的根，不会走。
const KEEPERS=['maker','host','teaHost']
// 挽留：好感再涨这么多就留下；听过辞行之后过这么多个早晨还没留住，就走了。
export const STAY=10,STAY_DAYS=3,RECALL=20
// [摊位, 每份基础价, 卖家]：豆浆、豆腐、鱼宴、茶。
export const SALES=[['market',0,10,'cook'],['market',1,14,'maker'],['harbor',0,14,'host'],['harbor',1,11,'teaHost']]
// 开局只有挑夫、磨坊和豆浆摊。其余铺子攒够镇财和灵材才开张，居民随铺子搬来。
export const FOUNDERS=['porter','master','cook']
export const PROJECTS=[
 {id:'tofu',name:'开豆腐铺',shop:true,cost:3200,mats:{wood:4,stone:4},value:4800,moves:['maker'],text:'周师傅搬来。车夫可以把浆送去压豆腐，一份卖 14 文。'},
 {id:'port',name:'开南埠水市',shop:true,cost:6000,mats:{wood:8,bamboo:4},value:6400,moves:['ferryman','runner'],text:'乌篷船开航，老鲁和小满搬来，鱼和茶顺水而来。没有店的货，只能半价卖给过路客商。'},
 {id:'shrine2',name:'修缮土地庙',cost:3200,incense:10,mats:{wood:6,stone:6},value:4000,text:'居民上供的机会更高。'},
 {id:'teahouse',name:'建茶馆',shop:true,cost:9600,mats:{bamboo:6,blossom:4},value:8000,after:'port',moves:['teaHost'],text:'陆七搬来，茶在自家茶馆卖足价。'},
 {id:'winehouse',name:'建酒楼',shop:true,cost:12800,mats:{wood:8,stone:6},value:9600,after:'port',moves:['host'],text:'钱掌柜搬来，鲜鱼在自家酒楼卖足价。'},
 {id:'lanterns',name:'东街挂灯',cost:4800,mats:{bamboo:6,blossom:4},value:4000,text:'热浆、豆腐每份多卖 3 文。'},
 {id:'yard',name:'南埠货栈',cost:8000,mats:{wood:8,bamboo:6},value:6400,after:'port',text:'鱼宴、茶每份多卖 4 文。'},
 {id:'peach',name:'镇前补种桃树',cost:6400,mats:{blossom:8},value:4800,text:'香火回得更快。'},
 {id:'gate',name:'镇口牌坊',cost:20000,incense:20,mats:{stone:10,light:6},friends:3,value:19200,after:'shrine2',text:'所有买卖多赚一成。'},
 {id:'shrine3',name:'土地重塑金身',cost:10400,incense:40,mats:{light:12},value:10400,after:'shrine2',text:'香火回得快一倍，供品更容易出珍品。'}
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
// 算法镇的收入：底子 + 每间铺子 + 其他建设值的一成多 + 人望，每过一届再涨一点。
// 算法镇每天的进账（文）：底子 + 每间铺子 + 其他建设值的一点 + 人望，每过一届再涨一点。
export const RIVAL={base:1600,shop:1600,value:.03,heart:30,grow:.03}
const SHOP_ORDER=[['tofu','port','winehouse','teahouse'],['tofu','port','teahouse','winehouse']]
// 偏香火的镇先修庙，偏生意的镇先把铺子开齐。
const plan=t=>{const shops=SHOP_ORDER[t.trade>=1?0:1];return t.piety>=1.2?[shops[0],'shrine2',...shops.slice(1),...t.plan.filter(id=>id!=='shrine2')]:[...shops,...t.plan]}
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
export const LEVELS=[[0,'冷清'],[10000,'渐旺'],[32000,'热闹'],[80000,'繁华'],[180000,'鼎盛']]
// 急报：每天一件要你拿主意的事。超时不理，按第二个选项算。
export const NEWS=[
 {id:'river',needs:'winehouse',title:'江神压价',text:'龙山江口的江神派了商船来，要按八成价包下河湾今天的鲜鱼。',choices:[
   {text:'答应，先拿现钱',need:{},do:t=>{t.earn(1200);t.raise('host',-8,'鱼被人包了去');return '进账 1200 文。钱掌柜憋着一肚子气。'}},
   {text:'婉拒，鱼留给自家酒楼',need:{},do:t=>{t.raise('host',6,'你替酒楼留住了鱼');t.rivals[2].week+=1200;return '钱掌柜很感激。江神转身把鱼卖给了别人，江口本周多赚 1200。'}}]},
 {id:'rain',title:'乌云压城',text:'西边乌云压过来了，看样子要下一场大雨，东街的摊子怕是要收。',choices:[
   {text:'施法挡雨（香火 6）',need:{incense:6},do:t=>{t.incense-=6;return '雨绕着河湾下到了别处。'}},
   {text:'由它下',need:{},do:t=>{t.rain=true;return '下雨了。今天东街的热浆和豆腐只卖六成价。'}}]},
 {id:'poet',needs:'teahouse',title:'书生题诗',text:'一位过路书生在茶馆喝多了，想在白墙上题一首诗，只要一顿饭钱。',choices:[
   {text:'请他题（300 文）',need:{cash:300},do:t=>{t.cash-=300;t.raise('teaHost',10,'墙上多了一首好诗');t.gain('paper');return '诗题好了，陆七高兴得把诗笺也供到了庙里。'}},
   {text:'打发他走',need:{},do:t=>{t.rivals[6].week+=600;return '书生去了孤山，在那边题了诗。'}}]},
 {id:'beggar',title:'庙前小乞儿',text:'庙门口蹲着一个小乞儿，盯着供桌上的糕点看。',choices:[
   {text:'赏他一碗热浆（10 文）',need:{cash:10},do:t=>{t.cash-=10;t.incense+=5;t.raise('runner',5,'你心善');return '小乞儿捧着碗给你磕了个头。香火 +5。'}},
   {text:'装作没看见',need:{},do:()=>'小乞儿走了。'}]},
 {id:'duel',needs:'tofu',title:'市神斗豆腐',text:'涌金市神来串门，非要拿自家的豆腐和周师傅比一比。',choices:[
   {text:'应战',need:{},do:t=>{
     if(t.hearts('maker')>=2){t.earn(800);t.raise('maker',8,'斗豆腐赢了');t.rivals[0].week-=600;return '周师傅的豆腐又嫩又韧，赢了！进账 800 文。'}
     t.cash=Math.max(0,t.cash-300);t.raise('maker',-3,'斗豆腐输了');return '周师傅还不够信你，手一抖，输了。赔了 300 文。（周师傅 2♥ 以上才稳赢）'}},
   {text:'推说改天',need:{},do:()=>'市神哼了一声走了。'}]},
 {id:'gamble',needs:'port',title:'赌摊',text:'有人想在南埠桥头摆个赌摊，愿意先交一笔地钱。',choices:[
   {text:'准了（得 1000 文）',need:{},do:t=>{t.earn(1000);for(const v of t.residents)t.raise(v.id,-3,'');return '进账 1000 文，可镇上的人都不太高兴。全镇好感 -3。'}},
   {text:'不准',need:{},do:t=>{t.incense+=5;return '镇上人说你这土地管得正。香火 +5。'}}]},
 {id:'harvest',title:'山脚丰收',text:'阿桂说山脚的豆子丰收了，多收一担得先垫 400 文。',choices:[
   {text:'多收（400 文）',need:{cash:400},do:t=>{t.cash-=400;t.bonus=12;t.raise('porter',6,'你收了他的豆');t.raise('master',4,'');return '新豆子香，接下来十二份买卖多卖五成。'}},
   {text:'不收',need:{},do:t=>{t.raise('porter',-2,'豆子没人收');return '阿桂叹了口气。'}}]}
]
// 灵材：散落在镇上，点一下收进庙里。修庙、挂灯、立牌坊都要用。
export const MATS={wood:'漂木',stone:'河石',bamboo:'竹子',blossom:'桃花',light:'灵光'}
// [种类, x, y, z]：漂木在河里，河石在岸边，竹子在四角，桃花在镇前，灵光在庙前。
export const SPOTS=[
 ['wood',0,-1.2,-14],['wood',.6,-1.2,-3],['wood',-.4,-1.2,25],['wood',.8,-1.2,33],['wood',0,-1.2,51],
 ['stone',-7.8,.15,-15],['stone',7.9,.15,-6],['stone',-8.2,.15,2],['stone',9.6,.15,28],['stone',-11,.15,49],
 ['bamboo',-33,.15,-19],['bamboo',67,.15,-19],['bamboo',68,.15,24],['bamboo',-34,.15,15],
 ['blossom',-30,.15,54],['blossom',60,.15,54.5],['blossom',-18,.15,55],['blossom',40,.15,55],
 ['light',-21,.8,51],
 ['koi',0,-1.2,-8],['koi',.3,-1.2,19],['koi',-.2,-1.2,40],
 ['chest',.5,-1.2,12],['chest',-.3,-1.2,46]
]
export const SPECIAL={koi:'锦鲤',chest:'木匣'}
// 主线：重振河湾。每章由一位居民开口，完成后有赏。
export const QUESTS=[
 {id:'tutorial',title:'新土地上任',who:'porter',line:'土地爷，您可算来了！镇上的人有难处都会向您祈愿。',done:t=>t.tut>=TUT_DONE,reward:{incense:5}},
 {id:'tofu',title:'豆腐铺开张',who:'cook',line:'东街就我一个摊子，冷清。周师傅想来开豆腐铺，就差木料和石头。',build:'tofu',reward:{cash:400}},
 {id:'port',title:'开南埠水市',who:'master',line:'南边的河道通了。开个水市，船就能把鱼和茶运来。',build:'port',reward:{incense:8}},
 {id:'shrine',title:'收拾小庙',who:'porter',line:'庙顶漏雨好些年了。攒些木头石头，修一修吧。',build:'shrine2',reward:{light:2}},
 {id:'teahouse',title:'茶馆落成',who:'runner',line:'茶叶总是半价卖给客商，可惜了。建个茶馆吧！',build:'teahouse',reward:{item:2}},
 {id:'winehouse',title:'酒楼落成',who:'ferryman',line:'鲜鱼得有个酒楼来做，才卖得上价。',build:'winehouse',reward:{cash:1200}},
 {id:'top3',title:'赛会争前三',who:'host',line:'赛会上要是能进前三，河湾就有面子了。',done:t=>t.best<=3,reward:{light:3}},
 {id:'gate',title:'立镇口牌坊',who:'teaHost',line:'牌坊一立，外乡人就知道河湾到了。',build:'gate',reward:{incense:15}},
 {id:'gold',title:'重塑金身',who:'master',line:'等土地爷有了金身，香火自然就旺了。',build:'shrine3',reward:{item:3}},
 {id:'first',title:'八镇之首',who:'porter',line:'土地爷，咱们去争个第一！',done:t=>t.best===1,reward:{incense:30}}
]
// 求签：每天一次。签有好坏，好签给当天一个好运；签文里顺带一句眼下的建议。
export const LOTS=[
 {rank:'上上签',name:'财源广进',poem:'春水初生满河湾，一船鲜货一船钱。',buff:'rich',effect:'今天所有买卖多卖两成。',weight:1},
 {rank:'上签',name:'天降灵材',poem:'风送漂木到门前，桃花落满旧石滩。',buff:'lucky',effect:'今天拾到的灵材翻倍。',weight:2},
 {rank:'上签',name:'人和',poem:'一声谢字暖三冬，街坊邻里笑相逢。',buff:'kind',effect:'今天亲手帮忙，好感多涨一半。',weight:2},
 {rank:'中签',name:'从容',poem:'急事缓办水长流，桥头柳下且停留。',buff:'calm',effect:'今天的祈愿多等你一会儿。',weight:3},
 {rank:'中签',name:'贵人送礼',poem:'门前喜鹊叫喳喳，远客提篮到我家。',buff:'gift',effect:'庙里多了一件好东西。',weight:2},
 {rank:'下签',name:'香火薄',poem:'云遮月影夜微凉，且添一炷旧炉香。',buff:'incense',effect:'签虽不好，土地自己添了 12 香火。',weight:2}
]
export const TUT_DONE=7

const CAP=12,PER=25

export class Town{
 constructor(save={}){
   this.day=1;this.seed=20261217;this.at=null;this.idleCarry=0;this.onlineToday=0;this.newsAfter=180
   this.cash=0;this.incense=3;this.earned=0;this.week=0;this.today=0
   this.built=[];this.points={};this.work={};this.gifted={};this.items={};this.seen={};this.court=[]
   this.wish=null;this.results=null;this.fairs=0;this.greeted=false;this.unread=0
   this.mats={wood:0,stone:0,bamboo:0,blossom:0,light:0};this.quest=0;this.tut=0;this.best=9;this.lot=null
   this.incense=10;this.spark=0;this.level=1;this.rain=false;this.bonus=0
   this.stats={answered:0,missed:0,miracles:0,hearts:0}
   this.rivals=RIVALS.map((r,i)=>({cash:0,week:0,built:[],hearts:i%3+1}))
   // 居民：聊过没有、话头轮到哪、相处记录、送过什么、听过的心事；搬来的旅人、出走的店主、等你点头的旅人、来辞行的人。
   this.talked={};this.topic={};this.diary={};this.tried={};this.lastGift={};this.heard={}
   this.newcomers=[];this.gone={};this.invite=null;this.leaving=null;this.eager=null
   // 旧存档里的 clock、dayLength、newsAt 不再用：时间现在按现实时钟算。
   const {clock,dayLength,newsAt,...rest}=save
   Object.assign(this,rest)
   for(const v of EVERYONE){this.points[v.id]??=0;this.work[v.id]??=0;this.heard[v.id]??=this.hearts(v.id)}
   this.events=[];this.touched={};this.g=null;this.seen0=null;this.live=0;this.away=null
   this.prayers=[];this.news=null;this.boost=0;this.cool=3;this.nextId=1;this.quiet=false
   this.picks=[];this.pickCool=2;this.lastRank=0;this.rankAt=0;this.callers=[];this.visitCool=90;this.waitSeen=-1
   this.wish??=this.newWish()
 }
 rand(){this.seed=this.seed*16807%2147483647;return (this.seed-1)/2147483646}
 pick(a){return a[Math.floor(this.rand()*a.length)]}
 say(type,text,extra={}){this.events.push({type,text,...extra})}
 // 在镇上住着：开局的三位、随铺子搬来的、赛会夺魁后搬来的旅人。出走的店主不算。
 settled(id){return FOUNDERS.includes(id)||this.newcomers.includes(id)||PROJECTS.some(p=>p.moves?.includes(id)&&this.has(p.id))}
 here(id){return !this.gone[id]&&this.settled(id)}
 get residents(){return EVERYONE.filter(v=>this.here(v.id))}
 // 卖货的铺子有没有店主照看：豆浆摊开局就有，鱼和茶要等酒楼、茶馆。店主出走时由伙计看店，只卖半价。
 open(i){return [true,this.has('tofu'),this.has('winehouse'),this.has('teahouse')][i]&&!this.gone[SALES[i][3]]}
 get buff(){return this.lot?.day===this.day?LOTS[this.lot.i].buff:null}
 get canDraw(){return this.playing&&this.lot?.day!==this.day}
 draw(){
   if(!this.canDraw)return null
   let r=this.rand()*LOTS.reduce((s,l)=>s+l.weight,0),i=0
   while((r-=LOTS[i].weight)>0)i++
   this.lot={day:this.day,i}
   const l=LOTS[i]
   let extra=''
   if(l.buff==='gift'){const it=this.pick(ITEMS.filter(x=>x.rank>=2));this.gain(it.id);extra=it.name}
   if(l.buff==='incense')this.incense+=12
   const tip=this.tip()
   return {...l,extra,tip:tip?tip[0]:'镇上太平，四处走走看看。'}
 }
 get playing(){return this.greeted&&!this.quiet&&this.tut>=TUT_DONE}
 get chapter(){return QUESTS[this.quest]}
 // 当前主线还差什么。
 goal(){
   const q=this.chapter
   if(!q)return '河湾已是八镇之首。往后的日子，慢慢过。'
   if(q.id==='tutorial')return '跟着指引，学会帮镇上的人'
   if(q.build){
     const p=project(q.build),need=[]
     for(const [k,n] of Object.entries(p.mats||{}))need.push(MATS[k]+' '+Math.min(n,this.mats[k])+'/'+n)
     need.push(Math.min(this.cash,p.cost)+'/'+p.cost+' 文')
     if(p.incense)need.push('香火 '+Math.min(this.incense,p.incense)+'/'+p.incense)
     if(p.friends)need.push('3♥ 居民 '+Math.min(this.friends,p.friends)+'/'+p.friends)
     return '建成「'+p.name+'」：'+need.join(' · ')
   }
   return q.id==='top3'?'赛会进前三（现第 '+this.rank+'）':'赛会夺魁（现第 '+this.rank+'）'
 }
 advance(){
   const q=this.chapter
   if(!q||!(q.build?this.has(q.build):q.done(this)))return
   const {cash=0,incense=0,item:rank,light=0}=q.reward
   this.cash+=cash;this.incense+=incense;this.mats.light+=light
   let prize=''
   if(rank){const it=this.pick(ITEMS.filter(i=>i.rank===rank));this.gain(it.id);prize=it.name}
   this.quest++
   this.say('quest','主线「'+q.title+'」完成！赏'+[cash&&cash+' 文',incense&&'香火 '+incense,light&&'灵光 '+light,prize].filter(Boolean).join('、')+'。')
   const next=this.chapter
   if(next)this.say('story','第 '+(this.quest+1)+' 章「'+next.title+'」　'+villager(next.who).name+'：'+next.line,{who:next.who})
   else this.say('story','河湾成了西湖八镇之首。镇上的人说，这位新土地，是真的灵。')
 }
 // 上任：老土地留下一块糖糕，保证第一次赐福有东西可送。
 welcome(){
   if(this.greeted)return
   this.greeted=true;this.gain('cake');this.unread=0
   const q=QUESTS[0]
   this.say('story','第 1 章「'+q.title+'」　'+villager(q.who).name+'：'+q.line,{who:q.who})
 }
 hearts(id){return Math.min(5,Math.floor(this.points[id]/PER))}
 get totalHearts(){return this.residents.reduce((s,v)=>s+this.hearts(v.id),0)}
 get friends(){return this.residents.filter(v=>this.hearts(v.id)>=3).length}
 get shrine(){return this.has('shrine3')?3:this.has('shrine2')?2:1}
 has(id){return this.built.includes(id)}
 get buildValue(){return this.built.reduce((s,id)=>s+project(id).value,0)}
 score(){return this.week+this.buildValue+100*this.totalHearts}
 // 一天过了多少秒、到开榜还有多久。
 get dayLength(){return 86400}
 get clock(){return this.at==null?0:((local(this.at)-RESET*HOUR)%DAYMS+DAYMS)%DAYMS/1000}
 get fairIn(){return this.at==null?7*DAYMS:nextFair(this.at)-this.at}
 get daysToFair(){return Math.ceil(this.fairIn/DAYMS)}
 // 把时间推进到 ms。live 是这段里真在跑的秒数，其余算镇子自己过（离线或快进）。
 // report：玩家是不是刚回来（页面刚打开或刚切回来），是的话攒一张「你不在的时候」。
 clockTo(ms,live=0,report=true){
   if(this.at==null){this.at=ms;return}
   if(!(ms>this.at))return
   let cursor=Math.max(this.at,ms-30*DAYMS)
   const gap=(ms-cursor)/1000,idle=Math.min(Math.max(0,gap-live),AWAY_CAP)
   if(report&&gap-live>=600)this.away={secs:gap-live,earned:0,incense:0,mats:{},gifts:[],dawns:0,fair:null,day:this.day}
   while(true){
     const b=Math.min(nextDawn(cursor),nextFair(cursor)),end=Math.min(b,ms)
     this.idle(idle*(end-cursor)/1000/gap)
     cursor=end
     if(b>ms)break
     if(b===nextFair(cursor-1))this.fair();else this.dawn()
   }
   this.at=ms
   if(this.away){
     const a=this.away;this.away=null
     this.say('away','',{report:a})
     if(a.fair)this.say('fair','',{rank:a.fair.rank,results:a.fair,quiet:true})
   }
 }
 // 镇子自己做生意：按开着的铺子每小时进账；隔几个钟头有居民送东西、岸边冲上来些灵材。
 idle(secs){
   if(!(secs>0)||!this.greeted)return
   const rate=IDLE_RATE.reduce((s,r,i)=>s+r*(this.open(i)?1:(i>=2?this.has('port'):this.has('tofu'))?.5:0),0)*(1+.06*(this.level-1))*(this.has('gate')?1.1:1)
   this.idleCarry+=rate*secs/3600
   const n=Math.floor(this.idleCarry)
   if(n>0){this.idleCarry-=n;this.earn(n);if(this.away)this.away.earned+=n}
   this.incenseCarry=(this.incenseCarry||0)+secs/3600*(this.hasSet('lamp')?2:1)
   if(this.incenseCarry>=1){const k=Math.floor(this.incenseCarry);this.incenseCarry-=k;this.incense+=k;if(this.away)this.away.incense+=k}
   this.foundCarry=(this.foundCarry||0)+secs/(4*3600)
   while(this.foundCarry>=1){
     this.foundCarry--
     const k=this.pick(['wood','stone','bamboo','blossom']);this.mats[k]++
     if(this.away)this.away.mats[k]=(this.away.mats[k]||0)+1
   }
   this.visitCarry=(this.visitCarry||0)+secs/(6*3600)*(this.hasSet('kids')?1.4:1)
   while(this.visitCarry>=1){this.visitCarry--;this.visitCool=0;this.visit(0,true)}
 }
 get levelName(){return LEVELS[this.level-1][1]}
 get nextLevel(){return LEVELS[this.level]?.[0]}
 get faith(){return (.045+.009*this.totalHearts)*(this.shrine===3?2:1)*(this.hasSet('lamp')?1.25:1)}
 // 小院
 hasSet(id){return SETS.find(s=>s.id===id).items.every(it=>this.court.some(p=>p.id===it))}
 free(x,z){
   return Number.isInteger(x)&&Number.isInteger(z)&&x>=0&&z>=0&&x<COURT.size&&z<COURT.size
     &&!COURT.block.some(([a,b])=>a===x&&b===z)&&!this.court.some(p=>p.x===x&&p.z===z)
 }
 place(id,x,z,r=0){
   if(!this.items[id])return '供桌上没有这件。'
   if(!this.free(x,z))return '这一格摆不下。'
   const before=SETS.filter(s=>this.hasSet(s.id))
   if(--this.items[id]===0)delete this.items[id]
   this.court.push({id,x,z,r})
   for(const s of SETS)if(this.hasSet(s.id)&&!before.includes(s))this.say('surprise','小院摆齐了「'+s.name+'」，添了'+s.scene+'！'+s.text+'。',{set:s.id})
   return ''
 }
 lift(i){const p=this.court.splice(i,1)[0];if(p)this.items[p.id]=(this.items[p.id]||0)+1;return p}
 turn(i){const p=this.court[i];if(p)p.r=(p.r+1)%4}
 price(i,touched){
   const [,,base,who]=SALES[i]
   let p=base+(i<2&&this.has('lanterns')?3:0)+(i>=2&&this.has('yard')?4:0)+(i<2&&this.hasSet('farm')?1:0)+(i===3&&this.hasSet('tea')?2:0)
   p*=1+.08*this.hearts(who)
   if(touched)p*=1.3
   if(this.has('gate'))p*=1.1
   p*=1+.06*(this.level-1)
   if(this.rain&&i<2)p*=.6
   if(this.buff==='rich')p*=1.2
   if(!this.open(i))p*=.5
   return Math.round(p)
 }
 touch(id){this.touched[id]=this.live}
 recent(id,s){const t=this.touched[id];return t!=null&&this.live-t<=s}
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
   // 每到一颗新的心，来讲一段心事。掉下去再涨回来，不重复讲。
   for(let h=before+1;h<=after;h++){
     if(h<=this.heard[id])continue
     this.heard[id]=h;this.note(id,'成了「'+BONDS[h].name+'」，讲了一段心事。')
     if(!this.call({who:id,kind:'heart',heart:h}))this.say('story',v.name+'（'+'♥'.repeat(h)+'）：'+PEOPLE[id].story[h-1],{who:id})
   }
   if(n>0&&this.leaving?.who===id&&(this.leaving.need-=n)<=0)this.stay()
 }
 // 相处记录，每人留最近八条。
 note(id,text){const d=this.diary[id]??=[];d.unshift({day:this.day,text});d.length=Math.min(d.length,8)}
 // 来客：到庙前来见你的人，由界面切过去演。指引没走完时不来；人太多时只留最要紧的。
 call(c){
   if(!this.playing)return false
   const casual=c=>c.kind==='gift'||c.kind==='visit'
   if(casual(c)&&this.callers.filter(casual).length>=3)return false
   this.callers.push(c);return true
 }
 // 把一位来客变成一场对话。听完辞行才开始算日子，所以没人会不告而别。
 scene(c){
   if(c.kind==='leaving'&&this.leaving?.who===c.who)this.leaving.seen=true
   this.eager=this.eager?.filter(id=>id!==c.who)??null
   return script(this,c)
 }
 // 回话：每人每天头一回聊天涨好感。
 reply(who,topic,i){
   const [,answer,n]=PEOPLE[who].chat[topic].r[i]
   this.topic[who]=topic+1
   const add=this.talked[who]?0:n
   if(add){this.talked[who]=true;this.raise(who,add,'');this.note(who,'聊了会儿天。')}
   return {answer,n:add}
 }
 isBirthday(id){
   if(this.at==null)return false
   const d=new Date(this.at-RESET*HOUR),[m,n]=PEOPLE[id].birth
   return d.getMonth()+1===m&&d.getDate()===n
 }
 // 今天的心情，写在档案里。
 mood(id){
   if(this.leaving?.who===id)return '心里有事，像是想走'
   if(this.isBirthday(id))return '今天是生辰，盼着有人记得'
   if(this.gifted[id]&&this.talked[id])return '今天高兴得哼起了歌'
   if(this.gifted[id])return '收了你的礼，舍不得放下'
   if(this.talked[id])return '跟你聊过，心里暖和'
   if(this.eager?.includes(id))return '有话想跟你说'
   if(this.wish?.who===id)return '念叨着想要一件'+TAGS[this.wish.tag]
   return this.hearts(id)?'和平常一样，忙着手上的活':'还不太敢跟你搭话'
 }
 // 知道他喜欢什么：两颗心说出类别，三颗心说出最爱；送过的东西也记得反应。
 taste(id){
   const v=villager(id),h=Math.max(this.heard[id],this.hearts(id)),t=this.tried[id]||{}
   const tagTried=m=>Object.entries(t).filter(([,x])=>x===m).map(([i])=>item(i).tag)
   return {loves:v.loves.map(i=>h>=3||t[i]?i:null),likes:v.likes.map(g=>h>=2||tagTried('like').includes(g)?g:null),
     dislikes:v.dislikes.map(g=>h>=3||tagTried('dislike').includes(g)?g:null)}
 }
 // 赛会之后的来去。
 get pool(){return TRAVELERS.filter(v=>!this.newcomers.includes(v.id))}
 welcomeIn(id){
   if(!this.invite?.ids.includes(id))return false
   this.invite=null;this.newcomers.push(id);this.points[id]=Math.max(10,this.points[id])
   this.note(id,'河湾夺了魁首，搬来镇上住下。')
   const v=villager(id)
   this.say('build',v.name+'（'+v.role+'）搬来河湾了！'+v.perk+'。',{id:'home',who:id,name:v.name})
   this.call({who:id,kind:'hello'});return true
 }
 // 垫底时，跟你最生分的那位起了走的念头。四颗心以上的不会走。
 unsettle(){
   if(this.leaving)return null
   const who=this.residents.filter(v=>(this.newcomers.includes(v.id)||KEEPERS.includes(v.id))&&this.hearts(v.id)<4).sort((a,b)=>this.points[a.id]-this.points[b.id])[0]
   if(!who)return null
   this.leaving={who:who.id,to:PEOPLE[who.id].to,need:STAY,days:STAY_DAYS,seen:false}
   this.note(who.id,'赛会垫底，起了走的念头。')
   this.call({who:who.id,kind:'leaving'});return who.id
 }
 stay(){
   const {who}=this.leaving;this.leaving=null
   this.callers=this.callers.filter(c=>c.kind!=='leaving')
   this.note(who,'被你留了下来。')
   this.say('quest',villager(who).name+'不走了，留在河湾！');this.call({who,kind:'stay'})
 }
 depart(){
   const {who,to}=this.leaving,shop=KEEPERS.includes(who);this.leaving=null
   this.note(who,'去了'+to+'。')
   if(shop)this.gone[who]={to,day:this.day}
   else{this.newcomers=this.newcomers.filter(x=>x!==who);this.points[who]=Math.floor(this.points[who]/2)}
   this.prayers=this.prayers.filter(p=>PRAYERS[p.kind].who!==who)
   this.callers=this.callers.filter(c=>c.who!==who)
   if(this.wish?.who===who)this.wish=this.newWish()
   this.say('rival',villager(who).name+'离开了河湾，去了'+to+'。');this.call({who,kind:'letter',to,shop})
 }
 comeBack(who){
   delete this.gone[who];this.note(who,'回到了河湾。')
   this.say('quest',villager(who).name+'回来了！');this.call({who,kind:'back'})
 }
 // 托梦请回出走的店主。
 recall(who){
   if(!this.gone[who]||this.incense<RECALL)return false
   this.incense-=RECALL;this.comeBack(who);return true
 }
 offer(id,chance){
   const h=this.hearts(id)
   if(this.rand()>=chance+.02*h+(this.shrine-1)*.04)return null
   const r=this.rand(),rank=r<.02+.03*h+(this.shrine===3?.06:0)?3:r<.3+.05*h?2:1
   const v=villager(id),own=v.gives.map(item).filter(i=>i.rank===rank)
   const it=own.length&&this.rand()<.5?this.pick(own):this.pick(ITEMS.filter(i=>i.rank===rank))
   this.gain(it.id)
   if(rank>1)this.note(id,'供上了一件'+it.name+'。')
   const met=this.call({who:id,kind:'gift',item:it.id,what:it.name})
   this.say('gift',v.name+' 在庙前供上了'+it.name+(rank===3?'，是件珍品！':'。'),{who:id,item:it.id,met})
   return it.id
 }
 earn(n){this.cash+=n;this.earned+=n;this.week+=n;this.today+=n}
 gain(id,n=1){this.items[id]=(this.items[id]||0)+n;if(!this.seen[id]){this.seen[id]=true;this.unread++}}
 newWish(){
   const v=this.pick(this.residents),tags=[...new Set([...v.likes,...v.loves.map(i=>item(i).tag)])]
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
   if(!this.here(who))return {ok:false,text:villager(who).name+'还没搬来。'}
   if(this.gifted[who])return {ok:false,text:villager(who).name+'今天已经收过礼了。'}
   if(!this.items[id])return {ok:false,text:'供桌上没有这件东西。'}
   const v=villager(who),it=item(id),birthday=this.isBirthday(who)
   let [n,mood]=this.react(who,id)
   const wished=this.wish&&this.wish.who===who&&this.wish.tag===it.tag
   if(wished){n=Math.max(n,4)*2;this.incense+=3;this.wish=null}
   if(birthday&&n>0)n*=2
   if(--this.items[id]===0)delete this.items[id]
   this.gifted[who]=true;(this.tried[who]??={})[id]=mood;this.lastGift[who]={name:it.name,mood}
   this.note(who,(birthday?'生辰收到你送的':'收到你送的')+it.name+({love:'，高兴坏了',like:'，很喜欢',dislike:'，不太中意'}[mood]||'')+'。')
   const text=v.name+(mood==='love'?'眼睛一亮：“'+it.name+'！你怎么知道我想要这个？”':
     mood==='like'?'笑着收下了'+it.name+'。':mood==='dislike'?'接过'+it.name+'，客气地道了声谢。':'收下了'+it.name+'。')+
     (wished?'正合心愿，香火 +3。':'')
   this.raise(who,n,'')
   this.say('heart',v.name+(n>0?' 好感 +'+n:' 好感 '+n),{who})
   
   return {ok:true,text,mood,n,wished,birthday,item:id}
 }
 canBuild(id){
   const p=project(id)
   if(this.has(id))return '已建成'
   if(p.after&&!this.has(p.after))return '要先'+project(p.after).name
   if(p.friends&&this.friends<p.friends)return '要 '+p.friends+' 位居民 3♥（现 '+this.friends+'）'
   if(this.cash<p.cost)return '镇财不足'
   if((p.incense||0)>this.incense)return '香火不足'
   for(const [k,n] of Object.entries(p.mats||{}))if(this.mats[k]<n)return MATS[k]+'不足'
   return ''
 }
 build(id){
   const why=this.canBuild(id)
   if(why)return why
   const p=project(id)
   this.cash-=p.cost;this.incense-=p.incense||0;this.built.push(id)
   for(const [k,n] of Object.entries(p.mats||{}))this.mats[k]-=n
   this.say('build','河湾 '+p.name.replace(/^开|^建/,'')+'落成！'+p.text,{id,name:p.name.replace(/^开|^建/,''),shop:!!p.shop})
   for(const id of p.moves||[]){const v=villager(id);this.note(id,'搬来河湾。');this.say('story',v.name+'（'+v.role+'）搬来了：'+v.lines[0],{who:id});this.call({who:id,kind:'hello'})}
   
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
   // 南埠水市没开张时，船不开。
   const sail=g.harbor.tick.bind(g.harbor);g.harbor.tick=dt=>{if(this.has('port'))sail(dt)}
   const wrap=(o,name,fn)=>{const f=o[name].bind(o);o[name]=(...a)=>{if(!auto)fn(...a);return f(...a)}}
   wrap(g.market,'help',i=>{if(g.market.waiting[i])this.touch(i?'maker':'cook')})
   wrap(g.harbor,'help',i=>{if(g.harbor.waiting[i])this.touch(i?'teaHost':'host');else this.touch('runner')})
   wrap(g.harbor,'prefer',()=>this.touch('runner'))
   wrap(g.harbor,'boat',()=>this.touch('ferryman'))
   wrap(g.harbor,'raise',()=>this.touch('ferryman'))
   wrap(g,'lay',()=>this.touch('porter'))
 }
 observe(g,dt){
   this.live+=dt
   if(this.greeted)this.onlineToday+=dt
   if(this.g!==g)this.attach(g)
   if(!this.has('tofu'))g.market.next=0
   const was=this.seen0,now=this.snapshot()
   if(g.palm&&g.phase==='cross')this.touch('porter')
   if(g.power>.3)this.touch('master')
   // 桥只能由玩家铺，走一趟算一次；没有桥能走到对岸，就是踩着掌心过去的。
   if(was.phase==='cross'&&now.phase==='end'){
     if(g.bridge)this.like('porter',2,'走过你铺的桥')
     else if(this.recent('porter',30)){this.like('porter',8,'踩着你的掌心过了河')}
   }
   if(now.cups>was.cups&&this.recent('master',8))this.like('master',4,'一起推出一碗浆')
   if(now.trips>was.trips&&this.recent('ferryman',25)){this.like('ferryman',5,'你托上了两篓货')}
   for(let i=0;i<2;i++)if(now.wait[i]>was.wait[i]&&this.recent('runner',40))this.like('runner',3,'照你说的顺序送到了')
   for(let i=0;i<4;i++){
     const sold=now.done[i]-was.done[i]
     if(sold<=0)continue
     const who=SALES[i][3],helped=this.open(i)&&this.recent(who,15),prayer=this.prayers.find(p=>PRAYERS[p.kind].sale===i)
     let p=this.price(i,helped)*sold
     if(this.bonus>0){this.bonus--;p=Math.round(p*1.5)}
     if(prayer&&!helped&&!prayer.cast){p=Math.round(p*.6);this.miss(prayer,'客人等太久，凉了')}
     else if(prayer)this.answer(prayer,prayer.cast?'miracle':'hand')
     this.earn(p);this.say('coin','+'+p,{who:this.open(i)||!this.here('runner')?who:'runner',amount:p})
     if(helped)this.like(who,5,'你帮着出了这份')
     else if(this.open(i)&&this.rand()<.03)this.offer(who,0)
   }
   this.seen0=now
   this.eager??=this.playing?this.pickEager():null
   this.pray(g,dt)
   this.forage(dt)
   this.visit(dt)
   if((this.rankAt-=dt)<=0){
     this.rankAt=1;this.advance()
     const rows=this.table(),me=rows.find(r=>r.home)
     this.lastRank=me.rank
   }
   this.spark+=dt*this.faith
   if(this.spark>=1){const n=Math.floor(this.spark);this.spark-=n;this.incense+=n}
   while(this.level<LEVELS.length&&this.earned>=LEVELS[this.level][0]){
     this.level++;this.say('level','河湾升为「'+this.levelName+'」！街上的人多了，买卖多赚 6%。')
   }
   if(this.news){
     this.news.left-=dt
     if(this.news.left<=0)this.decide(1,true)
   }else if(this.playing&&!this.newsDone&&this.onlineToday>=this.newsAfter){
     const n=this.pick(NEWS.filter(n=>!n.needs||this.has(n.needs)));this.news={id:n.id,left:45};this.newsDone=true
     this.say('news','急报：'+n.title+'。点状态牌拿主意。')
   }

 }
 // 每帧检查哪里起了难处。同时最多三件，两件之间至少隔几秒。
 pray(g,dt){
   const h=g.harbor,q=g.market
   this.tutorial(g)
   for(const p of this.prayers){
     if(!p.tut)p.left-=dt
     const k=p.kind
     if(k==='bridge'){
       if(g.phase==='cross'&&(g.palm||g.bridge)){this.answer(p,p.cast?'miracle':'hand')}
       else if(g.phase!=='wait'&&g.phase!=='cross')this.miss(p,'只好绕远桥')
     }else if(k==='grind'){
       if(g.power>.3&&!p.cast)p.work=(p.work||0)+dt
       if(p.work>=1.2||p.work>0&&!g.stock)this.answer(p,'hand')
       else if(!g.stock&&!p.tut)this.drop(p)
     }else if(k==='wind'){
       if(this.recent('ferryman',.5)&&h.phase==='sail')this.answer(p,'hand')
       else if(h.phase!=='sail')this.drop(p)
     }
     if(p.left<=0&&!p.done)this.miss(p,k==='bridge'?'只好绕远桥':'没等到帮手')
   }
   this.prayers=this.prayers.filter(p=>!p.done)
   if(this.boost>0){this.boost-=dt;if(g.stock)g.power=Math.max(g.power,3.6)}
   if(!this.playing)return
   this.cool-=dt
   const open=k=>this.prayers.some(p=>p.kind===k)||!this.here(PRAYERS[k].who)
   const add=(kind,left)=>{if(this.buff==='calm'&&kind!=='bridge')left*=1.6
     this.prayers.push({id:this.nextId++,kind,left,total:left});this.cool=35+25*this.rand()}
   if(this.cool>0||this.prayers.length>=1)return
   // 挑夫在断口前只等 8 秒。每回到断口只掷一次，四成会开口。桥铺好了就不再求。
   const start=g.time-g.wait
   if(g.phase==='wait'&&!g.bridge&&!g.palm&&g.wait<1&&this.waitSeen!==start){this.waitSeen=start;if(this.rand()<.4){add('bridge',7.6);return}}
   const roll=this.rand()
   for(const [kind,i,list] of [['cook',0,q.waiting],['maker',1,q.waiting],['host',0,h.waiting],['teaHost',1,h.waiting]]){
     if(!this.open(PRAYERS[kind].sale))continue
     if(list[i]>0&&!open(kind)&&roll<dt*.06){add(kind,25);return}
   }
   if(g.stock&&g.filled<.85&&!open('grind')&&roll<dt*.012){add('grind',25);return}
   if(h.phase==='sail'&&h.travel<.55&&!open('wind')&&roll<dt*.02)add('wind',25)
 }
 // 新手指导：0–2 帮挑夫过河；3–4 进磨坊推磨，学会钱从哪来；5 拾漂木；6 看赛会榜。
 // 指引里的祈愿不倒计时，挑夫一直等你。石老爹要等磨坊里有豆子才开口。
 tutorial(g){
   if(!this.greeted||this.quiet||this.tut>=TUT_DONE)return
   const has=k=>this.prayers.some(p=>p.kind===k)
   if(this.tut<3){
     if(g.phase==='wait'){g.wait=0;if(!has('bridge')&&!g.bridge)this.prayers.push({id:this.nextId++,kind:'bridge',left:9,total:9,tut:true})}
   }else if(this.tut<5){
     if(!has('grind')&&g.stock)this.prayers.push({id:this.nextId++,kind:'grind',left:9,total:9,tut:true})
     this.incense=Math.max(this.incense,2)
     if(this.tut===3&&g.inside)this.tut=4
     if(this.tut===4&&!g.inside)this.tut=3
   }else if(this.tut===5&&!this.picks.length)this.picks.push({id:this.nextId++,spot:1,tut:true})
 }
 // 生财：按眼下的局面，给一句最赚钱的建议，和点了要去的地方（visit 的编号，或面板页）。
 tip(){
   const g=this.g
   if(!g||!this.playing)return null
   const q=this.chapter,m=g.market,h=g.harbor
   if(q?.build&&!this.canBuild(q.build))return ['镇财和灵材都够了，去建「'+project(q.build).name+'」','works']
   if(m.waiting[0])return ['浆摊有客人在等，去帮着煮，这碗多卖三成',2]
   if(m.waiting[1]&&this.open(1))return ['豆腐铺有客人在等，去帮着压板，这份多卖三成',3]
   if(h.waiting[0]&&this.open(2))return ['酒楼的鱼到了，去帮着扇火',6]
   if(h.waiting[1]&&this.open(3))return ['茶馆的茶到了，去帮着点茶',7]
   if(this.has('port')&&h.phase==='dock'&&h.free)return ['船靠岸了，去南埠帮老鲁卸货',4]
   if(g.stock>=2)return ['磨坊里堆着 '+g.stock+' 担豆子，进去推磨，出浆快好几倍',1]
   if(!g.bridge)return ['河湾的桥缺一截。铺好它，阿桂不用绕远路，豆子来得快',0]
   if(g.stock)return ['磨坊里有豆子，进去推几圈，浆出得快',1]
   const need=q?.build&&Object.entries(project(q.build).mats||{}).find(([k,n])=>this.mats[k]<n)
   if(need)return ['还差'+MATS[need[0]]+'。镇上发光的东西点一下就能拾',null]
   return ['阿桂在送下一担豆子，帮他过河能快一点',0]
 }
 tutNext(step){if(this.tut<step)this.tut=step}
 skipTutorial(){this.tut=TUT_DONE;this.prayers=this.prayers.filter(p=>!p.tut);this.picks=this.picks.filter(p=>!p.tut)}
 // 拾灵：最多四处，隔十几秒冒一处。
 forage(dt){
   if(!this.playing)return
   // 锦鲤游一会儿就走，没点到也不亏。
   for(const p of this.picks)if(p.life!=null&&(p.life-=dt)<=0)p.gone=true
   this.picks=this.picks.filter(p=>!p.gone)
   this.pickCool-=dt
   if(this.pickCool>0||this.picks.length>=3)return
   this.pickCool=30+20*this.rand()
   const r=this.rand(),want=r<.08?'koi':r<.15?'chest':null
   const free=SPOTS.map((s,i)=>i).filter(i=>!this.picks.some(p=>p.spot===i)&&(want?SPOTS[i][0]===want:!SPECIAL[SPOTS[i][0]]&&(SPOTS[i][0]!=='light'||this.rand()<.15)))
   if(!free.length)return
   const p={id:this.nextId++,spot:this.pick(free)}
   if(want==='koi')p.life=25
   else if(!want&&this.rand()<(this.hasSet('elegant')?.22:.12))p.shiny=true
   this.picks.push(p)
 }
 collect(id){
   const p=this.picks.find(p=>p.id===id)
   if(!p)return ''
   this.picks=this.picks.filter(x=>x!==p)
   const kind=SPOTS[p.spot][0]
   if(p.tut&&this.tut===5)this.tut=6
   if(kind==='koi'){
     const it=this.pick(ITEMS.filter(x=>x.rank>=2));this.gain(it.id)
     this.say('surprise','锦鲤跃出水面，留下一件'+it.name+'！',{kind,spot:p.spot,big:true})
     return kind
   }
   if(kind==='chest'){
     const r=this.rand();let what
     if(r<.4){const n=400+10*Math.floor(50*this.rand());this.earn(n);what=n+' 文钱'}
     else if(r<.75){const k=this.pick(['wood','stone','bamboo','blossom']);this.mats[k]+=3;what='3 份'+MATS[k]}
     else{const it=this.pick(ITEMS.filter(x=>x.rank<=2));this.gain(it.id);what='一件'+it.name}
     this.say('surprise','打开漂来的木匣：'+what+'！',{kind,spot:p.spot,big:true})
     return kind
   }
   let n=p.tut?1:p.shiny?3:1+(this.rand()<.35?1:0)
   if(this.buff==='lucky')n*=2
   this.mats[kind]+=n
   this.say(p.shiny?'surprise':'pick',(p.shiny?'金光一闪！':'')+'拾得'+MATS[kind]+(n>1?' ×'+n:'')+'（共 '+this.mats[kind]+'）',{kind,spot:p.spot,big:p.shiny})
   return kind
 }
 get rank(){return this.table().find(r=>r.home).rank}
 // 跟你要好的居民，隔一阵会自己提着东西来庙里。心越多，来得越勤、带得越好。
 visit(dt,offline=false){
   if(!this.greeted||this.tut<TUT_DONE||(this.visitCool-=dt)>0)return
   if(!offline&&!this.playing)return
   const friends=this.residents.filter(v=>this.hearts(v.id)>=1)
   this.visitCool=(friends.length?110+60*this.rand()-8*Math.min(5,friends.length):150)*(this.hasSet('kids')?.7:1)
   const v=friends.length?this.pick(friends):this.rand()<.5&&this.pick(this.residents)
   if(!v)return
   let what,gift
   if(this.hearts(v.id)>=3&&this.rand()<.5){const it=this.pick(ITEMS.filter(x=>x.rank>=2));this.gain(it.id);gift=it.id;what='一件'+it.name}
   else{const k=this.pick(['wood','stone','bamboo','blossom']),n=2+Math.floor(this.hearts(v.id)/2);this.mats[k]+=n;what=n+' 份'+MATS[k]}
   // 不在的时候来过的人，等你回来再当面说上几句。
   const met=this.call({who:v.id,kind:'visit',item:gift,what})
   if(this.away)this.away.gifts.push(v.name+'送来'+what)
   else this.say('visit',v.name+'提着篮子来庙里，送来'+what+'。',{who:v.id,met})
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
   if((this.tut===3||this.tut===4)&&p.kind==='grind')this.tut=5
   return ''
 }
 answer(p,how){
   if(p.done)return
   p.done=true;this.stats.answered++
   const d=PRAYERS[p.kind],v=villager(d.who)
   const hand=how==='hand'
   this.raise(d.who,hand?6:3,'')
   const glow=hand&&this.rand()<.4
   if(hand&&this.buff==='kind')this.like(d.who,3,'')
   if(hand){this.incense+=2;if(glow)this.mats.light++}
   this.earn(20)
   if(p.kind==='bridge'&&this.tut<3)this.tut=3
   if(p.kind==='grind'&&(this.tut===3||this.tut===4))this.tut=5
   this.say('answer',v.name+'：多谢土地爷！　好感 +'+(hand?6:3)+(hand?'　香火 +2'+(glow?'　灵光 +1':''):'')+'　谢礼 20 文',{who:d.who,amount:20})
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
   for(const v of this.residents){
     this.work[v.id]=0
     if(this.hearts(v.id))this.offer(v.id,.1+.04*this.hearts(v.id))
   }
   // 旅人住下以后，每天清晨给镇上添一点东西。
   for(const id of this.newcomers){const {mat,n,incense,cash}=villager(id).daily
     if(mat)this.mats[mat]+=n;if(incense)this.incense+=incense;if(cash)this.earn(cash)}
   if(this.leaving?.seen&&--this.leaving.days<=0)this.depart()
   this.gifted={};this.talked={};this.wish=this.newWish();this.eager=this.pickEager();this.rain=false;this.newsDone=false;this.newsAfter=120+240*this.rand();this.onlineToday=0
   const hearts=this.totalHearts
   this.summary={day:this.day-1,income:this.today,...this.stats,hearts:hearts-(this.stats.hearts||0),level:this.levelName,incense}
   this.stats={answered:0,missed:0,miracles:0,hearts}
   if(this.away)this.away.dawns++
   else this.say('summary','',{summary:this.summary})
   // 对手开了新铺子：只报离河湾最近的那一家，免得一早上刷屏。
   const before=Object.fromEntries(this.table().map(x=>[x.name,x.score]))
   const news=this.rivals.map((r,i)=>this.rival(RIVALS[i],r)).filter(Boolean)
   if(news.length&&this.playing&&!this.away){
     const me=before[HOME],n=news.sort((a,b)=>Math.abs(before[a.name]-me)-Math.abs(before[b.name]-me))[0]
     this.say('rival',n.name+(n.shop?'开了':'建成了')+n.what+'。'+(before[n.name]>me?'又把河湾甩远了一截。':'快追上河湾了！'))
   }
   const w=villager(this.wish.who)
   this.say('day','第 '+this.day+' 日。'+w.name+'想要'+TAGS[this.wish.tag]+'。')
   this.today=0
 }
 // 今天有话想说的两位，头顶会冒出小泡泡；过生辰的人一定在里面。
 pickEager(){
   const all=this.residents.map(v=>v.id),out=all.filter(id=>this.isBirthday(id)).slice(0,2)
   while(out.length<2){const id=this.pick(all.filter(x=>!out.includes(x)));out.push(id)}
   return out
 }
 // 算法镇按同一张建设表花钱，用性格决定先建什么。
 // 算法镇也从一个小摊起步：先开铺子，每开一间收入涨一截，再按各自的性子建别的。
 income(t,r){
   const shops=r.built.filter(id=>project(id).shop).length
   const value=r.built.filter(id=>!project(id).shop).reduce((s,id)=>s+project(id).value,0)
   return Math.round((RIVAL.base+RIVAL.shop*shops+RIVAL.value*value+RIVAL.heart*r.hearts)*(1+RIVAL.grow*this.fairs)*t.trade*(1+t.swing*(2*this.rand()-1)))
 }
 // 对手当天的进账按时辰一点点涨，榜上的分数一直在动。
 rival(t,r){
   const income=r.next??this.income(t,r)
   r.cash+=income;r.week+=income
   if(r.hearts<40&&this.rand()<.55*t.piety)r.hearts++
   const next=plan(t).find(id=>!r.built.includes(id))
   const p=next&&project(next)
   if(p&&r.cash>=p.cost&&(!p.friends||r.hearts>=4*p.friends)&&(!p.after||r.built.includes(p.after))){
     r.cash-=p.cost;r.built.push(next)
     return {name:t.name,what:p.name.replace(/^开|^建/,''),shop:p.shop}
   }
   r.next=this.income(t,r)
 }
 table(){
   const f=this.clock/this.dayLength
   const rows=RIVALS.map((t,i)=>{const r=this.rivals[i];r.next??=this.income(t,r);return {name:t.name,god:t.god,
     score:Math.round(r.week+f*r.next)+r.built.reduce((s,id)=>s+project(id).value,0)+100*r.hearts,built:r.built.length,hearts:r.hearts}})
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
   // 夺魁：两位旅人想搬来，等你挑一位。垫底：有人想走。没垫底：出走的店主会回来。
   const move={}
   if(me.rank===1&&this.pool.length){
     const a=this.pick(this.pool),b=this.pick(this.pool.filter(v=>v!==a).concat(this.pool.length>1?[]:[a]))
     this.invite={ids:[...new Set([a.id,b.id])]};move.invite=this.invite.ids
   }
   if(me.rank===rows.length)move.leaving=this.unsettle()
   else for(const id of Object.keys(this.gone)){this.comeBack(id);(move.back??=[]).push(id)}
   this.results={fair:this.fairs,rows,rank:me.rank,prize:prize.id,incense,move}
   this.best=Math.min(this.best,me.rank)
   if(this.away)this.away.fair=this.results
   else this.say('fair','第 '+this.fairs+' 届赛会：河湾列第 '+me.rank+' 名，得'+prize.name+'，香火 +'+incense+'。',{rank:me.rank,results:this.results})
   this.week=0
   for(const r of this.rivals)r.week=0
 }
 toJSON(){
   // 只存要留下来的东西；当下的祈愿、拾取、计时都不存。
   const {events,touched,g,seen0,snapshot,prayers,news,boost,cool,quiet,picks,pickCool,rankAt,visitCool,waitSeen,live,away,callers,...rest}=this
   return rest
 }
 save(store,key=KEY){try{store.setItem(key,JSON.stringify(this))}catch{}}
 static load(store,key=KEY){
   try{const s=JSON.parse(store.getItem(key));if(s)return new Town(s)}catch{}
   return new Town()
 }
}
export const KEY='hewan-town-god-v1'
