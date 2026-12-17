package studio.duami.hewan

import kotlin.math.*

internal enum class Work { BEANS, MILL, WALK, DOCK, UNLOAD, PAID_MILL, PAID_BOAT, MISSED }
internal data class Payment(val from:String,val to:String,val amount:Int,val label:String)

// One active contract per resident. The quoted wage stays reserved until
// completion; nobody else can claim the same second-boat shift.
internal class Morning(val wage:Int=5) {
    init { require(wage==5||wage==9) }
    companion object {
        const val CLOSE=48f
        const val WALK=12f
        private val route=listOf(19f to 4f,19f to 10f,11f to 16f,10f to 29f,9f to 34f)
        private val path=route.zipWithNext{a,b->hypot(b.first-a.first,b.second-a.second)}
        private val length=path.sum()
    }
    val cash=mutableMapOf("长根" to 22,"磨坊" to 15,"船主" to 8,"饭摊" to 0,"木匠" to 0)
    val entries=mutableListOf<Payment>()
    val wallet get()=cash.getValue("长根")
    var job=Work.BEANS
        private set
    var start=0f
    var boatIn:Float?=null
    var rate=6
    var employer="磨坊"
    var reason="先把这担豆送到磨坊。"
    var bowlAt:Float?=null
    var closed=false
    var ontime=false
    var ended=false
    var fixed=false
    var mealBalance=0
    val atDock get()=job==Work.DOCK||job==Work.UNLOAD||job==Work.PAID_BOAT||job==Work.MISSED
    val done get()=job==Work.PAID_MILL||job==Work.PAID_BOAT||job==Work.MISSED

    private fun pay(from:String,to:String,amount:Int,label:String){
        check(cash.getValue(from)>=amount && entries.none{it.label==label})
        cash[from]=cash.getValue(from)-amount
        cash[to]=cash.getValue(to)+amount
        entries.add(Payment(from,to,amount,label))
    }
    private fun finish(result:Work){
        if(result!=Work.MISSED)pay(employer,"长根",rate,if(result==Work.PAID_BOAT)"卸船" else "帮磨")
        job=result;rate=0
    }
    private fun choose(g:Mill){
        pay("磨坊","长根",6,"送豆")
        start=g.t
        val eta=g.harbor.untilSecondLift()
        boatIn=eta
        val canReach=eta>WALK && cash.getValue("船主")>=8
        if(canReach&&8>wage){
            reason="赶得上第二船，卸货多挣 "+(8-wage)+" 文。"
            job=Work.WALK;rate=8;employer="船主"
        }else{
            reason=if(canReach)"磨坊加到 9 文，比卸船多一文。" else "脚程要 12 秒，赶不上船，留下帮磨。"
            job=Work.MILL;rate=wage
        }
        g.phase="work";g.test=0f;g.yaw=PI.toFloat()
    }
    private fun walk(g:Mill,age:Float,dt:Float){
        var d=length*min(1f,age/WALK)
        for(i in path.indices){
            val (x,z)=route[i]
            val dx=route[i+1].first-x
            val dz=route[i+1].second-z
            if(d<=path[i]||i==path.lastIndex){
                g.x=x+dx*d/path[i];g.z=z+dz*d/path[i];g.yaw=atan2(dx,dz)
                g.steps+=dt*length/WALK*1.54f
                return
            }
            d-=path[i]
        }
    }
    fun tick(g:Mill,dt:Float){
        if(g.cups>=2&&bowlAt==null)bowlAt=g.t
        if(!closed&&g.t>=CLOSE){closed=true;ontime=g.cups>=2}
        if(job==Work.BEANS&&g.delivered>0)choose(g)
        val age=g.t-start
        val h=g.harbor
        if(job==Work.MILL&&age>=12f)finish(Work.PAID_MILL)
        if(job==Work.WALK){
            walk(g,age,dt)
            if(h.trips>=2||h.trips==1&&h.phase=="lift")finish(Work.MISSED)
            else if(age>=WALK){job=Work.DOCK;g.yaw=-1.3f}
        }
        if(job==Work.DOCK&&h.trips==1&&h.phase=="lift")job=Work.UNLOAD
        if(job==Work.UNLOAD&&h.trips==2)finish(Work.PAID_BOAT)
        if(closed&&done&&!ended){
            pay("长根","饭摊",4,"饭钱")
            mealBalance=wallet;fixed=wallet>=30
            if(fixed)pay("长根","木匠",30,"补船")
            ended=true
        }
    }
}
