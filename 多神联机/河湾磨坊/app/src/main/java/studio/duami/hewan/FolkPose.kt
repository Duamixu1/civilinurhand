package studio.duami.hewan

import kotlin.math.*

internal class FolkPose(private val id:Int){
    private val a=listOf(9f to 10f,14f to 8f,19f to 10f,23f to 7f)[id]
    private val b=listOf(26.8f to 10f,29.6f to 7.5f,32.4f to 10f,29.6f to 12.5f)[id]
    private data class Stop(val t:Float,val x:Float,val z:Float)
    private val routes=Array(4){k->
        val j=k-1
        val path=mutableListOf(Stop(4f,a.first,a.second))
        fun at(t:Float,x:Float,z:Float){path.add(Stop(t,x,z))}
        when(j){
            0->{at(6.5f,8f,10f);at(10f,-12f,10f);at(10.6f,-12f,10f);at(15f,10f,10f);at(17f,19f,9f);at(18f,19f,4.8f)}
            1->{at(6f,19f,8f);at(8f,16.4f,1.2f);at(16f,16.4f,1.2f);at(18f,19f,7.8f)}
            2->{at(6f,10f,11f);at(9f,9.2f,23f);at(11.8f,9.5f,34f);at(14f,9.5f,34f);at(17f,9.3f,21.6f);at(20f,10f,10f)}
            else->{at(6f,14f,10f);at(8f,8f,11.3f);at(18f,8f,11.3f)}
        }
        at(if(j==2)22.8f else 21f,23.6f,9.6f);at(24f,b.first,b.second);at(29f,b.first,b.second);at(32f,a.first,a.second)
        path
    }
    val scale=floatArrayOf(1f,.97f,.86f,.9f)[id]
    var x=a.first
    var z=a.second
    var y=.33f
    var yaw=0f
    var wave=0f
    var lean=0f
    var turn=0f
    var toe=0f
    fun react(p:Neighbor,t:Float){
        toe=0f
        if(p.job<0&&t in 8f..18f){
            val beat=sin(PI.toFloat()*(t-8f)/10f)
            when(id){
                0->{yaw+=beat*.53f;turn+=beat*.12f}
                1->{lean+=beat*.09f;turn+=beat*.13f*sin(t*2.1f)}
                2->{
                    val glance=max(0f,sin(t*2.25f))
                    lean+=beat*(.1f+.18f*glance)
                    toe=beat*glance*.68f
                }
                3->{lean+=beat*.11f;turn+=beat*.085f}
            }
        }
        if(p.bought.isNotEmpty()&&t in 28f..29f){
            val bounce=abs(sin(2f*PI.toFloat()*(t-28f)))
            when(id){
                0->yaw+=bounce*.31f
                1->{turn=.16f*sin(2f*PI.toFloat()*(t-28f));lean-=bounce*.18f}
                2->{toe=.67f*bounce;y+=.18f*bounce;lean+=.12f*bounce}
                3->lean+=.18f*bounce
            }
        }
    }
    fun sideJob(p:Neighbor,t:Float,n:SideJobs,beat:Float){
        val carry=id==2&&n.cook>=0
        val sew=id==1&&n.sewing>0
        val wait=p.job<0&&id!=1&&id!=2&&n.cook>=0
        if(t<18||t>=24||!carry&&!sew&&!wait)return
        update(p.job,18f,beat)
        fun leg(start:Float,end:Float,u:Float,v:Float){
            if(t<start)return
            val dx=u-x;val dz=v-z
            val fraction=((t-start)/(end-start)).coerceIn(0f,1f)
            x+=dx*fraction;z+=dz*fraction
            yaw=atan2(dx,dz)
            wave=if(fraction<1)sin(beat*7+id) else 0f
            y=.33f+abs(wave)*.15f
            lean=.06f;turn=0f
        }
        if(wait){
            leg(19.6f,22.6f,23.6f,9.6f)
            leg(22.6f,24f,b.first,b.second)
        }else if(carry){
            leg(18f,19.1f,19f,5.4f)
            if(t>=19.1f&&t<19.6f){yaw=.7f;lean=.42f*sin((t-19.1f)*6.28f)}
            leg(19.6f,20.4f,19.7f,11.95f)
            leg(20.4f,21.5f,25.9f,11.95f)
            leg(21.5f,22f,26f,10.6f)
            leg(22f,24f,b.first,b.second)
        }else{
            leg(18f,18.85f,21.6f,2.36f)
            leg(18.85f,19.6f,28.6f,2.18f)
            if(t>=19.6f&&t<21.85f){yaw=0f;lean=.14f+.12f*sin(t*10);turn=.09f*cos(t*8)}
            leg(21.85f,22.8f,30.9f,5f)
            leg(22.8f,24f,b.first,b.second)
        }
    }
    fun update(j:Int,t:Float,beat:Float=t){
        x=a.first;z=a.second;yaw=.28f-id*.17f
        val route=routes[j+1]
        var move=false
        for(q in 1 until route.size){
            val start=route[q-1]
            val end=route[q]
            if(t<start.t||t>end.t)continue
            val r=(t-start.t)/(end.t-start.t)
            x=start.x+(end.x-start.x)*r;z=start.z+(end.z-start.z)*r
            move=end.x!=start.x||end.z!=start.z
            if(move)yaw=atan2(end.x-start.x,end.z-start.z)
            break
        }
        lean=.03f;turn=0f
        wave=if(move)sin(beat*(if(id==3)5 else 7)+id) else 0f
        y=.33f+.15f*abs(wave)
        when{
            t>=24&&t<=29->{yaw=atan2(29.6f-x,10f-z);lean=.16f+.12f*sin(6*t+id)}
            j==1&&t>=8&&t<16->{yaw=2.38f;lean=.19f+.16f*sin(beat*3.6f)}
            j==2&&t>=11.8f&&t<=14->{yaw=-1.22f;lean=.12f+.36f*sin((t-11.8f)*1.42f)}
            j<0&&t>=8&&t<=18->{yaw=-1.12f+.37f*cos(t*1.7f);lean=.24f;turn=.07f*sin(t*2)}
            t<4->{turn=.06f*cos(3*t+id);lean=.1f*sin(t*4+id)}
        }
    }
}
