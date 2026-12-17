package studio.duami.hewan

import kotlin.math.*

internal class Market {
    private val routes=listOf(
        listOf(24f to 6f,34f to 6f,44f to -1f),
        listOf(24f to 6f,34f to 6f,55f to 12f)
    )
    var sent=0
    var target=0
    var next=0
    var phase="wait"
    var x=24f
    var z=6f
    var yaw=1.5708f
    var roll=0f
    internal var index=1
    internal var clock=0f
    val waiting=IntArray(2)
    val done=IntArray(2)
    val work=FloatArray(2)
    val leave=FloatArray(2)
    val loaded get()=phase=="out"||phase=="unload"
    fun help(i:Int){
        if(waiting[i]>0)work[i]=min(1f,work[i]+.36f)
    }
    fun tick(dt:Float,cups:Int){
        for(i in 0..1){
            leave[i]=max(0f,leave[i]-dt)
            if(waiting[i]>0&&leave[i]==0f){
                work[i]+=dt/if(i==0)9f else 13f
                if(work[i]>=1){
                    waiting[i]--
                    done[i]++
                    work[i]=0f
                    leave[i]=5f
                }
            }
        }
        when(phase){
            "wait"->if(sent<cups){
                target=next;next=1-target;sent++
                phase="out";index=1;clock=0f
            }
            "unload"->{
                clock+=dt
                if(clock>=1.3f){
                    waiting[target]++;phase="back";index=1
                }
            }
            else->{
                val (a,b)=routes[target][index]
                val dx=a-x
                val dz=b-z
                val d=hypot(dx,dz)
                val step=min(d,dt*5.7f)
                yaw=atan2(dx,dz)
                if(d>0){x+=step*dx/d;z+=step*dz/d;roll+=step/.82f}
                if(d<=step+.0001f){
                    x=a;z=b
                    if(phase=="out"){
                        index++
                        if(index==3)phase="unload"
                    }else{
                        index--
                        if(index<0){phase="wait";yaw=1.5708f}
                    }
                }
            }
        }
    }
}
