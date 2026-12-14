package studio.duami.hewan

import android.app.Application
import android.content.*
import android.content.pm.*
import android.os.SystemClock
import android.util.Log
import android.speech.RecognizerIntent
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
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
                Text("西湖春晓",color=Color.White,fontSize=48.sp)
                Text("苏堤上，头一拨行人过了桥。\n南埠来船，东街开市。",color=Color.White,fontSize=25.sp)
                Button(onClick={
                    if(ctx.checkSelfPermission(PERM)==PackageManager.PERMISSION_GRANTED||ask==null)start(ctx.applicationContext)
                    else runCatching{ask.launch(PERM)}.onFailure{start(ctx.applicationContext)}
                }){Text("去西湖",fontSize=23.sp)}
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
        if(w.ready)w.trackLake(w.lastHand)
    }}
    val size=panelSize(.72f,.15f,LengthUnit.Meters)
    SpatialView(modifier=Modifier.fillMaxSize(),attachments={
        AttachmentPanel("buttons",size,AttachmentPanelComponent.Alignment.CENTER){
            Column(Modifier.wrapContentSize(Alignment.TopCenter).background(Color(0xd614392f),RoundedCornerShape(8.dp)).padding(horizontal=8.dp,vertical=4.dp),
                horizontalAlignment=Alignment.CenterHorizontally){
                Text(w.status,fontSize=17.sp,color=Color(0xffffedc0),modifier=Modifier.padding(4.dp))
                Row(horizontalArrangement=Arrangement.spacedBy(5.dp)){
                    val main=when{
                        w.overview&&w.browse->w.labels().take(4)
                        w.overview&&w.listing->stops.take(4).map{it.name}
                        w.overview->listOf("八区","去往","放大","缩小","回正","退出")
                        w.room->listOf("推磨","回河湾")
                        w.zone==3->listOf("摇橹卸货","集市","酒楼","茶馆")
                        w.zone==2->listOf("送浆摊","送豆腐铺","煮浆","压板")
                        else->listOf("借手",if(w.laid)"拆桥" else "铺桥","进磨坊")
                    }
                    for(s in main)Button(onClick={
                        when{
                            s=="退出"->leave(c.applicationContext)
                            w.overview&&w.browse->w.pick(s)
                            w.overview&&w.listing->w.visit(hearStop(s))
                            else->w.command(s)
                        }
                    }){Text(s,fontSize=15.sp,color=if(s.startsWith("入·"))Color(0xffffd78d) else Color.White)}
                    if(w.overview&&!w.listing&&!w.browse)VoiceButton(c,w)
                }
                Row(horizontalArrangement=Arrangement.spacedBy(5.dp)){
                    val tabs=when{
                        w.overview&&w.browse->w.labels().drop(4)+listOf("收起")
                        w.overview&&w.listing->stops.drop(4).map{it.name}+listOf("全镇","收起")
                        w.overview&&w.area>=0->listOf("本区","全湖")
                        w.overview->emptyList()
                        w.room->listOf("西湖","回正","退出")
                        else->listOf("西湖","全镇","河湾","东街","南埠","回正")
                    }
                    for(s in tabs)Button(onClick={
                        when{
                            s=="退出"->leave(c.applicationContext)
                            w.overview&&w.browse->w.pick(s)
                            w.overview&&hearStop(s)>=0->w.visit(hearStop(s))
                            else->w.command(s)
                        }
                    }){Text(s,fontSize=15.sp,color=if(s.startsWith("入·"))Color(0xffffd78d) else Color.White)}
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
@Composable
private fun VoiceButton(ctx:Context,w:World){
    val intent=remember{
        Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
            .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL,RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            .putExtra(RecognizerIntent.EXTRA_LANGUAGE,"zh-CN")
            .putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE,true)
    }
    if(remember{intent.resolveActivity(ctx.packageManager)==null})return
    val request=runCatching{
        rememberLauncherForActivityResult(ActivityResultContracts.StartActivityForResult()){result->
            if(w.overview){
                val index=result.data?.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS)
                    ?.firstOrNull()?.let(::hearStop)?:-1
                if(index>=0)w.visit(index)
                else {w.speech="没听清地名";w.listing=true}
            }
        }
    }.getOrNull()?:return
    Button(onClick={
        runCatching{request.launch(intent)}.onFailure{w.speech="语音暂不可用";w.listing=true}
    }){Text("语音",fontSize=15.sp)}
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
    private val lake=group()
    private val chart=Lake()
    var overview by mutableStateOf(true)
    var listing by mutableStateOf(false)
    var browse by mutableStateOf(false)
    var area by mutableStateOf(-1)
    private var feature=""
    private var regions=emptyList<District>()
    fun labels():List<String> = regions.getOrNull(area)?.sites?.map{
        if(it.action<0)it.name else "入·"+it.name
    }?:regions.map{it.name}
    fun pick(s:String){
        if(s=="收起"){browse=false;chart.suspendInput(hands);return}
        if(s=="全湖"){command(s);return}
        val index=labels().indexOf(s)
        if(index<0)return
        if(area<0){
            val a=regions[index]
            area=index
            feature=""
            chart.x=-a.x;chart.z=-a.z;chart.zoom=min(a.zoom,2.35f)
        }else{
            val p=regions[area].sites[index]
            if(p.action>=0){visit(p.action);return}
            feature=p.name
            chart.x=-p.x;chart.z=-p.z;chart.zoom=2.83f
            browse=false
        }
        chart.clear()
        if(ready)placeLake()
    }
    var speech by mutableStateOf("")
    private var ignoreUntil=0L
    val person=group()
    val cart=group()
    var zone by mutableStateOf(0)
    private var spot=-1
    val objs=mutableMapOf<String,Entity>()
    operator fun get(s:String)=objs.getValue(s)
    var g=Mill()
    var ready=false
    var status by mutableStateOf("西湖春晓")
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
        regions=ctx.assets.open("west-lake.json").bufferedReader().use{districts(it.readText())}
        root.addChild(world)
        root.addChild(lake)
        world.addChild(person)
        world.addChild(cart)
        panel?.let{root.addChild(it);objs["panel"]=it}
        for(file in ctx.assets.list("").orEmpty().filter{it.endsWith(".glb")}){
            val proto=ctx.assets.openFd(file).use{Entity.loadSuspend(it,ModelFormat.GLTF)}
            val name=file.removeSuffix(".glb")
            val holder=when(name){
                "porter","load","legA","legB"->person
                "wheels","jar","cart"->cart
                else->if(name.startsWith("lake"))lake else world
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
        world.enabled=!overview
        lake.enabled=overview
        if(overview){
            placeLake()
            objs["panel"]?.place(0f,if(emulator).195f else .068f,-.86f)
            return
        }
        factor=when{g.inside->.104f;zone==0->.0066f;zone==2->if(spot<0).013f else .026f;zone==3->if(spot<0).007f else .015f;else->.01f}
        val centerX=when{g.inside->19f;zone==0->18f;zone==2->when(spot){0->44f;1->55f;else->47f};zone==3->when(spot){0->3f;1->15f;2->41f;3->-19f;else->17f};else->0f}
        val centerZ=when{g.inside->0f;zone==0->17f;zone==2->when(spot){0->-3f;1->9f;else->0f};zone==3->when(spot){0->29f;1->34f;2,3->36f;else->33f};else->0f}
        ox=-factor*centerX
        oy=if(g.inside)-.51f else -.26f
        oz=if(g.inside)-.38f else -.58f
        if(emulator){
            oy=if(g.inside)-.38f else -.109f
            oz=if(g.inside)-.62f else -.94f
        }
        tilt=if(emulator&&!g.inside).46f else 0f
        oy+=factor*centerZ*sin(tilt)
        oz-=factor*centerZ*cos(tilt)
        world.place(ox,oy,oz,rx=tilt,size=factor)
        this["bell"].apply{if(g.inside)place(16.7f,3.75f,.7f,size=.62f)else place(14f,4.6f,2f,size=2f)}
        objs["panel"]?.place(0f,if(g.inside).15f else if(emulator).195f else .046f,-.86f)
        Log.i("Hewan","place $origin yaw=$face room="+g.inside)
    }
    private fun placeLake(){
        factor=(if(emulator).00393f else .00372f)*chart.zoom
        tilt=if(emulator)if(area>=0).77f else .56f else 0f
        ox=chart.x*factor
        oy=(if(emulator)-.108f else -.27f)-chart.z*factor*sin(tilt)
        oz=(if(emulator)-.95f else -.57f)+chart.z*factor*cos(tilt)
        lake.place(ox,oy,oz,rx=tilt,size=factor)
    }
    fun trackLake(now:Long){
        if(!overview||listing||browse||now<ignoreUntil){chart.suspendInput(hands);return}
        val x=chart.x
        val z=chart.z
        val next=chart.drag(hands,now)
        if(next>=0)visit(next)
        else if(chart.x!=x||chart.z!=z){feature="";placeLake()}
    }
    fun visit(i:Int){
        overview=i<0
        browse=false
        listing=false
        speech=""
        chart.clear()
        if(g.inside!=(i==1))g.toggleRoom()
        room=g.inside
        zone=when(i){0,1->1;2,3->2;in 4..7->3;else->0}
        spot=when(zone){2->i-2;3->i-4;else->-1}
        hands=emptyList()
        ignoreUntil=SystemClock.uptimeMillis()+350
        if(ready)reposition()
    }
    private fun animateLake(){
        val t=g.t
        this["lakeWheel"].place(55f,1.66f,6.69f,rz=t*.64f)
        courses.forEachIndexed{j,(cx,cz,w,h)->
            val a=4*j+t*(.046f+j*.004f)
            this["lakeBoat"+j].place(cx+w*sin(a),.044f*sin(2*t+j),cz+h*cos(a),atan2(h*sin(a),w*cos(a)),.034f*cos(t*2.1f+j))
        }
        this["lakeGlints"].place(.22f*sin(t*.48f),.021f*sin(t*1.79f),.082f*cos(t*.74f))
        this["lakePetals"].place(1.33f*sin(t*.31f),.08f*cos(t*1.52f),sin(t*.44f))
        val u=3+2.46f*sin(t*.37f)
        this["lakeWalk"].place(u,.995f+.04f*cos(t*11),2.1f+u*.073f)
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
        if(s.startsWith("go"))s.drop(2).toIntOrNull()?.takeIf{it in 0..7}?.let{visit(it);return}
        when(s){
            "西湖","lake"->visit(-1)
            "八区","areas"->{area=-1;feature="";listing=false;browse=true;chart.center();if(ready)placeLake()}
            "本区","sites"->{browse=true;listing=false;chart.clear()}
            "全湖","full"->{area=-1;feature="";browse=false;listing=false;chart.center();if(ready)placeLake()}
            "去往","收起","list"->{listing=!listing;chart.suspendInput(hands);speech=""}
            "放大","缩小","larger","smaller"->{
                val mult=if(s=="放大"||s=="larger")1.23f else 1/1.23f
                chart.zoom=(chart.zoom*mult).coerceIn(.78f,2.83f)
                chart.clear()
                if(overview&&ready)placeLake()
            }
            "全镇","town","河湾","river","东街","east","南埠","south"->{
                visit(8)
                zone=when(s){"河湾","river"->1;"东街","east"->2;"南埠","south"->3;else->0}
                spot=-1
                hands=emptyList()
                if(ready)reposition()
            }
            "摇橹卸货","boat","集市","fair","酒楼","inn","茶馆","cha"->{
                if(overview)visit(8)
                val i=when(s){"摇橹卸货","boat"->0;"集市","fair"->1;"酒楼","inn"->2;else->3}
                when(i){
                    0->g.harbor.boat()
                    1->g.harbor.next=1-g.harbor.next
                    else->g.harbor.help(i-2)
                }
                if(zone!=3||i!=spot){spot=i;zone=3;hands=emptyList();if(ready)reposition()}
            }
            "送浆摊","tea"->g.market.next=0
            "送豆腐铺","tofu"->g.market.next=1
            "煮浆","boil"->g.market.help(0)
            "压板","press"->g.market.help(1)
            "进磨坊","回河湾","room"->if(overview)visit(1) else g.toggleRoom()
            "借手","palm"->g.manual=if(g.manual>0)0f else 13f
            "铺桥","build"->g.build()
            "拆桥","remove"->g.remove()
            "推磨","push"->g.push(4f)
            "回正","center"->{
                if(overview){chart.center();area=-1;feature=""}
                if(ready)reposition()
            }
            "reset"->{g=Mill();chart.center();visit(8)}
            else->if(s.startsWith("pick"))s.drop(4).toIntOrNull()?.let{labels().getOrNull(it)?.let(::pick)}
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
    private fun updateHarbor(){
        val show=!g.inside&&(zone==0||zone==3)
        fun at(name:String,x:Float,y:Float,z:Float,yaw:Float=0f,lean:Float=0f,size:Float=1f,on:Boolean=true){
            this[name].apply{
                enabled=show&&on
                if(show&&on)place(x,y,z,yaw,lean,size=size)
            }
        }
        for(name in listOf("teahouse","winehouse","bazaar"))this[name].enabled=show
        val h=g.harbor
        val t=g.t
        val angle=.271f
        val bob=.066f*sin(3*t)
        val x=h.x
        val z=h.z
        val afloat=h.phase=="sail"||h.phase=="return"
        val high=h.phase=="lift"
        val s=h.lift
        val paddle=if(afloat)sin(t*(if(h.extra>0)7f else 3.4f)) else 0f
        at("skiff",x,-.91f+bob,z,angle)
        at("wake",x,-1.285f,z,angle+.04f*sin(t*3),on=afloat)
        at("ferryman",x-1.09f,-.21f+bob,z-3.9f,1.24f,.08f*paddle,.81f)
        at("oar",x-.55f,1.51f+bob,z-3.86f,angle+.4f*paddle,0f,.95f)
        at("consignment",x+.61f+8.9f*s,-.41f+bob+4.9f*sin(s*3.14159f)+2.28f*s,z+2.13f+.52f*s,angle*(1-s),0f,.94f,h.loaded||high)
        at("hawker",15.32f,.21f,34.88f,-.58f,if(high).3f*s else .071f*sin(2*t))
        val bounce=.115f*abs(sin(h.steps*1.4f))
        at("runner",h.px,.25f+bounce+(if(abs(h.px)<10).16f else 0f),h.pz,h.facing,.093f,.94f)
        for(i in 0..1){
            val carried=h.going&&h.target==i
            at(if(i==1)"leafLoad" else "fishLoad",if(carried)h.px+sin(h.facing)*1.05f else 12.36f+2.27f*i,
                if(carried)2.04f+bounce else 1.82f,if(carried)h.pz+cos(h.facing)*1.05f else 36.77f,
                if(carried)h.facing else 0f,0f,.88f,carried||h.stock[i]>0)
        }
        val fire=h.waiting[0]>0
        val tea=h.waiting[1]>0
        val beat=sin(t*7)
        val steam=.5f+.5f*sin(9*t)
        at("host",39.35f,.55f,37.35f,.74f,if(fire).14f+.1f*beat else .04f,1.09f)
        at("flame",41f,2.62f,40.3f,size=.56f+.62f*steam+h.boost[0],on=fire)
        at("supper",41f,3.74f+(.17f+h.boost[0])*abs(beat),38.9f,0f,beat*h.boost[0],1f,fire)
        at("teaHost",-19f,.53f,37.26f,0f,if(tea).1f+.047f*beat else .04f,1.08f)
        at("whisk",-19f+(if(tea).25f*beat else 0f),3.13f+.18f*abs(beat),38.9f,0f,.53f+.15f*sin(4*t),1f,tea)
        at("foam",-19f,3.23f,38.9f,t,0f,.22f+.75f*h.work[1],tea)
        for(i in 0..1){
            val d=sin(h.serve[i]*3.14159f/4.8f)
            val served=h.serve[i]>2.4f
            val a=if(i==1)-21.15f-3.2f*d else 43.4f+3.2f*d
            val b=41.2f+2.4f*d
            val yaw=if(served){if(i==1)-.93f else .93f}else{if(i==1)2.35f else -2.42f}
            val y=.22f+.12f*abs(sin(9*t))*d
            at(if(i==1)"scholar" else "diner",a,y,b,yaw,.06f*d,.9f)
            at(if(i==1)"teaCup" else "fishPlate",a+.97f*sin(yaw),y+1.91f,b+.97f*cos(yaw),yaw,0f,.91f,served)
        }
        at("vendor",60f,.21f,37.6f,-.42f,.11f+.082f*sin(t*2.8f))
        at("patron",46.45f,8.45f,36.83f,-.62f,.094f*sin(t*1.7f),.85f)
        at("walker",52+10*sin(t*.26f),.25f+.12f*abs(sin(t*6)),45f,if(cos(t*.26f)>0)1.57f else -1.57f,.061f,.85f)
    }
    fun update(dt:Float){
        if(!centered&&head!=null)reposition()
        val now=SystemClock.uptimeMillis()
        if(overview){
            if(now-lastHand>180)chart.clear()
            g.input(emptyList());g.marketInput(emptyList());g.harbor.input(emptyList());g.tick(dt)
            status=speech.ifEmpty{when{
                listing->"临安 · 西湖"
                area>=0->regions[area].name+if(feature.isEmpty())"" else " · "+feature
                browse->"西湖八区"
                else->"西湖春晓"
            }}
            animateLake()
            return
        }
        val fresh=if(now>=ignoreUntil&&now-lastHand<180)hands else emptyList()
        if(!g.inside&&zone!=3)g.marketInput(fresh)
        if(!g.inside&&(zone==0||zone==3))g.harbor.input(fresh) else g.harbor.input(emptyList())
        g.input(if(zone==3&&!g.inside)emptyList() else fresh)
        if(room!=g.inside){room=g.inside;hands=emptyList();reposition()}
        g.tick(dt)
        updateStreet()
        updateHarbor()
        val q=g.market
        val h=g.harbor
        laid=g.bridge
        status=when{
            room&&g.stock==0->"豆子用完了，等下一担。"
            room->"已磨 "+g.cups+" 碗  ·  这碗 "+(100*g.fill).toInt()+"%"
            zone==3->{
                val task=when{
                    spot==2&&h.waiting[0]>0->"扇火 "+(h.work[0]*100).toInt()+"%"
                    spot==3&&h.waiting[1]>0->"点茶 "+(h.work[1]*100).toInt()+"%"
                    h.phase=="dock"->if(h.free)"托起货篓" else "等空摊"
                    h.phase=="lift"->"卸货"
                    h.going->if(h.target==1)"送茶过桥" else "送鱼入楼"
                    h.phase=="return"->"回船"
                    h.phase=="load"->"装货"
                    else->"来船"
                }
                "鱼宴 "+h.done[0]+" 席 · 茶 "+h.done[1]+" 盏 · "+task+" · 下一担 "+if(h.next==1)"茶" else "鱼"
            }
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
