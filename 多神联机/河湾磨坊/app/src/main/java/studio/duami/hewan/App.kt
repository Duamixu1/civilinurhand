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
import com.pico.spatial.core.ecs.resource.PhysicallyBasedMaterial
import com.pico.spatial.core.ecs.resource.UnlitMaterial
import com.pico.spatial.core.ecs.Entity
import com.pico.spatial.core.math.*
import com.pico.spatial.tracking.hand.*
import com.pico.spatial.tracking.hmd.HMDTrackingProvider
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
private var firstChapter=""
private fun start(c:Context){
    ui.launch{
        val active=current
        Log.i("Hewan","stage "+c.openStage("mill",StageStyle.Mixed))
        if(active!=null&&current===active){
            c.minimizeWindowContainer("Hewan")
            if(active.ready&&firstChapter.isNotEmpty()){
                if(active.hasTemple())active.command("回河湾")
                active.command(firstChapter)
                firstChapter=""
            }
        }
    }
}
private fun leave(c:Context){
    current?.saveRiver();current?.saveLake()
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
                        else->if(current?.ready==true)current?.command(cmd.orEmpty())
                            else if(cmd=="folk"||cmd=="morning")firstChapter=cmd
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
                GameText("掌 上 文 明",TofuType.Brush,color=Color(0xffebbb75),fontSize=22.sp)
                // 「神」不在 tofu_brush 子集里，片名用同一款马善政毛笔字预渲染成图
                androidx.compose.foundation.Image(androidx.compose.ui.res.painterResource(R.drawable.title_town_god),contentDescription="小镇的神明",modifier=Modifier.height(60.dp))
                val resume=ctx.getSharedPreferences("river-life",Context.MODE_PRIVATE).let{it.contains("river-v1")||it.contains("night")}
                GameText(if(resume)"街坊还在河湾。点「今日」，接着上回的事。" else "第一章 · 借一只手。你是河湾新来的土地，长根正等你帮他过河。",color=Color.White,fontSize=25.sp)
                Row(horizontalArrangement=Arrangement.spacedBy(16.dp)){
                    for(title in listOf("四家生计","去西湖"))Slip(if(title=="去西湖")title else if(resume)"继续河湾" else "走进河湾",title=="四家生计"){
                        firstChapter=if(title=="去西湖")"" else title
                        if(ctx.checkSelfPermission(PERM)==PackageManager.PERMISSION_GRANTED||ask==null)start(ctx.applicationContext)
                        else runCatching{ask.launch(PERM)}.onFailure{start(ctx.applicationContext)}
                    }
                }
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
        onDispose{w.saveRiver();w.saveLake();w.sound?.close();current=null;runCatching{hand?.stop()};runCatching{hmd?.stop()}}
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
        if(w.ready){w.trackLake(w.lastHand);w.touchFolk(w.lastHand)}
    }}
    val size=panelSize(.72f,.31f,LengthUnit.Meters)
    SpatialView(modifier=Modifier.fillMaxSize(),attachments={
        AttachmentPanel("buttons",size,AttachmentPanelComponent.Alignment.CENTER){
            if(w.ready&&w.hasTemple())w.templePanel() else if(w.inYard)w.YardPanel() else if(w.pickHint.isNotEmpty())Box(Modifier.fillMaxSize(),contentAlignment=Alignment.BottomCenter){
                GameText(w.pickHint,color=Color(0xfffff4cf),fontSize=17.sp,modifier=Modifier.background(Color(0xff123c34),RoundedCornerShape(6.dp)).padding(9.dp))
            }else if(w.shop>=0)w.ShopPanel() else if(w.chapter>=5){
                w.town?.let{f->FolkPanel(f,w.selected,w.chapter==6,w.frozen,w.speed,w.status,w.tray,w.handHint){s->
                    if(s=="退出")leave(c.applicationContext) else w.command(s)
                }}
            }else if(w.overview&&w.bookOpen){
                Column(Modifier.wrapContentSize(Alignment.Center).background(Color(0xfff9eed0),RoundedCornerShape(9.dp)).padding(8.dp),horizontalAlignment=Alignment.CenterHorizontally){
                    for(line in w.pages())GameText(line,TofuType.Ledger,color=Color(0xff16473f),fontSize=16.sp)
                    Row(horizontalArrangement=Arrangement.spacedBy(6.dp)){
                        Slip(if(w.history)"街坊" else "旧事"){w.command(if(w.history)"街坊" else "旧事")}
                        if(w.skyMode!="自动")Slip("回到自动"){w.command("自动")}
                        Slip("合上",true){w.command("合上")}
                    }
                }
            }else if(w.overview&&!w.toolsOpen&&!w.browse&&!w.listing){
                Column(horizontalAlignment=Alignment.CenterHorizontally){
                if(w.news.isNotEmpty())GameText(w.news,color=Color(0xffffedc0),fontSize=16.sp,modifier=Modifier.background(Color(0xe61c403b),RoundedCornerShape(6.dp)).padding(6.dp))
                Row(Modifier.wrapContentSize(Alignment.Center).background(Color(0xfff9eed0),RoundedCornerShape(7.dp)).padding(4.dp),
                    horizontalArrangement=Arrangement.spacedBy(4.dp),verticalAlignment=Alignment.CenterVertically){
                    Slip(if(w.area>=0)"本区" else "八区",true){w.command(if(w.area>=0)"本区" else "八区")}
                    Slip(if(w.area>=0)"全湖" else "去往"){w.command(if(w.area>=0)"全湖" else "去往")}
                    Slip("街坊"){w.command("街坊")}
                    Slip("更多"){w.command("地图工具")}
                }}
            }else Column(Modifier.wrapContentSize(Alignment.Center).background(Color(0xfff9eed0),RoundedCornerShape(8.dp)).padding(horizontal=8.dp,vertical=4.dp),
                horizontalAlignment=Alignment.CenterHorizontally){
                var showTravel by remember(w.chapter,w.zone,w.room,w.overview){mutableStateOf(false)}
                val compact=!w.overview&&(w.chapter==0||w.chapter==2)
                val brief=compact&&!showTravel&&w.chapter==0&&!w.room&&w.zone>=2
                GameText(if(brief)w.streetLine else w.status,fontSize=17.sp,color=Color(0xff16473f),modifier=Modifier.padding(4.dp))
                Row(horizontalArrangement=Arrangement.spacedBy(5.dp)){
                    val main=when{
                        w.chapter==1->listOf("开市",if(w.pay==5)"平日 5 文" else "赶工 9 文","回西湖")
                        w.chapter==3->listOf("再过一次早市","看账","回西湖")
                        w.chapter==4->listOf("合上账簿")
                        w.chapter==2&&w.room->listOf("推磨","回河湾","跟长根")
                        w.chapter==2&&w.zone==3->listOf("摇橹卸货","进磨坊","河湾")
                        w.chapter==2&&w.delivered->listOf("进磨坊","跟长根","南埠")
                        w.chapter==2->listOf("借手",if(w.laid)"拆桥" else "铺桥","进磨坊","跟长根")
                        w.overview&&w.browse->w.labels().take(4)
                        w.overview&&w.listing->stops.take(4).map{it.name}
                        w.overview->listOf("去往","放大","缩小","回正","时辰·"+w.skyMode,"退出")
                        w.room->listOf("推磨","回河湾","四家生计")
                        w.zone==3->listOf("摇橹卸货","集市","酒楼","茶馆","进店")
                        w.zone==2->listOf("送浆摊","送豆腐铺","煮浆","压板","进店")
                        else->listOfNotNull("借手",if(w.permanent)null else if(w.laid)"拆桥" else "铺桥","进磨坊","四家生计")
                    }
                    for(s in main)MapChoice(s,w.overview){
                        when{
                            s=="退出"->leave(c.applicationContext)
                            w.overview&&w.browse->w.pick(s)
                            w.overview&&w.listing->w.visit(hearStop(s))
                            else->w.command(s)
                        }
                    }
                    if(compact)Slip(if(showTravel)"收起" else "更多",showTravel){showTravel=!showTravel}
                    if(w.overview&&!w.listing&&!w.browse)VoiceButton(c,w)
                }
                if(!compact||showTravel)Row(horizontalArrangement=Arrangement.spacedBy(5.dp)){
                    val tabs=when{
                        w.chapter==2->listOf("看账","倍速","重开","回正","回西湖")
                        w.chapter!=0->listOf("回正","退出")
                        w.overview&&w.browse->w.labels().drop(4)+listOf("收起")
                        w.overview&&w.listing->stops.drop(4).map{it.name}+listOf("全镇","收起")
                        w.overview&&w.area>=0->listOf("本区","全湖","观市","四家生计")+w.tradeButton()+listOf("收拢")
                        w.overview->listOf("八区","观市","四家生计","差一文","收拢")
                        w.room->listOf("西湖","回正","退出")
                        else->listOf("西湖","全镇","河湾","东街","南埠","回正")
                    }
                    for(s in tabs)MapChoice(s,w.overview){
                        when{
                            s=="退出"->leave(c.applicationContext)
                            w.overview&&w.browse->w.pick(s)
                            w.overview&&w.listing&&hearStop(s)>=0->w.visit(hearStop(s))
                            else->w.command(s)
                        }
                    }
                }
            }
        }
    },initial={content,attachments->
        try{
            w.build(c,attachments.entity("buttons"))
            content.addEntity(w.root)
            w.ready=true
            if(firstChapter.isNotEmpty()){w.command(firstChapter);firstChapter=""}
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
private fun MapChoice(label:String,map:Boolean,click:()->Unit){
    Slip(label,if(map)label.startsWith("入·")||label=="收拢"||label=="收起" else label in listOf("开市","推磨","借手","进店","摇橹卸货"),action=click)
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
    Slip("语音"){
        runCatching{request.launch(intent)}.onFailure{w.speech="语音暂不可用";w.listing=true}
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
    private val temple=group()
    private lateinit var townPanel:TownPanel
    fun hasTemple()=::townPanel.isInitialized&&townPanel.page.isNotEmpty()
    private val binding=group()
    private val folio by lazy { Folio(emulator) }
    private var printed by mutableStateOf(false)
    private var arriving by mutableStateOf(false)
    private var since=0f
    private var snooze=-1
    private fun reading()=hasTemple()&&townPanel.page=="花名册"
    private fun atEdge()=chapter==5&&town!=null&&!overview&&!inYard&&shop<0&&selected<0&&tray.isEmpty()&&!pick.active&&lift.id<0&&handAction<0
    @Composable fun templePanel(){
        if(!arriving&&(!reading()||printed))townPanel.Show(river){command(it)}
    }
    private fun bookFrame(dt:Float){
        val open=reading()
        folio.tick(open,dt)
        printed=open&&folio.progress==1f
        binding.enabled=open||(!hasTemple()&&atEdge())
        if(!binding.enabled)return
        with(folio){
            binding.place(x,y,z,rx=pitch,size=scale)
            this@World["folioCover"].place(0f,0f,.001f,turn)
            if(open)objs["panel"]?.place(x,y-.009f*sin(pitch),z+.009f*cos(pitch),rx=pitch,size=scale)
        }
    }
    private fun bookTouch(now:Long):Boolean{
        val open=reading()
        if(!binding.enabled||now<ignoreUntil||(!open&&(!atEdge()||folio.progress>0))||(open&&!printed))return false
        val tips=hands.map{
            val p=it.tip
            folio.local(P(ox+factor*p.x,oy+factor*(p.y*cos(tilt)-p.z*sin(tilt)),oz+factor*(p.y*sin(tilt)+p.z*cos(tilt))))
        }
        val hit=folio.sample(tips,open)
        if(hit!=null){
            command(hit)
            return true
        }
        return tips.any{it.x in 0f.. .37f && abs(it.y)<.17f && abs(it.z)<.12f}
    }
    private fun visitorFrame(dt:Float){
        since+=dt
        val i=townPanel.who
        val a=approach(since,i)
        val walk=abs(a.step)
        val y=.058f+.064f*walk
        val t=since.coerceAtMost(20000f)
        val turn=a.yaw+.042f*sin(t*2)
        this["townFriend"+i].place(a.x,y,a.z,turn,a.bow+.014f*sin(4*t),.024f*a.step,size=1.05f)
        this["townShade"].place(a.x,.039f,a.z,turn)
        for(side in -1..1 step 2){
            val swing=side*a.step
            val dx=side*.32f
            val dz=side*.085f+swing*.36f
            this[if(side<0)"townShoeL" else "townShoeR"].place(
                a.x+cos(turn)*dx+sin(turn)*dz,1.26f+.085f*max(0f,swing),a.z-sin(turn)*dx+cos(turn)*dz,turn,-.075f*swing)
        }
        if(arriving&&since>=1.85f)arriving=false
    }
    private var displayGift=-1
    private fun displayOffering(){
        if(displayGift>=0)this["yardGift"+displayGift].setParent(garden)
        displayGift=if(!hasTemple())-1 else townPanel.previewGift(river)
        if(displayGift>=0)this["yardGift"+displayGift].apply{
            setParent(temple);enabled=true;place(-1.22f,.07f,1.74f,.22f,size=1.72f)
        }
    }
    private fun templePose(){
        temple.place(0f,if(emulator)-.067f else -.15f,if(emulator)-1.05f else -.68f,rx=if(emulator).155f else .07f,size=if(emulator).065f else .048f)
        this["townTemple"].place(0f,0f,0f)
        for(i in 0..13)this["townFriend"+i].enabled=i==townPanel.who
        objs["panel"]?.place(0f,if(emulator)-.082f else -.115f,-.52f,rx=-.32f,size=.58f)
    }
    private val garden=group()
    var inYard by mutableStateOf(false)
    private var gift by mutableIntStateOf(-1)
    private var square by mutableIntStateOf(25)
    private var yardNote by mutableStateOf("")
    private var pinching=false
    private fun showGarden(){
        val s=river.shrine
        for(i in s.cells.indices){
            val c=s.cells[i]-1
            this["yardGift"+i].apply{
                enabled=c>=0
                if(c>=0)place((c%7-3)*1.1f,.31f,(c/7-3)*1.1f,s.turns[i]*1.5707963f)
            }
        }
        for(i in s.sets.indices)this["yardSet"+i].enabled=s.complete(i)
        this["yardCursor"].place(((square-1)%7-3)*1.1f,.332f,((square-1)/7-3)*1.1f)
    }
    private fun yardAction(cmd:String){
        val s=river.shrine
        val now=SystemClock.uptimeMillis()
        val owned=s.days.indices.filter{s.count(it)>0||s.cells[it]>0}
        if(owned.isEmpty())return
        when(cmd){
            "小院"->{
                inYard=true;tray="";clearContact();sound?.stop()
                gift=s.lastGift.takeIf{it in owned}?:owned.first()
                square=s.cells[gift].takeIf{it>0}?: (25..49).plus(1..24).firstOrNull{s.free(it)}?:25
                pinching=true;reposition()
            }
            "回河湾","folk"->{inYard=false;hands=emptyList();ignoreUntil=now+500;reposition();saveRiver();return}
            "下件"->{gift=owned[(owned.indexOf(gift)+1)%owned.size];if(s.cells[gift]>0)square=s.cells[gift]}
            "换格"->{square=(1..49).map{(square-1+it)%49+1}.first{s.free(it)}}
            "转向"->if(s.cells[gift]>0)s.turns[gift]=(s.turns[gift]+1)%4
            "收回"->s.cells[gift]=0
            "摆放"->{
                val at=s.cells.indexOf(square)
                if(at>=0)gift=at
                else if(s.cells[gift]==0)s.place(gift,square)
            }
            else->return
        }
        yardNote=s.memory(gift)+(if(s.cells[gift]==0)"  捏合空格摆放" else "  已摆好")
        showGarden();saveRiver();ignoreUntil=now+280
    }
    @Composable fun YardPanel(){
        val s=river.shrine
        if(gift<0)return
        Column(Modifier.fillMaxSize(),horizontalAlignment=Alignment.CenterHorizontally,verticalArrangement=Arrangement.spacedBy(4.dp,Alignment.Bottom)){
            GameText("神界小院 · "+s.names[gift]+"   "+s.sets.indices.joinToString(" "){s.setNames[it]+s.sets[it].count{n->s.cells[n]>0}+"/"+s.sets[it].size},color=Color(0xff153d37),fontSize=15.sp,modifier=Modifier.background(Color(0xfff9efd4)).padding(5.dp))
            GameText(yardNote,color=Color(0xfffff5d8),fontSize=16.sp,modifier=Modifier.background(Color(0xff173f37)).padding(5.dp))
            Row(horizontalArrangement=Arrangement.spacedBy(4.dp)){
                if(s.days.indices.count{s.count(it)>0||s.cells[it]>0}>1)Slip("下件"){command("下件")}
                if(s.cells[gift]>0){
                    Slip("转向"){command("转向")}
                    Slip("收回"){command("收回")}
                }else{
                    Slip("换格"){command("换格")}
                    Slip("摆放",true){command("摆放")}
                }
                Slip("回河湾"){command("回河湾")}
            }
        }
    }
    private val kitchen=group()
    private val lake=group()
    private val chart=Lake()
    var toolsOpen by mutableStateOf(false)
    var overview by mutableStateOf(true)
    var listing by mutableStateOf(false)
    var browse by mutableStateOf(false)
    var area by mutableStateOf(-1)
    private var feature=""
    private var regions=emptyList<District>()
    private var resting by mutableStateOf<Households?>(null)
    private lateinit var river:River
    private var savedRiver=-1
    private var saveBlocked=false
    private fun readRiver():River{
        val raw=prefs.getString("river-v1",null)
        if(raw!=null)try{return River.read(raw)}catch(e:Exception){
            Log.e("Hewan","Invalid river save, preserving original",e)
            saveBlocked=true
        }
        return River(Households(Village().read(prefs.getString("night","").orEmpty()))).also{if(raw==null&&!prefs.contains("night"))it.story.begin()}
    }
    fun saveRiver(){
        if(!::river.isInitialized||saveBlocked)return
        prefs.edit().putString("river-v1",river.encode()).apply()
        savedRiver=river.g.t.toInt()
    }
    fun tradeButton():List<String>{
        val r=routes.getOrNull(area)?:return emptyList()
        val f=resting?:return emptyList()
        return if(f.day>=r.opens&&f.phase<7)listOf("订货回河湾") else emptyList()
    }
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
    // 0 free play, 1 briefing, 2 open, 3 next morning, 4 ledger, 5 town, 6 town ledger.
    var town by mutableStateOf<Households?>(null)
    private val cast=listOf(person,group(),group(),group())
    private val lift=FingerLift()
    private var bookLatch=false
    private val facades=listOf("land","village","street","quay","winehouse","bazaar","teahouse")
    private val street=Street()
    private val poses=List(4){FolkPose(it)}
    private val acting=List(4){Acting()}
    private fun bodyName(i:Int)=if(i==0)"porter" else "folkBody"+i
    private fun joints(i:Int,a:Acting){
        this["folkHead$i"].place(0f,if(i==0)2.79f else 2.73f,0f,ry=a.headYaw,rx=a.pitch,rz=a.roll)
        for(side in listOf("L","R")){
            val right=side=="R"
            this["folkArm$i$side"].place((if(right)1f else -1f)*(if(i==0).5f else .52f),
                if(i==0)2.59f else 2.54f,0f,rx=-.56f*a.sip-if(right)a.raise else 0f,rz=if(right)a.wave else 0f)
        }
    }
    var selected by mutableIntStateOf(-1)
    private var priorResident=-1
    private fun talking()=tray=="小传"||tray=="上供"||tray=="心事"||tray=="闲谈"
    var tray by mutableStateOf("")
    private val touch=FolkTouch()
    private val riverHands=RiverHands()
    private val sign=RateSign()
    private var flipAngle=0f
    var handHint by mutableStateOf("")
    private var handAction=-1
    private fun clearContact(){
        handHint="";handAction=-1;lift.release();riverHands.clear();sign.clear()
    }
    private val sitePress=SitePress()
    private var hammerAt=0L
    private var hammerSite=-1
    private val courierParts=listOf("worksRunner","worksBeans","worksFoot0","worksFoot1")
    private var buildAfter=0L
    private val pick=Handcraft()
    var pickHint by mutableStateOf("")
    private val pickVisible=mutableSetOf<String>()
    private fun arrangePick():String{
        val scope=when{
            overview->""
            shop in 0..1->"cook"
            chapter!=5||town==null||lift.held->""
            tray=="营造"->"site"
            selected<0&&tray.isEmpty()->"street"
            else->""
        }
        val w=river.works
        pick.layout(river,scope,if(scope=="cook")shop else w.selected,w.choice)
        return scope
    }
    private fun drawPick(now:Long){
        if(now-lastHand>150)pick.cancel()
        val scope=arrangePick()
        pickHint=pick.hint
        val prefix=if(scope=="cook")"kitchenPick" else "worksPick"
        val old=pickVisible.toSet()
        pickVisible.clear()
        pick.draw{key,p,s->
            val name=prefix+key
            pickVisible.add(name)
            this[name].apply{enabled=true;place(p.x,p.y,p.z,size=s)}
        }
        for(name in old)if(name !in pickVisible)this[name].enabled=false
    }
    private fun dropPiece(a:Handcraft.Drop,now:Long){
        val w=river.works;val i=w.selected;val f=river.f
        ignoreUntil=now+280;touch.suspend(now)
        if(a.target<0)return
        when{
            a.id.startsWith("Basket")->handleShop(if(a.target==1)"另选" else "动手")
            a.id.startsWith("Letter")->river.deal.act(f,if(a.id=="Letter0")"浆单" else "腐单")
            tray!="营造"->{w.selected=a.target;command("营造")}
            a.id.startsWith("Model")->{
                val b=a.id.last().digitToInt()
                w.choice=if(w.branch[i]==b)0 else b
                w.trial=w.choice>0
            }
            !w.ready(i)->command("落建")
            w.choice>0&&w.need(f,i).isEmpty()->command("改定")
            else->if(w.choice<=0)w.choice=-1
        }
        saveRiver()
    }
    fun touchFolk(now:Long){
        if(bookTouch(now)||talking()||hasTemple())return
        if(inYard){
            if(now<ignoreUntil)return
            val h=hands.firstOrNull{it.pinch}?:hands.firstOrNull()
            if(h!=null&&h.tip.y in -.3f..1.6f){
                val x=(h.tip.x/1.1f).roundToInt()+3
                val z=(h.tip.z/1.1f).roundToInt()+3
                if(x in 0..6&&z in 0..6&&!(z==0&&x in 2..4)){
                    val cell=1+x+z*7
                    if(square!=cell){square=cell;showGarden()}
                    if(h.pinch&&!pinching)yardAction("摆放")
                }
            }
            pinching=h?.pinch==true
            return
        }
        if(!overview&&now>=ignoreUntil&&arrangePick().isNotEmpty()){
            val drop=pick.sample(hands)
            if(drop!=null){dropPiece(drop,now);return}
            if(pick.active){touch.suspend(now);clearContact();return}
        }
        if(shop in 0..1){
            if(now<ignoreUntil||river.shops.ready(shop))return
            val n=river.shops.stage[shop]
            val hit=hands.any{when(n){
                0->it.tip.near(-3f,.85f,3.2f,1.55f)
                1,2->it.tip.near(-3f,2.7f,1f,2.35f)
                else->it.tip.near(3f,3f,1f,2.2f)
            }}
            if(kitchenPress.sample(now,hands.isNotEmpty(),hit))command("动手")
            return
        }
        val f=town?:return
        if(chapter==5&&tray=="看铺"&&(river.life.canTeach(f,selected)||river.life.canJoin(f,selected))){
            val invite=river.life.canJoin(f,selected)
            val hit=hands.any{it.tip.near(studentX,1.84f,studentZ,1.56f)||
                invite&&it.tip.near(frontage[selected]+1.66f,1.7f,29.59f,1.48f)}
            if(sitePress.sample(now,hands.isNotEmpty(),hit)&&now>=ignoreUntil)command(if(invite)"合卖" else "陪练")
            return
        }
        if(chapter==5&&tray=="营造"){
            val w=river.works
            val i=w.selected
            val dx=when(i){0->5f;1->1.8f;else->3f}
            val dz=when(i){0->2.3f;1->1.7f;else->2.4f}
            val hit=hands.any{h->abs(h.tip.x-w.x[i])<dx+1.25f&&abs(h.tip.z-w.z[i])<dz+1.25f&&abs(h.tip.y-1.55f)<1.7f}
            if(sitePress.sample(now,hands.isNotEmpty(),hit)&&now>=buildAfter&&!w.ready(i))command("落建")
            return
        }
        if(chapter!=5||tray.isNotEmpty()||now<ignoreUntil)return
        handAction=-1
        if(lift.held){
            handHint="慢慢抬手，松开落地"
            lift.sample(f,poses,hands,now);touch.suspend(now);return
        }
        val atBook=river.story.stage(f)>=2&&selected<0&&hands.any{it.tip.near(9f,1.3f,25f,2.1f)}
        if(atBook&&!bookLatch){bookLatch=true;command("账簿");return}
        bookLatch=atBook
        val turning=river.story.stage(f)>=4&&sign.sample(hands,now){f.toggle()}
        handHint=when{
            !sign.near->""
            sign.latched->"松手后可再翻牌"
            else->"捏住工牌横拨 · "+(if(f.phase==0)"今日" else "明早")+
                (if(f.rush)"改回 5 文" else "改到 9 文")
        }
        if(turning){
            touch.suspend(now);riverHands.clear()
            return
        }
        if(!frozen&&riverHands.sample(f,hands,now)){
            handAction=riverHands.active
            val progress=f.help[handAction]
            handHint=if(progress>=1f)"" else when(handAction){
                0->"托稳手掌"
                1->"来回推磨"
                else->"向岸上托"
            }+"  "+(progress*100).toInt()+"%"
            touch.suspend(now)
            return
        }
        if(!frozen&&selected<0&&lift.sample(f,poses,hands,now)){
            touch.suspend(now)
            handHint=if(lift.held)"慢慢抬手，松开落地" else ""
            return
        }
        val id=touch.sample(hands,poses,factor,now)?:return
        command(if(id==selected)"全街" else f.people[id].name)
    }
    private fun placeTray(){
        val panel=objs["panel"]?:return
        if(talking())panel.place(0f,if(emulator)-.07f else -.09f,-.50f,rx=-.36f,size=.58f)
        else if(chapter==6)panel.place(0f,if(emulator).018f else -.06f,-.53f,rx=if(emulator)0f else -.18f,size=.83f)
        else if(emulator)panel.place(-.05f,-.075f,-.5f,rx=-.4f,size=.6f)
        else panel.place(-.154f,-.118f,-.49f,rx=-.58f,size=.68f)
    }
    var frozen by mutableStateOf(false)
    var chapter by mutableStateOf(0)
    var pay by mutableStateOf(5)
    var speed by mutableIntStateOf(1)
    private var dawn=0f
    private var following=false
    var delivered by mutableStateOf(false)
    var ready=false
    var streetLine by mutableStateOf("")
    var status by mutableStateOf("西湖春晓")
    var room by mutableStateOf(false)
    var permanent by mutableStateOf(false)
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
    private lateinit var prefs:SharedPreferences
    var sound:RiverSound?=null
    suspend fun build(ctx:Context,panel:Entity?){
        prefs=ctx.getSharedPreferences("river-life",Context.MODE_PRIVATE)
        sound=runCatching{RiverSound(ctx)}.getOrNull()
        regions=ctx.assets.open("west-lake.json").bufferedReader().use{districts(it.readText())}
        check(regions.map{it.name}==routes.map{it.name})
        story.restore(prefs.getString("westlake-v1","").orEmpty())?.let{(mode,stop)->
            skyMode=mode
            stopIndex=stop
            if(stop>=0)streetView(true)
            fold=((story.now-95)/8).coerceIn(0f,1f)
        }
        townPanel=TownPanel(org.json.JSONArray(ctx.assets.open("townLives.json").bufferedReader().use{it.readText()}))
        root.addChild(binding);binding.enabled=false
        root.addChild(temple);temple.enabled=false
        river=readRiver()
        river.saveBlocked=saveBlocked
        resting=river.f;g=river.g
        root.addChild(world);root.addChild(garden);garden.enabled=false
        root.addChild(kitchen);kitchen.enabled=false
        root.addChild(lake)
        for((i,body) in cast.withIndex()){world.addChild(body);body.enabled=i==0}
        world.addChild(cart)
        panel?.let{root.addChild(it);objs["panel"]=it}
        for(file in ctx.assets.list("").orEmpty().filter{it.endsWith(".glb")}){
            val proto=ctx.assets.openFd(file).use{Entity.loadSuspend(it,ModelFormat.GLTF)}
            val name=file.removeSuffix(".glb")
            val holder=when(name){
                "folkBody1","folkBody2","folkBody3"->cast[name.last().digitToInt()]
                "folkFoot1L","folkFoot1R","folkFoot2L","folkFoot2R","folkFoot3L","folkFoot3R"->cast[name[name.length-2].digitToInt()]
                "porter","load","legA","legB","dayPurse"->person
                "wheels","jar","cart"->cart
                else->when{ name.startsWith("folio")->binding;name.startsWith("town")->temple;name.startsWith("yard")->garden;name.startsWith("kitchen")->kitchen;name.startsWith("lake")->lake;else->world}
            }
            if(name=="board"){
                repeat(9){i->
                    val plank=requireNotNull(proto.clone(Entity.CloneOptions(true,true)))
                    holder.addChild(plank);objs["b$i"]=plank
                    plank.place(i-4f,.22f,10f);plank.enabled=false
                }
            }else{holder.addChild(proto);objs[name]=proto}
            if(name.startsWith("kitchenPick"))proto.enabled=false
            if(name.startsWith("works")||name.startsWith("river")||name.startsWith("day")||name.startsWith("folkBowl")||name=="folkTable")proto.enabled=false
        }
        for(i in 0..3){
            for(key in listOf("folkHead$i","folkArm${i}L","folkArm${i}R"))this[key].setParent(this[bodyName(i)])
            joints(i,acting[i])
        }
        for(name in listOf("porter","master")){
            val eyes=this[name+"Eyes"]
            eyes.setParent(this[if(name=="porter")"folkHead0" else name])
            eyes.place(0f,if(name=="porter").56f else 3.35f,.684f)
        }
        this["folkShuttle"].setParent(this["folkBody1"])
        for(side in listOf("L","R"))this["folkShoe"+side].setParent(this["folkFoot2"+side])
        this["folkStove"].apply{enabled=false;place(25.6f,0f,12.12f)}
        this["stand"].place(19f,.18f,-2f)
        this["bag"].place(22.4f,1f,-.9f)
        this["knot"].place(0f,.18f,11.7f)
        this["dayPurse"].place(.74f,1.71f,.36f)
        this["dayPole"].place(20.9f,.21f,3.19f)
        for(n in listOf("dayTray","dayMilk0","dayMilk1"))this[n].place(15.8f,.23f,4.2f)
        reposition()
    }
    fun reposition(anchor:Boolean=true){
        if(anchor){origin=head?:origin;face=heading;centered=head!=null}
        root.place(origin.x,origin.y,origin.z,face)
        temple.enabled=hasTemple()&&!reading()
        if(temple.enabled){
            world.enabled=false;lake.enabled=false;kitchen.enabled=false;garden.enabled=false
            templePose();return
        }
        garden.enabled=inYard
        if(inYard){
            world.enabled=false;lake.enabled=false;kitchen.enabled=false
            factor=if(emulator).047f else .039f
            tilt=if(emulator).65f else .16f
            ox=0f;oy=if(emulator).015f else -.19f;oz=if(emulator)-.92f else -.52f
            garden.place(ox,oy,oz,rx=tilt,size=factor)
            objs["panel"]?.place(0f,if(emulator)-.071f else -.095f,-.46f,rx=-.36f,size=.58f)
            return
        }
        kitchen.enabled=!overview&&shop in 0..1
        world.enabled=!overview&&shop !in 0..1
        lake.enabled=overview
        if(shop in 0..1){
            factor=if(emulator).039f else .032f
            ox=0f;oy=if(emulator)-.056f else -.23f;oz=if(emulator)-.94f else -.57f
            tilt=if(emulator).5f else .16f
            kitchen.place(ox,oy,oz,rx=tilt,size=factor);placeTray();return
        }
        if(overview){
            placeLake()
            objs["panel"]?.place(0f,if(emulator)-.209f else -.142f,if(emulator)-.555f else -.43f,rx=if(emulator)-.39f else -.47f,size=if(emulator).70f else .60f)
            return
        }
        factor=when{g.inside->.104f;zone==0->.0066f;zone==2->if(spot<0).013f else .026f;zone==3->if(spot<0).007f else .015f;else->.01f}
        val centerX=when{g.inside->19f;zone==0->18f;zone==2->when(spot){0->44f;1->55f;else->47f};zone==3->when(spot){0->3f;1->15f;2->41f;3->-19f;else->17f};else->0f}
        val centerZ=when{g.inside->0f;zone==0->17f;zone==2->when(spot){0->-3f;1->9f;else->0f};zone==3->when(spot){0->29f;1->34f;2,3->36f;else->33f};else->0f}
        val ending=g.day?.ended==true
        if(ending)factor=.018f
        if(town!=null)factor=if(selected<0).0115f else .027f
        ox=-factor*when{town!=null->poses.getOrNull(selected)?.x?:10f;ending->-3f;else->centerX}
        oy=if(g.inside)-.51f else -.26f
        oz=if(g.inside)-.38f else -.58f
        if(emulator){
            oy=if(g.inside)-.38f else -.109f
            oz=if(g.inside)-.62f else -.94f
        }
        tilt=if(emulator&&!g.inside).46f else 0f
        val targetZ=when{town!=null->poses.getOrNull(selected)?.z?:16f;ending->19f;else->centerZ}
        oy+=factor*targetZ*sin(tilt)
        oz-=factor*targetZ*cos(tilt)
        world.place(ox,oy,oz,rx=tilt,size=factor)
        this["bell"].apply{if(g.inside)place(16.7f,3.75f,.7f,size=.62f)else place(14f,4.6f,2f,size=2f)}
        if(town!=null||shop>=0)placeTray()
        else if(g.inside||chapter==4)objs["panel"]?.place(0f,.15f,-.86f)
        else objs["panel"]?.place(0f,if(emulator)-.204f else -.15f,if(emulator)-.53f else -.46f,rx=if(emulator)-.4f else -.5f,size=.63f)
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
        if(bookOpen)return
        if(!overview||listing||browse||now<ignoreUntil){chart.suspendInput(hands);return}
        val x=chart.x
        val z=chart.z
        val next=chart.drag(hands,now)
        if(next>=0)visit(next)
        else if(chart.x!=x||chart.z!=z){feature="";placeLake()}
    }
    fun visit(i:Int){
        saveRiver()
        if(overview)saveLake()
        bookOpen=false
        following=false
        toolsOpen=false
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
    var skyMode by mutableStateOf("自动")
    private var lakeSeconds=0f
    private var lakeDawn=1f
    private var sunset=0f
    private var dusk=0f
    private var lastSky=-1f
    private val tones=mutableListOf<(Color4)->Unit>()
    private val effects=mutableMapOf<String,(Float)->Unit>()
    private fun collect(e:Entity,name:String){
        val effect=name.startsWith("lakeCabin")||name.startsWith("lakeLamp")||name.startsWith("lakeMist")||name=="lakeGold"||name=="lakeAfterglow"
        e.components[ModelComponent::class.java]?.materials?.forEach{m->
            when(m){
                is PhysicallyBasedMaterial->if(effect)effects[name]={m.setOpacity(it)} else tones.add{m.setBaseColor(it)}
                is UnlitMaterial->if(effect)effects[name]={m.setOpacity(it)} else tones.add{m.setBaseColor(it)}
            }
        }
        e.getChildren().forEach{collect(it,name)}
    }
    private fun sky(dt:Float){
        lakeSeconds+=dt
        if(lakeSeconds-lastSky<.067f)return
        val instant=lastSky<0f
        val elapsed=min(.25f,lakeSeconds-lastSky)
        lastSky=lakeSeconds
        if(tones.isEmpty())objs.forEach{(k,v)->if(k.startsWith("lake")&&k!="lakeFrame"&&!k.startsWith("lakeGuests")&&!k.startsWith("lakeWaiter")&&!k.startsWith("lakeFriends")&&!k.startsWith("lakePals")&&!k.startsWith("lakeFamily")&&k !in listOf("lakeChild","lakePlayer","lakePluck","lakeToast"))collect(v,k)}
        val hour=story.live
        fun ramp(x:Float):Float{
            val q=x.coerceIn(0f,1f)
            return q*q*(3-2*q)
        }
        fun approach(old:Float,mode:String,value:Float,seconds:Float):Float{
            val target=if(skyMode=="自动")value else if(skyMode==mode)1f else 0f
            if(instant)return target
            return old+(target-old).coerceIn(-elapsed/1.4f,elapsed/seconds)
        }
        lakeDawn=approach(lakeDawn,"晨雾",1-ramp((hour-15)/27)+ramp((hour-166)/14),1.6f)
        sunset=approach(sunset,"夕照",ramp((hour-78)/25)-ramp((hour-114)/22),1.6f)
        dusk=approach(dusk,"灯火",ramp((hour-111)/30)-ramp((hour-158)/22),5f)
        val n=ramp(dusk*1.46f)
        val tint=Color4((1f-.08f*lakeDawn)*(1-.73f*n),(1f-.29f*sunset)*(1-.59f*n),
            (1f-.56f*sunset)*(1-.31f*n),1f)
        tones.forEach{it(tint)}
        fun fade(name:String,alpha:Float){
            val obj=this[name]
            obj.enabled=alpha>.004f
            if(alpha>.004f)effects[name]?.invoke(alpha)
        }
        fade("lakeMist0",.58f+.42f*lakeDawn-.43f*n)
        fade("lakeMist1",.55f+.45f*lakeDawn-.42f*n)
        fade("lakeMist2",lakeDawn)
        fade("lakeGold",sunset)
        fade("lakeAfterglow",sunset)
        for(i in 0..5){
            val a=ramp((dusk-.18f-.127f*i)*6)
            fade("lakeLamp$i",a)
            fade("lakeCabin$i",a)
        }
    }
    private var stopIndex=-1
    private var fold=0f
    private val story=LakeClock()
    var news by mutableStateOf("")
    private var sailing=0f
    private var gatesVisible=true
    var bookOpen by mutableStateOf(false)
    var history by mutableStateOf(false)
    fun pages()=listOf("街坊簿 · 第"+story.day.day+"日 · "+(if(skyMode=="自动")"自动" else "预览"))+story.day.notebook(story.event,history,story.now.toInt())
    private var savedSecond=-1
    fun saveLake(){
        if(!::prefs.isInitialized)return
        val stop=if(chart.zoom>=6&&feature.isNotEmpty())stopIndex else -1
        prefs.edit().putString("westlake-v1",story.snapshot(skyMode,stop)).apply()
        savedSecond=story.now.toInt()
    }
    private fun streetView(restoring:Boolean=false){
        if(!restoring)stopIndex=(stopIndex+1)%5
        val i=stopIndex
        area=when(i){1->1;4->6;else->0}
        feature=listOf("清波早市","南埠接货","日暮收摊","酒楼夜宴","孤山茶叙")[i]
        if(!restoring)skyMode=listOf("晨雾","白昼","夕照","灯火","灯火")[i]
        chart.x=floatArrayOf(6f,24.4f,6f,-39f,-28f)[i]
        chart.z=floatArrayOf(-34.6f,-18.8f,-34.6f,-32.5f,-18.1f)[i]
        chart.zoom=if(i==1)9.4f else if(i>=3)14.9f else 12.6f
        if(!restoring){
            story.seek(skyMode,true)
            story.tick(if(i==4)9f else 0f,skyMode)
            saveLake()
        }
        if(i==2)fold=0f
        browse=false;listing=false;toolsOpen=false
        chart.suspendInput(hands)
        if(ready)placeLake()
    }
    private fun streetPose(key:String,x:Float,y:Float,z:Float,ry:Float=0f,rx:Float=0f,size:Float=1f){
        val obj=this["lake"+key]
        val visible=size>.015f
        if(obj.enabled!=visible)obj.enabled=visible
        if(visible)obj.place(x,y,z,ry,rx,size=size)
    }
    private fun streetTime(dt:Float){
        val gates=!(chart.zoom>7f&&-chart.z>26f&&-chart.z<37f)
        if(gatesVisible!=gates){
            gatesVisible=gates
            for(name in listOf("lakeGates","lakeGateRoof","lakeGateStone"))this[name].enabled=gates
        }
        fun ramp(x:Float):Float{
            val q=x.coerceIn(0f,1f)
            return q*q*(3-2*q)
        }
        val t=lakeSeconds
        val now=story.now
        val open=now<95||now>171
        val event=story.event
        val near=abs(chart.x-6)<8&&abs(chart.z+34)<6||abs(chart.x-23)<9&&abs(chart.z+19)<8||abs(chart.x+39)<7&&abs(chart.z+33)<7
        val tea=abs(chart.x+28)<6&&abs(chart.z+18)<5
        news=when{
            chart.zoom<6->""
            tea&&now>=132&&now<171->"第"+story.day.day+"日 · "+story.day.teaLine(event)
            near->story.line
            else->""
        }
        fold=(fold+if(open)-dt/2.9f else dt/8f).coerceIn(0f,1f)
        val busy=(1-dusk)*(1-sunset)*(1-lakeDawn)
        sailing+=dt*(.46f+.71f*busy)
        val handoff=now-story.day.delivery
        val boatTime=(handoff+13).coerceIn(0f,10f)
        val thanks=story.day.thanks&&story.day.opening[2]>0
        val child=if(story.day.previous in 0..1)ramp((now-5)/2)*(1-ramp((now-(if(thanks)14 else 10))/2)) else 0f
        val run=if(thanks)ramp((now-8)/5) else 0f
        val cx=-2.45f-6.09f*run
        val turn=sin(PI.toFloat()*run)
        val cz=35.1f+.55f*turn+.94f*(1-child)
        streetPose("Errand",cx,1.12f+.04f*abs(sin(9*t)),cz,PI.toFloat()+1.55f*turn,0f,.69f*child)
        streetPose("Cake",cx-.15f,1.5f,cz+.05f,size=if(thanks)child*ramp((now-8)*3)*(1-ramp(now-13)) else 0f)
        val sale=event.last
        val gesture=if(sale!=null&&sale.want==0&&sale.shop==1).89f*ramp((now-sale.time)/2)*(1-ramp((now-sale.time-4)/2)) else 0f
        for(i in 0..2){
            val x=-9f+3*i
            val q=ramp((fold-.23f*i)/.54f)
            streetPose("Awning$i",x,3.23f,32.78f,0f,1.55f*ramp((q-.2f)/.8f))
            val stock=event.stock[i]
            val size=1-ramp(q*2.2f)
            streetPose("Produce$i",x,1.83f,34.13f,size=if(stock>0)size else 0f)
            streetPose("Basket${i}L",x-.731f,1.83f,34.13f,size=if(stock>1)size else 0f)
            streetPose("Basket${i}R",x+.731f,1.83f,34.13f,size=if(stock>2)size else 0f)
            streetPose("Vendor$i",x,1.07f,33.33f,PI.toFloat()*q+.27f*sin(t*1.94f+i)+(if(i==0)gesture else 0f),.09f*sin(t*2+i),1-ramp((q-.8f)*5))
        }
        for(i in 0..4){
            val p=t*(.64f+i*.051f)+i*2.76f
            val line=i>=3
            val move=if(sale!=null&&sale.time!=8&&sale.want==i&&sale.shop>=0&&sale.shop!=i)
                ramp((now-sale.time)/2)*(1-ramp((now-sale.time-4)/2)) else 0f
            val x=if(line)-6+4.35f*sin(p*.43f) else -9+3*i+.36f*sin(p)+move*(3*((sale?.shop?:i)-i)-.89f)
            val z=if(line)35.99f+(i-3)*.73f else 35.1f+.18f*cos(p)+.33f*move
            streetPose("Buyer$i",x,1.116f+.056f*abs(sin(6*p)),z,
                if(line)1.56f*tanh(6*cos(p*.43f)) else PI.toFloat()+.29f*sin(p),.06f*cos(3*p),
                (if(line)lakeDawn else 1f)*(1-ramp(fold*3.1f-i*.21f)))
        }
        val b=boatTime
        val approach=ramp(b/6)-ramp((b-12)/6)
        val bx=-33.5f+10.5f*approach
        val bz=17.33f-.48f*sin(PI.toFloat()*approach)
        val bob=.034f*sin(2.7f*t)
        streetPose("Barge",bx,.063f+bob,bz)
        val load=1-ramp((b-6.2f)/1.1f)
        streetPose("Freight",bx,.063f+bob+.49f*(1-load),bz,size=load)
        streetPose("Scull",bx-1.58f,1.04f+bob,bz,-.41f*sin(boatTime*3)*(1-ramp((b-5)/2)),.13f*cos(boatTime*3)*(1-ramp((b-5)/2)))
        streetPose("Porter",-23f,.86f+.053f*abs(sin(6*t)),19.74f+6.97f*ramp((handoff+6)/5),0f,.035f*sin(6*t),
            ramp(handoff+7)*(1-ramp(handoff+2)))
        val dinner=ramp((dusk-.39f)*3.4f)
        for(i in 0..2)streetPose("Family$i",40.87f,1.16f,33.16f,.07f*sin(t),.042f*cos(t*2),if(event.family==i)dinner else 0f)
        streetPose("Child",40.87f,1.17f,33.91f,PI.toFloat()+.16f*sin(2*t),.09f*sin(3*t),if(event.family>=0).72f*dinner else 0f)
        val song=ramp((dusk-.44f)*3.4f)
        val beat=sin(6*t)
        streetPose("Player",28f,1.16f,19.77f,.06f*sin(2*t),.034f*sin(3*t),song)
        streetPose("Pluck",27.78f,1.87f+.054f*beat,20.13f,0f,.31f*beat,song)
        val cheer=.5f+.5f*sin(t*2.5f)
        val toast=this["lakeToast"]
        toast.enabled=dusk>.23f
        if(toast.enabled)toast.place(37.73f,1.554f+.16f*cheer,33.36f,rz=-.63f*cheer,size=ramp((dusk-.23f)*3))
        for(i in 0..1){
            val x=if(i==1)28f else 39f
            val z=if(i==1)18.7f else 33.16f
            val p=t*(if(i==1).91f else 1.29f)
            if(i==1)for(j in 0..2)streetPose("Pals$j",29.87f,1.16f,18.7f,.1f*sin(t*1.5f+j),.08f*cos(t*2+j),if(event.tea==j)ramp((dusk-.45f)*3) else 0f)
            for(k in 0..1)streetPose("Guests"+(2*i+k),x+(if(k==1)1.87f else -1.87f),1.16f,z,
                .095f*sin(p*1.87f+k*3),.057f*cos(2*p+k),if(k==1&&(i==0||event.tea>=0))0f else ramp((dusk-.16f-.23f*k-.08f*i)*3.4f))
            streetPose("Waiter$i",x+.63f*sin(p),1.16f+.043f*abs(sin(6*p)),z-.49f+.49f*cos(2*p),1.42f*sin(p),0f,ramp((dusk-.18f)*3))
            streetPose("Friends$i",x-(if(i==1).71f else .31f),1.16f,z+1.06f+.14f*sin(p),PI.toFloat()+.091f*cos(p),.071f*sin(2*p),ramp((dusk-.61f)*3))
        }
    }
    private fun animateLake(){
        val t=lakeSeconds
        this["lakeMist2"].place(3.6f*sin(.139f*t),.51f*cos(.23f*t),.81f*sin(.15f*t))
        this["lakeGold"].place(.27f*sin(t),.006f*cos(t*2),.17f*cos(t*.93f))
        this["lakeMist0"].place(4.9f*sin(t*.071f),.58f*sin(t*.15f),1.3f*cos(t*.06f))
        this["lakeMist1"].place(3.7f*sin(t*.11f+.84f),.46f*cos(t*.17f),.95f*sin(t*.1f))
        this["lakeWheel"].place(55f,1.66f,6.69f,rz=t*.64f)
        courses.forEachIndexed{j,(cx,cz,w,h)->
            val a=4*j+sailing*(.046f+j*.004f)
            this["lakeBoat"+j].place(cx+w*sin(a),.044f*sin(2*t+j),cz+h*cos(a),atan2(h*sin(a),w*cos(a)),.034f*cos(t*2.1f+j))
            this["lakeCabin"+j].place(cx+w*sin(a),.044f*sin(2*t+j),cz+h*cos(a),atan2(h*sin(a),w*cos(a)))
            val lag=a-.052f
            val heading=atan2(h*sin(lag),w*cos(lag))
            val speed=hypot(h*sin(a),w*cos(a))*(.046f+j*.004f)
            this["lakeWake"+j].place(cx+w*sin(lag)-1.68f*cos(heading),.062f,cz+h*cos(lag)+1.68f*sin(heading),
                heading,size=.53f+.49f*speed+.085f*sin(3*t+j))
        }
        this["lakeGlints"].place(.22f*sin(t*.48f),.021f*sin(t*1.79f),.082f*cos(t*.74f))
        this["lakePetals"].place(1.33f*sin(t*.31f),.08f*cos(t*1.52f),sin(t*.44f))
        for(i in 0..1){
            val p=1f-cos(.19f*t+i*2.35f)
            val j=if(p<1f)0 else 1
            val f=((p-j-.125f)/.75f).coerceIn(0f,1f)
            val steps=if(j==0)16 else 23
            val u=f*steps
            val step=floor(u)
            val lift=min(1f,4f*(u-step))
            val progress=(step+lift)/steps
            val height=if(j==0)1.778f+4.509f*progress else 6.287f+6.401f*progress
            this[if(i==0)"lakePilgrim" else "lakeCompanion"].place(if(i==0)15.52f else 24.48f,
                height+.047f+.043f*sin(PI.toFloat()*lift),-29f-4*p,size=.83f)
        }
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
    var shop by mutableIntStateOf(-1)
    private val kitchenPress=SitePress()
    private var shopUntil=0L
    private var message=""
    private var action by mutableStateOf("")
    private var other by mutableStateOf("")
    private var ledger by mutableStateOf("")
    private var acceptedAt=-10000L
    private var receiver=0
    @Composable fun ShopPanel(){
        var page by remember(shop){mutableIntStateOf(0)}
        Column(Modifier.wrapContentSize(Alignment.Center).background(Color(0xfff9eed0),RoundedCornerShape(9.dp)).padding(7.dp),horizontalAlignment=Alignment.CenterHorizontally){
            Row(horizontalArrangement=Arrangement.spacedBy(4.dp)){
                Slip("回河湾"){command("回河湾")}
                Slip("沿街",page==1){page=if(page==1)0 else 1}
                Slip("铺账",page==2){page=if(page==2)0 else 2}
            }
            if(page==1)Row{
                river.shops.names.forEachIndexed{i,name->if(i!=shop)Slip(name){command(name)}}
            }
            if(page==2)GameText(ledger,TofuType.Ledger,Color(0xff78432d))
            GameText(status,TofuType.Voice,Color(0xff16473f))
            Row(horizontalArrangement=Arrangement.spacedBy(5.dp)){
                Slip(action,true){command("动手")}
                if(other.isNotEmpty())Slip(other){command("另选")}
                Slip(speed.toString()+"×"){command("倍速")}
            }
        }
    }
    private fun openShop(i:Int){
        acceptedAt=-10000L;shop=i;shopUntil=0;g=river.g;kitchenPress.reset()
        for((name,obj) in objs)if(name.startsWith("kitchenBay"))obj.enabled=i in 0..1
        visit(i+2);shopInfo()
    }
    private fun shopInfo(){
        val i=shop
        val s=river.shops
        val h=g.harbor
        val f=river.f
        if(i<2){
            status=if(river.deal.item==i&&s.stage[i]==0&&!river.deal.loading){
                if(river.deal.result.isNotEmpty())"商帖已结，回河湾看「今日」" else "货已齐，回河湾看船期"
            }else if(s.ready(i)&&river.deal.accepts(f,i))"交给桂婆装单，还缺 "+(river.deal.qty-river.deal.held)+" 份" else if(s.ready(i))"提篮交给桂婆，或递给船夫" else s.block(f,i).ifEmpty{s.hint(i)}
            ledger="余柴 "+(3-s.fires)+" 份　余豆 "+f.beans+" 担　公账 "+f.till+" 文\n桂婆代办　"+s.destination(f,i)+"\n"+s.buyer[i]+"收货　"+(if(s.space(i))"售出约 "+s.price(i)+" 文" else "船舱已满")+"\n候船 "+s.dock[i]+"　到店 "+s.counter[i]+"　已售 "+s.sold[i]+" 份"
            action=s.action(f,i)
            other=if(!s.ready(i))"" else if(!s.space(i))"船货已满" else "送"+s.buyer[i]+" · 售出约"+s.price(i)+"文"
        }else{
            action=when(i){
                2->if(h.phase=="dock")"卸货" else "摇橹"
                3->if(h.next==0)"先送茶" else "先送鱼"
                4->if(h.waiting[0]>0)"扇火" else "催送鲜鱼"
                else->if(h.waiting[1]>0)"点茶" else "催送茶叶"
            }
            other=if(i!=3)"" else if(s.auto)"暂停送余货" else "自动送余货去南埠"
            status=when(i){
                2->if(h.phase=="dock")"掌心托起货篓，帮船家卸货。" else "碰船摇橹，送货去南埠。"
                3->"先送"+(if(h.next==0)"鱼" else "茶")+"，碰摊主换一篓。"
                else->when{
                    h.serve[i-4]>0f->if(i==4)"鱼上桌了，趁热吃！" else "泡沫满盏，好茶。"
                    h.waiting[i-4]>0->if(i==4)"碰掌柜，给灶火扇扇风。" else "碰掌柜，帮客人点茶。"
                    else->if(i==4)"等鱼下锅，碰掌柜催船。" else "茶叶还在路上，碰掌柜催船。"
                }
            }
            ledger=s.report+" · 等船 "+s.dock.sum()+" · 到店 "+s.counter.sum()+"\n"+(if(i==3)s.next else s.last.ifEmpty{"卸货后随茶饭售出"})
        }
        if(SystemClock.uptimeMillis()<shopUntil)status=message
    }
    private fun handleShop(cmd:String){
        val s=river.shops
        val i=shop
        val h=g.harbor
        val j=s.names.indexOf(cmd)
        if(j>=0){openShop(j);return}
        if(cmd=="回河湾"||cmd=="folk"||cmd=="lake"){
            shop=-1;saveRiver();command(if(cmd=="lake")cmd else "四家生计");return
        }
        if(cmd=="倍速"){speed=if(speed==4)1 else speed*2;return}
        if(cmd=="回正"){reposition();return}
        if(cmd!="动手"&&cmd!="另选")return
        shopUntil=0
        val alt=cmd=="另选"
        when(i){
            0,1->{
                val done=s.ready(i)
                val route=if(done)s.destination(river.f,i) else ""
                val ok=s.act(river,i,alt)
                if(!ok||done){
                    message=if(ok)river.f.notice else if(alt)"等上一批卖完再装船" else s.block(river.f,i).ifEmpty{"留足工钱后不够买豆，等下一担吧"}
                    if(done&&ok){
                        acceptedAt=SystemClock.uptimeMillis()
                        receiver=if(alt)1 else 0
                        message=if(alt)"船夫「这篮捎去"+s.buyer[i]+"，卖了再结钱。」" else "桂婆「"+(if(route=="留给街坊吃"){if(i==1)"正好，今晚添道菜。" else "趁热，给街坊端去。"} else route+"，我这就去。")+"」"
                    }
                    shopUntil=SystemClock.uptimeMillis()+3000
                }
            }
            2->h.boat()
            3->if(alt)s.auto=!s.auto else h.next=1-h.next
            else->h.help(i-4)
        }
        kitchenPress.reset();saveRiver();shopInfo()
        Log.i("Hewan","shop "+s.names[i]+" "+status+" "+action)
    }
    private val reach=FloatArray(2)
    private fun waterfront(){
        val now=SystemClock.uptimeMillis()
        val t=now%60000*.001f
        val age=(now-acceptedAt)*.001f
        val bob=.045f*sin(t*2)
        this["kitchenBayBoat"].place(5.91f,-.53f+bob,6.35f)
        this["kitchenBayRipples"].place(.24f*sin(t),0f,0f)
        this["kitchenBayGift"].enabled=shop==1&&age<2.2f
        this["kitchenBayMilkGift"].enabled=shop==0&&age<2.2f
        for(j in 0..1){
            val s=if(j==0)-1f else 1f
            val given=age<2.2f&&receiver==j
            val x=s*(5.28f+if(given).36f*(1-cos(age*2.85f)) else 0f)
            val y=if(j==1)-.19f+bob else .21f
            val z=if(j==1)6.28f else 5.8f
            val a=-s*(1.04f+.06f*sin(t+j))
            val target=if(pick.basketAim==j||given)1f else if(river.shops.ready(shop)).38f else 0f
            reach[j]+=(target-reach[j])*.19f
            val h=reach[j]
            val lift=1.3f+.36f*h
            this["kitchenBayBody$j"].place(x,y,z,a)
            this["kitchenBayHead$j"].place(x,y+2.04f+.04f*sin(t*3+j),z,a*.78f,-.12f-.28f*h+if(given).19f*sin(age*8) else 0f)
            for(d in listOf(-1,1))this["kitchenBayArm"+j+(if(d<0)"L" else "R")].place(x+d*.42f*cos(a),y+1.31f,z-d*.42f*sin(a),a,.42f-.83f*h)
            if(j==0)this["kitchenBayBowl"].place(x+sin(a)*1.06f,y+lift-.16f,z+cos(a)*1.06f,a)
            if(given)this[if(shop==1)"kitchenBayGift" else "kitchenBayMilkGift"].place(x+sin(a)*1.06f,y+lift+.06f,z+cos(a)*1.06f,a)
        }
    }
    private fun cook(dt:Float){
        if(!pick.active)repeat(speed){river.tick(dt)}
        if(savedRiver!=river.g.t.toInt())saveRiver()
        val n=river.shops.stage[shop]
        val t=g.t
        waterfront()
        this["kitchenFilled"].enabled=shop==0&&n==3
        this["kitchenMilk"].enabled=shop==0
        this["kitchenTofu"].enabled=shop==1
        this["kitchenFire"].apply{enabled=n in 1..2;place(-3f,0f,3.22f,size=.94f+.08f*sin(t*13))}
        this["kitchenSoup"].enabled=n>0&&(shop==0||n<4)
        this["kitchenSpoon"].apply{enabled=n in 1..2;place(-3f,2.72f,1f,sin(t*n*2))}
        this["kitchenPress"].apply{enabled=shop==1;place(3f,when(n){5->3.67f;4->3.18f;else->3.45f},1f)}
        this["kitchenCurd"].enabled=shop==1&&n>=4
        for(j in 0..2){
            val u=(t*.64f+j/3f)%1f
            this["kitchenSteam"+j].apply{
                enabled=n in 2..3
                place(-4f+j+.22f*sin(u*6),2.8f+u*2.5f,1f,size=max(.01f,sin(u*3.14159f)))
            }
        }
        shopInfo()
    }
    fun command(s:String){
        pick.cancel()
        if(hasTemple()||s in listOf("街坊","开册","花名册")&&chapter==5&&town!=null&&!inYard){
            val before=townPanel.page
            val old=townPanel.who
            val key=when{
                s=="开册"->"花名册"
                s=="街坊"&&river.townLife.run{pending<0&&leaving<0&&invite<0}->"花名册"
                else->s
            }
            if(key.startsWith("点名")&&!reading())return
            if(key=="回河湾"&&before=="上供")snooze=river.f.day
            clearContact();touch.suspend(SystemClock.uptimeMillis())
            tray="";sound?.stop()
            townPanel.act(river,key)
            if(reading()||!hasTemple())arriving=false
            else if(before.isEmpty()||before=="花名册"||old!=townPanel.who){
                since=0f
                arriving=townPanel.page !in listOf("供品","赛会")
                if(townPanel.page=="居民"&&river.townLife.live[townPanel.who]==1)
                    townPanel.act(river,"说说话")
            }
            displayOffering()
            if(hasTemple()&&!reading()&&temple.enabled)templePose() else reposition(anchor=false)
            bookFrame(0f)
            if(temple.enabled)visitorFrame(0f)
            saveRiver();ignoreUntil=SystemClock.uptimeMillis()+520
            return
        }
        if(talking()){
            val sh=river.shrine
            val f=river.f
            when(s){
                "告别","收下心意","听听近况","回河湾"->{
                    if(tray=="上供"&&sh.pending>=0){
                        this["yardGift"+sh.pending].setParent(garden)
                        sh.waiting[sh.pending]=0
                    }
                    if(s=="听听近况")tray="小传" else {selected=priorResident;tray="";ignoreUntil=SystemClock.uptimeMillis()+480}
                }
                "聊聊"->{sh.chat(f,selected);tray="闲谈"}
                "心事","小传"->tray=s
                "留饭"->sh.feed(f,selected)
                "center","回正"->reposition()
                else->return
            }
            saveRiver();placeTray();return
        }
        if(inYard||s=="小院"&&chapter==5&&town!=null){yardAction(s);return}
        if(shop>=0){handleShop(s);return}
        if(s=="进店"&&chapter==0&&!overview){openShop(if(zone==2)max(0,spot) else if(spot<0)3 else spot+2);return}
        if(overview){
            if(s in listOf("街坊","旧事","合上")){
                bookOpen=s!="合上";history=s=="旧事"
                chart.suspendInput(hands)
                return
            }
            bookOpen=false
            if(s=="观市"){streetView();return}
            if(s.startsWith("时辰·")||s in listOf("晨雾","夕照","灯火","白昼","自动")){
                skyMode=if(s.startsWith("时辰·"))when(skyMode){
                    "自动"->"晨雾";"晨雾"->"夕照";"夕照"->"灯火";"灯火"->"白昼";else->"自动"
                } else s
                story.seek(skyMode)
                story.tick(0f,skyMode);saveLake()
                chart.suspendInput(hands)
                return
            }
            if(s=="地图工具"||s=="收拢"){
                toolsOpen=s=="地图工具"
                chart.suspendInput(hands)
                return
            }
            if(s in listOf("全湖","full","八区","areas","本区","sites","去往","list","收起"))toolsOpen=false
        }
        if(overview&&browse&&(s in labels()||s=="收起")){pick(s);return}
        if(s=="订货回河湾"&&tradeButton().isNotEmpty()){
            resting?.route=area
            resting?.say("今晚走"+routes[area].name+"，"+routes[area].price+"。")
            command("四家生计");return
        }
        if(s=="四家生计"||s=="folk"||s=="重新开市"){
            if(s=="重新开市"){
                river=River().also{it.story.begin()};saveBlocked=false
                prefs.edit().remove("night").apply()
            }
            lift.clear();g=Mill();town=river.f;resting=null;chapter=5;selected=-1;frozen=false;speed=1
            tray="";flipAngle=0f;clearContact();touch.suspend(SystemClock.uptimeMillis())
            for(body in cast)body.enabled=true
            this["load"].setParent(world);this["folkTable"].enabled=true
            visit(8);return
        }
        town?.let{f->
            clearContact();touch.suspend(SystemClock.uptimeMillis())
            val guide=if(s=="今日去"&&tray=="今日"&&chapter==5)river.today() else null
            val s=guide?.to?:s
            val personId=f.people.indexOfFirst{it.name==s}
            when{
                chapter==5&&tray=="看铺"&&s=="合卖"->river.life.join(f,selected)
                chapter==5&&tray=="看铺"&&s=="陪练"->river.life.teach(f,selected)
                chapter==6&&s.startsWith("看铺")->{
                    val i=s.last().digitToIntOrNull()?:return
                    if(i in 0..3&&river.life.opened[i]>0){selected=i;chapter=5;tray="看铺";sitePress.reset();ignoreUntil=SystemClock.uptimeMillis()+600;placeTray()}
                }
                chapter==6&&s=="开启立业"->river.life.enabled=true
                chapter==6&&river.life.enabled&&s.startsWith("行商")&&f.phase<7->{
                    val j=s.last().digitToIntOrNull()?:return
                    if(j in 0..7&&j<f.day)f.route=routes.indexOfFirst{it.opens==j+1}
                }
                chapter==6&&river.life.enabled&&s.startsWith("留钱")->{
                    val i=s.last().digitToIntOrNull()?:return
                    if(i in 0..3&&river.life.opened[i]==0)river.life.keep[i]=1-river.life.keep[i]
                }
                s=="小传"&&selected>=0->{priorResident=selected;tray="小传";placeTray()}
                s=="借香火"&&chapter==5&&!frozen&&tray.isEmpty()->{river.shrine.cast(f)}
                s=="自由游玩"->{
                    if(f.day==1&&f.time<2.7&&river.story.bridge==0.0)river.story.started=false
                    river.story.guided=false;tray=""
                }
                s=="全街"||s=="wide"||personId>=0->{
                    if(personId>=0&&selected!=personId&&river.story.visits[personId]>=2){
                        river.story.meet=personId+1;river.story.at=f.time
                    }
                    selected=personId;tray=""
                }
                s=="营造"||tray=="营造"&&s in river.works.names->{
                    selected=-1;tray="营造";river.works.choice=0;placeTray()
                    if(guide!=null)river.works.selected=guide.id
                    if(s!="营造")river.works.selected=river.works.names.indexOf(s)
                    sitePress.reset();buildAfter=SystemClock.uptimeMillis()+480
                }
                tray=="营造"&&s in listOf("改建","改一","改二","改定","返回营造")->river.works.run{
                    trial=false
                    if(ready(this.selected))choice=when(s){
                        "改建"->-1
                        "改一"->1
                        "改二"->2
                        "改定"->{improve(f,this.selected,choice);0}
                        else->0
                    }
                }
                tray=="营造"&&s=="巡看"&&river.works.ready(river.works.selected)->tray="巡看"
                tray=="营造"&&s=="落建"->{
                    if(SystemClock.uptimeMillis()>=buildAfter&&river.works.build(river,river.works.selected)){
                        hammerSite=river.works.selected
                        hammerAt=SystemClock.uptimeMillis()
                        buildAfter=hammerAt+320
                        sitePress.reset()
                    }
                }
                tray=="营造"&&s=="仓规"&&river.works.ready(2)->river.works.stocking=!river.works.stocking
                chapter==5&&s=="今日"->{tray="今日";placeTray()}
                guide!=null&&s=="看铺"->{selected=guide.id;tray="看铺";placeTray()}
                (tray=="河湾志"||tray=="今日")&&s=="去帮忙"->{selected=-1;tray="";frozen=false;speed=1;ignoreUntil=SystemClock.uptimeMillis()+420;placeTray()}
                chapter==5&&s=="河湾志"->{tray="河湾志";clearContact();placeTray()}
                tray=="河湾志"&&s in listOf("快船行","街坊会")->river.journey.choose(river,if(s=="快船行")1 else 2)
                s=="订单"->{tray="订单";placeTray()}
                tray=="订单"&&s in listOf("浆单","腐单","改船","留饭","托买")->{
                    if(river.deal.act(f,s)&&(s=="浆单"||s=="腐单"))tray=""
                }
                s=="人物"||s=="更多"->tray=if(tray==s)"" else s
                s=="收起"->{tray="";ignoreUntil=SystemClock.uptimeMillis()+420}
                s in listOf("托掌搭桥","手推石磨","托起货篓")&&chapter==5&&!frozen->{
                    if(f.assist(listOf("托掌搭桥","手推石磨","托起货篓").indexOf(s)))tray=""
                }
                s=="账簿"||s=="book"||s=="立业"->{tray=if(s=="立业")s else "";chapter=6;placeTray()}
                s=="合账"||s=="resume"->{tray="";chapter=5;placeTray()}
                s=="暂停"||s=="继续"||s=="pause"->frozen=!frozen
                s=="声音"->f.sound=!f.sound
                s=="倍速"||s=="speed"->speed=if(speed==8)1 else speed*2
                s=="磨坊赶工"||s=="恢复原价"||s=="rush"->{f.toggle()}
                s=="回西湖"||s=="lake"||s=="进磨坊"||s=="逛街"||s=="去煮豆浆"->{
                    sound?.stop()
                    for(key in facades)this[key].enabled=true
                    for((key,obj) in objs)if(key.startsWith("river"))obj.enabled=false
                    joints(0,Acting())
                    resting=f;town=null;chapter=0;speed=1;g=river.g
                    for(i in 0..3){cast[i].enabled=i==0;this["folkBowl"+i].enabled=false}
                    this["load"].setParent(person);this["folkTable"].enabled=false;this["folkStove"].enabled=false
                    this["dayPunt"].enabled=false;this["dayPatch"].enabled=false
                    if(s=="去煮豆浆")openShop(0) else if(s=="逛街")openShop(guide?.id?:if(river.shops.stage[1]>0)1 else 0) else visit(if(s=="进磨坊")1 else -1)
                }
                s=="回正"||s=="center"->reposition()
            }
            saveRiver()
            Log.i("Hewan","town $s "+houseStatus(f));return
        }
        if(s=="差一文"||s=="morning"||s=="重开"||s=="再过一次早市"||s=="平日 5 文"||s=="赶工 9 文"||s=="quote"){
            if(g.day==null)pay=5
            if(s=="平日 5 文"||s=="赶工 9 文"||s=="quote")pay=if(pay==5)9 else 5
            g=Mill(Morning(pay));chapter=1;dawn=0f;speed=1;laid=false;delivered=false
            visit(0);return
        }
        if(g.day!=null){
            when(s){
                "开市","begin"->{if(chapter==1)chapter=2;return}
                "看账","book"->{chapter=4;return}
                "合上账簿","resume"->{chapter=if(g.day?.ended==true)3 else 2;return}
                "倍速","speed"->{speed=if(speed==4)1 else speed*2;return}
                "回河湾"->{visit(0);return}
                "跟长根","follow"->{
                    val d=g.day!!
                    visit(when{d.atDock->4;d.job==Work.WALK->8;d.job==Work.MILL->1;else->0})
                    following=d.job==Work.WALK
                    return
                }
                "回西湖","lake","西湖","reset"->{
                    g=river.g;chapter=0;speed=1
                    for((name,obj) in objs)if(name.startsWith("day"))obj.enabled=false
                    visit(-1);return
                }
            }
            if(chapter!=2&&s!="回正"&&s!="center")return
        }
        if(s.startsWith("go"))s.drop(2).toIntOrNull()?.takeIf{it in 0..7}?.let{visit(it);return}
        when(s){
            "西湖","lake"->visit(-1)
            "八区","areas"->{area=-1;feature="";listing=false;browse=true;chart.center();if(ready)placeLake()}
            "本区","sites"->{browse=true;listing=false;chart.clear()}
            "全湖","full"->{area=-1;feature="";browse=false;listing=false;chart.center();if(ready)placeLake()}
            "去往","收起","list"->{listing=!listing;chart.suspendInput(hands);speech=""}
            "放大","缩小","larger","smaller"->{
                val mult=if(s=="放大"||s=="larger")1.23f else 1/1.23f
                chart.zoom=(chart.zoom*mult).coerceIn(.78f,16f)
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
            "reset"->{g=river.g;chart.center();visit(8)}
            else->if(s.startsWith("pick"))s.drop(4).toIntOrNull()?.let{labels().getOrNull(it)?.let(::pick)}
        }
        Log.i("Hewan","cmd=$s phase="+g.phase)
    }
    private var studentX=0f
    private var studentZ=0f
    private val frontage=floatArrayOf(-11f,20f,-18f,26f)
    private fun teaching(i:Int,t:Float)=river.life.run{enabled&&opened[i]>0&&(lessons[i]<3||reunion(river.f.day,i))&&t<4}
    private fun mentor(b:FolkPose,i:Int,t:Float){
        val start=frontage[i]-1.44f
        if(t<2){
            b.x=start;b.z=28.37f;b.yaw=1.18f;b.turn=0f;b.wave=0f
            b.lean=.11f+.19f*sin(3.14159f*min(t,1f))
            return
        }
        val lane=if(i==0)1f else -1f
        fun leg(s:Float,end:Float,x:Float,z:Float,u:Float,v:Float,boat:Boolean=false){
            val q=((t-s)/(end-s)).coerceIn(0f,1f)
            b.x=x+(u-x)*q;b.z=z+(v-z)*q;b.yaw=atan2(u-x,v-z)
            b.wave=if(boat)0f else sin(26*t+i)
            b.y=.33f+.13f*abs(b.wave);b.lean=.08f
        }
        if(start<0)when{
            t<2.34f->leg(2f,2.34f,start,28.37f,-9f,28.7f)
            t<2.94f->leg(2.34f,2.94f,-9f,28.7f,-9+lane,12.6f)
            t<3.61f->leg(2.94f,3.61f,-9+lane,12.6f,9+lane,12.6f,true)
            else->leg(3.61f,4f,9+lane,12.6f,b.x,b.z)
        }else when{
            t<2.5f->leg(2f,2.5f,start,28.37f,29.3f,28.6f)
            t<3.5f->leg(2.5f,3.5f,29.3f,28.6f,29.3f,10f)
            else->leg(3.5f,4f,29.3f,10f,b.x,b.z)
        }
    }
    private val cartPosition=FloatArray(4)
    private var cartDay=0
    private fun shopMotion(show:Boolean,street:Boolean,dt:Float){
        fun glide(t:Float):Float{val u=t.coerceIn(0f,1f);return u*u*(3-2*u)}
        val life=river.life
        val t=river.f.time.toFloat()
        val j=river.journey
        for(i in 0..1){
            val stage=if(show)j.level(i) else 0
            this["prosperField"+i].enabled=stage==0
            this["prosperYard"+i].enabled=stage>0
            this["prosperCounter"+i].enabled=stage>=2
            this["prosperEaves"+i].enabled=stage>=3
            val u=t-10-i*.4f
            val walk=((abs(u-2.5f)-.86f)/1.64f).coerceIn(0f,1f)
            val yaw=PI.toFloat()+walk*(if(u<2.5f)1.27f else -1.88f)
            val x=16.2f+i*9+walk*2.9f
            val y=.19f+.14f*abs(sin(walk*12))
            val z=20.2f+.83f*walk
            val scale=minOf(1f,u*4,(5-u)*4).coerceAtLeast(.001f)
            val calling=stage>=2&&street&&j.hands[i]>0&&u>0&&u<5
            this["prosperCaller"+i].apply{
                enabled=calling
                if(enabled)place(x,y,z,yaw,rx=.18f*exp(-30*(u-2.5f)*(u-2.5f)),size=scale)
            }
            this["prosperPurchase"+i].apply{
                enabled=calling&&u>=2.5f
                if(enabled)place(x+sin(yaw)*scale,y+1.14f*scale,z+cos(yaw)*scale,size=scale)
            }
            this["prosperHandwork"+i].apply{
                enabled=stage>=2&&street&&j.hands[i]>0&&t>=11&&t<15
                if(enabled)place(15+i*9+.39f*sin(t*5),if(i==1)2.55f else 2.18f+.13f*sin(t*5),
                    if(i==1)18f else 17.31f,rz=.22f*sin(t*5))
            }
        }
        for(h in 0..2)this["prosperPuff"+h].apply{
            val u=(t*1.4f+h/3f)%1
            val morning=show&&street&&river.story.first(river.f)&&t<5
            enabled=morning||show&&j.care>=2&&t>=8&&t<26
            if(morning){place(18.5f-u,14f+3*u,-4.8f,size=.22f+.83f*sin(PI.toFloat()*u))} else
            if(enabled)place(24+.31f*sin(t*3+h),2.67f+1.95f*u,18.36f+.3f*u,size=max(.001f,sin(PI.toFloat()*u)))
        }
        this["prosperFerry"].apply{
            enabled=show&&street&&t>=2.79f&&t<3.76f&&(teaching(0,t)||teaching(2,t))
            if(enabled)place(-9+18*((t-2.94f)/.67f).coerceIn(0f,1f),.18f,12.6f,
                size=max(.001f,min(glide((t-2.79f)/.15f),glide((3.76f-t)/.15f))))
        }
        for(i in 0..3){
            val x=frontage[i]
            val a=river.g.t*1.55f+i
            val on=life.enabled&&show&&life.opened[i]>0
            this["prosperShop"+i].apply{enabled=on;if(on)place(x,0f,25f)}
            this["prosperTrim"+i].apply{enabled=on;if(on)place(x,0f,25f)}
            this["prosperBloom"+i].enabled=life.enabled&&show&&life.size==4&&life.season(river.f.day)==i
            val teach=street&&teaching(i,t)
            val working=life.launch[i] in 1 until river.f.day
            val target=if(working&&!life.partner(river.f.day,i))1-glide(t-17) else 0f
            val prev=if(cartDay==river.f.day)cartPosition[i] else target
            val solo=prev+(target-prev).coerceIn(-dt*1.55f,dt*1.55f)
            cartPosition[i]=solo
            val push=if(working)sin(3.14159f*solo) else 0f
            this["prosperCart"+i].apply{
                enabled=on&&working&&t<28
                if(enabled)place(x+2.31f-.65f*solo,.2f,27.98f+1.61f*solo,-.43f+.28f*solo)
            }
            val kid=this["prosperJunior"+i]
            val kin=this["prosperKin"+i]
            val meal=this["prosperMeal"+i]
            val tool=this["prosperLesson"+i]
            kid.enabled=on&&t<28f
            tool.enabled=on&&teach&&t<2f
            kin.enabled=on&&t>=18f&&t<26f
            meal.enabled=kin.enabled&&t<25f
            if(!kid.enabled)continue
            val family=min(glide(t-18),glide(26-t))
            val meet=max(family,if(teach)glide((2.6f-t)/.6f) else 0f)
            val outside=!working&&life.lessons[i]>=3&&t<18
            val hand=if(teach&&working)1-glide((t-.65f)/.61f) else if(teach)glide((t-.65f)/.61f) else glide((t-21)/1.3f)
            val nod=sin(3.14159f*hand)
            val kx=x+(if(working).25f*sin(a)-.44f+push*.96f else (if(outside)2f else 1.05f)*sin(a))*(1-meet)+(if(working).89f else 1.34f)*meet
            val kz=28.35f*meet+(if(outside)28.9f else 27.95f)*(1-meet)+push*.66f
            if(i==selected){studentX=kx;studentZ=kz}
            kid.place(kx,.26f+.1f*abs(sin(5*a))*(1-meet),kz,(if(working).56f+.25f*cos(a) else cos(a)*(if(outside)1.3f else .42f))*(1-meet)-1.19f*meet,.25f*nod+.18f*push)
            if(tool.enabled){
                val swing=sin(8*t)
                tool.place(x-.65f+1.39f*hand,1.98f+.24f*nod+.12f*swing,28.69f,
                    if(i==1)swing*.6f else 0f,rz=when(i){0->.76f*swing;2->.24f*swing;else->0f})
            }
            if(kin.enabled){
                val size=when(i){0->1.07f;1->.88f;2->1f;else->.79f}
                val u=x-1.34f-1.57f*(1-family)
                val v=28.35f+1.8f*(1-family)
                kin.place(u,.24f,v,1.2f+.55f*(1-family),.18f*nod,size=size)
                if(meal.enabled)meal.place(u+.69f+(kx-u-1.38f)*hand,1.56f*(size+(1-size)*hand)+.31f*nod,
                    v+.27f+(kz-v)*hand,size=max(.001f,glide((25-t)/1.55f)))
            }
        }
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
        val show=!g.inside&&(zone==0||zone==3)&&tray!="看铺"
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
        val d=river.deal
        val express=g.day==null&&d.open&&d.fast
        if(express){
            val time=(river.f.time*180/32).toFloat()
            val u=if(d.packing)0f else ((time-d.depart.toFloat())/d.travel).coerceIn(0f,1f)
            val bx=-4.04f-1.62f*u*u
            val by=-1.14f+.055f*sin(4*time)
            val bz=25f+13*u
            val a=-.24f*u
            at("orderHull",bx,by,bz,a)
            at("orderOar",bx+.26f,by+1.14f,bz-.98f,a+.34f*sin(time*4),.06f*cos(time*4))
            at("orderParcel",bx+sin(a),by+.3f,bz+1,a,on=d.held>0)
        }else{
            this["orderHull"].enabled=false;this["orderOar"].enabled=false;this["orderParcel"].enabled=false
        }
        at("skiff",x,-.91f+bob,z,angle)
        at("wake",x,-1.285f,z,angle+.04f*sin(t*3),on=afloat)
        at("ferryman",x-1.09f,-.21f+bob,z-3.9f,1.24f,.08f*paddle,.81f)
        at("oar",x-.55f,1.51f+bob,z-3.86f,angle+.4f*paddle,0f,.95f)
        at("consignment",x+.61f+8.9f*s,-.41f+bob+4.9f*sin(s*3.14159f)+2.28f*s,z+2.13f+.52f*s,angle*(1-s),0f,.94f,h.loaded||high||(g.river!=null&&h.phase=="return"&&river.deal.open&&!river.deal.packing&&!river.deal.fast))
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
    private fun earlyStatus(day:Morning):String{
        if(chapter==1)return "差一文  ·  长根有 22 文，饭钱 4 文，补船要 30 文。48 秒磨两碗！"
        if(chapter==4){
            val lines=day.entries.joinToString("  "){it.label+(if(it.to=="长根")"+" else "−")+it.amount}
            val path=day.boatIn?.let{"距开卸约 "+it.roundToInt()+" 秒，脚程 12 秒。"}?:""
            return "昨夜 22   $lines   余 "+day.wallet+" 文\n"+if(day.job==Work.MISSED)"船提早卸了，没领到工钱。" else path+day.reason
        }
        if(day.ended){
            val ship=if(day.fixed)"补船 −30 · 余 "+day.wallet+" 文" else "还差 "+(30-day.wallet)+" 文，明早继续挑担"
            return "饭后 "+day.mealBalance+" 文 · "+ship+" · "+if(day.ontime)"两碗齐了" else "第二碗迟了"
        }
        val head="许长根 "+day.wallet+" 文 · "+max(0,ceil(Morning.CLOSE-g.t).toInt())+" 秒 · "+min(2,g.cups)+"/2 碗 · "+speed+"×   "
        val tip=when{
            day.closed->"已收市，等长根领工钱"
            room->if(g.cups>=2)"浆齐了，看看长根" else if(g.stock==0)"等豆子" else "推磨帮工  "+(g.fill*100).toInt()+"%"
            day.job==Work.BEANS->when(g.phase){
                "wait"->"借手或铺桥，等一等也能绕行"
                "bank","detour","arch","return"->"绕了远路，还能赶上第二船吗？"
                else->"送豆 6 文，帮磨 "+pay+" 文，卸船 8 文"
            }
            day.job==Work.MILL->day.reason
            day.job==Work.WALK->day.reason+"去推磨？"
            day.job==Work.DOCK->"等第二船，替我推两圈磨！"
            day.job==Work.UNLOAD->"两篓上岸就能领 8 文"
            day.job==Work.PAID_MILL->"帮磨领了 "+pay+" 文，饭钱留 4 文"
            day.job==Work.PAID_BOAT->if(g.cups<2)"卸船领了 8 文，快去推磨" else "工钱领了，浆也齐了"
            else->"船提早卸了，白跑一趟"
        }
        return head+tip
    }
    private fun animateMorning(day:Morning){
        val shift=if(day.fixed)min(1f,dawn/5f) else 0f
        val x=-2.55f+shift*2.8f
        val z=17.8f+shift*6.7f
        val y=-1f+.05f*sin(3*(g.t+dawn))
        this["dayPunt"].apply{enabled=true;place(x,y,z,.33f)}
        this["dayPatch"].apply{enabled=day.fixed;place(x,y,z,.33f)}
        this["dayPole"].enabled=g.delivered>0&&(!day.ended||day.fixed)
        this["dayPurse"].enabled=true
        this["dayTray"].enabled=true
        this["dayMilk0"].enabled=g.cups>0
        this["dayMilk1"].enabled=g.cups>1
        this["load"].enabled=g.delivered==0
        when{
            day.fixed->{
                person.place(x,y+.48f,z,.45f)
                this["porter"].place(0f,0f,0f,rx=.15f+.11f*sin(dawn*4))
            }
            day.ended->{
                val step=((dawn-2.6f)/2.4f).coerceIn(0f,1f)
                person.place(-7.3f-.45f*step,.27f,17.65f-4*step,.9f+2.15f*step)
                this["porter"].place(0f,0f,0f,rx=if(step>0)0f else .22f+.17f*sin(dawn*6))
                this["load"].enabled=dawn>2.55f
                this["legA"].place(-.31f,1.29f,0f,rx=.49f*sin(step*16))
                this["legB"].place(.31f,1.29f,0f,rx=-.49f*sin(step*16))
            }
            day.job==Work.MILL->{
                person.place(16.35f,.26f,-3.42f,1.05f)
                this["porter"].place(0f,0f,0f,rx=.18f+.18f*sin(g.t*5))
            }
            day.job==Work.UNLOAD->this["porter"].place(0f,0f,0f,rx=.42f*sin(g.harbor.lift*PI.toFloat()))
        }
    }
    private fun houseStatus(f:Households)="${river.shrine.incense} ${river.shrine.lastGift} ${f.time<1} ${f.time>=5.5&&f.time<6.5} ${river.story.line(f)} ${river.story.stage(f)} ${f.time-river.story.at<1.4} ${f.time>=11&&f.time<15} ${f.time<f.until+1.2} ${river.journey.last} ${river.journey.help} ${river.journey.delivery} ${if(tray=="看铺"&&selected>=0)river.life.words(f.people[selected],f) else ""} ${river.life.enabled} ${f.route} ${river.life.keep.joinToString()} ${if(tray=="巡看")river.works.story(river,river.works.selected) else ""} ${river.works.usage.joinToString()} ${river.works.selected} ${river.works.trial} ${river.works.choice} ${river.works.branch.joinToString()} ${river.works.stages.joinToString()} ${river.works.stocking} ${river.works.stock.joinToString()} ${river.deal.label} ${river.deal.buy} ${river.deal.paid} ${river.deal.fast} ${river.deal.reserve} ${f.sound} ${f.sky} ${f.day} ${f.phase} ${f.time>=21} ${f.rush} ${f.head} ${f.notice} ${f.time<f.until} ${f.available(0)} ${f.available(1)} ${f.available(2)} ${f.payee()!=null} ${f.time<29.8} ${f.exchange()?.speaker} ${f.people.firstOrNull{f.gratitude(it)!=null}?.id}"
    private fun animateProps(f:Households,t:Float,dt:Float){
        val pi=PI.toFloat()
        val target=(if(f.rush)pi else 0f)+1.36f*sign.drag
        // Follow the short arc from the current pinch, including leftward turns.
        val arc=atan2(sin(target-flipAngle),cos(target-flipAngle))
        flipAngle+=arc*(1f-exp(-15f*dt))
        this["riverFrame"].apply{
            enabled=true;place(RateSign.X,.22f,RateSign.Z,-.18f)
        }
        this["riverRate"].apply{
            enabled=true
            place(RateSign.X,RateSign.Y,RateSign.Z,flipAngle-.18f,
                rx=if(sign.near)-.27f else -.11f,size=if(sign.near)1.06f else 1f)
        }
        val worker=f.payee()
        this["riverCash"].apply{
            enabled=worker!=null
            if(worker!=null){
                val b=poses[worker.id]
                val u=((t-18+2*worker.job)/1.85f).coerceIn(0f,1f)
                val pulse=sin(pi*u)
                place(b.x+1.32f,b.y+3.2f+2.9f*pulse,b.z+.85f,
                    ry=.85f*sin(2*pi*u),rx=-.36f,rz=.13f*sin(pi*4*u),size=.18f+1.25f*pulse)
            }
        }
        this["riverRipple"].apply{
            enabled=selected>=0||handAction>=0||sign.near
            val b=poses.getOrNull(selected)
            val size=1.04f+.07f*sin(5*t)
            when{
                sign.near->place(RateSign.X,.39f,RateSign.Z,t,size=1.7f)
                handAction==0->place(0f,.58f,10f,t,size=2.1f)
                handAction==1->place(19f,3.31f,-2f,t,size=1.54f)
                handAction==2->place(3.61f+8.9f*g.harbor.lift,1.25f+4.9f*sin(pi*g.harbor.lift)+2.28f*g.harbor.lift,36.13f,t,size=1.3f)
                b!=null->place(b.x,.51f,b.z,t*.72f,size=size*b.scale)
            }
        }
    }
    private fun animateTown(f:Households,dt:Float){
        val t=f.time.toFloat()
        this["load"].enabled=false
        this["flow"].enabled=t>=8&&t<16&&f.milled
        this["beans"].enabled=t>=8&&t<16&&f.milled
        this["milk"].enabled=t>=8&&f.milled
        this["bag"].enabled=f.beans>0
        val st=river.story
        val first=st.first(f)
        val repaired=f.people[0].got>0
        val launch=st.started&&f.day==2&&repaired
        val sail=if(launch)min(1f,t/2.75f) else 0f
        this["folkShuttle"].enabled=f.people[1].got>0
        this["folkShoeL"].enabled=f.people[2].got>0
        this["folkShoeR"].enabled=f.people[2].got>0
        this["folkStove"].enabled=f.people[3].got>0
        for(key in listOf("dayPunt","dayPatch"))this[key].apply{
            enabled=key=="dayPunt"||repaired
            place(-3.55f+7.8f*sail,-1f+.06f*sin(t*3),16.95f-1.7f*sail,.23f+1.21f*sin(PI.toFloat()*sail))
        }
        for(p in f.people){
            val i=p.id
            val b=poses[i]
            val taskTime=if(p.job==0&&f.help[0]==1f&&t>=6.5f&&t<18f)min(18f,6.5f+(t-6.5f)*1.1f) else t
            b.update(p.job,taskTime,street.beat);b.react(p,t)
            if(first&&p.job==0&&st.bridge==0.0&&t>=6.5f&&t<10)b.update(0,6.5f+max(0f,t-9)*3.5f,street.beat)
            if(i==0&&launch&&t<4){
                val walk=max(0f,(t-2.75f)/1.25f)
                b.x=-3.55f+sail*7.8f+4.75f*walk;b.z=16.95f-1.7f*sail-5.25f*walk
                b.y=-.53f+.86f*walk;b.yaw=if(walk>0)2.36f else 1.19f;b.lean=.19f+.15f*sin(t*8)
            }
            if(first&&i==0&&t<11.8f){
                val start=max(5.3f,if(st.bridge>0)st.bridge.toFloat() else 9f)
                val u=((t-start)/1.72f).coerceIn(0f,1f)
                b.x=if(t<5.3f)-12+7*((t-2.7f)/2.45f).coerceIn(0f,1f) else -5+14.5f*u
                b.z=10+24*max(0f,(t-start-1.72f)/(11.8f-start-1.72f))
                b.yaw=if(u<1)1.57f else 0f;b.y=.43f
                b.wave=if(t<2.7f||t>5.15f&&t<start)0f else sin(10*t)
                b.lean=.07f
            }
            b.sideJob(p,t,river.neighbors,street.beat)
            if(teaching(i,t))mentor(b,i,t)
        }
        val live=if(talking()||(frozen&&tray!="巡看")||chapter!=5||tray=="订单"||tray=="营造"||tray=="河湾志"||tray=="今日")0f else dt
        street.walk(f,poses,live)
        lift.draw(poses,live)
        this["riverBook"].apply{enabled=river.story.stage(f)>=2;place(9f,0f,25f,-.18f)}
        sound?.mix(f,live,poses.getOrNull(selected)?.x?:10f)
        for(key in facades){
            val visible=tray!="看铺"||key!="bazaar"&&key!="teahouse"
            this[key].enabled=visible&&!f.dark
            this["riverNight"+key].enabled=visible&&f.dark
        }
        this["riverPoles"].enabled=true
        for(j in 0..2)this["riverShop$j"].enabled=f.grown(j)&&(j!=0||river.journey.trade==0)
        this["riverLights"].enabled=t>=20
        this["riverRain"].apply{enabled=f.rain;if(enabled)place(7f,-(street.beat*20%4),13f)}
        this["riverMist"].apply{enabled=f.mist;if(enabled)place(2*sin(street.beat*.34f),.6f,12f)}
        val tip=if(lift.id<0&&live>0&&tray.isEmpty()&&SystemClock.uptimeMillis()-lastHand<150)hands.firstOrNull{!it.pinch}?.tip else null
        val talk=f.exchange()
        val viewer=local(head?:origin)
        for(p in f.people){
            val i=p.id
            val b=poses[i]
            val a=acting[i]
            a.pose(f,i,poses,talk,viewer)
            if(talk==null&&f.gratitude(p)==null)street.greet(i,b,a,tip,live)
            val courier=river.g
            if(river.works.ready(0)&&river.works.usage[0]==0&&courier.phase=="cross"&&courier.dir==1&&abs(b.x)<12&&abs(b.z-10)<4){
                val u=((5.65f-abs(courier.x))*.68f).coerceIn(0f,1f)
                val delta=atan2(courier.x-b.x,courier.z-.87f-b.z)-b.yaw
                b.yaw+=atan2(sin(delta),cos(delta))*u*.7f
                a.headYaw*=1-u
            }
            if(i==1&&river.neighbors.sewing>0&&t>=19.6f&&t<21.85f){
                b.yaw=0f;a.raise=.53f+.18f*sin(8*t);a.wave=.36f*cos(8*t)
                a.pitch=.22f;a.headYaw=.18f*sin(8*t)
            }
            if(teaching(i,t)&&t<2){
                b.yaw=1.18f
                a.headYaw=.29f;a.pitch=.18f+.13f*sin(7*t)
                a.raise=.55f+.46f*sin(3.14159f*min(1f,t));a.wave=.17f*sin(t*8)
            }
            if(i==0&&launch&&t<2.75f)a.raise=.7f-.44f*sin(t*8)
            if(first&&i==0&&t in 5f..9f)a.headYaw=.42f*sin(3*t)
            if(st.meet==i+1&&f.time-st.at in 0.0..1.4){
                a.pitch=-.56f;a.headYaw=.45f*sin(t*6)
                if(st.visits[i]>=2&&!first){a.raise=2.1f;a.wave=.5f*sin(t*11)}
            }
            if(st.visits[i]>=2&&tip!=null&&tip.near(b.x,b.y+3,b.z,4.8f)&&!first){
                a.raise=2.1f;a.wave=.49f*sin(street.beat*10)
            }
            joints(i,a)
            if(talking()&&selected==i){
                b.yaw=0f;a.headYaw=0f;a.pitch=-.32f+.07f*sin(SystemClock.uptimeMillis()*.004f)
                a.raise=1.15f;a.wave=.13f*sin(SystemClock.uptimeMillis()*.003f)
            }
            if(tray=="上供"&&selected==i&&river.shrine.pending>=0){
                this["yardGift"+river.shrine.pending].place(b.x,b.y+1.75f*b.scale,b.z+1.16f*b.scale,size=1.48f*b.scale)
            }
            cast[i].place(b.x,b.y,b.z,b.yaw,size=b.scale)
            this[if(i==0)"porter" else "folkBody"+i].place(0f,0f,0f,rx=b.lean,rz=b.turn)
            for(side in 0..1){
                val d=2*side-1f
                val key=if(i==0)if(side==0)"legA" else "legB" else "folkFoot"+i+if(side==0)"L" else "R"
                this[key].place(.31f*d,1.29f,0f,rx=-d*b.wave*.54f-if(side==1)b.toe else 0f)
            }
            this["folkBowl"+i].apply{
                enabled=t>=24&&t<28&&p.ate&&!(tray=="上供"&&selected==i)
                if(enabled){
                    val reach=b.scale*(1.08f-.16f*a.sip)
                    place(b.x+reach*sin(b.yaw),b.y+(2.22f+.56f*a.sip)*b.scale,b.z+reach*cos(b.yaw),b.yaw,rx=-.24f*a.sip)
                }
            }
            if((first&&i==0&&t>=2.7f&&t<11.8f&&b.z<11f)||p.job==0&&t>=(if(f.help[0]==1f)10.14f else 10.5f)&&t<(if(f.help[0]==1f)16.96f else 18f))this["load"].apply{
                enabled=true
                place(b.x-.35f*cos(b.yaw),b.y+.04f,b.z+.35f*sin(b.yaw),b.yaw,.055f*b.wave)
            }
        }
        animateProps(f,t,dt)
        // Zoom around the table anchor, never around a newly sampled headset pose.
        val b=poses.getOrNull(selected)
        val blend=1f-exp(-9f*dt)
        // Keep the two speakers in view around the low table. Only the fixed
        // emulator camera needs a steeper view over the foreground peach tree.
        val supper=if(b==null||talking())0f else min((t-21f)/3f,(32f-t)/3f).coerceIn(0f,1f)
        val site=river.works.selected.takeIf{tray=="营造"||tray=="巡看"}
        val weaving=selected==1&&river.neighbors.sewing>0&&t in 18.5f..22f
        val counter=tray=="看铺"&&selected in 0..3
        val atYard=selected>=0&&river.journey.hands.contains(selected+1)&&t in 10f..16f
        val punt=selected==0&&launch&&t<4
        if(emulator)tilt+=((if(punt).79f else if(atYard).78f else if(counter).58f else if(site!=null).73f else if(weaving).85f else .46f+.45f*supper)-tilt)*blend
        factor+=((if(talking()).034f else if(punt&&emulator).038f else if(atYard&&emulator).043f else if(counter).057f else if(site!=null).024f else if(b==null).0115f else .027f+.004f*supper)-factor)*blend
        val x=if(counter)when(selected){0->-11f;1->20f;2->-18f;else->26f} else if(site==0&&tray=="巡看")7f else if(site!=null)river.works.x[site] else if(b==null)10f else b.x+(29.6f-b.x)*supper*.7f
        val z=if(counter)26f else if(site==0&&tray=="巡看")8f else if(site!=null)river.works.z[site] else if(b==null)16f else b.z+(10f-b.z)*supper*.7f
        ox+=(-factor*x-ox)*blend
        oy+=((if(emulator)-.109f else -.26f)+factor*z*sin(tilt)-oy)*blend
        oz+=((if(emulator)-.94f else -.58f)-factor*z*cos(tilt)-oz)*blend
        world.place(ox,oy,oz,rx=tilt,size=factor)
    }
    fun update(dt:Float){
        if(!centered&&head!=null)reposition()
        val now=SystemClock.uptimeMillis()
        bookFrame(dt)
        if(hasTemple()){
            if(!reading())visitorFrame(dt)
            return
        }
        if(inYard)return
        drawPick(now)
        if(overview){
            if(bookOpen){sky(dt);streetTime(0f);return}
            if(skyMode=="自动"){
                if(!frozen)river.play(dt)
                story.sync(river.f)
                if(savedRiver!=river.g.t.toInt())saveRiver()
            }else story.tick(dt,skyMode)
            if(savedSecond!=story.now.toInt())saveLake()
            sky(dt)
            streetTime(dt)
            if(now-lastHand>180)chart.clear()
            g.marketInput(emptyList());g.harbor.input(emptyList())
            status=speech.ifEmpty{when{
                listing->"临安 · 西湖"
                area>=0->regions[area].name+" · "+feature.ifEmpty{
                    val r=routes[area]
                    when{
                        (resting?.day?:1)<r.opens->"第 "+r.opens+" 日通商"
                        resting?.phase==7->"今日已收市"
                        else->r.price
                    }
                }
                browse->"西湖八区"
                else->"西湖春晓"
            }}
            animateLake()
            return
        }
        if(shop in 0..1){cook(dt);return}
        val day=g.day
        val f=town
        if(f!=null){
            if(chapter==5&&tray.isEmpty()&&!frozen&&river.shrine.pending<0&&river.townLife.pending>=0&&snooze!=f.day&&lift.id<0&&!pick.active&&handAction<0){
                command("街坊");return
            }
            val waiting=river.shrine.pending
            if(chapter==5&&tray.isEmpty()&&!frozen&&waiting>=0&&lift.id<0&&!pick.active){
                clearContact();priorResident=selected;selected=river.shrine.giver[waiting]-1
                this["yardGift"+waiting].apply{setParent(world);enabled=true}
                tray="上供";placeTray();saveRiver()
            }
            if(now-lastHand>150&&(lift.id>=0||handHint.isNotEmpty()||sign.near||handAction>=0))clearContact()
            // Give live hands real time to finish a stroke, even during fast forward.
            val rate=if(tray=="巡看"||handAction>=0||sign.near)1 else speed
            val elapsed=if(!talking()&&(!frozen||tray=="巡看")&&chapter==5&&tray!="订单"&&tray!="营造"&&tray!="河湾志"&&tray!="今日"&&lift.id<0&&!pick.active)f.seconds(dt,rate).toFloat() else 0f
            val phase=f.phase
            if(elapsed>0f)repeat(rate){river.play(dt)}
            f.scene(g,elapsed)
            g.t=street.beat
            if(phase!=f.phase)Log.i("Hewan","town "+f.day+" "+f.head+" "+f.people.map{it.cash})
        }else if(chapter==0||chapter==2){
            val fresh=if(now>=ignoreUntil&&now-lastHand<180)hands else emptyList()
            if(!g.inside&&zone!=3)g.marketInput(fresh)
            if(!g.inside&&(zone==0||zone==3))g.harbor.input(fresh) else g.harbor.input(emptyList())
            g.input(if(zone==3&&!g.inside)emptyList() else fresh)
            if(room!=g.inside){following=false;room=g.inside;hands=emptyList();reposition()}
            repeat(speed){if(day==null)river.tick(dt) else g.tick(dt)}
            if(day!=null){
                delivered=g.delivered>0
                if(following&&day.atDock)visit(4)
            }
            if(day?.ended==true){
                chapter=3;visit(0)
                Log.i("Hewan","morning "+earlyStatus(day)+" "+day.entries)
            }
        }else if(chapter==3)dawn+=dt
        updateStreet()
        if(savedRiver!=river.g.t.toInt())saveRiver()
        updateHarbor()
        shopMotion(day==null&&!g.inside,f!=null,dt)
        cartDay=river.f.day
        val marketVisible=day==null&&f==null&&!g.inside
        this["prosperLights"].enabled=marketVisible&&river.shops.level>0
        this["prosperGuests"].enabled=marketVisible&&river.shops.level>1
        for(i in 0..1){
            val x=if(i==1)37f else -16f
            this["prosperCargo"+i].apply{
                enabled=marketVisible&&river.shops.dock[i]+river.shops.counter[i]>0
                if(river.shops.dock[i]>0)place(8f+i*2,.23f,37f) else place(x,.24f,40f)
            }
            this["prosperPatron"+i].apply{
                enabled=marketVisible&&river.shops.level>1
                val a=g.t*.55f+i*3
                if(enabled)place(x+2*cos(a),.22f+.1f*abs(sin(8*a)),43+1.3f*sin(a),-a)
            }
        }
        val n=river.neighbors
        val clock=river.f.time.toFloat()
        this["worksLoom"].apply{
            enabled=day==null&&n.loomDay>0
            if(enabled)place(28.6f,0f,3.75f)
        }
        this["worksBobbin"].apply{
            enabled=day==null&&n.loomDay>0
            val moving=n.sewing>0&&clock>=19.6f&&clock<21.85f
            if(enabled)place(28.6f+(if(moving).76f*sin(8*clock) else 0f),2.34f,3.75f)
        }
        this["worksSilk"].apply{
            enabled=f!=null&&n.shipped>0&&(n.shipped==f.day||n.shipped==f.day-1&&clock<4)
            if(enabled)place(-3.55f,-.287f+.06f*sin(clock*3),16.95f,.23f)
        }
        this["worksSteamer"].apply{
            enabled=f!=null&&n.cook>=0&&clock>=19.35f&&clock<25
            if(enabled){
                val b=poses[2]
                val u=(clock-21.5f).coerceIn(0f,1f)
                place((b.x+sin(b.yaw))*(1-u)+28.6f*u,(b.y+1.95f)*(1-u)+2.05f*u,(b.z+cos(b.yaw))*(1-u)+10*u)
            }
        }
        val works=river.works
        permanent=day==null&&works.ready(0)
        val age=(now-hammerAt).toFloat()
        val fall=(1f-age/200f).coerceIn(0f,1f)
        for(i in 0..2){
            fun layer(key:String,show:Boolean,offset:Float=0f,rise:Float=0f){
                this[key].apply{
                    enabled=day==null&&show
                    if(enabled)place(works.x[i]+offset,rise,works.z[i])
                }
            }
            val path=if(tray=="营造"&&works.selected==i&&works.choice>0)works.choice else works.branch[i]
            for(b in 1..2)layer("worksPath$i$b",path==b)
            layer("worksMark$i",f!=null&&tray=="营造"&&i==works.selected&&!works.ready(i))
            for(j in 0..2)layer("works$i$j",works.stages[i]>j,
                rise=if(i==hammerSite&&j==works.stages[i]-1)fall*fall else 0f)
            if(i==2)for(slot in 0..1){
                val dx=if(slot==0)-1.32f else 1.32f
                layer("worksStock$slot",slot<works.stock[0],dx)
                layer("worksCurd$slot",slot>=2-works.stock[1],dx)
            }
        }
        this["worksChips"].apply{
            val u=(age-145)/340
            enabled=day==null&&hammerSite>=0&&u>=0&&u<1
            if(enabled){
                val level=if(hammerSite==0)0f else 1.52f*(works.stages[hammerSite]-1)
                place(works.x[hammerSite],level+.42f+3*u*(1-u),works.z[hammerSite],size=1+u)
            }
        }
        val runner=river.g
        val stride=if(runner.phase=="wait"||runner.phase=="rest")0f else sin(runner.steps)
        val lane=.87f*((12-abs(runner.x))/6).coerceIn(0f,1f)
        val hello=if(works.usage[0]==1&&runner.phase=="rest"&&runner.dir==1)
            minOf(1f,runner.wait*4,(2-runner.wait)*3) else 0f
        val headingNow=runner.yaw*(1-hello)
        this["worksHand"].apply{
            enabled=f!=null&&permanent
            if(enabled)place(runner.x+.41f*cos(headingNow),runner.y+.11f*abs(stride)+1.47f,
                runner.z-lane-.41f*sin(headingNow),headingNow,rz=hello*(2.18f+.42f*sin(runner.wait*13)))
        }
        for(j in 0..2)this["worksSteam$j"].apply{
            val u=(runner.t-works.firstCup)*.6f-j*.37f
            enabled=day==null&&works.firstCup>=0&&u>0&&u<1
            if(enabled)place(18.1f+.34f*sin(6*u+j),3.2f+2*u,-.4f,size=1.5f*sin(3.14159f*u))
        }
        for((id,key) in courierParts.withIndex())this[key].apply{
            enabled=f!=null&&permanent&&(id!=1||runner.dir==1&&runner.phase!="rest")
            if(enabled)place(runner.x,runner.y+.11f*abs(stride)+(if(id>=2).75f else 0f),
                runner.z-lane,headingNow,rx=when(id){2->.65f*stride;3->-.65f*stride;else->0f})
        }
        this["worksGear"].apply{
            enabled=day==null&&works.stages[1]>=2
            if(enabled)place(8.48f,2.32f,2.1f,rz=if(works.ready(1))-river.g.angle else 0f)
        }
        val q=g.market
        val h=g.harbor
        laid=g.bridge
        if(shop>=2){shopInfo();return}
        status=(if(f==null&&day==null)"第"+river.f.day+"日 · " else "")+when{
            f!=null->houseStatus(f)
            day!=null->earlyStatus(day)
            room&&g.stock==0->"豆子用完了，等下一担。"
            room->"已磨 "+g.cups+" 碗  ·  这碗 "+(100*g.fill).toInt()+"%"
            zone==3->{
                val task=when{
                    river.deal.open&&!river.deal.packing->(if(river.deal.fast)"快船" else "回船")+"正送"+river.deal.goods
                    spot==2&&h.waiting[0]>0->"扇火 "+(h.work[0]*100).toInt()+"%"
                    spot==3&&h.waiting[1]>0->"点茶 "+(h.work[1]*100).toInt()+"%"
                    h.phase=="dock"->if(h.free)"托起货篓" else "等空摊"
                    h.phase=="lift"->"卸货"
                    h.going->if(h.target==1)"送茶过桥" else "送鱼入楼"
                    h.phase=="return"->"回船"
                    h.phase=="load"->"装货"
                    else->"来船"
                }
                streetLine=when{
                    spot==2&&h.serve[0]>0f->"鱼上桌了，趁热吃！"
                    spot==3&&h.serve[1]>0f->"泡沫满盏，好茶。"
                    spot==1->"下一担先送"+if(h.next==1)"茶叶。" else "鲜鱼。"
                    else->task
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
                streetLine=when{
                    q.waiting[0]>0->"朱伞下炉火正旺，浆快开了。"
                    q.waiting[1]>0->"檐下，师傅正压豆腐。"
                    q.loaded->task
                    else->"下一车去"+if(q.next==0)"朱伞。" else "瓦铺。"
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
        val rest=sit||g.phase=="wait"||g.phase=="rest"||g.phase=="work"&&day?.job!=Work.WALK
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
        for(i in 0..8)this["b$i"].enabled=!(day==null&&works.stages[0]>=2)&&(if(g.bridge||g.stroke<=0)i else 8-i)<g.boards
        this["knot"].enabled=!permanent&&g.bridge&&g.boards>=9
        this["bag"].enabled=g.delivered>0&&g.stock>0
        this["wheel"].place(6f,2.32f,.1f,rz=if(day==null&&works.ready(1))river.g.angle*.33f else .48f*g.t,size=.77f)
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
        if(day!=null)animateMorning(day)
        if(f!=null)animateTown(f,dt)
    }
}
