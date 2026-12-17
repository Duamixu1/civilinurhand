package studio.duami.hewan

import kotlin.math.*

// Only count fresh, continuous motion. A single pose after tracking loss
// cannot complete a task, nor does game speed multiply hand movement.
internal class RiverHands {
    private var last=0L
    private var previous=listOf<Finger>()
    private var day=0
    var active=-1
        private set
    fun clear(){previous=emptyList();active=-1}
    fun sample(f:Households,hands:List<Finger>,now:Long):Boolean{
        val elapsed=now-last
        if(elapsed !in 1..130||day!=f.day)clear()
        day=f.day;last=now
        active=-1
        for(h in hands){
            val old=previous.firstOrNull{it.id==h.id}
            val v=h.tip;val boat=f.river?.g?.harbor
            when{
                f.available(0)&&h.up&&h.palm.near(0f,0f,10f,5.5f)->{
                    active=0
                    if(old!=null&&old.up&&old.palm.near(0f,0f,10f,5.5f))
                        f.assist(0,elapsed/420f)
                }
                f.available(1)&&h.pinch&&v.near(19f,2.8f,-1f,4.2f)->{
                    active=1
                    if(old!=null&&old.pinch&&old.tip.near(19f,2.8f,-1f,4.2f)){
                        val travel=hypot(v.x-old.tip.x,v.z-old.tip.z)
                        if(travel>.035f)f.assist(1,min(.24f,travel/4.5f))
                    }
                }
                f.available(2)&&v.near(boat?.x?:4f,2f,boat?.z?:36f,6f)&&(h.up||h.pinch)->{
                    active=2
                    if(old!=null&&(old.up||old.pinch)&&old.tip.near(boat?.x?:4f,2f,boat?.z?:36f,6f))
                        f.assist(2,min(.35f,max(v.y-old.tip.y,v.x-old.tip.x)/3.2f))
                }
            }
        }
        previous=hands
        return active>=0
    }
}
