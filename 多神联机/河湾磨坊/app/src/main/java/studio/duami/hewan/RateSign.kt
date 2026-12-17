package studio.duami.hewan

import kotlin.math.abs

/** One pinch, one turn. Disarm on tracking gaps and require an open
 * hand near the sign before a new pinch can acquire it. */
internal class RateSign {
    companion object {
        const val X=12.1f
        const val Y=3.88f
        const val Z=3.7f
    }
    private var owner=-1
    private var start=0f
    private var last=0L
    private var ready=-1
    var latched=false
        private set
    var drag=0f
        private set
    var near=false
        private set
    fun clear(){
        owner=-1;ready=-1;near=false;drag=0f;latched=false
    }
    fun sample(hands:List<Finger>,now:Long,flip:()->Unit):Boolean{
        if(now-last>140)clear()
        last=now
        val h=hands.firstOrNull{it.id==owner}?:if(owner<0)hands.firstOrNull{it.tip.near(X,Y,Z,3.3f)} else null
        if(h==null||!h.tip.near(X,Y,Z,if(owner<0)3.3f else 5.4f)){clear();return false}
        near=true
        if(!h.pinch){
            owner=-1;ready=h.id;latched=false;drag=0f
            return false
        }
        if(owner<0){
            if(ready!=h.id)return false
            owner=h.id;start=h.tip.x
        }
        if(!latched){
            drag=((h.tip.x-start)/1.9f).coerceIn(-1f,1f)
            if(abs(drag)>=1f){latched=true;drag=0f;flip()}
        }
        return true
    }
}
