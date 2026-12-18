package studio.duami.hewan

import org.json.JSONArray
import org.json.JSONObject
import kotlin.reflect.KMutableProperty0

// The household clock and the physical supply chain advance together, once per frame.
internal class River(val f:Households=Households(Village())){
    val g=Mill()
    val story=FirstDay()
    val townLife=TownLife()
    val shrine=Shrine()
    val life=Lineage()
    val shops=Shops()
    val neighbors=SideJobs()
    val journey=Journey()
    val works=Works()
    val deal=Orders()
    var saveBlocked=false
    var hopper=1
    var receipts=0
    var used=0
    var shiftDay=0
    var pendingTime=0.0
    val saleDay=IntArray(2)
    init{g.river=this;f.river=this;neighbors.goal(f.people[1])}
    fun summary()=if(saveBlocked)"旧档异常，已保留原档，暂不保存" else "磨中 "+hopper+" 担 · 已磨 "+g.cups+" 碗 · 待出餐 "+(g.cups-g.market.done.sum())+" 碗"
    fun receive(i:Int,manual:Boolean){
        if(deal.pack(f,i)){if(manual)f.say("手作出锅，已装入订单。");return}
        val food=if(i==0)"热浆" else "豆腐"
        if(f.meals<5){f.meals++;f.say("东街送来一份"+food+"，留给街坊。")}
        else if(works.store(i))f.say(food+"送进临河仓，留给下笔买卖。")
        else if(!manual&&shops.auto&&shops.space(i)){
            shops.dock[i]++;f.say(food+"余货已送到船埠。")
        }else{
            val price=works.price(i)
            sale(price)
            val worker=if(shiftDay!=f.day)shops.helper(this) else null
            if(worker!=null&&f.phase in 1..5&&shiftDay!=f.day){
                shiftDay=f.day;f.post(worker,1,"东街帮卖")
                f.say(worker.name+"替东街卖了"+food+"，分得一文。")
            }else f.say("饭已备足，过客买走"+food+"，收"+price+"文。")
        }
    }
    fun sale(n:Int){townLife.week+=n;receipts+=n;f.till+=n}
    fun play(dt:Float){
        if(story.gate(f)>=0)return
        tick(dt*story.pace(f))
    }
    fun tick(dt:Float){
        if(dt<=0)return
        pendingTime+=dt.toDouble()
        while(pendingTime>=1.0/64){step(1f/64);pendingTime-=1.0/64}
    }
    private fun step(dt:Float){
        val q=g.market
        val h=g.harbor
        val raw=g.delivered
        val cups=g.cups
        val a=q.done[0];val b=q.done[1]
        val fish=h.done[0];val tea=h.done[1]
        val reserved=1
        if(hopper==0&&f.beans>reserved){f.beans--;hopper=1}
        if(g.bridge&&f.available(0))f.assist(0,manual=false)
        else if(g.palm+g.manual>0&&f.available(0))f.assist(0,dt/.42f)
        if(g.power>.4f&&g.stock>0&&f.available(1))f.assist(1,dt*.7f)
        if(g.harbor.extra>0&&f.available(2))f.assist(2,dt)
        val trips=h.trips
        val day=f.day
        works.supply(f,deal)
        deal.route(q)
        val loadedCrossing=g.phase=="cross"&&g.dir==1&&works.ready(0)
        g.tick(dt)
        if(loadedCrossing&&g.phase=="end")works.usage[0]++
        if(g.delivered>raw){
            f.beans++
            f.say(if(works.usage[0]==1)works.story(this,0) else "河桥脚夫另送一担豆入仓。")
        }
        if(g.cups>cups){
            hopper=0;used++
            if(works.ready(1)&&++works.usage[1]==1){
                works.firstCup=g.t;f.say(works.story(this,1))
            }
        }
        for(i in 0..1){
            if(q.done[i]>(if(i==0)a else b))receive(i,false)
            shops.trade(this,i,h.done[1-i]>(if(i==0)tea else fish),h.trips>trips)
            if(h.done[i]>(if(i==0)fish else tea)&&saleDay[i]!=f.day){
                saleDay[i]=f.day;sale(1)
                f.say("南埠"+(if(i==0)"酒楼" else "茶馆")+"首单分账一文。")
            }
        }
        deal.tick(f,h.trips>trips)
        val before=f.time
        f.advance(f.seconds(dt,1))
        if(before<22&&f.time>=22)neighbors.finish(f)
        if(f.day!=day){townLife.dawn(this);journey.dawn();deal.endDay();shops.dawn();works.dawn(f.day)}
    }

