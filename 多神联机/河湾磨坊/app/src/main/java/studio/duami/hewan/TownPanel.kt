package studio.duami.hewan

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.*
import org.json.JSONArray

internal class TownPanel(val cast:JSONArray){
    var page by mutableStateOf("")
    var who by mutableIntStateOf(2)
    var pos by mutableIntStateOf(0)
    var words by mutableStateOf("")
    private var question=0
    private fun name(i:Int)=cast.getJSONObject(i).getString("name")
    private fun leaves(r:River)=(0..13).filter{it<8||r.townLife.live[it]==1}.chunked(8)
    private fun options(r:River)=(0..18).filter{r.shrine.count(it)>0}
    fun previewGift(r:River):Int=when(page){
        "供品","回礼"->options(r).let{if(it.isEmpty())-1 else it[pos%it.size]}
        "上供"->r.townLife.offering(who)
        else->-1
    }
    fun act(r:River,key:String){
        val t=r.townLife
        val f=r.f
        val s=r.shrine
        val p=cast.getJSONObject(who)
        val chat=p.getJSONArray("chat")
        fun select(i:Int){who=i;pos=0;words="";page="居民"}
        when(key){
            "花名册"->{page=key;pos=if(who>=8&&leaves(r).size>1)1 else 0}
            "点名0","点名1","点名2","点名3","点名4","点名5","点名6","点名7"->if(page=="花名册"){
                val list=leaves(r)
                list[pos%list.size].getOrNull(key.last().digitToInt())?.let{
                    if(it==t.pending || (it==t.leaving&&t.remaining==0&&t.pending<0))act(r,"居民")
                    else select(it)
                }
            }
            "回小传"->select(who)
            "街坊","居民"->{
                select(when{t.pending>=0->t.pending;t.leaving>=0->t.leaving;else->who})
                if(t.pending==who){
                    val lines=cast.getJSONObject(who).getJSONArray("offer")
                    words=lines.getString(f.day%lines.length()).replace("{item}",s.names[t.offering(who)])
                    page="上供"
                }else if(t.leaving==who&&t.remaining==0){
                    t.remaining=3;page="辞行";words=cast.getJSONObject(who).getString("leave")
                }else if(t.invite>=0&&key=="街坊")page="赛会"
            }
            "收下心意"->{t.pending=-1;select(who)}
            "上一位","下一位"->{
                val group=(0..13).filter{it<8||t.live[it]==1}
                select(group[(group.indexOf(who)+group.size+(if(key=="下一位")1 else -1))%group.size])
            }
            "来历","心事","赛会","供品","回礼"->{page=key;pos=0;words=""}
            "翻页"->pos++
            "说说话"->{
                if(t.live[who]==0)return
                if(t.talked[who]==f.day){
                    val life=p.getJSONArray("life")
                    words=life.getString((f.day+who)%life.length());page="回应"
                }else{
                    question=t.topic[who]%chat.length()
                    words=chat.getJSONObject(question).getString("t");page="交谈"
                }
            }
            "答0","答1"->if(page=="交谈"){
                val line=chat.getJSONObject(question).getJSONArray("r").getJSONArray(key.last().digitToInt())
                if(t.reply(f.day,who,line.getInt(2))){words=line.getString(1);page="回应"}
            }
            "送出"->if(page=="回礼"){
                val bag=options(r)
                if(bag.isEmpty())return
                val g=bag[pos%bag.size]
                val birth=p.getJSONArray("birth")
                val today=java.util.GregorianCalendar(2012,0,f.day)
                val birthday=today.get(2)+1==birth.getInt(0)&&today.get(5)==birth.getInt(1)
                val n=p.getJSONArray("reaction").getInt(g)
                if(t.give(r,who,g,if(birthday&&n>0)n*2 else n)){
                    words=when{n>=20->p.getString("love");n<0->"这件我不大用得着，还是多谢你。";else->s.names[g]+"，我收下了。多谢你惦记我。"}
                    page="回应"
                }
            }
            "迎客0","迎客1"->if(page=="赛会"){
                val i=if(key=="迎客0")t.invite else t.second
                if(t.welcome(i)){select(i);page="回应";words=cast.getJSONObject(i).getString("hello")}
            }
            "回河湾"->{page=""}
            else->if(key.startsWith("拜访"))(0..13).firstOrNull{name(it)==key.drop(2)&&(it<8||t.live[it]==1)}?.let{select(it)}
        }
    }

