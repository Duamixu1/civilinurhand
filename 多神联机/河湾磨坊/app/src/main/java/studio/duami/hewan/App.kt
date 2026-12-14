package studio.duami.hewan

import android.app.Application
import android.content.*
import android.content.pm.*
import android.os.SystemClock
import android.util.Log
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.*
import com.pico.spatial.core.ecs.*
import com.pico.spatial.core.ecs.Entity
import com.pico.spatial.core.math.*
import com.pico.spatial.tracking.hand.*
import com.pico.spatial.tracking.hmd.HMDTrackingProvider
import com.pico.spatial.ui.design.Button
import com.pico.spatial.ui.design.Text
import com.pico.spatial.ui.design.PicoTheme
import com.pico.spatial.ui.foundation.content.SpatialView
import com.pico.spatial.ui.foundation.content.panelSize
import com.pico.spatial.ui.foundation.dsl.*
import com.pico.spatial.ui.platform.LengthUnit
import com.pico.spatial.ui.platform.stub.SpatialLaunchActivity
import com.pico.spatial.ui.platform.containers.*
import kotlinx.coroutines.*
import kotlin.math.*

private const val PERM="com.picovr.permission.HAND_TRACKING"
private val ui=MainScope()
private var current:World?=null
private fun start(c:Context){
    ui.launch{Log.i("Hewan","stage "+c.openStage("mill",StageStyle.Mixed))}
}
private fun leave(c:Context){
    ui.launch{c.restoreWindowContainer("Hewan");delay(350);closeStage()}
}
class LaunchActivity:SpatialLaunchActivity()
class MillApp:Application(){
    override fun onCreate(){
        super.onCreate()
        launch(::entry)
        if(applicationInfo.flags and ApplicationInfo.FLAG_DEBUGGABLE!=0)
            androidx.core.content.ContextCompat.registerReceiver(this,object:BroadcastReceiver(){
                override fun onReceive(c:Context,i:Intent){
                    val cmd=i.getStringExtra("cmd")
                    when(cmd){
                        "start"->start(applicationContext)
                        "leave"->leave(applicationContext)
                        else->current?.command(cmd.orEmpty())
                    }
                }
            },IntentFilter("studio.duami.hewan.TEST"),androidx.core.content.ContextCompat.RECEIVER_EXPORTED)
    }
}
private fun entry(scope:SpatialAppScope)=with(scope){
    DefaultWindowContainer {
        PicoTheme {
            val ctx=LocalContext.current
            val ask=runCatching{rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()){start(ctx.applicationContext)}}.getOrNull()
            Column(Modifier.windowConstraints(width=860.dp,height=640.dp).background(Color(0xff173e37)).padding(48.dp),
              verticalArrangement=Arrangement.spacedBy(24.dp,Alignment.CenterVertically)){
                Text("掌 上 文 明",color=Color(0xffebbb75),fontSize=22.sp)
                Text("河湾磨坊",color=Color.White,fontSize=48.sp)
                Text("天刚亮，桥断了半截。\n第一担黄豆还得赶在早饭之前送到。",color=Color.White,fontSize=25.sp)
                Button(onClick={
                    if(ctx.checkSelfPermission(PERM)==PackageManager.PERMISSION_GRANTED||ask==null)start(ctx.applicationContext)
                    else runCatching{ask.launch(PERM)}.onFailure{start(ctx.applicationContext)}
                }){Text("去河湾",fontSize=23.sp)}
            }
        }
    }
    Stage(id="mill",immersion=Immersion(default=100,min=0,max=100)){PicoTheme{Play()}}
}

