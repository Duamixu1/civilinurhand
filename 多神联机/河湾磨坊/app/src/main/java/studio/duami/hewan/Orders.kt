package studio.duami.hewan

import kotlin.math.*

internal class Orders {
    val buyers=listOf("清波门 · 桃娘","孤山 · 茶馆")
    val items=listOf("热浆","豆腐")
    val pressure=IntArray(2)
    var last=""
    var earnings=0
    var item=-1
    var price=0
    var qty=0
    var held=0
    var buy=false
    var cost=0
    var paid=0
    var fast=false
    var reserve=false
    var depart=-1.0
    var arrive=-1.0
    var result=""
    var net=0
    val fee get()=if(fast)4 else 1
    val open get()=item>=0&&result.isEmpty()
    val packing get()=open&&depart<0
    val loading get()=packing&&held<qty
    val buyer get()=buyers[item]
    val goods get()=items[item]
    val due get()=if(item==1)132 else 114
    val travel get()=if(fast){if(item==1)11 else 7}else if(item==1)23 else 15
    val gross get()=price*qty
    val label get()=when{!open->"订单";loading->"备货 $held/$qty";packing->"候船";else->"在途"}
    fun seconds(f:Households)=floor(f.time*180/32*64+.00001)/64
    data class Quote(val price:Int,val qty:Int,val busy:Boolean,val supply:Int,val cost:Int)
    fun quote(f:Households,i:Int):Quote{
        val q=requireNotNull(f.river).g.market
        val busy=if(i==0)f.day%3==2 else f.day%4==0
        val supply=q.waiting[i]+if(q.loaded&&q.target==i)1 else 0
        val stock=when{f.meals<4->1;f.meals>=6->-1;else->0}
        val price=max(3,4+2*i+stock+(if(busy)1 else 0)+pressure[i]-min(2,supply))
        return Quote(price,2+i+(if(busy)1 else 0),busy,supply,2+i+(if(stock>0)1 else 0))
    }
    fun act(f:Households,cmd:String):Boolean{
        if((cmd=="浆单"||cmd=="腐单")&&item<0&&seconds(f)<95){
            item=if(cmd=="浆单")0 else 1
            val q=quote(f,item)
            price=q.price;qty=q.qty;cost=q.cost
            f.say(buyer+"订下"+qty+"份"+goods+"，每份"+price+"文。")
        }else if(item<0||packing){
            when(cmd){
                "托买"->if(paid==0&&(item<0||loading))buy=!buy else return false
                "改船"->fast=!fast
                "留饭"->reserve=!reserve
                else->return false
            }
        }else return false
        return true
    }
    fun route(q:Market){
        if(loading&&q.phase=="wait"&&held+q.waiting[item]<qty)q.next=item
    }
    fun accepts(f:Households,i:Int)=loading&&i==item&&(!reserve||f.meals>=(if(f.guest==null)4 else 3))
    fun pack(f:Households,i:Int):Boolean{
        if(!accepts(f,i))return false
        held++
        f.say(goods+"装好"+held+"/"+qty+"份，"+when{
            loading->"下一车接着送。";fast->"快船即刻出发。";else->"等南埠下一趟回船。"
        })
        return true
    }
    fun tick(f:Households,sailing:Boolean){
        if(!open)return
        val now=seconds(f)
        if(packing){
            if(now>=136){
                f.meals+=held
                pressure[item]=min(2,pressure[item]+1)
                net=-paid
                finish(f,"误船，"+held+"份退回饭摊，"+if(paid>0)"补货已花"+paid+"文。" else "未收款。")
                return
            }
            if(loading&&sailing&&buy&&paid==0){
                val wages=f.prices.indices.sumOf{if(f.orders[it]?.paid==true)0 else f.prices[it]}
                if(f.till-wages>=cost){
                    paid=cost;held++;earnings-=cost;f.till-=cost
                    f.say("船家捎来一份"+goods+"，付了"+cost+"文。")
                }else{buy=false;f.say("留足工钱后不够补货，船家没买。")}
            }
            if(loading||!fast&&!sailing)return
            depart=now;arrive=now+travel
            f.say((if(fast)"快船" else "南埠回船")+"捎走了"+goods+"，约"+travel+"秒到。")
        }else if(now>=arrive){
            val late=arrive>due
            val sale=if(late)gross/2 else gross
            val extra=if(late)0 else f.river?.journey?.arrive(f,buyer)?:0
            val premium=if(late)0 else f.river?.works?.arrival()?:0
            val income=extra+premium+max(0,sale-fee)
            net=income-paid
            earnings+=income;f.till+=income
            pressure[item]=max(-1,pressure[item]-1)
            finish(f,(if(late)"迟到折半" else if(extra>0)"准时送到，船行加5文" else "准时送到")+(if(late)"" else (if(premium>0)"，驿桥添4文" else "")+"，捎木一根")+"，船钱"+min(fee,sale)+"文"+(if(paid>0)"、补货"+paid+"文" else "")+"，实收"+net+"文。")
        }
    }
    private fun finish(f:Households,line:String){
        result=line
        f.river?.journey?.note(goods+" · "+(if(arrive<0)"误船退货" else if(arrive>due)"迟到折半" else "准时送达")+"，实收 $net 文")
        last="第"+f.day+"日 · "+buyer+" · "+line
        f.say(buyer+"，"+line)
    }
    fun endDay(){
        for(i in 0..1)if(i!=item)pressure[i]-=pressure[i].sign
        item=-1;price=0;qty=0;held=0;buy=false;cost=0;paid=0;fast=false;reserve=false
        depart=-1.0;arrive=-1.0;result="";net=0
    }
}
