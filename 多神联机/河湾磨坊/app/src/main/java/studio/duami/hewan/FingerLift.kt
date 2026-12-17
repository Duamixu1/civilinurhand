package studio.duami.hewan

import kotlin.math.*

internal class FingerLift {
    private var owner=-1
    private var since=0L
    private var last=0L
    private var riding=false
    private var pinch=false
    private var point=P(0f,0f,0f)
    private var pos=point
    private var back=0f
    var id=-1
        private set
    val held get()=riding&&back==0f
    fun clear(){owner=-1;id=-1;back=0f;riding=false}
    fun release(){
        if(held)back=.001f else if(!riding)clear()
    }
    fun sample(f:Households,bs:List<FolkPose>,hands:List<Finger>,now:Long):Boolean{
        if(back>0)return true
        if(now-last>150)release()
        last=now
        if(back>0)return true
        if(owner<0){
            for(h in hands){
                if(!h.pinch&&!h.up)continue
                val i=bs.indices.firstOrNull{
                    val b=bs[it]
                    (f.time<3.5||f.time in 8.0..17.5&&f.people[it].job<0)&&
                        h.tip.near(b.x,b.y+(if(h.pinch)2f else 0f),b.z,1.95f)
                }?:continue
                owner=h.id;id=i;since=now;pinch=h.pinch
                break
            }
        }
        if(owner<0)return false
        val h=hands.find{it.id==owner&&if(pinch)it.pinch else it.up}
        if(h==null){release();return true}
        val b=bs[id]
        if(!riding){
            if(!h.tip.near(b.x,b.y+(if(pinch)2f else 0f),b.z,2.36f)){clear();return false}
            if(now-since<310)return true
            riding=true;pos=P(b.x,b.y,b.z)
        }
        // Stay over the broad east bank and the quay. Never place a resident in water.
        val z=h.tip.z.coerceIn(7f,22f)
        point=P(h.tip.x.coerceIn(7.5f,if(z>13)12f else 24f),
            (h.tip.y+(if(pinch)-1.6f else .35f)).coerceIn(.4f,14f),z)
        return true
    }
    fun draw(bs:List<FolkPose>,dt:Float){
        if(!riding)return
        val b=bs[id]
        if(back>0){
            back+=dt
            val u=((back-.45f)/1.6f).coerceIn(0f,1f)
            b.y+=(pos.y-b.y)*(1-back/.45f).coerceAtLeast(0f)
            b.x=pos.x+(b.x-pos.x)*u;b.z=pos.z+(b.z-pos.z)*u
            b.wave=if(u>0)sin(back*11) else 0f
            if(u>=1)clear()
        }else{
            val k=1-exp(-13*dt)
            pos=P(pos.x+(point.x-pos.x)*k,pos.y+(point.y-pos.y)*k,pos.z+(point.z-pos.z)*k)
            b.x=pos.x;b.y=pos.y;b.z=pos.z;b.wave=0f;b.lean=.09f
        }
    }
}