@Composable
private fun Play(){
    val c=LocalContext.current
    val w=remember{World()}
    val hmd=remember{runCatching{HMDTrackingProvider()}.getOrNull()}
    val hand=remember{runCatching{HandTrackingProvider()}.getOrNull()}
    DisposableEffect(Unit){
        current=w
        runCatching{c.minimizeWindowContainer("Hewan")}
        runCatching{hmd?.start()}
        runCatching{hand?.start()}
        onDispose{current=null;runCatching{hand?.stop()};runCatching{hmd?.stop()}}
    }
    LaunchedEffect(Unit){hmd?.dataFlow?.collect{
        val p=it.hmdPose
        w.head=p.position
        val f=p.rotation.rotateVector(Vector3(0f,0f,-1f))
        if(hypot(f.x,f.z)>.1f)w.heading=atan2(-f.x,-f.z)
    }}
    LaunchedEffect(Unit){hand?.dataFlow?.collect{d->
        w.hands=listOfNotNull(w.finger(d.left,0,d.leftPinch?.pinchValue?:0f),w.finger(d.right,1,d.rightPinch?.pinchValue?:0f))
        w.lastHand=SystemClock.uptimeMillis()
    }}
    val size=panelSize(.72f,.15f,LengthUnit.Meters)
    SpatialView(modifier=Modifier.fillMaxSize(),attachments={
        AttachmentPanel("buttons",size,AttachmentPanelComponent.Alignment.CENTER){
            Column(horizontalAlignment=Alignment.CenterHorizontally){
                Text(w.status,fontSize=17.sp,color=Color.White,modifier=Modifier.background(Color(0xcc153631)).padding(5.dp))
                Row(horizontalArrangement=Arrangement.spacedBy(5.dp)){
                    val main=when{
                        w.room->listOf("推磨","回河湾")
                        w.zone==2->listOf("送浆摊","送豆腐铺","煮浆","压板")
                        else->listOf("借手",if(w.laid)"拆桥" else "铺桥","进磨坊")
                    }
                    for(s in main)Button(onClick={w.command(s)}){Text(s,fontSize=15.sp)}
                }
                Row(horizontalArrangement=Arrangement.spacedBy(5.dp)){
                    val tabs=if(w.room) emptyList() else listOf("全镇","河湾","东街")
                    for(s in tabs+listOf("回正","退出"))Button(onClick={if(s=="退出")leave(c.applicationContext) else w.command(s)}){Text(s,fontSize=15.sp)}
                }
            }
        }
    },initial={content,attachments->
        try{
            w.build(c,attachments.entity("buttons"))
            content.addEntity(w.root)
            w.ready=true
            Log.i("Hewan","scene ready")
        }catch(e:Exception){Log.e("Hewan","load failed",e)}
    })
    LaunchedEffect(Unit){
        var last=SystemClock.uptimeMillis()
        while(isActive){
            val now=SystemClock.uptimeMillis()
            if(w.ready)w.update(((now-last)*.001f).coerceIn(0f,.075f))
            last=now;delay(16)
        }
    }
}
private fun group()=Entity().apply{components.set(TransformComponent())}
private fun Entity.place(x:Float,y:Float,z:Float,ry:Float=0f,rx:Float=0f,rz:Float=0f,size:Float=1f){
    val tr=components[TransformComponent::class.java]?:TransformComponent().also{components.set(it)}
    tr.setPosition(Vector3(x,y,z))
    tr.setEulerAngles(EulerAngles(rx*57.29578f,ry*57.29578f,rz*57.29578f))
    tr.setScaleVector(Vector3(size,size,size))
}
private class World{
    val root=group()
    val world=group()
    val person=group()
    val cart=group()
    var zone by mutableStateOf(0)
    val objs=mutableMapOf<String,Entity>()
    operator fun get(s:String)=objs.getValue(s)
    var g=Mill()
    var ready=false
    var status by mutableStateOf("河湾磨坊")
    var room by mutableStateOf(false)
    var laid by mutableStateOf(false)
    var head:Vector3?=null
    var heading=0f
    var face=0f
    var hands:List<Finger> = emptyList()
    var lastHand=0L
    var origin=Vector3(0f,1.6f,0f)
    var centered=false
    var factor=.01f
    var ox=0f
    var oy=-.26f
    var oz=-.58f
    private val emulator=android.os.Build.MODEL=="swan_oversea_arm64"
    private var tilt=0f
    suspend fun build(ctx:Context,panel:Entity?){
        root.addChild(world)
        world.addChild(person)
        world.addChild(cart)
        panel?.let{root.addChild(it);objs["panel"]=it}
        for(file in ctx.assets.list("").orEmpty().filter{it.endsWith(".glb")}){
            val proto=ctx.assets.openFd(file).use{Entity.loadSuspend(it,ModelFormat.GLTF)}
            val name=file.removeSuffix(".glb")
            val holder=when(name){
                "porter","load","legA","legB"->person
                "wheels","jar","cart"->cart
                else->world
            }
            if(name=="board"){
                repeat(9){i->
                    val plank=requireNotNull(proto.clone(Entity.CloneOptions(true,true)))
                    holder.addChild(plank);objs["b$i"]=plank
                    plank.place(i-4f,.22f,10f);plank.enabled=false
                }
            }else{holder.addChild(proto);objs[name]=proto}
        }
        for(name in listOf("porter","master")){
            val eyes=this[name+"Eyes"]
            eyes.setParent(this[name])
            eyes.place(0f,3.35f,.684f)
        }
        this["stand"].place(19f,.18f,-2f)
        this["bag"].place(22.4f,1f,-.9f)
        this["knot"].place(0f,.18f,11.7f)
        reposition()
    }
    fun reposition(){
        origin=head?:origin;face=heading;centered=head!=null
        root.place(origin.x,origin.y,origin.z,face)
        factor=when{g.inside->.104f;zone==0->.007f;zone==2->.013f;else->.01f}
        ox=-factor*when{g.inside->19f;zone==0->18f;zone==2->47f;else->0f}
        oy=if(g.inside)-.51f else -.26f
        oz=if(g.inside)-.38f else -.58f
        if(emulator){
            oy=if(g.inside)-.38f else -.109f
            oz=if(g.inside)-.62f else -.94f
        }
        tilt=if(emulator&&!g.inside).46f else 0f
        world.place(ox,oy,oz,rx=tilt,size=factor)
        this["bell"].apply{if(g.inside)place(16.7f,3.75f,.7f,size=.62f)else place(14f,4.6f,2f,size=2f)}
        objs["panel"]?.place(0f,if(g.inside).15f else if(emulator).195f else .046f,-.86f)
        Log.i("Hewan","place $origin yaw=$face room="+g.inside)
    }
    fun local(v:Vector3):P{
        val dx=v.x-origin.x
        val dz=v.z-origin.z
        val z=sin(face)*dx+cos(face)*dz-oz
        val y=v.y-origin.y-oy
        return P((cos(face)*dx-sin(face)*dz-ox)/factor,(cos(tilt)*y+sin(tilt)*z)/factor,(cos(tilt)*z-sin(tilt)*y)/factor)
    }
    fun finger(p:HandPose?,id:Int,strength:Float):Finger?{
        if(p==null||p.handJoints.size<26)return null
        fun at(j:HandJoint.Index)=p.joint(j).position
        val palm=at(HandJoint.Index.PALM)
        if(abs(palm.x)+abs(palm.y)+abs(palm.z)<.0001f)return null
        val w=at(HandJoint.Index.WRIST)
        val i=at(HandJoint.Index.INDEX_PROXIMAL)
        val l=at(HandJoint.Index.LITTLE_PROXIMAL)
        val tip=at(HandJoint.Index.INDEX_TIP)
        val thumb=at(HandJoint.Index.THUMB_TIP)
        val n=((i.z-w.z)*(l.x-w.x)-(i.x-w.x)*(l.z-w.z))*(if(id==1)1 else -1)
        val pinch=strength>.65f||hypot(hypot(tip.x-thumb.x,tip.z-thumb.z),tip.y-thumb.y)<.023f
        return Finger(id,local(tip),local(palm),n>.00055f&&!pinch,pinch)
    }
    fun command(s:String){
        when(s){
            "全镇","town","河湾","river","东街","east"->{
                zone=when(s){"河湾","river"->1;"东街","east"->2;else->0}
                hands=emptyList()
                if(ready)reposition()
            }
            "送浆摊","tea"->g.market.next=0
            "送豆腐铺","tofu"->g.market.next=1
            "煮浆","boil"->g.market.help(0)
            "压板","press"->g.market.help(1)
            "进磨坊","回河湾","room"->g.toggleRoom()
            "借手","palm"->g.manual=if(g.manual>0)0f else 13f
            "铺桥","build"->g.build()
            "拆桥","remove"->g.remove()
            "推磨","push"->g.push(4f)
            "回正"->reposition()
            "reset"->{g=Mill();zone=0;if(ready)reposition()}
        }
        Log.i("Hewan","cmd=$s phase="+g.phase)
    }
    private fun updateStreet(){
        val q=g.market
        cart.place(q.x-2.63f*sin(q.yaw),.22f,q.z-2.63f*cos(q.yaw),q.yaw)
        this["wheels"].place(0f,.82f,2.63f,rx=q.roll)
        this["jar"].enabled=q.loaded
        this["sign"].place(34f,1.29f,3.7f,if(q.next==1)1.292f else 2.18f)
        val stir=if(q.waiting[0]>0).23f*sin(g.t*4.3f) else .021f*sin(g.t*1.7f)
        this["cook"].place(45.26f,.23f,-5.1f,-.644f+stir,.021f*cos(g.t*3))
        val lean=if(q.waiting[1]>0).046f*sin(6*g.t) else .013f*cos(2*g.t)
        this["maker"].place(55f,.38f,7.87f,rx=.067f+lean)
        for(i in 0..1){
            val x=if(i==0)44f else 55f
            val z=if(i==0)-1f else 12f
            val out=q.leave[i]
            val d=1-abs(1-out*.4f)
            val dx=if(i==0)-4f else -6f
            val dz=if(i==0)5f else 3f
            val yaw=when{out>2.5f->atan2(dx,dz);out>0->atan2(-dx,-dz);else->2.62f}
            val u=x-3.8f+dx*d
            val h=.21f+.13f*abs(sin(13*g.t))*min(1f,d*8)
            val v=z+(if(i==1)1.5f else .52f)+dz*d
            this[if(i==0)"guest" else "buyer"].place(u,h,v,yaw)
            this[if(i==0)"cup" else "parcel"].apply{
                enabled=out>2.5f
                if(enabled)place(u+sin(yaw),h+2.11f,v+cos(yaw))
            }
        }
        val hot=q.waiting[0]>0||q.leave[0]>3.5f
        this["hot"].enabled=hot
        this["steam"].enabled=hot
        this["hot"].place(44f,3.32f,-3.42f)
        this["steam"].place(44f+.13f*sin(3*g.t),3.58f+.21f*sin(4*g.t),-3.42f)
        val lift=if(q.waiting[1]>0)(1-q.work[1])*(.48f+.11f*cos(6*g.t)) else 0f
        this["press"].place(55f,3.19f+lift,9.58f)
        this["curds"].enabled=q.waiting[1]>0||q.leave[1]>2.5f
        this["curds"].place(55f,2.94f,9.58f)
    }
    fun update(dt:Float){
        if(!centered&&head!=null)reposition()
        val fresh=if(SystemClock.uptimeMillis()-lastHand<180)hands else emptyList()
        if(!g.inside)g.marketInput(fresh)
        g.input(fresh)
        if(room!=g.inside){room=g.inside;hands=emptyList();reposition()}
        g.tick(dt)
        updateStreet()
        val q=g.market
        laid=g.bridge
        status=when{
            room&&g.stock==0->"豆子用完了，等下一担。"
            room->"已磨 "+g.cups+" 碗  ·  这碗 "+(100*g.fill).toInt()+"%"
            zone==2->{
                val task=when{
                    q.waiting[0]>0->"煮浆"
                    q.waiting[1]>0->"压板"
                    q.loaded->if(q.target==0)"送往朱伞" else "送往瓦铺"
                    q.phase=="back"->"回程"
                    else->"等浆"
                }
                "热浆 "+q.done[0]+" 碗 · 豆腐 "+q.done[1]+" 份 · "+task+" · 下一车 "+if(q.next==0)"朱伞" else "瓦铺"
            }
            g.pending->"等我走完这几步！"
            g.phase=="wait"&&!laid->"借只手，成不？"
            g.phase=="sit"->"好险！"
            g.manual>0->"手搭稳了"
            else->"送到 "+g.delivered+" 担  ·  磨好 "+g.cups+" 碗"
        }
        val wave=sin(g.steps)
        val sit=g.phase=="sit"
        val rest=sit||g.phase=="wait"||g.phase=="rest"
        person.place(g.x,g.y+if(rest)0f else abs(wave)*.14f,g.z,g.yaw)
        val dip=if(sit)-.68f else 0f
        this["porter"].place(0f,dip,0f,rx=if(sit)-.3f else if(g.phase=="wait").15f*cos(g.t*4) else .065f)
        this["load"].enabled=g.dir==1&&g.phase!="rest"
        val lower=if(g.phase=="drop"&&g.dir==1).64f*max(0f,5f-g.z) else 0f
        this["load"].place(-.37f,dip-lower,0f,rx=.053f*sin(g.steps+.3f))
        for(i in 0..1){
            val d=2*i-1f
            this[if(i==0)"legA" else "legB"].place(.31f*d,1.29f,0f,rx=if(sit)-1.36f else if(rest&&i==0)-.53f*sin(6*g.test) else if(rest)0f else -.55f*d*wave)
        }
        for(i in 0..8)this["b$i"].enabled=(if(g.bridge||g.stroke<=0)i else 8-i)<g.boards
        this["knot"].enabled=g.bridge
        this["bag"].enabled=g.delivered>0&&g.stock>0
        this["wheel"].place(6f,2.32f,.1f,rz=.48f*g.t,size=.77f)
        this["water"].place(0f,0f,1.7f*sin(.69f*g.t))
        this["spray"].place(5.53f,-1.4f+.14f*sin(8*g.t),.18f,-g.t*1.86f)
        this["petals"].place(-1.6f+1.3f*sin(.58f*g.t),-1.32f,(g.t*1.72f+17)%38-20)
        val px=.375f*cos(g.angle)
        val pz=-.375f*sin(g.angle)
        val radial=(px-pz)*.707107f
        val reach=(radial+sqrt(2.92f*2.92f-.375f*.375f+radial*radial))*.707107f
        this["link"].place(19+px,3.59f,-2+pz,atan2(reach-px,-reach-pz))
        this["master"].place(19+reach+.6364f,.34f,-2-reach-.6364f,-45f/57.29578f)
        this["boots"].place(21.70f,.34f,-4.70f,-45f/57.29578f)
        this["beans"].place(19f,.18f-.045f*g.fill,-2f,g.angle)
        this["beans"].enabled=g.stock>0
        this["flow"].enabled=g.stock>0
        this["milk"].enabled=g.fill>.001f
        this["grind"].place(19f,.18f,-2f,g.angle)
        this["grip"].place(19f,.18f,-2f,.45f*sin(g.angle))
        this["masterEyes"].components[TransformComponent::class.java]?.setScaleVector(Vector3(1f,.12f+.88f*min(1f,abs(g.t%4.3f-2.2f)*11),1f))
        this["porterEyes"].components[TransformComponent::class.java]?.setScaleVector(Vector3(1f,.12f+.88f*min(1f,abs(g.t%3.5f-1.3f)*10),1f))
        this["milk"].place(16.56f,1.46f,-.55f,size=.22f+.78f*sqrt(g.fill))
        this["flow"].place(16.56f,1.62f,-.55f,size=1f+.05f*g.power)
    }
}
