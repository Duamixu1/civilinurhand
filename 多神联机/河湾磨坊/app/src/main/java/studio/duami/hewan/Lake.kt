package studio.duami.hewan

import kotlin.math.*
import org.json.JSONArray

internal data class Place(val name:String,val x:Float,val z:Float,val action:Int)
internal data class District(val name:String,val x:Float,val z:Float,val zoom:Float,val sites:List<Place>)
internal fun districts(data:String):List<District>{
    val rows=JSONArray(data)
    return List(rows.length()){i->
        val r=rows.getJSONObject(i)
        val points=r.getJSONArray("sites")
        District(r.getString("name"),r.getDouble("x").toFloat(),r.getDouble("z").toFloat(),
            r.getDouble("zoom").toFloat(),List(points.length()){j->
                val p=points.getJSONArray(j)
                Place(p.getString(0),p.getDouble(1).toFloat(),p.getDouble(2).toFloat(),p.optInt(3,-1))
            })
    }
}

internal data class Stop(val name:String,val x:Float,val z:Float,val words:List<String>)
internal val stops=listOf(
    Stop("河湾",66f,3f,listOf("搭桥","过桥")),
    Stop("磨坊",55f,8f,listOf("磨房","推磨")),
    Stop("豆浆摊",10f,33f,listOf("豆浆")),
    Stop("豆腐铺",23f,34f,listOf("豆腐")),
    Stop("南埠",-23f,24f,listOf("南部","船运","码头")),
    Stop("集市",-6f,33f,listOf("早市","市场")),
    Stop("酒楼",39f,29f,listOf("饭店","酒家")),
    Stop("茶馆",28f,16f,listOf("点茶","茶楼"))
)
internal fun hearStop(s:String)=stops.indexOfFirst{p->s.contains(p.name)||p.words.any{s.contains(it)}}

internal class Lake {
    var x=0f
    var z=0f
    var zoom=1f
    private var held=-1
    private var anchor=P(0f,0f,0f)
    private var started=0L
    private var moved=false
    fun clear(){held=-1}
    fun center(){x=0f;z=0f;zoom=1f;clear()}
    // One sample per tracking frame. The fingertip is already in moving model coordinates.
    fun drag(hands:List<Finger>,now:Long):Int{
        if(held<0){
            val hand=hands.firstOrNull{it.pinch&&abs(it.tip.x)<97&&abs(it.tip.z)<64&&it.tip.y in -4f..32f}?:return -1
            held=hand.id
            started=now
            anchor=hand.tip
            moved=false
            return -1
        }
        val h=hands.find{it.id==held}?:run{clear();return -1}
        val p=h.tip
        if(hypot(p.x-anchor.x,p.z-anchor.z)*zoom>2.7f)moved=true
        if(!h.pinch){
            clear()
            if(moved||now-started>600||anchor.y>14)return -1
            val near=stops.minByOrNull{hypot(it.x-anchor.x,it.z-anchor.z)}?:return -1
            return if(hypot(near.x-anchor.x,near.z-anchor.z)<5.5f)stops.indexOf(near) else -1
        }
        if(moved){
            x=(x+p.x-anchor.x).coerceIn(-94f,94f)
            z=(z+p.z-anchor.z).coerceIn(-62f,62f)
        }
        return -1
    }
}
internal val courses=listOf(
    floatArrayOf(0f,15f,19f,4f),floatArrayOf(13f,-7f,13f,5f),floatArrayOf(-18f,-8f,8f,3f),
    floatArrayOf(-24f,10f,5f,3f),floatArrayOf(33f,-5f,7f,4f),floatArrayOf(15f,20f,5f,1.6f)
)
