package studio.duami.hewan

import kotlin.math.*

internal data class P(val x:Float,val y:Float,val z:Float) {
    fun near(a:Float,b:Float,c:Float,r:Float) = (x-a)*(x-a)+(y-b)*(y-b)+(z-c)*(z-c)<r*r
}

internal data class Finger(val id:Int, val tip:P, val palm:P, val up:Boolean, val pinch:Boolean)

internal class Mill(val day:Morning?=null) {
    var market=Market()
    var river:River?=null
    var harbor=Harbor()
    private var marketHit=-1
    fun marketInput(hands:List<Finger>){
        val hit=when{
            hands.any{it.tip.near(34f,2f,3.7f,3.7f)}->2
            hands.any{it.tip.near(44f,3.3f,-3.42f,3.7f)}->0
            hands.any{it.tip.near(55f,3.3f,9.58f,3.7f)}->1
            else->-1
        }
        if(hit!=marketHit&&hit>=0){
            if(hit==2)market.next=1-market.next
            else if(market.waiting[hit]>0)market.help(hit)
            else market.next=hit
        }
        marketHit=hit
    }
    var x=-20f
    var z=7f
    var y=.37f
    var yaw=1.57f
    var dir=1
    var t=0f
    var phase="approach"
    var steps=0f
    var wait=0f
    var bridge=false
    var pending=false
    var palm=0f
    var boards=0f
    var manual=0f
    var test=0f
    var inside=false
    var delivered=0
    var angle=0f
    var power=0f
    var fill=0f
    var cups=0
    var stroke=0
    private var owner=-1
    private var lastTrace=0f
    private var pinchHeld=false
    private var latched=false
    private var lastX:Float?=null
    private var pushing=-1
    fun toggleRoom(){
        inside=!inside
        latched=true
        stroke=0
        if(!bridge) boards=0f
        lastX=null
    }
    fun build(){
        if(bridge)return
        bridge=true
        pending=false
    }
    fun remove(){
        if(river?.works?.ready(0)==true)return
        if(phase=="cross"){pending=true;return}
        bridge=false
        boards=0f
        pending=false
        stroke=0
    }
    fun input(hands:List<Finger>){
        val door=hands.any { if(inside) it.tip.near(16.7f,3.75f,.7f,.62f) else it.tip.near(14f,4.6f,2f,3.5f) }
        if(door&&!latched){toggleRoom();return}
        if(!door&&hands.isNotEmpty())latched=false
        if(inside){
            val hand=hands.firstOrNull { it.pinch&&it.tip.near(19f,2.8f,.1f,1.95f) }
            if(hand!=null&&hand.id==pushing)lastX?.let {push(abs(hand.tip.x-it).coerceAtMost(.34f)*1.8f)}
            lastX=hand?.tip?.x
            pushing=hand?.id?:-1
            return
        }
        val fresh=hands.any {it.pinch}
        if(bridge&&!pinchHeld&&hands.any {it.pinch&&it.tip.near(0f,.65f,11f,3.6f)})remove()
        pinchHeld=fresh
        for(h in hands) {
            if(h.up&&h.palm.near(0f,0f,10f,5.6f)){
                palm=.34f
                continue
            }
            val p=h.tip
            if(bridge||h.pinch||abs(p.y) > 4f||abs(p.z-10f)>3.8f||abs(p.x)>9f)continue
            if(stroke==0&&abs(p.x)>3.6f){
                stroke=if(p.x<0)-1 else 1
                owner=h.id
                lastTrace=t
            }
            if(stroke!=0&&h.id==owner){
                val n=(4.5f-p.x*stroke).coerceIn(0f,9f)
                if(n<=boards+4f){
                    boards=n
                    lastTrace=t
                    if(n>=8.6f)build()
                }
            }
        }
        if(!bridge&&t-lastTrace>.36f){boards=0f;stroke=0}
    }
    val stock get()=river?.hopper ?: 1+2*delivered-cups
    fun push(n:Float){if(stock>0)power=min(4.7f,power+n)}
    private fun arrive(s:String){phase=s;wait=0f}
    private fun go(a:Float,b:Float,dt:Float):Boolean{
        val dx=a-x
        val dz=b-z
        val d=hypot(dx,dz)
        val step=min(d,dt*3.9f)
        if(d>.001f){
            yaw=atan2(dx,dz)
            x+=step*dx/d;z+=step*dz/d
            steps+=step*1.54f
        }
        return d<=step+.001f
    }
    fun tick(dt:Float){
        if(day?.ended==true)return
        if(day!=null&&t<Morning.CLOSE&&t+dt>Morning.CLOSE){
            val part=Morning.CLOSE-t
            step(part)
            if(!day.ended)step(dt-part)
        }else step(dt)
    }
    private fun step(dt:Float){
        t+=dt;wait+=dt
        palm=max(0f,palm-dt);manual=max(0f,manual-dt)
        if(stock>0){
            val base=if(day?.job==Work.MILL||river?.works?.ready(1)==true).72f else .36f
            val turn=min(dt*(base+power),(1f-fill)*9f)
            angle+=turn
            power*=exp(-dt*2)
            fill+=turn/9f
            if(fill>=.999999f){
                fill=0f; cups++
                if(stock==0)power=0f
            }
        }
        market.tick(dt,cups)
        harbor.tick(dt)
        if(bridge)boards=min(9f,boards+dt*16)
        val s=dir.toFloat()
        y=.37f
        if(day!=null&&phase=="wait"&&t>=17f)arrive("bank")
        when(phase){
            "approach"->if(go(-5.65f*s,10f,dt))arrive("wait")
            "wait"->{
                yaw=s*1.57f
                test=if(palm+manual>0||bridge&&boards>=9)test+dt else 0f
                if(test>.45f){test=0f;arrive("cross")}
                else if(wait>8&&!bridge&&palm+manual==0f)arrive("bank")
            }
            "cross"->if(!bridge&&palm+manual<=0)arrive("rescue") else if(go(5.65f*s,10f,if(river?.works?.ready(0)==true)dt*1.5f else dt)){
                arrive("end")
                if(pending)remove()
            }
            "rescue"->if(go(-5.65f*s,10f,dt*2.5f))arrive("sit")
            "sit"->if(wait>1.1f)arrive("wait")
            "bank"->if(go(-10*s,10f,dt))arrive("detour")
            "detour"->if(go(-10*s,-9f,dt))arrive("arch")
            "arch"->{
                y=.38f+2.6f*max(0f,1-x*x/81)
                if(go(10*s,-9f,dt))arrive("return")
            }
            "return"->if(go(10*s,10f,dt))arrive("end")
            "end"->if(go(19*s,10f,dt))arrive("drop")
            "drop"->if(go(19*s,if(dir==1)4f else 6f,dt)){
                if(dir==1)delivered++
                arrive("rest")
            }
            "rest"->if(wait>2){dir=-dir;arrive("approach")}
        }
        day?.tick(this,dt)
    }
}
