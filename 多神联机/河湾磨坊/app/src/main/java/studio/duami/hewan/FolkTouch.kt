package studio.duami.hewan

import kotlin.math.*

// Samples are in the same table coordinates as the animated feet. Test the
// finger's own approach against today's pose, so a passing actor cannot tap itself.
internal class FolkTouch {
    private class Trace {
        var last=0L
        var origin:P?=null
        var candidate=-1
        var since=0L
        var locked=false
    }
    private val traces=Array(2){Trace()}
    private var until=0L
    fun suspend(now:Long){
        until=now+420
        for(t in traces){t.origin=null;t.candidate=-1;t.locked=true}
    }
    private fun distance(v:P,b:FolkPose):Float{
        val h=(v.y-b.y).coerceIn(1f*b.scale,3.8f*b.scale)
        return hypot(hypot(v.x-b.x,v.z-b.z),v.y-b.y-h)
    }
    fun sample(hands:List<Finger>,poses:List<FolkPose>,scale:Float,now:Long):Int?{
        if(now<until)return null
        for(hand in hands){
            val t=traces[hand.id]
            if(now-t.last>130||hand.pinch){t.origin=null;t.candidate=-1}
            t.last=now
            if(hand.pinch)continue
            val v=hand.tip
            val i=poses.indices.minByOrNull{distance(v,poses[it])}?:continue
            val b=poses[i]
            val radius=1.1f*b.scale+.009f/scale
            val d=distance(v,b)
            if(d>radius+.009f/scale){
                t.locked=false;t.origin=v;t.candidate=-1
                continue
            }
            val from=t.origin?:continue
            if(t.locked)continue
            if(d>radius){t.candidate=-1;continue}
            if(t.candidate!=i){
                if((distance(from,b)-d)*scale<.007f)continue
                t.candidate=i;t.since=now
            }else if(now-t.since>=32){
                suspend(now)
                return i
            }
        }
        return null
    }
}
