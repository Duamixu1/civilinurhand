package studio.duami.hewan

import kotlin.math.*

/** Local XY are the printed page. Z points toward the reader. */
internal class Folio(private val emulator:Boolean){
    var progress=0f
        private set
    private var held=false
    private var armed=false
    fun tick(open:Boolean,dt:Float){
        progress=(progress+dt*if(open)1.65f else -2.6f).coerceIn(0f,1f)
    }
    private val u get()=progress*progress*(3-2*progress)
    val x get()=if(emulator).088f-.12f*u else .089f*(1-u)
    val y get()=if(emulator)-.136f+.043f*u else -.203f+.083f*u
    val z get()=if(emulator)-.53f else -.455f
    val pitch get()=if(emulator)-.57f+.22f*u else -.86f+.31f*u
    val scale get()=if(emulator).205f+u*.257f else .237f+u*.31f
    val turn get()=-PI.toFloat()*u
    fun local(v:P):P{
        val a=v.y-y
        val b=v.z-z
        return P((v.x-x)/scale,(cos(pitch)*a+sin(pitch)*b)/scale,(-sin(pitch)*a+cos(pitch)*b)/scale)
    }
    fun sample(points:List<P>,open:Boolean):String?{
        val hit=points.firstOrNull{it.z in -.055f.. .065f && abs(it.y)<.16f && it.x in (if(open)-.36f else 0f).. .365f}
        if(hit==null){
            if(points.any{abs(it.z)<.105f && abs(it.y)<.18f && abs(it.x)<.39f})return null
            held=false
            armed=true
            return null
        }
        if(held||!armed)return null
        held=true
        if(!open)return "开册"
        if(abs(hit.x)<.019f)return null
        val row=floor((.10f-hit.y)/.05f).toInt()
        return when{
            row in 0..3->"点名"+(row+if(hit.x>0)4 else 0)
            hit.y<-.103f->when{hit.x<-.18f->"供品";hit.x<0->"赛会";hit.x>.18f->"回河湾";else->"翻页"}
            else->null
        }
    }
}

internal data class Approach(val x:Float,val z:Float,val step:Float,val yaw:Float,val bow:Float)
internal fun approach(elapsed:Float,who:Int):Approach{
    val u=(elapsed/1.65f).coerceIn(0f,1f)
    val stride=sin(4*PI.toFloat()*u)*min(1f,6*(1-u))
    val walk=1-(1-u)*(1-u)*(.6f*u+1)
    val nod=sin(PI.toFloat()*((elapsed-1.65f)/.52f).coerceIn(0f,1f))
    val start=if(who%2==0)-1.4f else 2.1f
    return Approach(start+(.65f-start)*walk,.1f+1.94f*walk,stride,
        atan2(.65f-start,1.94f)*(1-walk)-.13f*walk,.135f*nod)
}
