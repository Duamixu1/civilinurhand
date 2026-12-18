package studio.duami.hewan

internal data class Prayer(val j:Int,val name:String,val words:String,val effect:String)
internal class Shrine {
    val lives=listOf(
        listOf("长根","摆渡人 · 爱逞强","跑了半辈子水路，识得每一处浅滩。舍不得换旧船，连废木头都收着。","我爹教我摇橹，头一句是，船上有人，急不得。","旁人笑我老补那条船。船头那道刻痕，是我小时候量身高留下的。","往后我若开了船行，头一趟船就叫「借一只手」。你知道缘故。","今日有只白鹭搭了半程船。到岸就飞，连声谢也没说。","有你搭把手，我才敢把肩上的担子放一放。","你来得巧，河上起了薄雾，听得见橹声，看不见人。","船补好啦。剩下这截木头，我照着它的样子削了只小的。","你瞧，连船底那块补丁，我都给它刻上了。"),
        listOf("阿绫","织娘 · 心细好胜","白天在磨坊帮工，夜里描花样。看见谁穿了新衣，总想摸摸布边。","我记花色靠打结。袖口这三个结，是今早的桃花。","第一匹布织歪了，娘却拿去缝了枕套，天天枕着。","我想把河湾的人都织进去。你嘛，就织那座忽然伸出来的桥。","今儿水面那抹绿，我配了三回丝线，还是浅了些。","亏你替我省下些工夫，我把压了几日的花样描完了。","石头让我在鞋上绣只虎。草鞋上头，你说往哪儿落针？","",""),
        listOf("石头","跑腿少年 · 嘴快心软","满街送饭，能闻出哪一锅饼快熟了。总绕去磨坊，偷看师傅揉面。","我跑得快吧？其实我只怕饭凉了，挨人家一句叹气。","上回我偷偷学着烙饼，硬得能打水漂。你可别告诉师傅！","等我支起摊，第一张饼给你。我还要在饼边捏五个手指印。","我跟水车赛跑来着。它倒好，原地打转也不喘气！","你帮我的事我记着呢。往后替你跑腿，算我一份。","桥边那只花猫又跟了我一路。它也想拜师学做饼么？","",""),
        listOf("桂婆","采药人 · 爱操心","认得山里百来种草。嘴上嫌街坊不爱惜身子，篓里总多留一把薄荷。","采草药要留根，明年再来，它还认得你。","我也有认错草的时候。头一回煮茶，苦得全家没人肯喝。","有些人来讨茶，坐到茶凉也不喝。后来我懂了，他是来寻个人说话的。","石头一听我喊他，跑得飞快。我手里拿的明明是糖。","你惦记我吃没吃饭，我也得问一句，你自个儿歇过没有？","清早露水重，薄荷一碰就香。真想叫你也闻一闻。","","")
    )
    val mealsFor=IntArray(4)
    fun canFeed(f:Households,i:Int)=f.phase in 4..5&&i in 0..3&&f.people[i]!==f.guest&&f.meals>=(if(f.guest==null)4 else 3)&&incense>=1&&f.day !in mealsFor
    fun feed(f:Households,i:Int):Boolean{
        if(!canFeed(f,i))return false
        incense--;f.meals--;mealsFor[i]=f.day
        f.village?.log("你给"+f.people[i].name+"留了晚饭。")
        return true
    }
    val talks=IntArray(4)
    val chatted=IntArray(4)
    val heard=IntArray(4)
    val lastLine=IntArray(4)
    val giver=IntArray(20)
    val lineId=IntArray(20)
    val waiting=IntArray(20)
    val pending get()=waiting.indexOf(1)
    fun score(f:Households,i:Int)=2*requireNotNull(f.river).story.visits[i]+chatted[i]
    fun rank(f:Households,i:Int)=listOf(3,6,10).count{score(f,i)>=it}
    fun label(f:Households,i:Int):String{
        val a=rank(f,i)
        return listOf("初识","相熟","知己","家人般")[a]+" · 亲密 "+score(f,i)+(if(a<3)" / "+listOf(3,6,10)[a] else "")
    }
    private fun pick(i:Int,g:Int):Int{
        val pool=when(g){19->listOf(9,10);2->listOf(11,12,7);-1->listOf(6,8);else->listOf(6,7,8)}
        lastLine[i]=pool.filter{it!=lastLine[i]}.random()
        return lastLine[i]
    }
    fun words(i:Int,n:Int)=when(n){
        13->listOf("昨晚省了饭钱，攒船钱又快了一步。","昨夜吃了你留的饭，手上有劲，多织了两行。","昨天那碗饭我吃得一粒米都没剩！","昨儿竟轮到你给我留饭啦。坐，陪我喝口茶。")[i]
        11->"那碗饭还是热的。碗洗净了，给你留个念想。"
        12->"多亏你推了磨。吃完这一碗，心里也踏实了。"
        else->lives[i][n]
    }
    fun chat(f:Households,i:Int):Boolean{
        if(i !in 0..3||talks[i]==f.day)return false
        val old=rank(f,i)
        talks[i]=f.day;chatted[i]++
        val a=rank(f,i)
        heard[i]=if(f.day>1&&mealsFor[i]==f.day-1)13 else if(a>old)a+2 else pick(i,-1)
        if(a>=2)gain(f,listOf(16,18,5,10)[i],i)
        return true
    }
    var incense=3
    var route=""
    var lastGift=-1
    var blessed=0
    val extra=IntArray(20)
    fun count(i:Int)=if(days[i]==0)0 else 1+extra[i]-(if(cells[i]>0)1 else 0)
    val days=IntArray(20)
    val cells=IntArray(20)
    val turns=IntArray(20)
    val prayed=IntArray(3)
    val names=listOf("一升黄豆","草鞋","粗瓷碗","蒲扇","桂花糖糕","竹编虫笼","鲜笋","团扇","兔子灯","磨喝乐","香囊","龙团茶饼","诗笺","蟋蟀罐","兔毫盏","青白瓷瓶","走马灯","端砚","玉簪","长根的小木船")
    val sets=listOf(listOf(0,6,4,1,3),listOf(2,11,14,15),listOf(8,16,7),listOf(9,13,5),listOf(12,17,18,10))
    val setNames=listOf("农家","茶席","灯市","童趣","雅集")
    fun complete(i:Int)=sets[i].all{cells[it]>0}
    fun request(f:Households):Prayer? {
        val s=f.river?.story?:return null
        val j=if(s.guided&&s.first(f))s.gate(f) else listOf(0,2,1).firstOrNull{
            f.available(it)&&f.time>=listOf(4,11,10)[it]&&(it!=2||f.river?.g?.harbor?.phase=="dock")
        }?:return null
        if(j<0)return null
        val p=(if(j==1)f.people.filter{it.job<0}.minByOrNull{it.cash-it.debt} else if(s.first(f)&&j==0)f.people[0] else f.orders[j])?:return null
        return Prayer(j,p.name,listOf("桥断了，借我一步送豆过河吧。","今儿没领到活，能帮我磨碗浆吗？","这篓太沉，帮我托到岸上吧。")[j],
            listOf("掌心向上托住断桥","捏磨柄转一圈，给"+p.name+"留饭","托起货篓，给街坊添饭")[j])
    }
    fun cast(f:Households):Boolean{
        val q=request(f)?:return false
        if(incense<2)return false
        blessed=q.j+1
        return try{f.assist(q.j)}finally{blessed=0}
    }
    fun answer(f:Households,j:Int){
        if(prayed[j]==f.day)return
        prayed[j]=f.day
        f.river?.let{it.townLife.help(it,listOf(0,1,4)[j])}
        val magic=blessed==j+1
        incense=if(magic)incense-2 else minOf(9,incense+1+sets.indices.count{complete(it)})
        f.river?.journey?.note((if(magic)"借香火 · " else "亲手 · ")+listOf("搭桥送豆","给"+(f.guest?.name?:"街坊")+"留饭","托篓卸货")[j])
        val who=(if(j==1)f.guest else if(j==0&&f.river?.story?.first(f)==true)f.people[0] else f.orders[j])?.id?:return
        val favorites=listOf(listOf(0,3,12,17),listOf(7,15,12,4),listOf(1,8,9,13),listOf(6,11,14,4))
        if(j==1&&days[2]==0)gain(f,2,who)
        else if(f.day>1&&!magic)(favorites[who]+listOf(8,7,0,1,3,6,4,11,14,15,9,13,12,17)).firstOrNull{days[it]==0}?.let{gain(f,it,who)}
    }
    private fun gain(f:Households,i:Int,who:Int){
        if(days[i]!=0)return
        giver[i]=who+1;lineId[i]=pick(who,i);waiting[i]=1
        days[i]=f.day;lastGift=i;f.river?.journey?.note("供桌添了"+names[i])
    }
    fun night(f:Households){if(f.people[0].got>0&&(f.river?.story?.visits?.get(0)?:0)>0)gain(f,19,0)}
    fun delivery(f:Households,i:Int,text:String){if(i==0&&f.day==1&&route.isEmpty())route=text}
    fun cooking(f:Households):Boolean{
        val r=f.river?:return false
        return r.story.guided&&r.story.first(f)&&f.time>=14.2&&f.time<25&&f.help[1]==1f&&r.shops.made[0]==0&&route.isEmpty()
    }
    fun line(f:Households):String{
        val r=f.river?:return ""
        request(f)?.let{return it.name+"「"+it.words+"」"+it.effect}
        if(!r.story.guided||!r.story.first(f))return ""
        if(f.time<2.7)return "土地初临 · 挑豆的长根，还差几文修船。"
        if(cooking(f))return if(r.shops.stage[0]>0)"柳三娘「灶火还旺，来把这锅浆煮完吧。」" else "饭留好了。柳三娘请你去煮一锅豆浆。"
        if(route.isNotEmpty()&&f.time<21)return "第一锅 · "+route+"。"+(if(route.startsWith("托船"))"卖出才收钱。" else "")+"傍晚看长根修船。"
        if(f.time>=28&&days[19]>0)return "长根「船补好了！小院里那只小木船，是给你的。」"
        return ""
    }
    fun memory(i:Int)="第"+days[i]+"日 · "+if(giver[i]>0)lives[giver[i]-1][0]+"送来"+names[i]+"「"+words(giver[i]-1,lineId[i])+"」" else when(i){
        19->"长根补好漏船，削了这只小船送你。"
        2->"磨坊多磨出一碗，没领到活的人也有了晚饭。"
        else->names[i]+"，街坊为你亲手帮忙送来的谢礼。"
    }
    fun free(c:Int)=c in 1..49&&c !in 3..5&&c !in cells
    fun place(i:Int,c:Int):Boolean{
        if(i !in cells.indices||count(i)<=0||cells[i]>0||!free(c))return false
        cells[i]=c;return true
    }
    fun validate(){
        require(extra.indices.all{extra[it]>=-1&&count(it)>=0})
        require(talks.all{it>=0}&&chatted.all{it>=0}&&mealsFor.all{it>=0}&&heard.all{it in 0..13}&&lastLine.all{it in 0..12})
        require(days.indices.all{giver[it] in 0..4&&lineId[it] in 0..12&&waiting[it] in 0..1&&(waiting[it]==0||days[it]>0&&giver[it]>0)})
        require(incense in 0..9&&lastGift in -1..19&&days.all{it>=0}&&turns.all{it in 0..3}&&prayed.all{it>=0}&&blessed==0)
        require(cells.indices.all{val c=cells[it];c==0||c in 1..49&&c !in 3..5&&days[it]>0&&cells.indexOf(c)==it})
    }
}
