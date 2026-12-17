package studio.duami.hewan

// Require a deliberate release outside the work site before another placement.
internal class SitePress {
    private var armed=false
    private var outsideSince=-1L
    fun reset(){armed=false;outsideSince=-1L}
    fun sample(now:Long,tracked:Boolean,inside:Boolean):Boolean{
        if(!tracked){reset();return false}
        if(!inside){
            if(outsideSince<0)outsideSince=now
            if(now-outsideSince>=95)armed=true
            return false
        }
        val fire=armed
        reset()
        return fire
    }
}

internal class Works {
    val paths=listOf("商旅驿桥","风雨廊桥","精浆坊","街坊磨坊","河埠货栈","常平义仓")
    val effects=listOf("准时交单，公账多收4文","公账有余，送豆人多得2文","东街头三份散货，热浆每份加2文","街坊自付晚饭，每人省1文","东街尾货每份多卖1文","缺饭补至多两份，有余粮可抵2文")
    val voices=listOf("桃娘「送得准时，我每单再添四文。」","长根「多两文脚钱，修船就有盼头了。」","阿绫「头几碗磨细些，客人才肯多付钱。」","桂婆「饭钱省一文，明儿就宽裕一分。」","石头「剩下的也能卖两文？我去搬！」","桂婆「先让大伙吃饱，余下的帮衬手紧的人。」")
    fun advice(f:Households,n:Int)=when{
        n==1&&f.people[0].got>0->"长根「跑一趟多两文，够添点灯油了。」"
        n==3&&f.people.any{it.debt>0}->"桂婆「还有人赊着饭呢，能省一文是一文。」"
        n==5&&f.meals<4&&f.phase<6->"桂婆「今儿饭还没备足，留点粮吧。」"
        else->voices[n]
    }
    val recent=IntArray(24)
    var days=0
    fun estimate(n:Int):String{
        if(days==0)return "过完今日，再按实绩估算"
        val count=recent[n+6]+recent[n+12]+recent[n+18]
        return "近"+days+"日照此算，"+listOf("交单可多收","脚夫可多得","卖浆可多收","街坊可省","尾货可多收","可帮衬")[n]+(count*listOf(4,2,2,1,1,1)[n])+(if(n==5)"餐" else "文")
    }
    val upgrade=intArrayOf(60,80,65)
    val gains=IntArray(3)
    fun account(i:Int):String{
        val n=i*2+branch[i]-1
        val label=listOf("交单多收","送豆添赏","卖浆多收","街坊省饭钱","尾货多收","赈饭")[n]
        return paths[n]+" · 本次投入 "+upgrade[i]+" 文，"+label+" "+gains[i]+if(n==5)" 份" else " 文"
    }
    val branch=IntArray(3)
    var timber=0
    var nextDay=0
    var retail=0
    var choice=0
    var trial=false
    fun dawn(day:Int){recent.copyInto(recent,6,0,18);recent.fill(0,0,6);days=minOf(3,days+1);retail=0;if((day-1)%3==0)log()}
    private fun log(){timber=minOf(6,timber+1)}
    fun arrival():Int{recent[0]++;log();if(branch[0]!=1)return 0;gains[0]+=4;return 4}
    fun quote(i:Int)=if(retail>=3){if(branch[2]==1)2 else 1}else if(i==1)3 else if(branch[1]==1)4 else 2
    fun price(i:Int):Int{
        val price=quote(i)
        if(retail++>=3){recent[4]++;gains[2]+=price-1}
        else if(i==0){recent[2]++;gains[1]+=price-2}
        return price
    }
    fun need(f:Households,i:Int)=when{
        nextDay>f.day->"木匠第"+nextDay+"日回来"
        timber<3->"缺木 · 准时交单或每过三日得一根"
        budget(f)<upgrade[i]->"预留工钱后还差"+(upgrade[i]-budget(f))+"文"
        else->""
    }
    fun improve(f:Households,i:Int,b:Int):Boolean{
        if(i !in 0..2||!ready(i)||b !in 1..2||branch[i]==b||need(f,i)!="")return false
        gains[i]=0;branch[i]=b;nextDay=f.day+4;timber-=3;f.till-=upgrade[i]
        f.river?.journey?.note(names[i]+"改作"+paths[i*2+b-1])
        f.say(names[i]+"改作"+paths[i*2+b-1]+"，用木三根、钱"+upgrade[i]+"文。")
        return true
    }
    var selected=0
    val stages=IntArray(3)
    val stock=IntArray(2)
    var stocking=true
    val usage=IntArray(4)
    // Signed day, positive for milk and negative for tofu.
    val supperDays=IntArray(4)
    var firstCup=-1f
    fun words(id:Int,morning:Boolean):String{
        val food=if(supperDays[id]>0)"热浆" else "豆腐"
        return if(morning)listOf("昨晚那口","昨天仓里那份","昨晚那份","昨儿那口")[id]+food+
            listOf("，够我摇到对岸了。","，暖得我多绣了两针。","，顶饱！今早我先跑。","，我还惦记着呢。")[id]
        else listOf("仓里还留着","正好，仓里这份","嘿，还有","慢点儿，这份")[id]+food+
            listOf("，省得空腹摇船了。","，让我赶上了。","！差点就饿肚子了。","我来端。")[id]
    }
    fun story(r:River,i:Int):String{
        if(!ready(i))return ""
        val g=r.g
        if(i==0&&g.dir==1){
            if(usage[0]==0&&g.phase=="cross")return "桥头传来一声招呼：「第一担豆来喽！」"
            if(usage[0]==1&&g.phase=="rest")return "脚夫「少绕半条街，豆子送到啦！」"
        }
        if(i==1&&firstCup>=0&&g.t-firstCup<4)return "磨坊师傅「头一碗！瞧这浆，稠得挂勺。」"
        if(i==2)mealLine(r.f)?.let{return r.f.people[it.speaker].name+"「"+it.words+"」"}
        return ""
    }
    fun mealLine(f:Households):Exchange?{
        val at=when{f.time>=25&&f.time<28->f.day;f.time<2->f.day-1;else->return null}
        if(at<=0)return null
        val ids=supperDays.indices.filter{kotlin.math.abs(supperDays[it])==at}
        if(ids.isEmpty())return null
        val second=ids.size==2&&(f.time>=26.5||at!=f.day&&f.time>=1)
        val id=ids[if(second)1 else 0]
        val morning=at!=f.day
        return Exchange(id,-1,words(id,morning),if(morning){if(second)1.0 else 0.0}else if(second)26.5 else 25.0,
            if(morning){if(ids.size==2&&!second)1.0 else 2.0}else if(ids.size==2&&!second)26.5 else 28.0)
    }
    fun report(i:Int)=when(i){
        0->"木桥往东运豆 "+usage[0]+" 担"
        1->"水磨出浆 "+usage[1]+" 碗"
        else->"临河仓配单 "+usage[2]+" 份 · 添饭 "+usage[3]+" 份"
    }
    val costs=listOf(26,42,34)
    val names=listOf("永久木桥","水力磨坊","临河仓库")
    val steps=listOf(listOf("打桩","铺板","立栏"),listOf("立柱","接轴","盖瓦"),listOf("架台","装柜","封顶"))
    val benefits=listOf("脚夫过桥快五成，送豆有赶早赏","接通水轮，自动出浆快一倍，照常耗豆","存两份余货，先补同类订单，缺饭时开仓")
    val x=listOf(0f,8f,14f)
    val z=listOf(10f,2f,24f)
    fun summary()=names.indices.joinToString(" · "){names[it]+if(ready(it))"已成" else " "+stages[it]+"/3"}+
        if(ready(2))"　存浆 "+stock[0]+" 腐 "+stock[1] else ""
    fun ready(i:Int)=stages[i]==3
    fun budget(f:Households)=f.till-f.prices.indices.sumOf{if(f.orders[it]?.paid==true)0 else f.prices[it]}
    fun build(r:River,i:Int):Boolean{
        if(i !in stages.indices||ready(i))return false
        val f=r.f
        if(stages[i]==0){
            if(budget(f)<costs[i])return false
            f.till-=costs[i]
            f.say(names[i]+"开工，支出 "+costs[i]+" 文。")
        }
        if(++stages[i]==3){
            connect(r.g)
            r.journey.note(names[i]+"落成 · "+listOf("送豆走近道","水轮带磨","余货能入仓")[i])
            f.say(names[i]+"落成。"+benefits[i])
        }
        return true
    }
    fun connect(g:Mill){
        if(ready(0)){g.bridge=true;g.boards=9f;g.pending=false}
    }
    fun canStore()=ready(2)&&stocking&&stock.sum()<2
    fun store(i:Int):Boolean{
        if(!canStore())return false
        stock[i]++
        return true
    }
    fun supply(f:Households,d:Orders){
        while(d.loading&&stock[d.item]>0&&d.pack(f,d.item)){stock[d.item]--;usage[2]++}
    }
    fun feed(f:Households){
        val diners=f.people.filter{it!==f.guest}
        for(i in 0..1)while(stock[i]>0&&f.meals<(if(f.guest==null)4 else 3)){
            val p=diners[f.meals]
            supperDays[p.id]=if(i==0)f.day else -f.day
            stock[i]--;usage[3]++;f.meals++;f.say(p.name+"吃上了临河仓留的"+(if(i==0)"热浆" else "豆腐")+"。")
        }
        recent[5]+=if(f.meals<diners.size)minOf(2,diners.size-f.meals) else if(stock.sum()>0&&budget(f)>=2)1 else 0
        if(branch[2]==2){
            val n=minOf(2,((if(f.guest==null)4 else 3)-f.meals).coerceAtLeast(0))
            f.meals+=n;gains[2]+=n
            if(n==0&&stock.sum()>0&&budget(f)>=2){
                val p=diners.filter{it.id!=f.river?.neighbors?.guest}.minBy{it.cash-it.debt}
                stock[if(stock[0]>0)0 else 1]--;gains[2]++
                f.post(p,2,"义仓余粮抵饭钱")
            }
        }
    }
}
