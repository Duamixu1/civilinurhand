package studio.duami.hewan

internal class Shops {
    val names=listOf("豆浆灶房","豆腐作坊","船埠","集市","酒楼","茶馆")
    val food=listOf("热浆","豆腐")
    val buyer=listOf("茶馆","酒楼")
    var fires=0
    var helpers=0
    var milkAt=0.0
    var tofuAt=0.0
    fun dawn(){fires=0;helpers=0}
    private fun now(f:Households)=(f.day-1)*180.0+f.time*180/32
    fun block(f:Households,i:Int):String{
        if(stage[i]!=0)return ""
        if(fires>=3)return "柴尽，明早补柴"
        val wait=kotlin.math.ceil((if(i==0)milkAt else tofuAt)-now(f)-1e-7).toInt()
        return if(wait>0)"歇灶 $wait 秒" else ""
    }
    fun helper(r:River):Neighbor?{
        val f=r.f
        if(f.phase !in 1..5||f.phase==1&&maxOf(r.journey.trade,r.journey.care)>=2)return null
        val p=f.people.filter{it.job<0&&helpers and (1 shl it.id)==0&&
            !r.journey.hands.contains(it.id+1)&&
            !(f.time>=18&&f.time<22&&(it.id==1&&r.neighbors.sewing>0||it.id==2&&r.neighbors.cook>=0))
        }.minByOrNull{it.cash-it.debt}?:return null
        helpers=helpers or (1 shl p.id)
        return p
    }
    val stage=IntArray(2)
    val made=IntArray(2)
    val dock=IntArray(2)
    val counter=IntArray(2)
    val sold=IntArray(2)
    var auto=false
    var paidDay=0
    var last=""
    val level get()=if(sold.sum()>=6&&sold.all{it>0})2 else if(sold.sum()>=2)1 else 0
    val report get()=listOf("小埠","成市","繁街")[level]+" · 茶馆售浆 "+sold[0]+" · 酒楼售腐 "+sold[1]
    val next get()=listOf("售出 2 份挂灯","两家都开张，共售 6 份添客席","两家客满，每份多收 1 文")[level]
    fun price(i:Int)=(if(i==0)5 else 7)+(if(level==2)1 else 0)
    fun ready(i:Int)=stage[i]==(if(i==0)3 else 5)
    fun space(i:Int)=dock[i]+counter[i]<2
    fun action(f:Households,i:Int)=when{
        block(f,i).isNotEmpty()->block(f,i)
        ready(i)->destination(f,i)
        stage[i]==0->if(f.beans>1)"用豆生火" else "买豆生火 2 文"
        else->listOf("","搅浆","煮开","点卤","压豆腐")[stage[i]]
    }
    fun destination(f:Households,i:Int):String{
        val r=requireNotNull(f.river)
        val w=r.works
        return when{
            r.deal.accepts(f,i)->if(i==0)"装进桃娘的货篮" else "装进茶馆的货篮"
            f.meals<5->"留给街坊吃"
            w.canStore()->"存进临河仓"
            else->(if(w.retail>=3)"卖尾货" else "东街现卖")+" · "+w.quote(i)+"文"
        }
    }
    fun hint(i:Int)=if(ready(i))food[i]+"出锅了，送去哪儿？" else
        listOf("碰灶口添柴","碰锅边搅浆","再碰锅边，煮到翻花","碰木框点卤","按下木板挤水")[stage[i]]
    fun act(r:River,i:Int,ship:Boolean=false):Boolean{
        if(i !in 0..1||ship&&!ready(i))return false
        val f=r.f
        if(block(f,i).isNotEmpty())return false
        if(ready(i)){
            val route=if(ship)"托船去"+buyer[i] else destination(f,i)
            if(ship){
                if(!space(i))return false
                dock[i]++;f.say(food[i]+"已托船，下趟送往"+buyer[i]+"。")
            }else r.receive(i,true)
            if(i==0)milkAt=now(f)+12 else tofuAt=now(f)+12
            r.journey.note(food[i]+" · "+route)
            r.townLife.help(r,i+2);made[i]++;stage[i]=0;r.shrine.delivery(f,i,route)
        }else{
            if(stage[i]==0){
                val buy=f.beans<=1
                if(buy){
                    if(r.works.budget(f)<2)return false
                    f.till-=2
                }else f.beans--
                fires++
                f.say(names[i]+"开灶，"+if(buy)"买豆 2 文。" else "用豆一担。")
            }
            stage[i]++
        }
        return true
    }
    fun trade(r:River,i:Int,served:Boolean,landed:Boolean){
        val f=r.f
        if(served&&counter[i]>0){
            val owner=if(i==0)7 else 6
            r.townLife.help(r,owner)
            val amount=if(r.townLife.live[owner]==0)(price(i)+1)/2 else price(i)
            counter[i]--;sold[i]++;r.sale(amount)
            last=buyer[i]+"卖出"+food[i]+"，收 "+amount+" 文"
            if(paidDay!=f.day&&f.phase in 1..5){
                val helper=helper(r)
                if(helper!=null){
                    f.post(helper,1,"南埠招呼客人");paidDay=f.day;last+="，"+helper.name+"帮忙分 1 文"
                }
            }
            r.journey.note(last)
            f.say(last+"。")
        }
        if(landed&&dock[i]>0){dock[i]--;counter[i]++}
    }
}
