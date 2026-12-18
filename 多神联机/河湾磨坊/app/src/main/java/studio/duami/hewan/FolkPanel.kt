package studio.duami.hewan

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.*

private val faces=listOf(R.drawable.folk_face0,R.drawable.folk_face1,R.drawable.folk_face2,R.drawable.folk_face3)
private val goals=listOf(R.drawable.folk_boat,R.drawable.folk_shuttle,R.drawable.folk_shoe,R.drawable.folk_stove)
private val dyes=listOf(Color(0xffa33e29),Color(0xff14695e),Color(0xff915017),Color(0xff794663))
private val ink=Color(0xff163f38)
private val paper=Color(0xfffff4d9)
private val seal=dyes[0]
internal fun Households.gap(p:Neighbor)=maxOf(0,p.cost-maxOf(0,p.cash-p.debt-if(phase<6&&guest!==p)p.food else 0))
internal fun Households.wish(p:Neighbor):String{
    if(p.bought!="")return p.bought+" · 如愿了"
    val need=gap(p)
    return p.goal+if(need>0)"还差 $need 文" else "的钱齐了"
}
internal fun Households.tale(p:Neighbor?):String{
    if(p!=null)return when{
        p.bought!=""->listOf("明儿摇船去！","手里的活儿又能快些了。","明早走远些也不怕。","总算能生火了。")[p.id]
        phase>=6&&guest===p->"这碗热饭，多谢啦！"
        phase>=6->when{!p.ate->"今晚没赶上饭。";p.debt>0->"饭钱先记着，明儿我来还。";else->"吃饱啦，回家歇歇。"}
        time>=21->"收工喽，去饭摊瞧瞧。"
        phase==0->if(p.want>=0)"今早想去"+trades[p.want]+"。" else "去桥头等份活。"
        river?.journey?.hands?.contains(p.id+1)==true->if(time>=16)p.reason else if(river!!.journey.hands[1]==p.id+1)"这锅粥交给我，你歇会儿。" else "一捆，两捆……可不能漏了船家的货。"
        p.job<0->listOf("今儿歇桨，明早再来。","明儿我早些来。","再穿一天吧，明早我早点去。","歇歇脚，明儿再来。")[p.id]
        p.paid->trades[p.job]+"，领了 "+wage(p.job)+" 文！"
        p.job!=p.want->"没赶上"+trades[p.want]+"，改接"+trades[p.job]+"。"
        else->listOf("豆子得赶早送去。","石磨转起来喽。","船靠岸了，搭把手！")[p.job]
    }
    val buyer=people.firstOrNull{it.bought!=""}
    val idle=people.firstOrNull{it.job<0}
    val yard=river?.journey?.hands?.indexOfFirst{it>0}?:-1
    val worker=orders.getOrNull(5-phase)
    return when{
        buyer!=null->buyer.name+"攒够了钱，"+buyer.bought+"的心愿成了。"
        phase>=6->if(served==4)"四家围了一桌，饭香飘到桥头了。" else "饭摊见底了，今晚只有 $served 人吃上饭。"
        time>=21->"日头下山了，街坊们往饭摊去了。"
        time>=11&&time<15&&yard>=0->people[river!!.journey.hands[yard]-1].name+if(yard==1)"接过粥勺，给过路人盛了一碗。" else "在桥东点货，船客来取包裹了。"
        phase>=3&&worker!=null->worker.name+trades[worker.job]+"回来，领了 "+wage(worker.job)+" 文。"
        phase==0->if(prices[2]==0)"今早船上不招人啦。" else "桥头挂出工牌了，去瞧瞧！"
        phase==1&&idle!=null->idle.name+"没接着活，明早再来碰运气。"
        milled->"听，磨坊的石磨转起来了。"
        else->"桥头散了，各家忙去了。"
    }
}

@Composable private fun Mark(id:Int,size:Int)=Image(painterResource(id),null,Modifier.size(size.dp))
@Composable internal fun Slip(label:String,on:Boolean=false,action:()->Unit){
    Box(Modifier.background(if(on)seal else paper,RoundedCornerShape(4.dp)).clickable(onClick=action)
        .height(40.dp).padding(horizontal=12.dp),contentAlignment=Alignment.Center){
        GameText(label,TofuType.Brush,if(on)paper else ink,fontSize=if(label.length>8)16.sp else 19.sp)
    }
}

