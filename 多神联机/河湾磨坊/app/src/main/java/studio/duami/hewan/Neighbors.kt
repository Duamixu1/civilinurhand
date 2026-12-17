package studio.duami.hewan

import kotlin.math.*

internal data class Exchange(val speaker:Int,val listener:Int,val words:String,val start:Double,val end:Double)

private val bidding=listOf("这趟我熟，你也去","我也想去","我跑得快！你也来","我腿脚还利索，你也来")
private val answer=listOf("嗯，凭手艺吃饭。","我也试试，不成就换一家。","那咱俩比比脚程！","试试呗，我可不让你。")
private val offer=listOf("趁热，给你留了一碗。","这碗磨得细，你尝尝。","我给你盛了满满一碗！","慢些喝，可烫着呢。")
private val reply=listOf("暖和！明儿我帮你捎东西。","好香，回头给你补补袖口。","真稠！明早我也去搭把手。","这口热的，暖到心里了。")
private val comfort=listOf("明早我去桥头喊你。","明早一道走，好不好？","明天我替你留意工牌！","先歇歇脚，明儿再去。")
private val regret=listOf("白跑一趟，明早得赶早。","针线还在，今晚缝两针。","鞋底又薄啦，明早我先跑。","今儿没接着活，倒歇了脚。")
private val thanks=listOf("好身手，谢啦！","多亏你搭手，省了好些力气。","嘿，接住啦！多谢！","有你帮忙，我就省劲啦。")

// One shared conversation for the whole street. Following somebody never changes the cast.
internal fun Households.exchange():Exchange? {
    river?.works?.mealLine(this)?.let{return it}
    river?.neighbors?.talk(this)?.let{return it}
    if(time<4){
        if(lastGuest>=0&&lastCook>=0){
            return if(time<2)Exchange(lastGuest,lastCook,people[lastCook].name+"，昨晚的热饭，谢啦！",0.0,2.0)
            else Exchange(lastCook,lastGuest,"别客气，今儿一道去瞧工牌。",2.0,4.0)
        }
        val pairs=people.flatMap{a->people.filter{b->b.id>a.id&&a.want>=0&&a.want==b.want}.map{b->a to b}}
        if(pairs.isEmpty())return null
        val pair=pairs[(day-1)%pairs.size]
        val (a,b)=if(day%2==1)pair else pair.second to pair.first
        if((village?.bond(a.id,b.id)?:0)<=-2){
            return if(time<2)Exchange(a.id,b.id,"上回让你抢了先，这趟我得赶早。",0.0,2.0)
            else Exchange(b.id,a.id,"咱俩都别挤，听掌柜的。",2.0,4.0)
        }
        val line=bidding[a.id]+trades[a.want]+if(a.id==1)"，你呢？" else "？"
        return if(time<2)Exchange(a.id,b.id,line,0.0,2.0)
            else Exchange(b.id,a.id,answer[b.id],2.0,4.0)
    }
    if(time>=24&&time<28){
        val idle=guest?:people.firstOrNull{it.job<0}?:return null
        val friend=if(guest!=null)orders[1] else orders.getOrNull(idle.want)?:people.firstOrNull{it.job>=0}
        friend?:return null
        if(guest!=null){
            return if(time<26)Exchange(friend.id,idle.id,offer[friend.id],24.0,26.0)
                else Exchange(idle.id,friend.id,reply[idle.id],26.0,28.0)
        }
        return if(time<26)Exchange(idle.id,friend.id,regret[idle.id],24.0,26.0)
            else Exchange(friend.id,idle.id,comfort[friend.id],26.0,28.0)
    }
    return null
}

internal fun Households.gratitude(p:Neighbor):Exchange?{
    if(p.job<0||help[p.job]<1f||p.job==0&&river?.works?.ready(0)==true)return null
    val start=max(assistedAt[p.job],when(p.job){0->4.1;2->14.0;else->0.0})
    if(time<start||time>=start+1.65)return null
    val line=when{
        p.job==0&&p.id==2->"桥稳啦！瞧我跑得快不快！"
        p.job==2&&p.id==0->"好臂力！这篓可不轻。"
        p.job==1&&p.id==1&&guest!=null->"多谢！这碗给"+guest!!.name+"留着。"
        else->thanks[p.id]
    }
    return Exchange(p.id,-1,line,start,start+1.65)
}

internal class Acting {
    var headYaw=0f
    var pitch=0f
    var roll=0f
    var raise=0f
    var wave=0f
    var sip=0f
    var speaking=false
    fun pose(f:Households,i:Int,poses:List<FolkPose>,talk:Exchange?,viewer:P){
        val b=poses[i]
        val t=f.time.toFloat()
        val thanks=f.gratitude(f.people[i])
        val line=thanks?:talk
        headYaw=0f;pitch=0f;roll=0f;raise=0f;wave=0f;sip=0f;speaking=false
        if(t>=25&&t<28&&f.people[i].ate){
            val u=((t-25f-.37f*i)/1.35f).coerceIn(0f,1f)
            sip=sin(PI.toFloat()*u).coerceAtLeast(0f)
        }
        if(line==null)return
        speaking=line.speaker==i
        if(!speaking&&line.listener!=i)return
        val other=poses.getOrNull(if(speaking)line.listener else line.speaker)
        val dx=(other?.x?:viewer.x)-b.x
        val dz=(other?.z?:viewer.z)-b.z
        val desired=atan2(dx,dz)-b.yaw
        val delta=atan2(sin(desired),cos(desired))
        val since=(f.time-line.start).toFloat()
        val left=(line.end-f.time).toFloat()
        // Keep both neighbours facing one another through the change of speaker.
        val edge=when{
            thanks!=null||line.listener<0||line.start>=18->min(since,left)
            t<4->min(t,4-t)
            else->min(t-24,28-t)
        }
        val u=(edge*3.1f).coerceIn(0f,1f)
        val weight=u*u*(3-2*u)
        val head=delta.coerceIn(-.88f,.88f)
        b.yaw+=(delta-head)*weight
        headYaw=head*weight
        if(thanks!=null||line.listener<0){
            val look=atan2(viewer.y-b.y-3.2f,hypot(dx,dz)).coerceIn(.32f,.87f)
            b.lean*=1-weight
            val nod=max(0f,sin((since-.46f)*4.8f))
            pitch=weight*(-look+.38f*nod)
            raise=weight*when(i){0->1.34f;1->1.05f;2->1.6f;else->.61f}
            wave=weight*sin(since*if(i==2)16f else 9f)*if(i==3).09f else .32f
            if(i==3)b.lean+=nod*.18f
            return
        }
        val beat=max(0f,sin((since-.4f)*5f))
        if(speaking){
            sip=0f
            pitch=weight*(.08f*sin(since*12f)-.1f)
            roll=weight*when(i){1->-.16f;2->.11f;else->.04f}
            if(t<4)raise=weight*beat*when(i){0->.48f;1->.28f;2->.95f;else->.18f}
            if(i==2&&t<4)b.y+=beat*.16f*weight
        }else{
            pitch=weight*beat*(if(i==3).3f else .2f)
            roll=weight*.09f
        }
    }
}
