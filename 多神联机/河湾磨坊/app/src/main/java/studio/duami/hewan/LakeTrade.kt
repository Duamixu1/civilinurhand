package studio.duami.hewan

import kotlin.math.*

internal data class Route(val name:String,val goods:String,val beans:Int,val meals:Int,val coins:Int,val opens:Int){
    val price get()=goods+if(coins>0)"收"+coins+"文" else "付"+(-coins)+"文"
    fun settle(f:Households):String{
        var landed=false
        val text=when{
            f.day<opens->"商路未通"
            f.till+coins<0->"银钱不足，改日再来"
            beans<0&&f.beans+beans<1->"留豆开磨，今夜不出货"
            meals<0&&f.meals+meals<1->"留饭过夜，今夜不出货"
            else->{f.beans+=beans;f.meals+=meals;f.till+=coins;landed=true;price}
        }
        if(landed)f.river?.life?.landed(f,opens-1)
        return name+" · "+text
    }
}
// Stable order matches west-lake.json. Reserve the last portion and the mill's seed stock.
internal val routes=listOf(
    Route("涌金市廛","送饭一份",0,-1,5,2),
    Route("南屏塔影","送饭两份",0,-2,11,4),
    Route("龙山江口","进豆两担",2,0,-5,3),
    Route("龙井烟霞","茶农捎饭两份",0,2,-5,6),
    Route("苏堤六桥","船家捎饭一份",0,1,-3,5),
    Route("灵隐天竺","送豆一担",-1,0,6,7),
    Route("孤山断桥","茶棚收豆饭各一",-1,-1,12,8),
    Route("葛岭水磨","进豆一担",1,0,-2,1)
)
internal fun Households.manifest():String{
    val i=if(route>=0)route else routes.indexOfFirst{it.opens==(day-1)%8+1}
    return "通商 "+min(8,day)+"/8  "+routes[i].name+" · "+routes[i].price
}