@Composable private fun OrderPanel(f:Households,d:Orders,stamp:String,send:(String)->Unit){
    var selected by remember{mutableIntStateOf(0)}
    val now=d.seconds(f)
    val signed=d.item>=0
    val accepting=!signed&&now<95
    val i=if(signed)d.item else selected
    val travel=if(d.fast){if(i==0)7 else 11}else if(i==0)15 else 23
    val quote=d.quote(f,i)
    val r=requireNotNull(f.river)
    val bonus=(if(r.works.branch[0]==1)4 else 0)+r.journey.run{if(plan==1&&active(f.day)&&paidDay!=f.day)5 else 0}
    val gross=if(signed)d.gross else quote.price*quote.qty
    val cost=if(signed)d.cost else quote.cost
    val offer=(accepting||d.loading)&&d.paid==0
    val spend=if(d.buy&&offer)cost else d.paid
    var detail by remember{mutableStateOf(false)}
    val planning=accepting||d.packing
    val forecasts by produceState(emptyList<String>(),stamp){
        value=emptyList()
        if(planning){
            val snapshot=r.encode()
            value=withContext(Dispatchers.Default){
                (0..1).map{if(accepting||it==i)River.forecast(snapshot,it) else ""}
            }
        }
    }
    Column(Modifier.wrapContentSize(Alignment.Center).background(paper,RoundedCornerShape(8.dp)).padding(7.dp),
        horizontalAlignment=Alignment.CenterHorizontally,verticalArrangement=Arrangement.spacedBy(3.dp)){
        GameText("河湾商帖 · 第"+f.day+"日　"+(if(accepting)"每日一单 · 余 "+kotlin.math.ceil(95-now).toInt()+" 秒收帖" else "翻帖停钟"),role=TofuType.Ledger,color=ink,fontSize=16.sp)
        if(detail){
            GameText("公账 "+f.till+" 文 · 晚饭 "+f.meals+" 份 · 豆 "+f.beans+" 担",role=TofuType.Ledger,color=ink,fontSize=15.sp)
            if(r.works.ready(2))GameText("临河仓 · 热浆 "+r.works.stock[0]+" 份 · 豆腐 "+r.works.stock[1]+" 份",role=TofuType.Ledger,color=ink,fontSize=15.sp)
            if(accepting||d.open){
                GameText(d.items[i]+"货款 "+gross+" 文 · 船钱 "+d.fee+" 文 · 船程 "+travel+" 秒",role=TofuType.Ledger,color=ink,fontSize=15.sp)
                if(spend>0||bonus>0)GameText((if(d.paid>0)"已代买" else if(spend>0)"若代买" else "补货费")+" "+spend+" 文 · 准时添赏 "+bonus+" 文",role=TofuType.Ledger,color=ink,fontSize=15.sp)
                GameText("准时收 "+(gross-d.fee-spend+bonus)+" 文 · 迟到收 "+(maxOf(0,gross/2-d.fee)-spend)+" 文",role=TofuType.Ledger,color=seal,fontSize=16.sp)
                if(planning)GameText("再过 "+kotlin.math.ceil(136-now).toInt()+" 秒没发船，货就留下吃饭",role=TofuType.Ledger,color=ink,fontSize=15.sp)
                if(accepting)GameText((if(quote.busy)"赶集多订一份 " else "")+(if(quote.supply>0)"在做的货多，客商压了价" else "签下锁价"),role=TofuType.Ledger,color=ink,fontSize=15.sp)
            }
            GameText("历次订单实收 "+d.earnings+" 文",role=TofuType.Ledger,color=ink,fontSize=15.sp)
            Slip("返回商帖"){detail=false}
            return@Column
        }
        if(accepting)Row(horizontalArrangement=Arrangement.spacedBy(5.dp)){
            for(j in 0..1){
                val q=d.quote(f,j)
                Column(horizontalAlignment=Alignment.CenterHorizontally){
                    Slip((if(j==0)"桃娘 · 热浆 " else "孤山 · 豆腐 ")+q.qty+"份 "+q.qty*q.price+"文",i==j){selected=j}
                    GameText((forecasts.getOrNull(j)?.substringBefore(" · ")?:"盘算中")+" · 限 "+kotlin.math.ceil((if(j==0)114 else 132)-now).toInt()+" 秒",role=TofuType.Ledger,color=ink,fontSize=14.sp)
                }
            }
        }else if(signed)GameText(d.buyer+" · "+d.goods+" "+d.qty+"份　"+(if(d.loading)"还缺 "+(d.qty-d.held)+" 份" else d.label),role=TofuType.Ledger,color=ink,fontSize=16.sp)
        if(planning){
            Row(horizontalArrangement=Arrangement.spacedBy(4.dp)){
                Slip(if(d.reserve)"先顾街坊 ⇄" else "先赶订单 ⇄"){send("留饭")}
                Slip(if(d.fast)"快船 4文 ⇄" else "顺船 1文 ⇄"){send("改船")}
                if(offer)Slip("代买 "+cost+"文",d.buy){send("托买")}
            }
            GameText((if(d.reserve)"晚饭留足再装货" else "先装货，再备晚饭")+" · "+(if(d.fast)"货齐即走" else "搭南埠回船"),role=TofuType.Ledger,color=ink,fontSize=15.sp)
            if(offer)GameText(if(d.buy)"缺货代买一份，误船不退款" else "可请船夫在缺货时补买一份",role=TofuType.Ledger,color=ink,fontSize=14.sp)
            GameText("若不搭手　"+(forecasts.getOrNull(i)?:"正在盘算…"),role=TofuType.Ledger,color=seal,fontSize=16.sp)
        }else GameText(d.result.ifEmpty{if(d.open)"船已离岸，约 "+kotlin.math.ceil(d.arrive-now).toInt()+" 秒到 · "+(if(d.arrive>d.due)"会迟到" else "来得及") else "今日商帖已收，明早再来。"},role=TofuType.Ledger,color=seal,fontSize=16.sp)
        Row(horizontalArrangement=Arrangement.spacedBy(4.dp)){
            Slip("细看账目"){detail=true}
            if(accepting)Slip("接下"+d.items[i]+"单",true){send(if(i==0)"浆单" else "腐单")}
            Slip("合上"){send("收起")}
        }
    }
}