    // Read and write the same explicit list. Never persist tracked hands, scene nodes
    // or camera state. Reconnect character references only after all fields are read.
    private fun transfer(data:JSONObject,read:Boolean){
        val v=requireNotNull(f.village)
        val q=g.market
        val h=g.harbor
        fun fields(tag:String,vararg props:KMutableProperty0<*>){
            val row=if(read)data.getJSONObject(tag) else JSONObject().also{data.put(tag,it)}
            for(p in props){
                val key=p.name
                val value=p.get()
                if(!read){row.put(key,value);continue}
                @Suppress("UNCHECKED_CAST")
                val dst=p as KMutableProperty0<Any>
                dst.set(when(value){
                    is Int->row.getInt(key)
                    is Float->row.getDouble(key).toFloat()
                    is Double->row.getDouble(key)
                    is Boolean->row.getBoolean(key)
                    is String->row.getString(key)
                    else->error(key)
                })
            }
        }
        fun ints(tag:String,a:IntArray){
            if(read){val r=data.getJSONArray(tag);a.indices.forEach{a[it]=r.getInt(it)}}
            else data.put(tag,JSONArray(a.toList()))
        }
        fun floats(tag:String,a:FloatArray){
            if(read){val r=data.getJSONArray(tag);a.indices.forEach{a[it]=r.getDouble(it).toFloat()}}
            else data.put(tag,JSONArray(a.toList()))
        }
        fun texts(tag:String,a:MutableList<String>){
            if(read){val r=data.getJSONArray(tag);a.clear();repeat(r.length()){a.add(r.getString(it))}}
            else data.put(tag,JSONArray(a))
        }
        if(!read||data.has("order")){
            val d=deal
            fields("order",d::item,d::price,d::qty,d::held,d::fast,d::reserve,d::depart,d::arrive,
                d::result,d::net,d::last,d::earnings)
            if(!read||data.has("supplier"))fields("supplier",d::buy,d::cost,d::paid)
            else if(d.item>=0)d.cost=d.quote(f,d.item).cost
            ints("pressure",d.pressure)
            require(d.item in -1..1&&d.price in 0..10&&d.qty in 0..4&&d.held in 0..d.qty&&d.pressure.all{it in -1..2})
        }
        if(!read||data.has("life")){
            val a=life
            fields("life",a::enabled,a::guests)
            val tables=mapOf("career" to a.xp,"family" to a.funds,"opened" to a.opened,"lessons" to a.lessons,
                "stipend" to a.wages,"dividend" to a.income,"keep" to a.keep,"visits" to a.visits,"lastDay" to a.lastDay)
            for((key,values) in tables){ints(key,values);require(values.all{it>=0})}
            if(!read||data.has("openingWait")){
                ints("openingWait",a.pending);ints("openingReason",a.reason);ints("reliefDay",a.relief)
                require(a.pending.all{it>=0}&&a.reason.all{it in 0..6}&&a.relief.all{it>=0})
            }
            if(!read||data.has("practice")){ints("practice",a.practice);require(a.practice.all{it>=0})}
            if(!read||data.has("launch")){
                for((key,values) in mapOf("launch" to a.launch,"cartProfit" to a.profit,"teamed" to a.teamed,
                    "returns" to a.returns,"lost" to a.lost,"joint" to a.joint)){
                    ints(key,values);require(values.all{it>=0})
                }
                require((0..3).all{a.launch[it]==0||a.wages[it]>=5&&a.lessons[it]==3&&a.opened[it]>0})
            }
            if(!read||data.has("soldOn")){
                ints("soldOn",a.soldOn);ints("ownerNet",a.ownerNet);ints("juniorNet",a.juniorNet);ints("shared",a.shared)
                require(a.shared.all{it in 0..1}&&a.soldOn.all{it>=0}&&a.ownerNet.all{it>=0}&&a.juniorNet.all{it>=0})
            }
            texts("lifeNews",a.news)
            require(a.keep.all{it<=1}&&a.lessons.all{it<=3}&&a.guests>=0&&a.news.size<=12)
        }
        if(!read||data.has("shops")){
            val s=shops
            if(!read||data.has("fuel")){
                fields("fuel",s::fires,s::helpers,s::milkAt,s::tofuAt)
                require(s.fires in 0..3&&s.helpers in 0..15&&s.milkAt>=0&&s.tofuAt>=0)
            }
            fields("shops",s::auto,s::paidDay,s::last)
            ints("fire",s.stage);ints("made",s.made);ints("dock",s.dock);ints("counter",s.counter);ints("sold",s.sold)
            require(s.stage[0] in 0..3&&s.stage[1] in 0..5&&s.paidDay>=0)
            require((0..1).all{s.made[it]>=0&&s.sold[it]>=0&&s.dock[it] in 0..2&&s.counter[it] in 0..(2-s.dock[it])})
        }
        if(!read||data.has("neighbors")){
            val n=neighbors
            fields("neighbors",n::loomDay,n::cloth,n::carried,n::treats,n::cook,n::guest,n::sewing,n::voyages,n::shipped)
            require(n.voyages>=0&&n.shipped>=0&&n.cook in -1..3&&n.guest in -1..2&&n.sewing in 0..8&&
                minOf(n.loomDay,n.cloth,n.carried,n.treats)>=0)
        }
        if(!read||data.has("journey")){
            val j=journey
            if(!read||data.has("yardHands")){
                ints("yardHands",j.hands);ints("yardShifts",j.shifts)
                require(j.hands.all{it in 0..4}&&j.shifts.all{it>=0})
            }
            if(!read||data.has("yardPay"))fields("yardPay",j::wageDay)
            if(!read||data.has("diary"))fields("diary",j::notes,j::yesterday)
            fields("journey",j::help,j::delivery,j::plan,j::start,j::paidDay,j::count,j::trade,j::care,j::last)
            require(j.plan in 0..2&&j.count in 0..4&&j.start>=0&&(j.plan==0)==(j.start==0)&&minOf(j.trade,j.care,j.paidDay)>=0)
        }
        if(!read||data.has("townLife")){
            val t=townLife
            fields("townLife",t::week,t::lastRank,t::fairs,t::invite,t::second,t::leaving,t::need,t::remaining,t::pending,t::thanks,t::prize)
            ints("townBond",t.bond);ints("townTalk",t.talked);ints("townTopic",t.topic);ints("townGift",t.gifted)
            ints("townHelp",t.helped);ints("townHere",t.live);ints("townRivals",t.rivals);ints("townRanks",t.results)
            ints("townExtra",shrine.extra)
            require(t.bond.all{it in 0..125}&&t.live.all{it in 0..1}&&t.pending in -1..7&&t.leaving in -1..13)
        }
        if(!read||data.has("landGod")){
            val s=shrine
            fields("landGod",s::incense,s::route,s::lastGift,s::blessed)
            if(!read||data.has("mealsFor"))ints("mealsFor",s.mealsFor)
            if(!read||data.has("giver")){
                ints("giver",s.giver);ints("lineId",s.lineId);ints("giftWaiting",s.waiting)
                ints("talks",s.talks);ints("chatted",s.chatted);ints("heard",s.heard);ints("lastLine",s.lastLine)
            }
            ints("offeringDay",s.days);ints("offeringCell",s.cells);ints("offeringTurn",s.turns);ints("prayed",s.prayed)
            s.validate()
        }
        if(!read||data.has("firstDay")){
            val b=story
            fields("firstDay",b::guided,b::started,b::bridge,b::cargo,b::earned,b::tea,b::meet,b::at)
            ints("wishDates",b.dates);ints("known",b.visits)
            require(b.tea in 0..7&&b.meet in 0..4&&b.visits.all{it>=0}&&b.dates.all{it>=0})
        }
        fields("river",::hopper,::receipts,::shiftDay,::pendingTime,::used,v::nights)
        fields("town",f::day,f::time,f::phase,f::rush,f::route,f::sound,f::till,f::beans,f::meals,
            f::head,f::served,f::milled,f::lastGuest,f::lastCook,f::tips,f::notice,f::until,f::boatRest)
        fields("mill",g::x,g::z,g::y,g::yaw,g::dir,g::t,g::phase,g::steps,g::wait,g::bridge,
            g::pending,g::boards,g::delivered,g::angle,g::power,g::fill,g::cups)
        fields("cart",q::sent,q::target,q::next,q::phase,q::x,q::z,q::yaw,q::roll,q::index,q::clock)
        fields("port",h::phase,h::travel,h::delay,h::lift,h::trips,h::next,h::extra,h::target,h::distance,h::dir,h::steps)
        if(!read||data.has("building")){
            ints("building",works.stages);ints("stored",works.stock)
            if(!read||data.has("worksUsage"))ints("worksUsage",works.usage)
            if(!read||data.has("worksMemory")){
                ints("worksMemory",works.supperDays)
                fields("worksFirst",works::firstCup)
            }
            require(works.usage.all{it>=0})
            fields("granary",works::stocking)
            require(works.stages.all{it in 0..3}&&works.stock.all{it in 0..2}&&works.stock.sum()<=(if(works.ready(2))2 else 0))
            if(!read||data.has("branches")){
                ints("branches",works.branch)
                if(!read||data.has("recentWorks")){
                    ints("recentWorks",works.recent);fields("recordDays",works::days)
                    require(works.days in 0..3&&works.recent.all{it>=0})
                }
                if(!read||data.has("gains"))ints("gains",works.gains)
                require(works.gains.all{it>=0})
                fields("carpenter",works::timber,works::nextDay,works::retail)
                require(works.timber in 0..6&&works.nextDay>=0&&works.retail>=0&&works.branch.indices.all{
                    works.branch[it] in 0..2&&(works.branch[it]==0||works.ready(it))
                })
            }
            if(read)works.connect(g)
        }
        ints("saleDay",saleDay);ints("ties",v.ties);ints("favors",v.favors)
        ints("prices",f.prices);floats("help",f.help)
        if(read)repeat(3){f.assistedAt[it]=data.getJSONArray("at").getDouble(it)}
        else data.put("at",JSONArray(f.assistedAt.toList()))
        texts("journal",v.journal);texts("notes",f.notes);texts("contests",f.contests)
        ints("waiting",q.waiting);ints("done",q.done);floats("work",q.work);floats("leave",q.leave)
        ints("stock",h.stock);ints("queue",h.waiting);ints("served",h.done)
        floats("portWork",h.work);floats("serve",h.serve);floats("boost",h.boost)
        for(p in f.people){
            fields("p"+p.id,p::cash,p::goal,p::got,p::days,p::last,p::miss,p::debt,p::bonus,p::open,
                p::job,p::want,p::paid,p::ate,p::bought,p::reason,p::idle,p::meals)
            ints("wins"+p.id,p.wins);texts("history"+p.id,p.history)
        }
        val ids=IntArray(4){(if(it==3)f.guest else f.orders[it])?.id?:-1}
        ints("ids",ids)
        if(read){
            neighbors.goal(f.people[1])
            require(ids.all{it in -1..3}&&pendingTime>=0&&pendingTime<1.0/64)
            repeat(3){f.orders[it]=f.people.getOrNull(ids[it])}
            f.guest=f.people.getOrNull(ids[3])
            require(f.day>0&&f.time>=0&&f.time<32&&f.phase in 0..7&&f.route in -1..7)
            require(f.beans>=0&&f.meals>=0&&f.till>=0&&f.people.all{it.cash>=0&&it.job in -1..2})
            require(hopper in 0..1&&q.sent<=g.cups&&q.target in 0..1&&q.next in 0..1&&h.target in 0..1&&h.next in 0..1)
            require(q.sent==q.done.sum()+q.waiting.sum()+if(q.loaded)1 else 0)
        }
    }
    fun encode()=JSONObject().put("version",1).also{transfer(it,false)}.toString()
    companion object{
        fun forecast(snapshot:String,item:Int):String{
            val sim=read(snapshot)
            val d=sim.deal
            if(!d.open&&!d.act(sim.f,if(item==0)"浆单" else "腐单"))return ""
            while(d.result.isEmpty()||sim.f.phase<6)sim.tick(.125f)
            val eta=if(d.arrive<0)"赶不上船" else if(d.arrive>d.due)"会迟到" else "来得及"
            return eta+" · 收 "+d.net+" 文 · "+sim.f.served+" 人吃饭"
        }
        fun read(raw:String):River{
            val data=JSONObject(raw)
            require(data.getInt("version")==1)
            return River().also{it.transfer(data,true)}
        }
    }
}
