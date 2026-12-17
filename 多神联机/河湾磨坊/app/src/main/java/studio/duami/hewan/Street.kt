package studio.duami.hewan

import kotlin.math.*

internal class Street {
    private val offsets=FloatArray(4)
    private val lateral=FloatArray(4)
    private val attention=FloatArray(4)
    var beat=0f
    fun walk(f:Households,bs:List<FolkPose>,dt:Float){
        beat+=dt
        val t=f.time.toFloat()
        for((i,b) in bs.withIndex()){
            if(f.people[i].job<0 && t in 8f..18f){
                val yard=f.river?.journey?.hands?.indexOf(i+1)?:-1
                if(yard>=0){
                    val span=min(t-8,18-t)
                    b.x=8+(7+yard*9)*min(1f,span/2)
                    b.z=11.3f+5.1f*(span-2).coerceIn(0f,1f)
                    b.yaw=(if(span<2)PI.toFloat()/2 else 0f)+(if(t>15)PI.toFloat() else 0f)
                    b.y+=.39f*((span-2.6f)*2.5f).coerceIn(0f,1f)
                    b.wave=if(span<3)sin(10*t+i) else 0f
                    b.lean=if(span<3).09f else .2f+.13f*sin(t*5)
                    b.turn=.08f*cos(t*5);b.toe=0f
                    continue
                }
                // Wander out and back between calls for work. Avoid the mill and river.
                val u=min(t-8,18-t).coerceIn(0f,2f)*.5f
                val r=u*u*(3-2*u)
                val far=(f.day+i)%2==0
                val dx=when(i){0->-1.4f;1->6f;2->-1f;else->4.2f}
                val dz=when(i){0->8f;1->-5f;2->4f;else->3f}*(if(far)1f else .68f)
                b.x+=dx*r;b.z+=dz*r
                if(u<1){
                    b.yaw=atan2(dx,dz)+if(t>13)PI.toFloat() else 0f
                    b.wave=sin(beat*7)*sin(u*PI.toFloat())
                }else when(i){
                    0->{b.yaw=-1.65f;b.turn=.13f*cos(beat)}
                    1->{b.yaw=2.6f;b.lean=.16f+.09f*sin(beat*4)}
                    2->{b.yaw=-1.4f;b.y+=.39f*max(0f,sin(beat*4))}
                    3->{b.yaw=1.9f;b.lean=.28f+.17f*cos(beat*2)}
                }
            }
        }
        // Start yielding before bodies intersect. Stable lanes prevent jitter on crossing.
        for((i,b) in bs.withIndex()){
            var push=0f;var side=0f
            if(t in 4f..24f||t>29)for((j,c) in bs.withIndex())if(i!=j){
                val d=hypot(b.x-c.x,b.z-c.z)
                if(d<3.5f){
                    val amount=(if(i<j)-1f else 1f)*min(1.2f,(3.5f-d)*.82f)
                    if((b.z+c.z)*.5f>13.5f)side+=amount else push+=amount
                }
            }
            lateral[i]+=(side.coerceIn(-1.65f,1.65f)-lateral[i])*(1-exp(-12*dt))
            offsets[i]+=(push.coerceIn(-1.65f,1.65f)-offsets[i])*(1-exp(-12*dt))
        }
        for((i,b) in bs.withIndex()){b.x+=lateral[i];b.z+=offsets[i]}
    }
    fun greet(i:Int,b:FolkPose,a:Acting,tip:P?,dt:Float){
        val near=tip!=null&&hypot(hypot(b.x-tip.x,b.z-tip.z),b.y+3-tip.y)<5.2f
        attention[i]+=((if(near)1f else 0f)-attention[i])*(1-exp(-6*dt))
        val w=attention[i]
        if(w<.01f||a.speaking||a.sip>0)return
        if(tip!=null&&near){
            val d=atan2(tip.x-b.x,tip.z-b.z)-b.yaw
            a.headYaw=atan2(sin(d),cos(d)).coerceIn(-1f,1f)*w
        }
        a.pitch=w*(-.46f+.15f*sin(beat*4))
        when(i){
            0->a.raise=w*.86f
            1->a.roll=w*.24f
            2->{a.raise=1.52f*w;a.wave=.42f*w*sin(beat*12)}
            3->b.lean+=w*.22f
        }
    }
}
