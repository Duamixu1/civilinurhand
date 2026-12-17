import {trades} from './households.js'
export function wish(f,p){
 if(p.bought)return p.bought+' · 如愿了'
 const need=p.cost-Math.max(0,p.cash-p.debt-(f.phase<6&&f.guest!==p?p.food:0))
 return p.goal+(need>0?'还差 '+need+' 文':'的钱齐了')
}
export function tale(f,p){
 if(p){
   if(p.bought)return ['明儿摇船去！','手里的活儿又能快些了。','明早走远些也不怕。','总算能生火了。'][p.id]
   if(f.phase>=6&&f.guest===p)return '这碗热饭，多谢啦！'
   if(f.phase>=6)return !p.ate?'今晚没赶上饭。':p.debt?'饭钱先记着，明儿我来还。':'吃饱啦，回家歇歇。'
   if(f.time>=21)return '收工喽，去饭摊瞧瞧。'
   if(!f.phase)return p.want>=0?'今早想去'+trades[p.want]+'。':'去桥头等份活。'
   const side=f.river?.journey.hands.indexOf(p.id+1)
   if(side>=0)return f.time>=16?p.reason:side?'这锅粥交给我，你歇会儿。':'一捆，两捆……可不能漏了船家的货。'
   if(p.job<0)return ['今儿歇桨，明早再来。','明儿我早些来。','再穿一天吧，明早我早点去。','歇歇脚，明儿再来。'][p.id]
   if(p.paid)return trades[p.job]+'，领了 '+f.wage(p.job)+' 文！'
   if(p.job!==p.want)return '没赶上'+trades[p.want]+'，改接'+trades[p.job]+'。'
   return ['豆子得赶早送去。','石磨转起来喽。','船靠岸了，搭把手！'][p.job]
 }
 const buyer=f.people.find(n=>n.bought),idle=f.people.find(n=>n.job<0),worker=f.orders[5-f.phase]
 if(buyer)return buyer.name+'攒够了钱，'+buyer.bought+'的心愿成了。'
 if(f.phase>=6)return f.served===4?'四家围了一桌，饭香飘到桥头了。':'饭摊见底了，今晚只有 '+f.served+' 人吃上饭。'
 if(f.time>=21)return '日头下山了，街坊们往饭摊去了。'
 if(f.time>=11&&f.time<15&&f.river){
   const y=f.river.journey.hands.findIndex(Boolean)
   if(y>=0)return f.people[f.river.journey.hands[y]-1].name+(y?'接过粥勺，给过路人盛了一碗。':'在桥东点货，船客来取包裹了。')
 }
 if(f.phase>=3&&worker)return worker.name+trades[worker.job]+'回来，领了 '+f.wage(worker.job)+' 文。'
 if(!f.phase)return f.prices[2]?'桥头挂出工牌了，去瞧瞧！':'今早船上不招人啦。'
 if(f.phase===1&&idle)return idle.name+'没接着活，明早再来碰运气。'
 return f.milled?'听，磨坊的石磨转起来了。':'桥头散了，各家忙去了。'
}
