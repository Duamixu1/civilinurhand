package studio.duami.hewan

import kotlin.math.ceil

// Mirrors today.js. A visit selects a place, never a contract or a purchase.
internal data class Today(val title:String,val line:String,val effect:String,
    val label:String="去街上看",val to:String="去帮忙",val id:Int=-1)

internal fun River.horizon():String {
    val j=journey
    if(story.first(f)&&story.guided)return "长根的心愿 · 修好漏船"
    val marks=j.marks(this)
    val i=marks.indexOfFirst{it.isEmpty()}
    if(i>=0)return "渡口成镇 · "+marks.count{it.isNotEmpty()}+"/3　"+listOf("帮一位街坊","准时交一单","建成一处工事")[i]
    if(j.plan==0)return "渡口成镇 · 三件事齐了，桥东等你议事"
    if(j.active(f.day))return (if(j.plan==1)"快船行" else "街坊会")+" · 还剩 "+(j.start+4-f.day)+" 日，已办 "+j.count+" 回"
    return "我的临安 · 四铺已开 "+life.size+" 家，八区已走 "+life.visits.count{it>0}+" 区"
}

internal fun River.today():Today {
    val s=story;val j=journey;val d=deal;val w=works;val a=life
    val stage=s.stage(f);val t=f.time;val now=d.seconds(f);val money=w.budget(f)
    val p=f.people[0]
    shrine.request(f)?.let{return Today(it.name+"的祈愿",it.words,it.effect,"去帮忙")}
    if(shrine.cooking(f))return Today("第一锅豆浆","柳三娘请你照看灶火。","交桂婆在街上料理，或托船去茶馆，卖出后才收钱。","去煮豆浆","逛街",0)
    fun order()=Today("今天的商帖","桃娘要热浆，茶馆要豆腐。还有 "+ceil(95-now).toInt()+" 秒收帖。",
        "快船早到却要多花 3 文。准时送到还能捎回木料。","看商帖","订单")
    if(s.first(f)&&s.guided&&t<14){
        if(t<9&&s.bridge==0.0)return Today("断桥边的长根","他要攒 30 文修船。等他到河边，托住断桥。","赶上送豆有 3 文。再帮他卸一篓，能多拿 1 文。","回到断桥")
        if(!s.cargo)return Today("码头还缺一双手",if(s.bridge>0)"豆子捎上了。等船靠岸，托起船头的货篓。" else "错过了捎豆。等船靠岸，帮着卸一篓。",
            if(s.bridge>0)"这一文赏钱，正好补上修船的缺口。" else "今晚能添一份饭。长根明天还能接活。","看河面")
        return Today("等船家结钱","篓子上岸了，长根还在等工钱。","晚饭后再看，他手里能不能留住 30 文。","跟着长根","长根")
    }
    if(d.open){
        if(d.loading){
            val i=d.item
            val blocked=!d.accepts(f,i)
            val cook=!blocked&&shops.block(f,i).isEmpty()&&(shops.stage[i]>0||f.beans>1||money>=2)
            return Today("船还在等货",d.buyer+"还缺 "+(d.qty-d.held)+" 份"+d.goods+"。",
                if(blocked)"正给晚饭留粮。改成先装货，街坊可能少一顿饭。" else if(cook)"交给桂婆装单。托船去南埠只算散卖。" else "灶上暂时做不了。看看船期与代买费用。",
                if(!cook)"看订单" else if(i==1)"去豆腐坊" else "去煮浆",if(cook)"逛街" else "订单",i)
        }
        return Today("一船牵两岸",if(d.packing)"货齐了，等回船还是付钱改快船？" else d.goods+"已经上船，约 "+ceil(d.arrive-now).toInt()+" 秒到。","迟到货款折半，准时添木料。","看船期","订单")
    }
    if(s.first(f)&&s.guided)return Today("够修船了吗",if(p.got>0)"长根把船底补好了，明早看他下水。" else "长根手上有 "+p.cash+" 文，修船要 30 文。",
        if(t<25)"等他付完饭钱，再看看还差多少。" else "明早点「今日」看商帖，赚到的钱能用来修桥。","跟着长根","长根")
    if(j.help.isEmpty()&&(0..2).any{f.available(it)})return Today("街坊记得你",when{
        f.available(0)->"掌心托住河面，帮脚夫赶早"
        f.available(1)->"捏住磨柄推磨，请街坊吃饭"
        else->"托起船头货篓，添一份粮"},"亲手帮忙，街坊会记住你。")
    val sign=stage>=3&&d.item<0&&now<95
    if(sign&&(j.delivery.isEmpty()||j.plan==1&&j.active(f.day)))return order()
    val partial=w.stages.indexOfFirst{it in 1..2}
    if(stage>=4&&(partial>=0||3 !in w.stages&&money>=26)){
        val i=maxOf(0,partial)
        return Today("河湾的工地",if(partial>=0)w.names[i]+"已经开工，下道工序是"+w.steps[i][w.stages[i]]+"。" else "留足工钱还有 $money 文。木桥要 26 文，也能攒钱建水磨。",
            "木桥让脚夫赶早，水磨出浆快一倍，仓库能留两份余货。","去工地","营造",i)
    }
    if(stage>=5&&j.marks(this).all{it.isNotEmpty()}){
        if(j.plan==0||f.day>=j.start+4){
            if(money>=12)return Today("桥东听谁的","用 12 文办四天的事，明早开始。","快船行奖准时送货，街坊会给手头最紧的人补饭钱。","去合议","河湾志")
            if(sign)return order()
        }
        if(j.plan!=0&&f.day<j.start)return Today("明早开办",j.last,"两次见效，桥东会多一处招人的地方。","看河湾志","河湾志")
        if(j.plan==2&&j.active(f.day)&&t<25&&!a.enabled)return Today("给谁留饭","今夜街坊会拿出 4 文，帮手头最紧的人。","吃饱、还清欠账，才有机会攒钱开铺。","看四家立业","立业")
        if(!a.enabled)return Today("四户人家的铺子","一户有了铺子，就有徒弟搬来河湾。","开启立业后，街坊从余钱里攒铺本。每晚最多开一铺。","看立业","立业")
        val i=f.people.indexOfFirst{a.canTeach(f,it.id)||a.canJoin(f,it.id)}
        if(i>=0)return Today("师徒同街",f.people[i].name+"的铺子正忙，去搭把手。","陪练能传手艺，出师后还能邀回来合卖。","去看铺","看铺",i)
        val n=a.visits.count{it>0}
        if(a.size==4&&n==8)return Today("我的临安",a.title+"，四铺开张，八区都有熟客。","还可以改建旧铺，继续陪街坊圆心愿。","看街坊","立业")
        if(f.phase<7)return Today("八区通商","四户开了 "+a.size+" 铺，商船已走过 $n 区。","换条商路找新客，也要留够今晚的口粮。","选商路","立业")
    }
    if(sign&&3 !in w.stages)return order()
    if(stage>=2&&t<25){
        val i=if(shops.stage[1]>0)1 else if(shops.stage[0]>0)0 else f.day%2
        if(shops.block(f,i).isEmpty()&&(shops.stage[i]>0||f.beans>1||money>=2))
            return Today("一锅两用",if(shops.stage[i]>0)"灶上还有一锅，做好再决定送给谁。" else "街坊等着吃饭，南埠的船也在等货。",
                "桂婆会"+shops.destination(f,i)+"。托船要等卖出才收钱。",if(i==1)"去豆腐坊" else "去煮浆","逛街",i)
    }
    return Today("等明早开市",d.result.ifEmpty{"今天的活告一段落了。"},if(j.delivery.isNotEmpty())"明早看看工地，花钱前先留足工钱。" else "明早有新商帖，先看船期再接。","看看街坊")
}