@Composable internal fun FolkPanel(f:Households,selected:Int,book:Boolean,frozen:Boolean,speed:Int,stamp:String,tray:String,handHint:String,send:(String)->Unit){
    var page by remember(f,book){mutableStateOf(if(tray=="立业")4 else selected)}
    var sheet by remember(f,book,page){mutableIntStateOf(0)}
    var confirm by remember(f,book,page){mutableStateOf(false)}
    if(!book&&tray in listOf("上供","小传","心事","闲谈")&&selected in 0..3){
        val r=requireNotNull(f.river)
        val s=r.shrine
        val i=selected
        val g=s.pending.takeIf{tray=="上供"}?:-1
        val bio=s.lives[i]
        val rank=s.rank(f,i)
        val today=s.talks[i]==f.day
        Column(Modifier.fillMaxSize(),horizontalAlignment=Alignment.CenterHorizontally,verticalArrangement=Arrangement.Bottom){
            Column(Modifier.background(paper,RoundedCornerShape(6.dp)).padding(8.dp),horizontalAlignment=Alignment.CenterHorizontally){
                Row(verticalAlignment=Alignment.CenterVertically){
                    Mark(faces[i],38)
                    GameText(" "+bio[0]+" · "+bio[1]+"   "+s.label(f,i),TofuType.Brush,color=dyes[i],fontSize=19.sp)
                }
                val text=when{
                    g>=0->"第"+s.days[g]+"日 · 送来"+s.names[g]+"\n「"+s.words(i,s.lineId[g])+"」"
                    tray=="心事"->bio.slice(3 until 3+rank).joinToString("\n")
                    tray=="闲谈"->"「"+s.words(i,s.heard[i])+"」\n今日已聊过，明日再来。"
                    else->r.story.wish(i)+"\n"+bio[2]+(if(s.mealsFor[i]==f.day)"\n你留的晚饭，"+(if(f.phase<6)"已经备好了。" else "吃过了。") else if(rank<2)"\n成为知己后，会收到专属谢礼。" else "")
                }
                GameText(text,color=ink,fontSize=16.sp)
                Row(horizontalArrangement=Arrangement.spacedBy(4.dp)){
                    if(g>=0)Slip("听听近况"){send("听听近况")}
                    else if(tray=="小传"){
                        Slip(if(today)"今日闲话" else "聊聊 +1",true){send("聊聊")}
                        if(rank>0)Slip("心事"){send("心事")}
                        if(s.canFeed(f,i))Slip("留饭 · 1香"){send("留饭")}
                    }else Slip("小传"){send("小传")}
                    Slip(if(g>=0)"收下心意" else "回河湾"){send("告别")}
                }
            }
        }
        return
    }
    if(!book&&tray=="看铺"&&selected in 0..3){
        Row(Modifier.wrapContentSize(Alignment.Center).background(paper,RoundedCornerShape(8.dp)).padding(6.dp)){
            val family=requireNotNull(f.river).life
            GameText(family.words(f.people[selected],f),color=ink,fontSize=16.sp)
            if(family.canJoin(f,selected))Slip("合卖",true){send("合卖")}
            if(family.canTeach(f,selected))Slip("陪练",true){send("陪练")}
            Slip("全街"){send("全街")}
        }
        return
    }
    if(!book&&tray=="巡看"){
        val w=requireNotNull(f.river).works
        Row(Modifier.wrapContentSize(Alignment.Center).background(paper,RoundedCornerShape(8.dp)).padding(6.dp),
            verticalAlignment=Alignment.CenterVertically,horizontalArrangement=Arrangement.spacedBy(6.dp)){
            GameText(w.story(requireNotNull(f.river),w.selected).ifEmpty{"累计 · "+w.report(w.selected)},color=ink,fontSize=16.sp)
            Slip("回营造"){send("营造")}
        }
        return
    }
    if(!book&&tray=="今日"){
        val r=requireNotNull(f.river)
        val card=r.today()
        val j=r.journey
        Column(Modifier.wrapContentSize(Alignment.Center).background(paper,RoundedCornerShape(8.dp)).padding(10.dp),
            horizontalAlignment=Alignment.CenterHorizontally,verticalArrangement=Arrangement.spacedBy(4.dp)){
            GameText((if(f.river?.story?.guided==true&&f.day==1)"第一章 · " else "第 ${f.day} 日 · ")+card.title,TofuType.Brush,color=seal,fontSize=23.sp)
            GameText(card.line,color=ink,fontSize=17.sp)
            GameText(card.effect,color=ink,fontSize=16.sp)
            GameText(r.horizon(),color=ink,fontSize=15.sp)
            if(j.notes.isNotEmpty())GameText("今日   "+j.notes.lineSequence().first(),color=seal,fontSize=15.sp)
            if(j.yesterday.isNotEmpty())GameText("昨日   "+j.yesterday.lineSequence().first(),color=ink,fontSize=15.sp)
            Row(horizontalArrangement=Arrangement.spacedBy(8.dp)){
                Slip("收起"){send("收起")}
                Slip(card.label,true){send("今日去")}
            }
        }
        return
    }
    if(!book&&tray=="河湾志"){
        val r=requireNotNull(f.river)
        val j=r.journey
        val marks=j.marks(r)
        val budget=r.works.budget(f)
        Column(Modifier.wrapContentSize(Alignment.Center).background(paper,RoundedCornerShape(8.dp)).padding(9.dp),
            horizontalAlignment=Alignment.CenterHorizontally,verticalArrangement=Arrangement.spacedBy(3.dp)){
            val done=marks.count{it.isNotEmpty()}
            GameText("河湾志 · 从渡口到市镇    $done / 3",color=seal,fontSize=19.sp)
            if(done<3){
                val hint=when{
                    f.available(0)->"掌心托住河面，帮脚夫赶早"
                    f.available(1)->"捏住磨柄推磨，请街坊吃饭"
                    f.available(2)->"托起船头货篓，添一份粮"
                    else->"等下一班活，或先接订单"
                }
                val todo=listOf(hint,when{r.deal.open->"备好货，赶在约定前送到";r.deal.seconds(f)>=95||r.deal.result.isNotEmpty()->"明早接一单，按时送到";else->"接一单，备齐货后准时送到"},"选一处工地，亲手落建三次")
                for(i in 0..2)GameText(if(marks[i].isEmpty())"○  "+todo[i] else "✓  "+marks[i],color=if(marks[i].isEmpty())ink else seal,fontSize=16.sp)
                Row{
                    Slip("去帮忙"){send("去帮忙")}
                    Slip("订单"){send("订单")}
                    Slip("营造"){send("营造")}
                    Slip("收起"){send("收起")}
                }
            }else{
                GameText(j.status(f.day)+" · 可拨 "+budget+"文",role=TofuType.Ledger,color=ink,fontSize=16.sp)
                GameText(j.report(0)+"   "+j.report(1),role=TofuType.Ledger,color=ink,fontSize=15.sp)
                GameText("历次船赏 "+j.trade*5+"文 · 饭贴 "+j.care*4+"文",role=TofuType.Ledger,color=ink,fontSize=15.sp)
                if(j.last.isNotEmpty())GameText(j.last,role=TofuType.Ledger,color=seal,fontSize=15.sp)
                if(j.plan==0||f.day>=j.start+4){
                    GameText("各费12文，明起四日择一 · "+if(budget<12)"还缺 "+(12-budget)+"文" else "选定后不可改",role=TofuType.Ledger,color=ink,fontSize=15.sp)
                    GameText("船行每准时一单加5文 · 街坊会每日给最穷者4文",role=TofuType.Ledger,color=ink,fontSize=15.sp)
                    GameText("两次招工 · 四次后收货钱或补饭钱",role=TofuType.Ledger,color=seal,fontSize=15.sp)
                    Row{
                        if(budget>=12)for(name in listOf("快船行","街坊会"))Slip(name){send(name)}
                        Slip("收起"){send("收起")}
                    }
                }else{
                    GameText(if(j.plan==1)"按时送单，每单加5文" else "每日饭前补4文 · 四次后补饭或送2文",role=TofuType.Ledger,color=ink,fontSize=16.sp)
                    Row{Slip("订单"){send("订单")};Slip("收起"){send("收起")}}
                }
            }
        }
        return
    }
    if(!book&&tray=="营造"){
        val w=requireNotNull(f.river).works
        val i=w.selected
        val n=w.stages[i]
        val budget=w.budget(f)
        Column(Modifier.wrapContentSize(Alignment.Center).background(paper,RoundedCornerShape(8.dp)).padding(7.dp),
            horizontalAlignment=Alignment.CenterHorizontally,verticalArrangement=Arrangement.spacedBy(3.dp)){
            Row(horizontalArrangement=Arrangement.spacedBy(4.dp)){
                for(j in 0..2)Slip(w.names[j],i==j){send(w.names[j])}
                Slip("收起"){send("收起")}
            }
            if(n==3&&w.choice>0&&w.trial){
                val path=i*2+w.choice-1
                GameText("试摆 · "+w.paths[path]+"　"+w.effects[path],role=TofuType.Ledger,color=ink,fontSize=15.sp)
                GameText(w.need(f,i).ifEmpty{"把木料送到原址确认 · "+w.upgrade[i]+" 文、木 3 根"},role=TofuType.Ledger,color=seal,fontSize=15.sp)
                Row{
                    Slip("暂且不建"){send("返回营造")}
                    Slip("比较两式"){send(if(w.choice==1)"改一" else "改二")}
                }
                return@Column
            }
            if(n==3&&w.choice!=0){
                val need=w.need(f,i)
                GameText("可用 $budget 文 · 木 "+w.timber+" 根　改建需 "+w.upgrade[i]+" 文、木 3 根",role=TofuType.Ledger,color=ink,fontSize=15.sp)
                for(b in 1..2){
                    val nPath=i*2+b-1
                    Row(verticalAlignment=Alignment.CenterVertically){
                        Slip((if(w.branch[i]==b)"现有 " else "")+w.paths[nPath],w.choice==b){
                            send(if(b==1)"改一" else "改二")
                        }
                        Column{
                            GameText(w.effects[nPath],role=TofuType.Ledger,color=ink,fontSize=14.sp)
                            GameText(w.estimate(nPath),role=TofuType.Ledger,color=ink,fontSize=14.sp)
                        }
                    }
                }
                GameText(if(w.choice>0)w.advice(f,i*2+w.choice-1) else "点选试摆，确认前不花钱",role=TofuType.Ledger,color=ink,fontSize=15.sp)
                GameText(need.ifEmpty{(if(w.branch[i]>0)"替换旧式，重新记账。" else "")+"木匠四日后再接活。"},role=TofuType.Ledger,color=seal,fontSize=14.sp)
                Row{
                    Slip("暂且不建"){send("返回营造")}
                    if(need==""&&w.choice>0&&w.choice!=w.branch[i])Slip("就建"+w.paths[i*2+w.choice-1],true){send("改定")}
                }
                return@Column
            }
            val justBuilt=n==3&&w.branch[i]>0&&f.time<f.until&&f.notice.startsWith(w.names[i]+"改作")
            GameText(when{
                justBuilt->w.paths[i*2+w.branch[i]-1]+"落成 · 可用 "+budget+" 文，余木 "+w.timber+" 根"
                n==3->"累计 · "+w.report(i)
                else->w.benefits[i]
            },color=if(justBuilt)seal else ink,fontSize=16.sp)
            Row(verticalAlignment=Alignment.CenterVertically,horizontalArrangement=Arrangement.spacedBy(6.dp)){
                val info=when{
                    n==3&&i==2->"热浆 "+w.stock[0]+" · 豆腐 "+w.stock[1]
                    n==3->if(w.branch[i]==0)"已落成" else w.paths[i*2+w.branch[i]-1]
                    n==0->"可用 $budget 文 · 造价 "+w.costs[i]+" 文"
                    else->"已付清 · $n / 3"
                }
                GameText(info,color=ink,fontSize=16.sp)
                if(n==3)Slip("改建"){send("改建")}
                if(n==3)Slip("看看这里",true){send("巡看")}
                if(n==3&&i==2)Slip(if(w.stocking)"改卖余货" else "改存余货"){send("仓规")}
                else if(n==0&&budget<w.costs[i])GameText("还差 "+(w.costs[i]-budget)+" 文",color=seal)
                else if(n<3)Slip("送木料 · "+w.steps[i][n],true){send("落建")}
            }
        }
        return
    }
    if(!book&&tray=="订单"){
        OrderPanel(f,requireNotNull(f.river).deal,stamp,send)
        return
    }
    val id=if(book)page else selected
    val p=f.people.getOrNull(id)
    val st=requireNotNull(f.river).story
    val stage=st.stage(f)
    val story=if(p!=null&&st.meet==id+1&&f.time-st.at<1.4&&st.visits[id]>=2&&f.day>1)p.name+"「你又来啦！」" else st.line(f).ifEmpty{
        val past=requireNotNull(f.river).journey.yesterday
        if(p==null&&f.day>1&&f.time>=5.5&&f.time<6.5)"今日 · "+requireNotNull(f.river).today().title+"　点「今日」看看"
        else if(p==null&&f.time<1&&past.isNotEmpty())"昨日 · "+past.lineSequence().first() else ""
    }
    val a=requireNotNull(f.river).life
    val clock=(if(a.enabled)"春夏秋冬"[a.season(f.day)]+" · " else "")+"第 "+f.day+" 日 · "+when{f.time<4->"抢活";f.time<21->"做工";f.time<25->"归家";f.time<28->"晚饭";else->"入夜"}
    val earning=f.payee()
    val chat=f.exchange()
    val gratitude=f.people.mapNotNull{f.gratitude(it)}.maxByOrNull{it.start}
    val jobs=f.river?.neighbors
    val line=when{
        selected==2&&jobs!=null&&jobs.cook>=0&&f.time>=19.6&&f.time<22->Exchange(2,-1,"让一让，刚出笼的，还烫呢！",19.6,22.0)
        selected==1&&jobs!=null&&jobs.sewing>0&&f.time>=22&&f.time<23.6->Exchange(1,-1,"这趟手艺钱，挣了 "+jobs.sewing+" 文。",22.0,23.6)
        else->gratitude?:chat
    }
    val fulfilled=f.people.firstOrNull{it.bought.isNotEmpty()&&f.time<29.8}
    if(!book){
        Column(Modifier.fillMaxSize(),horizontalAlignment=Alignment.CenterHorizontally,
            verticalArrangement=Arrangement.spacedBy(5.dp,Alignment.Bottom)){
            if(tray.isEmpty()&&handHint.isNotEmpty()&&(f.time>=f.until||handHint.endsWith("%")))
                GameText(handHint,color=paper,fontSize=16.sp,modifier=Modifier.background(ink).padding(7.dp))
            else if(tray.isEmpty()&&story.isNotEmpty())GameText(story,color=ink,fontSize=16.sp,modifier=Modifier.background(paper).padding(7.dp))
            else if(stage==0&&f.time<2.7)Unit
            else if(tray.isEmpty()&&line!=null&&(line.start>=18||line.listener<0||gratitude!=null||f.time>=f.until||f.time>=24||f.lastGuest>=0&&f.phase==0)){
                Row(Modifier.background(paper,RoundedCornerShape(4.dp)).padding(5.dp),verticalAlignment=Alignment.CenterVertically){
                    Mark(faces[line.speaker],30)
                    GameText(" "+f.people[line.speaker].name+"「"+line.words+"」",color=dyes[line.speaker],fontSize=16.sp)
                }
            }
            else if(tray.isEmpty()&&f.time<f.until)
                GameText(f.notice,color=ink,fontSize=16.sp,modifier=Modifier.background(paper).padding(7.dp))
            else if(tray.isEmpty()&&f.phase==1&&f.prices[2]==0&&f.lastGuest>=0&&f.time<6.5)
                GameText("饭摊存粮够了，今早船家歇招。",color=ink,fontSize=16.sp,modifier=Modifier.background(paper).padding(7.dp))
            else if(tray.isEmpty()&&earning!=null&&(selected<0||p===earning)){
                Row(Modifier.background(paper).padding(5.dp),verticalAlignment=Alignment.CenterVertically){
                    Mark(faces[earning.id],27)
                    GameText(" "+earning.name+" · "+trades[earning.job]+"  ",color=ink,fontSize=16.sp)
                    Mark(R.drawable.folk_coin,21)
                    GameText(" +"+f.wage(earning.job)+" 文 ",color=seal,fontSize=16.sp)
                }
            }
            else if(tray.isEmpty()&&fulfilled!=null){
                GameText(f.tale(null),color=paper,fontSize=16.sp,modifier=Modifier.background(ink).padding(7.dp))
            }
            else if(stage==5&&tray.isEmpty()&&!frozen&&selected<0){
                val hint=f.river?.let{if(it.journey.help.isEmpty()||f.time<4||f.time<f.until+1.2)it.journey.cue(it) else ""}.orEmpty()
                if(hint.isNotEmpty())GameText(hint,color=paper,fontSize=16.sp,modifier=Modifier.background(ink).padding(6.dp))
            }
            if(tray.isEmpty()&&!frozen){
                val shrine=requireNotNull(f.river).shrine
                val gate=shrine.request(f)?.j?:-1
                if(gate>=0){
                    val label=listOf("托掌搭桥","手推石磨","托起货篓")[gate]
                    Row(horizontalArrangement=Arrangement.spacedBy(5.dp)){
                        Slip(label+(if(shrine.incense<9)" · 得香" else ""),true){send(label)}
                        if(shrine.incense>=2)Slip(listOf("唤虹桥","引水磨","借东风")[gate]+" · 耗2香 · 现有"+shrine.incense){send("借香火")}
                    }
                }else if(shrine.cooking(f))
                    Slip("去煮豆浆",true){send("去煮豆浆")}
            }
            if(tray=="人物"){
                if(p==null)GameText("用食指轻点街坊，或选下方头像",color=paper,fontSize=16.sp,modifier=Modifier.background(ink).padding(8.dp))
                else if(stage>=1)LifeNote(f,p)
                Faces(f,id){send(if(it.id==selected)"全街" else it.name)}
            }else if(tray=="更多"){
                if(stage>=3)GameText(if(stage>=4)"商帖放朱印签单 · 木料送到工地" else "捏起商帖放到朱印上签单",color=paper,fontSize=15.sp,modifier=Modifier.background(ink).padding(5.dp))
                Row(horizontalArrangement=Arrangement.spacedBy(4.dp)){
                    if(stage>=4)Slip("营造"){send("营造")}
                    if(stage>=2)Slip("逛街"){send("逛街")}
                    if(stage>=3)Slip(f.river?.deal?.label?:"订单"){send("订单")}
                    for((j,label) in listOf("托掌搭桥","手推石磨","托起货篓").withIndex())
                        if(!frozen&&f.available(j)&&f.river?.story?.gate(f)==-1)Slip(label,true){send(label)}
                }
                GameText(clock+" · "+f.sky+"  ·  "+f.tale(null),color=paper,fontSize=16.sp,modifier=Modifier.background(ink).padding(8.dp))
                Row(horizontalArrangement=Arrangement.spacedBy(5.dp)){
                    Slip(if(f.sound)"静音" else "开声"){send("声音")}
                    Slip("$speed×"){send("倍速")}
                    Slip(if(frozen)"继续" else "暂停"){send("暂停")}
                    if(stage>=4)Slip(if(f.phase==0&&f.rush&&f.prices[1]==9)"赶工中" else if(f.rush)"明早赶工" else if(f.prices[1]==9)"明早照常" else "磨坊赶工",f.rush){send("磨坊赶工")}
                    if(stage==5)Slip("立业"){send("立业")}
                    if(stage>=2)Slip("进磨坊"){send("进磨坊")}
                    Slip("回西湖"){send("回西湖")}
                }
            }
            Row(Modifier.background(ink,RoundedCornerShape(6.dp)).padding(4.dp),
                horizontalArrangement=Arrangement.spacedBy(4.dp),verticalAlignment=Alignment.CenterVertically){
                if(tray.isEmpty()&&p==null)Slip(if(f.river?.deal?.loading==true)"今日·备货" else "今日",true){send("今日")}
                if(tray=="更多"&&(f.river?.shrine?.lastGift?:-1)>=0)Slip("小院"){send("小院")}
                if(stage<5&&tray=="更多")Slip("自由游玩"){send("自由游玩")}
                if(stage==5&&tray=="更多")Slip("河湾志"){send("河湾志")}
                if(p!=null){Slip("全街"){send("全街")};Slip("小传",true){send("小传")}}
                if(p==null&&f.river?.townLife?.let{it.invite>=0||it.leaving>=0||it.pending>=0}==true&&tray.isEmpty())
                    Slip("街坊来信",true){send("街坊")}
                else if(p==null&&tray=="更多")Slip("花名册"){send("开册")}
                if(stage>=1)Slip(if(tray=="人物")"收起" else p?.name?:"跟看",tray=="人物"||p!=null){send("人物")}
                if(stage>=3&&f.river?.deal?.open==true&&tray!="更多")Slip(f.river?.deal?.label?:"订单"){send("订单")}
                if(stage>=2&&tray=="更多")Slip("账簿"){send("账簿")}
                if(frozen&&tray.isEmpty())Slip("继续",true){send("继续")}
                Slip(if(tray=="更多")"收起" else "更多",tray=="更多"){send("更多")}
            }
        }
        return
    }
    Column(Modifier.wrapContentSize(Alignment.Center),horizontalAlignment=Alignment.CenterHorizontally,verticalArrangement=Arrangement.spacedBy(4.dp)){
        Row(verticalAlignment=Alignment.CenterVertically,horizontalArrangement=Arrangement.spacedBy(5.dp)){
            GameText("账",role=TofuType.Ledger,color=paper,fontSize=18.sp,
                modifier=Modifier.background(seal).padding(2.dp).border(1.dp,paper).padding(5.dp))
            GameText(" 河湾账簿 · 第 "+f.day+" 日 ",fontSize=16.sp,role=TofuType.Ledger,color=paper,modifier=Modifier.background(ink).padding(7.dp))
            Slip("合账",true){send("合账")}
            Slip(if(confirm)"清档重开" else "重新开市"){if(confirm)send("重新开市") else confirm=true}
            Slip("退出"){send("退出")}
            Slip("回西湖"){send("回西湖")}
        }
        Row(horizontalArrangement=Arrangement.spacedBy(4.dp),verticalAlignment=Alignment.CenterVertically){
            Slip("全镇",id==-1){page=-1}
            if(stage==5)Slip("立业",id==4){page=4}
            Faces(f,id){page=it.id}
        }
        if(id==4){
            var j by remember(f,book,id){mutableIntStateOf(a.route(f))}
            if(!a.enabled){
                GameText("四户攒家钱，六文开铺收徒。开启后随存档持续经营。",role=TofuType.Ledger,color=ink,fontSize=16.sp,modifier=Modifier.background(paper).padding(5.dp))
                Slip("开启立业",true){send("开启立业")}
            }else{
                val r=routes.first{it.opens==j+1}
                GameText(a.title+" · "+(4+a.size)+" 人 · "+a.event(f.day)+"\n"+a.line(f.day,j)+" · "+r.price+"\n"+
                    (a.news.getOrNull(sheet)?:"点人名看家账，三回接客出师。"),color=ink,fontSize=15.sp,modifier=Modifier.background(paper).padding(4.dp))
                Row(horizontalArrangement=Arrangement.spacedBy(4.dp)){
                    Slip("上区"){j=(j+7)%8}
                    Slip("下区"){j=(j+1)%8}
                    if(f.phase<7&&j<f.day)Slip(if(j==a.route(f))"今夜走此路" else "改走"+a.districts[j],j==a.route(f)){send("行商"+j)}
                    if(a.news.size>1)Slip("小记"){sheet=(sheet+1)%a.news.size}
                    Slip("镇账"){page=-1}
                }
            }
            return
        }
        val lines=(if(p!=null&&a.enabled)a.profile(p) else emptyList())+(if(p==null)listOf(
            "三铺 "+f.till+" 文   四家 "+f.people.sumOf{it.cash}+" 文   存豆 "+f.beans+" 担   饭 "+f.meals+" 份",
            trades.indices.joinToString("   "){trades[it]+if(f.prices[it]==0)"停招" else " "+f.prices[it]+" 文 · "+(f.orders[it]?.name?:"招人中")},
            f.people.joinToString("   "){it.name+" "+it.cash+" 文"}
        )+listOfNotNull(f.river?.neighbors?.summary(),f.river?.neighbors?.let{"长根捎布 "+it.voyages+" 趟"},f.river?.works?.summary(),f.river?.summary(),f.river?.let{"街市累计入账 "+it.receipts+" 文"},f.river?.let{"东街已售 "+it.works.retail+" 份 · 前三份后每份 "+(if(it.works.branch[2]==1)2 else 1)+" 文"})+listOfNotNull(f.river?.deal?.let{"订单累计实收 "+it.earnings+" 文"},f.river?.deal?.last?.takeIf{it.isNotEmpty()})+f.river?.works?.let{w->(0..2).filter{w.ready(it)}.map{"累计 · "+w.report(it)}}.orEmpty()+f.river?.works?.let{w->(0..2).filter{w.branch[it]!=0}.map{w.account(it)}}.orEmpty()+f.manifest()+f.shops()+f.contests+f.notes else listOf(
            p.name+"   现钱 "+p.cash+" 文   晚饭 "+p.food+" 文   欠账 "+p.debt+" 文   "+(if(p.bought!="")"下回" else "")+p.goal+" "+p.cost+" 文",
            p.reason,
            (if(f.guest===p)"今晚磨坊请饭，" else if(f.phase<6)"预留饭钱后，" else "")+f.wish(p),
            trades.indices.joinToString("  "){trades[it]+" "+p.wins[it]+" 次"}+"  未领长工牌 "+p.idle+" 次"
        )+st.history(p.id)+(0..1).mapNotNull{y->
            val j=requireNotNull(f.river).journey
            val n=j.shifts[4*y+p.id]
            if(n==0)null else j.place(y)+" · "+j.title(y,p.id)+" · $n 班 · "+if(n>=3)"每班 3 文" else "再做 "+(3-n)+" 班涨到 3 文"
        }+listOfNotNull(f.river?.works?.supperDays?.get(p.id)?.takeIf{it!=0}?.let{
            "第 "+kotlin.math.abs(it)+" 日 · 吃上了临河仓留的"+if(it>0)"热浆" else "豆腐"
        })+p.history.chunked(2).map{it.joinToString("   ")}
        )+f.village?.lines(f,id).orEmpty()
        val chunks=lines.chunked(4)
        Row(Modifier.background(paper).padding(6.dp),verticalAlignment=Alignment.CenterVertically){
            Mark(R.drawable.folk_coin,27)
            GameText(chunks[sheet].joinToString("\n"),fontSize=16.sp,role=TofuType.Ledger,color=ink,modifier=Modifier.padding(horizontal=8.dp))
            if(sheet==0&&p!=null&&a.enabled&&a.opened[p.id]>0)Slip("看铺"){send("看铺"+p.id)}
            if(sheet==0&&p!=null&&a.enabled&&a.opened[p.id]==0)Slip(if(a.keep[p.id]>0)"改六文开" else "留四文再开"){send("留钱"+p.id)}
            if(chunks.size>1)Slip("翻页 "+(sheet+1)+"/"+chunks.size,true){sheet=(sheet+1)%chunks.size}
        }
    }
}

