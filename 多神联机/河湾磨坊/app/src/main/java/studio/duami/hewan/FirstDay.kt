package studio.duami.hewan

internal class FirstDay {
    private val goals=listOf("修好漏船","买一条新船","让渡船行接到第一笔生意","买一把织梭","支起自己的织机","让织锦铺的布搭三趟船进城","买双新草鞋","帮送三趟饭，跟磨坊师傅学手艺","让自己的炊饼摊开张","置一只药炉","开一间药茶铺","给三位街坊留过药茶")
    private val lines=listOf("","长根「船底又漏了……修船得三十文。」","长根「这担豆过了河，还得赶去卸船。」","掌心托住断桥，等长根迈出第一步","长根「咦？脚底下……是谁托着？」","长根「赶上了！捎豆的三文有着落了。」","长根「船头还有一篓，搭把手就能多挣一文！」","长根「又是你？让我瞧瞧……」","长根「八文工钱，三文捎脚，另有一文赏！」","长根「吃完饭还差一文，再想想法子。」","长根「今儿没赶上捎豆，明早再来。」","长根「船补好啦！明早，请你看我下水。」","长根「船先系在岸边，明天接着攒。」","长根「看！一滴水都没漏进来。」","街坊「听说河湾里住着一位看不见的好心人。」","长根「你又来啦！」","长根「我得先赶去码头，回头再捎豆。」","长根「这篓稳了，多谢！」","长根「八文工钱到手了，还得攒几天。」")
    var guided=false
    var started=false
    var bridge=0.0
    var cargo=false
    var earned=0
    val visits=IntArray(4)
    val dates=IntArray(12)
    var tea=0
    var meet=0
    var at=0.0
    fun begin(){started=true;guided=true}
    fun first(f:Households)=started&&f.day==1
    fun pace(f:Households)=when{
        !guided||!first(f)->1f
        f.time<5.3->3f
        f.time<14.2->4f
        else->1f
    }
    fun gate(f:Households):Int=when{
        !guided||!first(f)->-1
        f.time>=5.4&&f.available(0)->0
        f.time>=10&&f.available(2)&&f.orders[2]!=null&&(f.river?.g?.harbor?.phase=="dock"||f.time>=11.6)->2
        f.time>=14.2&&f.available(1)->1
        else->-1
    }
    fun stage(f:Households)=when{
        !guided||f.day>=3->5
        f.day==2->4
        f.phase>=6->3
        f.phase>=3->2
        visits.any{it>0}->1
        else->0
    }
    fun aid(f:Households,j:Int){
        if(first(f)){
            if(j==0)bridge=maxOf(f.time,.001)
            if(j==2)cargo=true
        }
        val i=if(first(f)&&j==0)0 else (if(j==1)f.guest else f.orders[j])?.id?:return
        visits[i]++;meet=i+1;at=f.time
    }
    fun pay(f:Households){
        if(!first(f)||bridge==0.0||earned!=0||f.orders[2]?.id!=0)return
        earned=if(cargo)4 else 3
        requireNotNull(f.river).sale(earned)
        requireNotNull(f.river).journey.note("长根赶上送豆，另得 $earned 文")
        f.post(f.people[0],earned,if(cargo)"捎豆三文、卸篓赏一文" else "清晨捎豆")
    }
    fun night(f:Households){
        f.river?.shrine?.night(f)
        val r=requireNotNull(f.river)
        val a=r.life
        val n=r.neighbors
        if(a.opened[3]>0&&f.people[3].got>0&&a.opened[3]<f.day&&tea!=7){
            val p=f.people.take(3).filter{tea and (1 shl it.id)==0}.minBy{it.cash-it.debt}
            tea=tea or (1 shl p.id);f.village?.change(3,p.id,1)
            f.say("桂婆给"+p.name+"留了盏药茶。「趁热喝。」")
        }
        for(p in f.people)if(p.bought.isNotEmpty())r.journey.note(p.name+"如愿 · "+p.bought)
        if(first(f))r.journey.note(if(f.people[0].got>0)"长根补好了船" else if(f.people[0].cash>=30)"长根还没修船" else "长根还差 "+maxOf(0,30-f.people[0].cash)+" 文修船")
        val ok=listOf(true,f.people[0].got>=2,a.income[0]>0,true,n.loomDay>0,a.opened[1]>0&&n.voyages>=3,true,n.carried>=3,a.opened[2]>0,true,a.opened[3]>0,tea==7)
        for(p in f.people){
            if(p.got==0)continue
            if(p.id==0&&p.got==1)p.goal="买新船"
            for(k in p.id*3..p.id*3+2){
                if(dates[k]!=0)continue
                if(ok[k]){dates[k]=f.day;f.village?.log(p.name+"如愿："+goals[k])}
                break
            }
        }
    }
    fun wish(i:Int):String{
        val k=(3*i..3*i+2).firstOrNull{dates[it]==0}
        return if(k==null)"已如愿 · "+goals[3*i+2] else "心愿 · "+goals[k]
    }
    fun history(i:Int)=(3*i..3*i+2).map{(if(dates[it]>0)"第"+dates[it]+"日" else "待圆")+" · "+goals[it]}
    fun line(f:Households):String{
        f.river?.shrine?.line(f)?.takeIf{it.isNotEmpty()}?.let{return it}
        val t=f.time
        val p=f.people[0]
        if(guided&&first(f)){
            when(gate(f)){
                0->return "长根在等你。掌心朝上，放在断桥中间。"
                2->return "船靠岸了。伸手托起船头的货篓。"
                1->return "桂婆没赶上活。捏住磨柄转一圈，给她留碗饭。"
            }
            if(t<2.7)return "跟着挑豆的长根，去河边看看。"

        }
        if(started&&f.day==2&&t<4)return lines[if(p.got>0)13 else 12]
        if(f.day==2&&visits.sum()>=2&&t>=4&&t<5.4)return lines[14]
        if(!first(f))return ""
        val b=bridge>0
        return lines[when{
            t<2.7->0;t<4->1;t<5.3->2;t<9&&!b->3
            t<10->if(!b)16 else if(t<maxOf(bridge,5.3)+1.4)4 else 5
            t<14->if(cargo)(if(b)7 else 17) else if(b)6 else 10
            t<18->if(earned==4)8 else if(earned==3)9 else 18
            t<25->0;t<28->if(p.cash==29)9 else 0
            else->if(p.got>0)11 else 12
        }]
    }
}
