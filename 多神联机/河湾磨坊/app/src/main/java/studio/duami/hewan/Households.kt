package studio.duami.hewan

import kotlin.math.*

// Keep the original 32 simulation units for event order. A real day lasts 180 seconds.
// The camera and animation never issue work orders or pay wages.
internal val trades=listOf("送豆","帮磨","卸船")
internal class Neighbor(
    val id:Int,val name:String,val first:String,val next:String,var cost:Int,
    var cash:Int,val food:Int,val skill:List<Int>
){
    var goal=first
    var got=0
    var days=0
    var last=-1
    var miss=0
    var debt=0
    var bonus=0
    var open=cash
    var job=-1
    var want=-1
    var paid=false
    var ate=false
    var bought=""
    var reason=""
    var idle=0
    var meals=0
    val wins=IntArray(3)
    val history=mutableListOf<String>()
}

internal class Households(val village:Village?=null){
    val people=listOf(
        Neighbor(0,"长根","修船","换橹",30,22,4,listOf(2,0,2)),
        Neighbor(1,"阿绫","买织梭","添丝线",16,14,4,listOf(0,3,0)),
        Neighbor(2,"石头","买草鞋","补鞋底",10,3,3,listOf(3,0,1)),
        Neighbor(3,"桂婆","置药炉","添炭火",14,8,3,listOf(0,2,1))
    )
    var river:River?=null
    var route=-1
    var sound=true
    val dark get()=time>=23
    val rain get()=day%3==2&&time in 4.0..21.0
    val mist get()=time<3||day%3==0&&time<9
    val sky get()=when{dark->"灯下";rain->"细雨";mist->"晨雾";time>=20->"日暮";else->"晴"}
    fun seconds(real:Float,rate:Int)=real*rate*32.0/180
    var day=1
    var time=0.0
    var till=80
    var beans=1
    var meals=3
    var rush=false
    var head=""
    var phase=0
    var served=0
    var milled=false
    val contests=mutableListOf<String>()
    val prices=IntArray(3)
    val orders=arrayOfNulls<Neighbor>(3)
    private val times=doubleArrayOf(4.0,8.0,14.0,16.0,18.0,25.0,28.0,32.0)
    val help=FloatArray(3)
    val assistedAt=DoubleArray(3)
    var lastGuest=-1
    var lastCook=-1
    var guest:Neighbor?=null
    var tips=0
    var notice=""
    var until=0.0
    internal var boatRest=false
    val notes=mutableListOf<String>()
    fun say(text:String){
        notice=text;until=time+2.8
        notes.add(0,"第 $day 日 · $text")
        if(notes.size>12)notes.removeAt(12)
    }
    fun available(j:Int)=prices[j]>0&&help[j]<1f&&when(j){
        0->time<(if(river?.story?.first(this)==true)9.0 else 6.5)
        1->time>=8&&time<16
        else->time>=10&&time<14
    }
    fun assist(j:Int,step:Float=1f,manual:Boolean=true):Boolean{
        if(!available(j)||step<=0f)return false
        val waiting=river?.story?.gate(this)?:-1
        if(manual&&waiting>=0&&waiting!=j)return false
        help[j]=min(1f,help[j]+step)
        if(help[j]<1)return false
        assistedAt[j]=time
        if(j==2)river?.g?.harbor?.let{if(it.phase=="dock")it.boat()}
        when(j){
            0->say("桥搭好了，送豆能赶早啦。")
            1->{
                guest=people.filter{it.job<0}.minBy{it.cash-it.debt}
                say("多磨出一碗，今晚请"+guest!!.name+"吃饭。")
            }
            2->say("给"+orders[2]!!.name+"搭了把手，多卸一篓，添一份饭。")
        }
        if(manual){river?.journey?.aid(this,j);river?.story?.aid(this,j);river?.shrine?.answer(this,j)}
        return true
    }
    fun payee()=people.firstOrNull{it.paid&&time-(18-2*it.job)<1.85}
    fun wage(j:Int)=prices[j]+if(j==0)tips else 0
    private val thresholds=listOf(3,5,6)
    init{
        village?.apply(this);start()
        village?.let{lastGuest=it.yesterday[0];lastCook=it.yesterday[1]}
    }
    private fun start(){
        river?.story?.meet=0
        river?.neighbors?.reset()
        route=-1
        lastGuest=guest?.id?:-1
        lastCook=if(guest!=null)orders[1]?.id?:-1 else -1
        help.fill(0f);assistedAt.fill(0.0);guest=null;tips=0;notice="";until=0.0
        if(boatRest&&meals>=5)say("昨儿多卸了一篓，饭够了，今早船家歇招。")
        boatRest=false
        river?.journey?.hands?.fill(0)
        phase=0;contests.clear();orders.fill(null);milled=false;served=0
        people.forEach{p->
            p.open=p.cash;p.job=-1;p.want=-1;p.paid=false;p.ate=false;p.bought=""
            p.reason=if(p.debt>0)"欠饭钱，要接活还账" else "先看三家工钱"
        }
        quote()
        head=if(meals>=5)"存饭够了，船主歇招一天" else "桥头放工牌，四人争三份活"
    }
    fun count(j:Int)=people.sumOf{it.wins[j]}-if(orders[j]?.paid==false)1 else 0
    fun grown(j:Int)=village!=null&&count(j)>=thresholds[j]
    fun shops()=listOf("豆铺","磨坊","船埠").mapIndexed{j,n->
        n+if(grown(j))listOf("添了晒架，送豆多一文","添了蒸笼，每日多一饭","搭了篷棚，卸船多一文")[j]
            else "还差"+(thresholds[j]-count(j))+"趟添置"
    }
    private fun quote(){
        if(phase!=0)return
        prices[0]=if(grown(0))7 else 6;prices[1]=if(beans<=0)0 else if(rush)9 else 5;prices[2]=if(meals>=5)0 else if(grown(2))9 else 8
        if(till<prices.sum())prices[1]=min(5,prices[1])
        var left=till
        for(j in listOf(1,0,2)){
            if(left<prices[j])prices[j]=0
            left-=prices[j]
        }
        for(p in people)p.want=prefer(p)
    }
    fun toggle(){
        rush=!rush;quote()
        val rate=if(rush)9 else 5
        say(when{
            phase!=0->"明早帮磨 $rate 文，今天仍按原价结。"
            prices[1]==0->"磨坊今日停招，开工时再看工钱。"
            else->"今早帮磨 "+prices[1]+" 文，街坊们重新挑活了。"
        })
    }
    private fun prefer(p:Neighbor):Int{
        val need=p.debt+p.food-p.cash
        val reach=p.cost+need
        return trades.indices.filter{prices[it]>0&&orders[it]==null}.maxByOrNull{j->
            val w=prices[j]
            w*(if(need>0)3 else 1)+p.skill[j]+(river?.life?.bonus(p.id,j)?:0)-(if(p.last==j)3 else 0)+(if(reach in 1..w)2 else 0)
        }?:-1
    }
    private fun priority(p:Neighbor,j:Int)=(village?.urgency(p,people,j)?:0)+p.miss*6+(if(p.cash<p.food)4 else 0)+p.days/3+
        (if(p.debt>0)5 else 0)+p.skill[j]+(if(p.bonus>0)1 else 0)-(if(p.last==j)2 else 0)
    private fun award(){
        repeat(3){
            val bids=people.filter{it.job<0}.groupBy{prefer(it)}
            for(j in trades.indices){
                val pool=bids[j]?:continue
                val sorted=pool.sortedWith(compareByDescending<Neighbor>{priority(it,j)}.thenBy{(it.id+4-(day-1)%4)%4})
                val w=sorted.first()
                if(village!=null)for(loser in sorted.drop(1))village.contest(w,loser,j)
                orders[j]=w;w.job=j;w.wins[j]++
                w.reason=(if(w.want==j)"相中" else "没抢到"+trades[w.want]+"，改接")+trades[j]+" "+prices[j]+" 文"
                if(pool.size>1)contests+=sorted.joinToString("、"){it.name}+"争"+trades[j]+"，"+w.name+"拿下 "+prices[j]+" 文的活"
            }
        }
        for(p in people)if(p.job<0){
            p.idle++
            p.reason=if(p.want<0)"铺子没开工" else "想"+trades[p.want]+"，让"+orders[p.want]!!.name+"抢先了，明天加分"
        }
        head=contests.firstOrNull()?:"各自领了工牌，完工再领钱"
    }
    internal fun post(p:Neighbor,amount:Int,label:String){
        check(p.cash+amount>=0&&till>=amount)
        p.cash+=amount;till-=amount
        p.history.add(0,"$day 日 "+label+(if(amount>0)"+" else "")+amount)
        if(p.history.size>16)p.history.removeAt(16)
    }
    private fun finish(j:Int,base:Int){
        val p=orders[j]?:return
        if(p.paid)return
        if(j==0&&help[0]==1f)tips=min(2,(till-prices[0]).coerceAtLeast(0))
        var goods=base+(if(j==2&&help[2]==1f)1 else 0)+(if(j==1&&grown(1))1 else 0)
        if(j==1)river?.let{
            goods--
            it.g.cups++
            say(p.name+"磨好一碗浆，交东街出餐。")
        }
        p.paid=true;post(p,wage(j),if(j==0&&tips>0)"送豆含赏"+tips+"文" else trades[j])
        if(j==0)river?.works?.let{if(it.budget(this)>=2)it.recent[1]++}
        if(j==0&&river?.works?.branch?.get(0)==2&&requireNotNull(river).works.budget(this)>=2){post(p,2,"善桥添赏");requireNotNull(river).works.gains[0]+=2}
        if(j==0&&tips>0)say(p.name+"赶早送到豆子，多得 $tips 文。")
        if(j==0)beans++ else meals+=goods
        if(grown(j)&&count(j)==thresholds[j]){
            val text=shops()[j]
            village?.log(text);say(text)
        }
        head=p.name+trades[j]+"挣了 "+wage(j)+" 文，"+if(j==0)"明天的豆到了" else "饭摊添了 $goods 份饭"
    }
    private fun supper(){
        river?.journey?.supper(this)
        river?.works?.feed(this)
        village?.supper(this)
        for(p in people){
            if(river?.shrine?.mealsFor?.get(p.id)==day){
                p.ate=true;p.meals++;served++;post(p,0,"土地留饭");say(p.name+"吃了你留的那碗饭。");continue
            }
            if(p===guest){
                served++;p.ate=true;p.meals++;post(p,0,"磨坊请饭")
                say(p.name+"端起了你帮磨的那一碗，省了 "+p.food+" 文。")
                continue
            }
            if(meals==0)continue
            meals--;served++;p.ate=true;p.meals++
            val invited=river?.neighbors?.guest==p.id
            if(invited)post(p,0,"桂婆请饭")
            if(!invited&&p.food>0)river?.works?.let{it.recent[3]++}
            if(!invited&&p.food>0&&river?.works?.branch?.get(1)==2)requireNotNull(river).works.gains[1]++
            val due=(if(invited)0 else if(river?.works?.branch?.get(1)==2)maxOf(0,p.food-1) else p.food)+p.debt
            if(due==0)continue
            river?.life?.support(this,p,due)
            val paid=min(due,p.cash)
            post(p,-paid,if(p.debt>0)"吃饭还账" else "晚饭")
            p.debt=due-paid
        }
        boatRest=help[2]==1f&&meals>=5
        head="$served 人吃饭  "+people.filter{it.debt>0}.joinToString(" "){it.name+"欠饭钱 "+it.debt+" 文"}
    }
    private fun settle(){
        val news=mutableListOf<String>()
        for(p in people){
            p.days++;p.last=p.job;p.miss=if(p.paid)0 else p.miss+1
            p.bonus=max(0,p.bonus-1)
            if(p.ate&&p.debt==0&&p.bonus==0&&p.cash>=p.cost){
                p.bought=p.goal;post(p,-p.cost,p.goal)
                p.got++;p.days=0;p.bonus=4;p.goal=p.next
                news+=p.name+"花 "+p.cost+" 文"+p.bought
                river?.neighbors?.let{
                    if(p.bought=="置织机")it.loomDay=day
                    it.goal(p)
                }
            }
        }
        head=if(news.isEmpty())people.filter{!it.paid&&river?.journey?.hands?.contains(it.id+1)!=true}.joinToString("、"){it.name}.let{if(it.isEmpty())"桥东接了短工，四家都有进账。" else it+"落空，明早争工加分"} else news.joinToString("，")
    }
    fun advance(dt:Double){
        time+=dt
        while(time+1e-8>=times[phase]){
            when(++phase){
                1->{
                    river?.life?.let{a->for(i in 0..3)if(a.reunion(day,i))a.returns[i]++}
                    award()
                }
                2->{
                    if(orders[1]!=null){beans--;milled=true}
                    head=people.filter{it.job<0}.joinToString("、"){it.name}+"没抢到活，明天争工加分"
                    river?.journey?.hire(this)
                }
                3->{finish(2,if(day%4==0)2 else 1);river?.story?.pay(this)}
                4->{if(milled)finish(1,if(prices[1]==9&&meals<5)4 else 3);river?.journey?.pay(this)}
                5->{finish(0,0);river?.neighbors?.start(this)}
                6->supper()
                7->{
                    river?.life?.close(this)
                    settle()
                    if(village!=null){
                        val r=if(route>=0)routes[route] else routes.first{it.opens==(day-1)%8+1}
                        val note=r.settle(this)
                        say(note)
                        village.log("第 "+day+" 日 "+note)
                        river?.story?.night(this)
                        river?.life?.let{a->for(i in 0..3)if(a.practice[i]==day)a.learn(this,i)}
                        village.settle(this)
                    }
                }
                8->{time=max(0.0,time-32);day++;start()}
            }
        }
    }
    fun activity(p:Neighbor)=when{
        phase==0->if(p.want>=0)"想"+trades[p.want] else "等活"
        phase>=6->p.bought.ifEmpty{if(!p.ate)"饿肚子" else if(p.debt>0)"赊饭" else "吃饱了"}
        time>=23->"等开饭"
        p.job<0->river?.journey?.let{j->j.hands.indexOf(p.id+1).takeIf{it>=0}?.let{j.title(it,p.id)}}?:"没抢到"
        p.paid->"+"+wage(p.job)+" 文"
        else->trades[p.job]
    }
    fun scene(g:Mill,dt:Float){
        val t=time.toFloat()
        g.t=32f*(day-1)+t
        val end=if(river?.story?.first(this)==true)9f else 6.5f
        g.bridge=help[0]==1f||t>=end;g.boards=9f*max(help[0],((t-end)*2).coerceIn(0f,1f))
        river?.works?.connect(g)
        g.fill=((t-8)/8+.32f*help[1]).coerceIn(0f,1f)
        g.angle=9f*(day-1)+g.fill*9
        g.delivered=beans
        val live=river
        if(live!=null){
            g.harbor=live.g.harbor;g.angle=live.g.angle;g.fill=live.g.fill;g.delivered=live.g.delivered
            g.market=live.g.market;g.cups=live.g.cups;return
        }
        else{
            g.cups=day-1+if(orders[1]?.paid==true)1 else 0
            if(dt>0)g.market.tick(dt,g.cups)
        }
        val h=g.harbor
        h.travel=if(prices[2]>0)min(t/10,(25-t)/11).coerceIn(0f,1f) else 0f
        if(live?.story?.started==true&&day<=2)h.travel=.53f+.47f*h.travel
        h.phase=when{prices[2]==0->"load";t<10->"sail";t<12&&help[2]==0f->"dock";t<14->"lift";t<25->"return";else->"load"}
        h.lift=if(h.phase=="lift")max((t-12)/2,.75f*help[2]) else 0f
    }
}