@Composable private fun Faces(f:Households,id:Int,choose:(Neighbor)->Unit){
    Row(horizontalArrangement=Arrangement.spacedBy(4.dp)){
        for(n in f.people){
            val j=n.id
            Row(Modifier.background(if(j==id)dyes[j] else paper,RoundedCornerShape(4.dp))
                .clickable{choose(n)}.padding(4.dp),verticalAlignment=Alignment.CenterVertically){
                Mark(faces[j],36)
                GameText(" "+n.name+" ",color=if(j==id)paper else dyes[j],fontSize=16.sp)
                Mark(goals[j],23)
            }
        }
    }
}

@Composable private fun LifeNote(f:Households,p:Neighbor){
    val color=dyes[p.id]
    val progress=if(p.bought!="")1f else (1f-f.gap(p).toFloat()/p.cost).coerceIn(0f,1f)
    val events=buildList{
        if(p.want>=0)add("想"+trades[p.want])
        val y=f.river?.journey?.hands?.indexOf(p.id+1)?:-1
        if(f.phase>0)add(if(y>=0)f.activity(p) else if(p.job<0)"未领长工牌" else if(p.want!=p.job)"改接"+trades[p.job] else "领了工牌")
        if(p.paid)add("领到 "+f.wage(p.job)+" 文")
        if(p.ate)add(if(f.guest===p)"磨坊请饭" else if(p.debt>0)"赊饭" else "吃过晚饭")
    }
    Column(Modifier.background(paper,RoundedCornerShape(5.dp)).padding(9.dp),
        verticalArrangement=Arrangement.spacedBy(5.dp)){
        Row(verticalAlignment=Alignment.CenterVertically){
            Mark(goals[p.id],26)
            GameText(" "+f.wish(p)+"  ",fontSize=16.sp,color=color)
            Box(Modifier.width(110.dp).height(6.dp).background(Color(0xffddc79e))){
                Box(Modifier.fillMaxWidth(progress).height(6.dp).background(color))
            }
        }
        GameText(requireNotNull(f.river).story.wish(p.id),fontSize=16.sp,color=ink)
        GameText(p.name+"「"+(f.gratitude(p)?.words?:f.exchange()?.takeIf{it.speaker==p.id}?.words?:f.tale(p))+"」",fontSize=16.sp,color=ink)
        if(events.isNotEmpty())GameText(events.joinToString(" → "),fontSize=14.sp,role=TofuType.Ledger,color=color)
    }
}
