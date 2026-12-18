import {seconds} from './orders.js'
import {sites} from './works.js'

export function horizon(r){
 const j=r.journey,a=r.life
 if(r.story.first(r.f)&&r.story.guided)return '长根的心愿 · 修好漏船'
 const marks=j.marks(r),i=marks.findIndex(x=>!x)
 if(i>=0)return '渡口成镇 · '+marks.filter(Boolean).length+'/3　'+['帮一位街坊','准时交一单','建成一处工事'][i]
 if(!j.plan)return '渡口成镇 · 三件事齐了，桥东等你议事'
 if(j.active(r.f.day))return (j.plan===1?'快船行':'街坊会')+' · 还剩 '+(j.start+4-r.f.day)+' 日，已办 '+j.count+' 回'
 return '我的临安 · 四铺已开 '+a.size+' 家，八区已走 '+a.visits.filter(Boolean).length+' 区'
}

// A suggestion reads the current simulation. Following it never signs, pays or builds.
export function today(r){
 const {f,story:s,journey:j,deal:d,works:w,shops:k,life:a}=r
 const stage=s.stage(f),t=f.time,now=seconds(f),money=w.budget(f)
 const note=(title,line,effect,label='去街上看',to='watch',id=-1)=>({title,line,effect,label,to,id})
 const p=f.people[0]
 const prayer=r.shrine.request(f)
 if(prayer)return note(prayer.name+'的祈愿',prayer.words,prayer.effect,'去帮忙')
 if(r.shrine.cooking(f))return note('第一锅豆浆',k.stage[0]?'灶火还旺，接着做完这锅。':'桂婆的饭留好了。柳三娘想请你照看灶火。','交桂婆在街上料理，或托船去茶馆，卖出后才收钱。','去煮豆浆','shop',0)
 const order=()=>note('今天的商帖','桃娘要热浆，茶馆要豆腐。还有 '+Math.ceil(95-now)+' 秒收帖。','快船早到却要多花 3 文。准时送到还能捎回木料。','看商帖','order')
 const stove=i=>note('一锅两用',k.stage[i]?'灶上还有一锅，做好再决定送给谁。':'街坊等着吃饭，南埠的船也在等货。','桂婆会' + k.destination(f,i) + '。托船要等卖出才收钱。',i?'去豆腐坊':'去煮浆','shop',i)
 if(s.first(f)&&s.guided&&t<14){
   if(t<9&&!s.bridge)return note('断桥边的长根','他要攒 30 文修船。等他到河边，托住断桥。','赶上送豆有 3 文。再帮他卸一篓，能多拿 1 文。','回到断桥')
   if(!s.cargo)return note('码头还缺一双手',s.bridge?'豆子捎上了。等船靠岸，托起船头的货篓。':'错过了捎豆。等船靠岸，帮着卸一篓。',s.bridge?'这一文赏钱，正好补上修船的缺口。':'今晚能添一份饭。长根明天还能接活。','看河面')
   return note('等船家结钱','篓子上岸了，长根还在等工钱。','晚饭后再看，他手里能不能留住 30 文。','跟着长根','person',0)
 }
 if(d.open){
   if(d.loading){
     const left=d.qty-d.held,blocked=!d.accepts(f,d.item)
     const canCook=!k.block(f,d.item)&&(k.stage[d.item]||f.beans>1||money>=2)
     return note('船还在等货',d.buyer+'还缺 '+left+' 份'+d.goods+'。',blocked?'正给晚饭留粮。改成先装货，街坊可能少一顿饭。':canCook?'交给桂婆装单。托船去南埠只算散卖。':'灶上暂时做不了。看看船期与代买费用。',blocked||!canCook?'看订单':d.item?'去豆腐坊':'去煮浆',blocked||!canCook?'order':'shop',d.item)
   }
   return note('一船牵两岸',d.packing?'货齐了，等回船还是付钱改快船？':d.goods+'已经上船，约 '+Math.ceil(d.arrive-now)+' 秒到。','迟到货款折半，准时添木料。','看船期','order')
 }
 if(s.first(f)&&s.guided)return note('够修船了吗',p.got?'长根把船底补好了，明早看他下水。':'长根手上有 '+p.cash+' 文，修船要 30 文。',t<25?'等他付完饭钱，再看看还差多少。':'明早点「今日」看商帖，赚到的钱能用来修桥。','跟着长根','person',0)
 if(!j.help&&(f.available(0)||f.available(1)||f.available(2)))return note('街坊记得你',j.hint(f),'亲手帮忙，街坊会记住你。')
 const sign=stage>=3&&d.item<0&&now<95
 if(sign&&(!j.delivery||j.plan===1&&j.active(f.day)))return order()
 const partial=w.stages.findIndex(n=>n===1||n===2)
 if(stage>=4&&(partial>=0||!w.stages.includes(3)&&money>=26)){
   const i=Math.max(partial,0)
   return note('河湾的工地',partial>=0?sites[i].name+'已经开工，下道工序是'+sites[i].steps[w.stages[i]]+'。':'留足工钱还有 '+money+' 文。木桥要 26 文，也能攒钱建水磨。','木桥让脚夫赶早，水磨出浆快一倍，仓库能留两份余货。','去工地','site',i)
 }
 if(stage>=5&&j.marks(r).every(Boolean)){
   if(!j.plan||f.day>=j.start+4){
     if(money>=12)return note('桥东听谁的','用 12 文办四天的事，明早开始。','快船行奖准时送货，街坊会给手头最紧的人补饭钱。','去合议','council')
     if(sign)return order()
   }
   if(j.plan&&f.day<j.start)return note('明早开办',j.last,'两次见效，桥东会多一处招人的地方。','看河湾志','council')
   if(j.plan===2&&j.active(f.day)&&t<25&&!a.enabled)return note('给谁留饭', '今夜街坊会拿出 4 文，帮手头最紧的人。','吃饱、还清欠账，才有机会攒钱开铺。','看四家立业','life')
   if(!a.enabled)return note('四户人家的铺子','一户有了铺子，就有徒弟搬来河湾。','开启立业后，街坊从余钱里攒铺本。每晚最多开一铺。','看立业','life')
   const i=f.people.findIndex(p=>a.canTeach(f,p.id)||a.canJoin(f,p.id))
   if(i>=0)return note('师徒同街',f.people[i].name+'的铺子正忙，去搭把手。','陪练能传手艺，出师后还能邀回来合卖。','去看铺','home',i)
   const n=a.visits.filter(Boolean).length
   if(a.size===4&&n===8)return note('我的临安',a.title+'，四铺开张，八区都有熟客。','还可以改建旧铺，继续陪街坊圆心愿。','看街坊','life')
   if(f.phase<7)return note('八区通商','四户开了 '+a.size+' 铺，商船已走过 '+n+' 区。','换条商路找新客，也要留够今晚的口粮。','选商路','life')
 }
 if(sign&&!w.stages.includes(3))return order()
 if(stage>=2&&t<25){
   const i=k.stage[1]?1:k.stage[0]?0:f.day%2
   if(!k.block(f,i)&&(k.stage[i]||f.beans>1||money>=2))return stove(i)
 }
 return note('等明早开市',d.result||'今天的活告一段落了。',j.delivery?'明早看看工地，花钱前先留足工钱。':'明早有新商帖，先看船期再接。','看看街坊')
}
