package studio.duami.hewan

import kotlin.math.*

internal class Harbor {
    var phase="sail"
    var travel=0f
    internal var delay=0f
    var lift=0f
    var trips=0
    var next=0
    val stock=IntArray(2)
    val waiting=IntArray(2)
    val work=FloatArray(2)
    val done=IntArray(2)
    val serve=FloatArray(2)
    val boost=FloatArray(2)
    var extra=0f
    var target=0
    internal var distance=0f
    internal var dir=0
    var steps=0f
    val loaded get()=phase=="sail"||phase=="dock"
    val free get()=stock[0]==0&&stock[1]==0
    fun untilSecondLift():Float {
        fun travelTime(d:Float)=d-min(extra,d/2.8f)*1.8f
        if(trips>=2)return 0f
        if(trips==0){
            val left=when(phase){
                "lift"->(1-lift)*1.6f
                "sail"->travelTime((1-travel)*8.4f)+3.6f+1.6f
                else->3.6f-delay+1.6f
            }
            return left+9+3.5f+8.4f+3.6f
        }
        val left=when(phase){
            "lift"->return 0f
            "dock"->return 3.6f-delay
            "return"->9*travel+3.5f+8.4f
            "load"->3.5f-delay+8.4f
            else->(1-travel)*8.4f
        }
        return travelTime(left)+3.6f
    }
    val x get()=-1.4f+4.4f*travel
    val z get()=18.35f+15.65f*travel
    private val length get()=if(target==1)34f else 26f
    val going get()=dir==1
    val px get()=15+(if(target==1)-1 else 1)*(distance-5).coerceIn(0f,length)
    val pz get()=39+min(5f,distance)-max(0f,distance-length-5)
    val facing get()=(when{distance<5->0f;distance>5+length->3.14159f;target==1->-1.5708f;else->1.5708f})+(if(dir<0)3.14159f else 0f)
    private var hit=-1
    private var palmId=-1
    private var bottom=0f

    fun boat(){
        if(phase=="dock"&&free)phase="lift" else extra=1.3f
    }
    fun help(i:Int){
        if(waiting[i]==0){next=i;return}
        boost[i]=.84f
        work[i]=min(1f,work[i]+.26f)
    }
    fun input(hands:List<Finger>){
        val finger=when{
            hands.any{it.tip.near(16f,3f,36.7f,3.7f)}->1
            hands.any{it.tip.near(41f,3.4f,38.9f,3.7f)}->2
            hands.any{it.tip.near(-19f,3.25f,38.9f,3.7f)}->3
            hands.any{it.tip.near(x,1f,z,3.9f)}&&phase!="dock"->0
            else->-1
        }
        if(finger!=hit)when(finger){
            0->boat()
            1->next=1-next
            2,3->help(finger-2)
        }
        hit=finger
        val hand=hands.firstOrNull{it.up&&it.palm.near(x,1f,z,6.2f)}
        if(phase!="dock"||!free||hand==null){palmId=-1;return}
        if(hand.id!=palmId){palmId=hand.id;bottom=hand.palm.y}
        lift=max(lift,((hand.palm.y-bottom)/3.1f).coerceIn(0f,.71f))
        if(lift>=.7f)boat()
    }
    fun tick(dt:Float){
        extra=max(0f,extra-dt)
        val sail=dt*if(extra>0)2.8f else 1f
        when(phase){
            "sail"->{
                travel=min(1f,travel+sail/8.4f)
                if(travel==1f){phase="dock";delay=0f;extra=0f}
            }
            "dock"->if(free){
                delay+=dt
                if(delay>=3.6f)boat() else lift=max(0f,lift-dt*.64f)
            }
            "lift"->{
                lift=min(1f,lift+dt/1.6f)
                if(lift==1f){
                    trips++;stock.fill(1);phase="return";lift=0f
                }
            }
            "return"->{
                travel=max(0f,travel-sail/9f)
                if(travel==0f){phase="load";delay=0f}
            }
            "load"->{
                delay+=sail
                if(delay>=3.5f){phase="sail";extra=0f}
            }
        }
        if(dir==0&&!free){
            target=if(stock[next]>0)next else 1-next
            stock[target]--;next=1-target
            dir=1;distance=0f
        }
        if(dir!=0){
            val step=dt*(if(going)5.9f else 7.6f)
            distance+=step*dir;steps+=step
            if(distance>=length+7.5f){
                distance=length+7.5f;waiting[target]++;dir=-1
            }else if(distance<=0f){distance=0f;dir=0}
        }
        for(i in 0..1){
            serve[i]=max(0f,serve[i]-dt)
            boost[i]=max(0f,boost[i]-dt)
            if(waiting[i]>0&&serve[i]==0f){
                work[i]+=dt/(if(i==1)9f else 11f)
                if(work[i]>=1f){
                    waiting[i]--;done[i]++;work[i]=0f;serve[i]=4.8f
                }
            }
        }
    }
}