    @Composable fun Show(r:River,send:(String)->Unit){
        val t=r.townLife
        val s=r.shrine
        val p=cast.getJSONObject(who)
        val n=t.bond[who]
        val h=n/25
        val birth=p.getJSONArray("birth")
        val bag=options(r)
        val roster=leaves(r)
        val ink=Color(0xff163f38)
        val seal=Color(0xff983d29)
        val paper=Color(0xfffff5dd)
        val soft=Color(0xffecdfc1)
        val personal=page !in listOf("花名册","供品","赛会")
        val status=listOf("生分","面熟","相熟","知心","至交","家人")[h]
        val title=when(page){
            "赛会"->"西湖八镇 · 第 ${t.fairs+1} 届    距开榜 ${7-(r.f.day-1)%7} 日"
            "供品","回礼"->(if(page=="回礼")"赠给"+name(who) else "河湾供桌")+"   ·   香火 "+s.incense
            "花名册"->"河湾街坊    ·    点名字去拜访"
            else->name(who)+"   "+p.getString("role")
        }
        val body=when(page){
            "居民"->p.getString("trait")+" · 喜欢"+p.getString("hobby")+
                when{t.live[who]==0->"\n去了"+p.getString("to")+"，下届不垫底就回来。";t.leaving==who->"\n想去"+p.getString("to")+"，还需 "+t.need+" 点好感挽留";t.gifted[who]==r.f.day->"\n今日已送过礼了。";t.talked[who]==r.f.day->"\n今天聊过了，明天再来听新鲜事。";else->"\n"+p.getJSONArray("life").getString((r.f.day+who)%p.getJSONArray("life").length())}
            "来历"->p.getString("age")+" · "+p.getString("from")+" · 生辰 "+birth.getInt(0)+"月"+birth.getInt(1)+"日\n"+p.getString("bio")
            "心事"->if(h==0)"再添 "+(25-n)+" 点好感，就愿意跟你说第一件心事。" else p.getJSONArray("story").getString(pos%h)
            "供品","回礼"->if(bag.isEmpty())"供桌还空着。帮街坊做事，他们会带着谢礼来。" else bag[pos%bag.size].let{
                s.names[it]+" × "+s.count(it)+"   ·   第 "+(pos%bag.size+1)+" / "+bag.size+" 件\n"+s.memory(it)
            }
            "赛会"->{
                val rank=t.rivals.toList()+t.points(r)
                val order=rank.indices.sortedByDescending{rank[it]}
                (if(t.lastRank==0)"河湾 "+rank.last()+" 分 · 营造、结交街坊都能添分" else "上届第 "+t.lastRank+" 名 · 得"+s.names[t.prize])+"\n"+
                    order.chunked(4).joinToString("\n"){row->row.joinToString("   "){t.towns[it]+" "+rank[it]}}+
                    if(t.invite>=0)"\n夺魁了！选一位旅人住下。" else ""
            }
            else->words
        }
        if(page=="花名册"){
            val rows=roster[pos%roster.size]
            Row(Modifier.fillMaxSize().padding(vertical=7.dp)){
                repeat(2){side->
                    Column(Modifier.weight(1f).fillMaxHeight().padding(horizontal=38.dp),
                        horizontalAlignment=Alignment.CenterHorizontally){
                        Box(Modifier.weight(1.1f),contentAlignment=Alignment.Center){
                            GameText(if(side==0)"河 湾  ·  花 名 册" else "第 "+r.f.day+" 日   ·   点名相见",TofuType.Brush,seal,23.sp)
                        }
                        repeat(4){row->
                            val slot=side*4+row
                            val i=rows.getOrNull(slot)
                            Row(Modifier.weight(1f).fillMaxWidth().border(.5.dp,Color(0x44946a3a))
                                .clickable(enabled=i!=null){send("点名"+slot)}.padding(horizontal=12.dp),
                                verticalAlignment=Alignment.CenterVertically){
                                if(i!=null){
                                    GameText(name(i),TofuType.Brush,ink,23.sp,Modifier.weight(1f))
                                    GameText(cast.getJSONObject(i).getString("role"),color=ink,fontSize=17.sp)
                                    val mark=when{t.live[i]==0->"远行";t.pending==i->"来访";t.leaving==i->"辞行";t.talked[i]==r.f.day->"已见";else->""}
                                    if(mark.isNotEmpty())GameText(mark,TofuType.Brush,seal,15.sp,Modifier.padding(start=6.dp).border(1.dp,seal).padding(2.dp))
                                }
                            }
                        }
                        Row(Modifier.weight(1.1f).fillMaxWidth(),verticalAlignment=Alignment.CenterVertically){
                            for(label in if(side==0)listOf("供品","赛会") else listOf(if(roster.size>1)"翻页" else "","合册")){
                                Box(Modifier.weight(1f).fillMaxHeight().clickable(enabled=label.isNotEmpty()){send(if(label=="合册")"回河湾" else label)},contentAlignment=Alignment.Center){
                                    GameText(label,TofuType.Brush,seal,20.sp)
                                }
                            }
                        }
                    }
                }
            }
            return
        }
        if(page in listOf("交谈","回应","上供","辞行")){
            Column(Modifier.fillMaxSize().padding(bottom=9.dp),horizontalAlignment=Alignment.CenterHorizontally,
                verticalArrangement=Arrangement.Bottom){
                Row(Modifier.widthIn(max=578.dp).background(paper,RoundedCornerShape(7.dp)).padding(9.dp),
                    verticalAlignment=Alignment.CenterVertically){
                    GameText(name(who),TofuType.Brush,paper,21.sp,Modifier.background(seal).padding(6.dp))
                    GameText(body,color=ink,fontSize=20.sp,modifier=Modifier.padding(horizontal=10.dp))
                }
                Spacer(Modifier.height(9.dp))
                Row(horizontalArrangement=Arrangement.spacedBy(9.dp)){
                    if(page=="交谈"){
                        val choices=p.getJSONArray("chat").getJSONObject(question).getJSONArray("r")
                        for(i in 0..1)Key(choices.getJSONArray(i).getString(0),paper,ink,Modifier.widthIn(min=118.dp)){send("答"+i)}
                    }
                    if(page=="上供")Key("收下心意",paper,seal){send("收下心意")}
                    else{
                        if(page=="辞行")Key("说说话",paper,seal){send("说说话")}
                        if(page=="回应"&&t.gifted[who]!=r.f.day&&bag.isNotEmpty())Key("回礼",paper,seal){send("回礼")}
                        Key("小传",ink,paper){send("回小传")}
                    }
                    Key("回河湾",ink,paper){send("回河湾")}
                }
            }
            return
        }
        val shape=RoundedCornerShape(9.dp)
        Column(Modifier.fillMaxSize(),horizontalAlignment=Alignment.CenterHorizontally,verticalArrangement=Arrangement.Bottom){
            Column(Modifier.width(546.dp).background(paper,shape).border(1.dp,Color(0xffbc995f),shape).padding(12.dp,9.dp),
                verticalArrangement=Arrangement.spacedBy(8.dp)){
                Row(Modifier.fillMaxWidth(),verticalAlignment=Alignment.CenterVertically){
                    GameText(title,TofuType.Brush,ink,23.sp,Modifier.weight(1f))
                    if(personal) GameText("♥".repeat(h)+"♡".repeat(5-h)+"  "+status, color=seal,fontSize=18.sp)
                    Spacer(Modifier.width(12.dp))
                    Key("回河湾",ink,paper){send("回河湾")}
                }
                Box(Modifier.fillMaxWidth().height(1.dp).background(soft))
                GameText(body,color=ink,fontSize=19.sp,modifier=Modifier.fillMaxWidth().heightIn(min=49.dp))
                Row(Modifier.fillMaxWidth(),horizontalArrangement=Arrangement.spacedBy(7.dp),verticalAlignment=Alignment.CenterVertically){
                    @Composable fun action(label:String,key:String=label,primary:Boolean=false){
                        Key(label,if(primary)paper else ink,if(primary)seal else soft){send(key)}
                    }
                    when(page){
                        "居民"->{
                            action("花名册")
                            action("来历");action("心事")
                            Spacer(Modifier.weight(1f))
                            if(t.live[who]==1){
                                if(t.gifted[who]!=r.f.day&&bag.isNotEmpty())action("回礼")
                                action(if(t.talked[who]==r.f.day)"听近况" else "说说话","说说话",true)
                            }
                        }
                        else->{
                            if(page=="供品"||page=="赛会")action("花名册") else action("回小传")
                            Spacer(Modifier.weight(1f))
                            when(page){
                                "供品","回礼"->{
                                    if(bag.size>1)action("下一件","翻页")
                                    if(page=="回礼"&&bag.isNotEmpty())action("送给"+name(who),"送出",true)
                                }
                                "心事"->if(h>1)action("下一段","翻页")
                                "赛会"->for((j,i) in listOf(t.invite,t.second).withIndex())if(i>=0)action("留下"+name(i),"迎客"+j,true)
                            }
                        }
                    }
                }
            }
        }
    }
    @Composable private fun Key(label:String,fg:Color,bg:Color,modifier:Modifier=Modifier,click:()->Unit){
        Box(modifier.height(44.dp).widthIn(min=72.dp).background(bg,RoundedCornerShape(6.dp)).clickable(onClick=click)
            .padding(horizontal=11.dp),contentAlignment=Alignment.Center){
            GameText(label,TofuType.Brush,fg,if(label.length>7)17.sp else 19.sp)
        }
    }
}
