package studio.duami.hewan

internal class Journey {
    val hands=IntArray(2)
    val shifts=IntArray(8)
    fun level(i:Int)=when(if(i==0)trade else care){0->0;1->1;2,3->2;else->3}
    fun place(i:Int)=if(i==0)"货栈" else "粥棚"
    fun title(i:Int,id:Int)=if(shifts[i*4+id]>=3)(if(i==0)"理货师傅" else "掌勺师傅") else if(i==0)"理货" else "熬粥"
    fun report(i:Int)=place(i)+" · "+listOf("未开","备料","开张","成铺")[level(i)]+" · "+(0..3).sumOf{shifts[4*i+it]}+" 班"
    var wageDay=0
    fun hire(f:Households){
        if(hands.any{it!=0}||wageDay==f.day)return
        val idle=f.people.filter{it.job<0&&(f.river?.shops?.helpers?:0) and (1 shl it.id)==0}.sortedBy{it.cash-it.debt}.iterator()
        for(i in listOf(f.day%2,1-f.day%2)){
            if(level(i)<2||!idle.hasNext())continue
            val p=idle.next()
            hands[i]=p.id+1
            p.reason="转去"+place(i)+"帮忙，做满三班涨工钱。"
            f.say(p.name+if(i==1)"「我去照看粥锅，别熬糊了。」" else "「船家喊我去点货呢！」")
        }
    }
    fun pay(f:Households){
        if(wageDay==f.day)return
        wageDay=f.day
        for(i in 0..1){
            val p=f.people.getOrNull(hands[i]-1)?:continue
            val n=++shifts[i*4+p.id]
            val wage=if(n>=3)3 else 2
            val full=level(i)==3
            requireNotNull(f.river).sale(wage+if(i==0&&full)2 else 0)
            f.post(p,wage,place(i)+title(i,p.id))
            val fed=i==1&&full&&f.meals<5
            var tip=""
            if(fed)f.meals++
            else if(i==1&&full){
                val q=f.people.minBy{it.cash-it.debt}
                requireNotNull(f.river).sale(2);f.post(q,2,"粥客留饭钱")
                tip="粥客替"+q.name+"留了 2 文饭钱。"
            }
            p.reason=place(i)+"做了 $n 班，今日挣 $wage 文。"
            f.say(p.name+(if(n==3)"当上了"+title(i,p.id) else "在"+place(i)+"帮忙")+"，领 $wage 文。"+
                if(fed)"粥棚添了一份饭。" else if(i==0&&full)"货栈另收货钱 2 文。" else tip)
        }
    }
    var notes=""
    var yesterday=""
    fun note(text:String){
        notes=(listOf(text)+notes.lines().filter{it.isNotEmpty()&&it!=text}).take(10).joinToString("\n")
    }
    fun dawn(){
        val events=notes.lines().toMutableList()
        val outcome=Regex("补好了船|文修船|实收|落成|改作|拨12文|饭贴")
        val index=events.indexOfFirst{outcome.containsMatchIn(it)}
        if(index>0)events.add(0,events.removeAt(index))
        yesterday=events.joinToString("\n")
        notes=""
    }
    var help=""
    var delivery=""
    var plan=0
    var start=0
    var paidDay=0
    var count=0
    var trade=0
    var care=0
    var last=""
    fun aid(f:Households,j:Int){
        note(when(j){0->"托桥帮脚夫赶早";1->"帮磨，给"+(f.guest?.name?:"街坊")+"留一碗饭";else->"卸货，给饭摊添了一份饭"})
        if(help.isEmpty())help="第"+f.day+"日 · "+when(j){
            0->"托桥，帮脚夫赶早"
            1->"推磨，请"+f.guest?.name+"吃饭"
            else->"帮"+f.orders[2]?.name+"多卸一篓"
        }
    }
    fun marks(r:River):List<String>{
        val i=r.works.stages.indexOf(3)
        return listOf(help,delivery,if(i<0)"" else r.works.names[i]+"落成")
    }
    fun cue(r:River):String{
        val f=r.f
        return when{
            help.isEmpty()->when{
                f.day!=1->""
                f.available(0)->"掌心托住河面，帮脚夫赶早"
                f.available(1)->"捏住磨柄推磨，请街坊吃饭"
                f.available(2)->"托起船头货篓，添一份粮"
                else->""
            }
            delivery.isEmpty()->if(f.time<8&&r.deal.item<0)"桃娘等着热浆，点「订单」看看船期" else ""
            !r.works.stages.contains(3)->if(f.time<4)"去「营造」选一处工地，让街坊少跑腿" else ""
            plan==0||f.day>=start+4->"街坊请你议事，点「河湾志」看看"
            active(f.day)&&f.time<4&&plan==1->"船行今日有赏，准时交单多收 5 文"
            else->""
        }
    }
    fun active(day:Int)=plan!=0&&day in start..start+3
    fun choose(r:River,id:Int):Boolean{
        val f=r.f
        if(id !in 1..2||marks(r).any{it.isEmpty()}||plan!=0&&f.day<start+4||r.works.budget(f)<12)return false
        plan=id;start=f.day+1;count=0
        f.till-=12
        last="第"+f.day+"日 · 拨12文办"+if(plan==1)"快船行" else "街坊会"
        note(last)
        f.say(last+"，明早起四日。")
        return true
    }
    fun arrive(f:Households,buyer:String):Int{
        if(delivery.isEmpty())delivery="第"+f.day+"日 · "+buyer+"准时收货"
        if(plan!=1||!active(f.day)||paidDay==f.day)return 0
        paidDay=f.day;count++;trade++
        last="第"+f.day+"日 · "+buyer+"添付5文"
        return 5
    }
    fun supper(f:Households){
        if(plan!=2||!active(f.day)||paidDay==f.day)return
        val p=f.people.minBy{it.cash-it.debt}
        paidDay=f.day;count++;care++
        f.till+=4;f.post(p,4,"街坊会饭贴")
        last="第"+f.day+"日 · "+p.name+"领了4文饭贴"
        note(last)
        f.say(last)
    }
    fun status(day:Int)=if(plan==0)"首议 · 两案择一" else
        (if(plan==1)"快船行" else "街坊会")+" · 第"+start+"–"+(start+3)+"日 · "+
        if(day<start)"明早开办" else (if(day>=start+4)"已结 " else "已办 ")+count+"次"
}
