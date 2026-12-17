package studio.duami.hewan

internal class Lineage {
    val districts=listOf("葛岭","涌金","龙山","南屏","苏堤","龙井","灵隐","孤山")
    private val wares=listOf("磨粉","锦缎","江鲜","素斋","莲子","新茶","草药","梅脯")
    private val specialty=listOf(2,1,0,3,0,1,3,2)
    private val shops=listOf("渡船行","织锦铺","炊饼摊","药茶铺")
    private val juniors=listOf("小满","巧云","阿宝","青禾")
    private val kin=listOf("阿爹","妹妹","阿娘","孙女")
    var enabled=false
    val xp=IntArray(4)
    val funds=IntArray(4)
    val opened=IntArray(4)
    val lessons=IntArray(4)
    val wages=IntArray(4)
    val income=IntArray(4)
    val keep=IntArray(4)
    val pending=IntArray(4)
    val reason=IntArray(4)
    val relief=IntArray(4)
    val practice=IntArray(4)
    val launch=IntArray(4)
    val profit=IntArray(4)
    val teamed=IntArray(4)
    val returns=IntArray(4)
    val lost=IntArray(4)
    val joint=IntArray(4)
    val soldOn=IntArray(4)
    val ownerNet=IntArray(4)
    val juniorNet=IntArray(4)
    val shared=IntArray(4)
    fun balance(i:Int)=wages[i]+profit[i]-(if(launch[i]>0)5 else 0)
    fun reunion(d:Int,i:Int)=launch[i]>0&&d>launch[i]&&(d-launch[i])%4==1
    fun partner(d:Int,i:Int)=reunion(d,i)||teamed[i]==d
    fun canJoin(f:Households,i:Int)=enabled&&i in 0..3&&launch[i] in 1 until f.day&&f.time<18&&!partner(f.day,i)
    fun join(f:Households,i:Int):Boolean{
        if(!canJoin(f,i))return false
        teamed[i]=f.day
        note(f,juniors[i]+"把小摊推回了"+shops[i]+"，今晚一起做买卖。")
        return true
    }
    private fun branch(f:Households){
        val i=(0..3).firstOrNull{wages[it]>=5&&lessons[it]==3&&launch[it]==0&&opened[it]>0}?:return
        if(f.day in launch)return
        launch[i]=f.day
        note(f,juniors[i]+"用五文置了"+listOf("船具车","绣线车","饼车","凉茶车")[i]+"，明早先去谢师。")
    }
    fun canTeach(f:Households,i:Int)=enabled&&i in 0..3&&opened[i] in 1 until f.day&&f.time<18&&lessons[i]<3&&practice[i]!=f.day
    fun teach(f:Households,i:Int):Boolean{
        if(!canTeach(f,i))return false
        practice[i]=f.day
        note(f,juniors[i]+"跟你练了手，今晚没人来也能记一次。")
        return true
    }
    fun learn(f:Households,i:Int){
        if(lessons[i]<3&&++lessons[i]==3)note(f,juniors[i]+"出师了，明日起能独自接客。")
    }
    val visits=IntArray(8)
    val lastDay=IntArray(8)
    var guests=0
    val news=mutableListOf<String>()
    val size get()=opened.count{it>0}
    val title get():String{
        val i=income.indices.maxByOrNull{income[it]}!!
        return listOf("河湾四户","临水短街","百工坊","十字市","临安旺埠")[size]+if(income[i]>0)" · 以"+shops[i]+"闻名" else ""
    }
    fun route(f:Households)=if(f.route<0)(f.day-1)%8 else routes[f.route].opens-1
    fun rank(i:Int)=if(xp[i]>=6)2 else if(xp[i]>=2)1 else 0
    fun bonus(i:Int,j:Int)=if(enabled&&listOf(2,1,0,1)[i]==j)rank(i) else 0
    fun season(d:Int)=(d-1)/4%4
    fun event(d:Int):String{
        val s=season(d)
        return "春夏秋冬"[s]+" · "+(if(d%4==0)listOf("花朝","端午","中秋","冬至")[s]+" 添两客" else "平日")+(if(d%3==2)" · 细雨少一客" else "")
    }
    fun traffic(d:Int,j:Int)=maxOf(0,1+(if(d%4==0)2 else 0)-(if(d%3==2)1 else 0)+
        (if(j%4==season(d))1 else 0)+(if(visits[j]>=2)1 else 0)-(if(lastDay[j]==d-1&&d>1)1 else 0))
    fun line(d:Int,j:Int)=districts[j]+" · "+wares[j]+" → "+shops[specialty[j]]+" · "+
        (if(d<=j)"第 "+(j+1)+" 日开通" else traffic(d,j).toString()+" 客")+" · 已走 "+visits[j]+" 趟"
    fun words(p:Neighbor,f:Households):String{
        val i=p.id
        val n=juniors[i]
        return when{
            launch[i]>0&&f.time<18->when{
                reunion(f.day,i)&&f.time<2->if(f.time<1)n+"「师父，我带了自己做的"+listOf("桨","梭子","饼","茶")[i]+"。」" else p.name+"「好手艺！今儿一起摆摊。」"
                partner(f.day,i)->n+"「我来迎客，师父只管忙手里的。」"
                else->n+"「"+listOf("这趟我也能揽客了。","我的绣线也有回头客啦。","这炉饼，得抢在师父前头！","客人爱喝我这味凉茶。")[i]+"」"
            }
            launch[i]==f.day->n+"「车钱付清了，明早去谢师。」"
            practice[i]==f.day&&f.time<18->n+"「记住啦，今晚我来试试！」"
            lessons[i]<3&&f.time<2->if(f.time<1)p.name+"「"+listOf("先稳住船，再递竹篙。","捏住线头，梭子平着递。","先拍薄，再沿边转一圈。","手托碗底，慢慢递过去。")[i]+"」" else n+"「"+listOf("我扶着，您上船。","这样就不挂线了！","这张饼可算圆了。","您尝尝，还烫不烫？")[i]+"」"
            f.time>=19&&f.time<25->if(f.time<22)kin[i]+"「忙了一天，带了碗热饭来。」" else n+"「等我收好摊，咱们一道回去。」"
            f.time>=28->p.name+"「打烊啦，"+n+"已经回去了。」"
            f.time>=18->n+"「师父，今晚上哪儿进货？」"
            lessons[i]<3->n+"「再学 "+(3-lessons[i])+" 回，我也能独当一面了。」"
            else->n+"「"+listOf("上船慢些，我替您接着。","新织的缎子，要不要摸摸？","趁热吃，给你挑个焦边的！","茶温了，您慢慢喝。")[i]+"」"
        }
    }
    fun profile(p:Neighbor):List<String>{
        val i=p.id
        return listOf(p.name+" · "+listOf("学工","熟手","师傅")[rank(i)]+" · 完工 "+xp[i]+" 回 · "+kin[i]+"管家钱 "+funds[i]+" 文",
            if(opened[i]>0)opened[i].toString()+" 日开"+shops[i]+" · 累赚 "+income[i]+" 文" else shops[i]+"待开 · 完工 3 回，家钱 "+(if(keep[i]>0)10 else 6)+" 文",
            if(opened[i]>0)juniors[i]+(if(lessons[i]>=3)"已出师" else "学艺 "+lessons[i]+"/3")+" · 已领 "+wages[i]+" 文" else "吃饱无债，每晚最多存 2 文，留足明日饭钱")+listOfNotNull(
            if(launch[i]>0)launch[i].toString()+" 日自立 · 摊上挣 "+profit[i]+" 文 · 现钱 "+balance(i)+" 文" else if(lessons[i]==3)"攒够五文，等木匠交车。" else null,
            if(launch[i]>0)"回访 "+returns[i]+" 次 · 合卖 "+joint[i]+" 回 · 分走师父 "+lost[i]+" 文" else null,
            if(soldOn[i]>0)soldOn[i].toString()+" 日"+(if(shared[i]==1)"合卖" else "分卖")+" · "+p.name+" "+ownerNet[i]+" 文 · "+juniors[i]+" "+juniorNet[i]+" 文" else null,
            if(opened[i]==0&&reason[i]>0)p.name+"「"+listOf("","明早有雨，等水稳些再摆渡。","织梭还没置办，容我再练练。","没余粮，开饼摊可不踏实。","家里得多留一顿饭钱。","铺位先让街坊，明晚再来。","先顾饱肚子，再说开铺。")[reason[i]]+"」" else null,
            if(relief[i]>0)"第 "+relief[i]+" 日，"+kin[i]+"拿家钱补了饭钱。" else null)
    }
    private fun note(f:Households,msg:String){
        news.add(0,f.day.toString()+" 日 · "+msg)
        if(news.size>12)news.removeAt(12)
        f.say(msg)
    }
    private fun transfer(f:Households,p:Neighbor,n:Int,label:String){
        if(n>0)f.till+=n
        f.post(p,n,label)
        if(n<0)f.till+=n
    }
    fun support(f:Households,p:Neighbor,due:Int){
        if(!enabled)return
        val i=p.id
        val n=minOf(funds[i],due-p.cash)
        if(n>0){
            funds[i]-=n;transfer(f,p,n,kin[i]+"拿出家钱")
            relief[i]=f.day;note(f,kin[i]+"替"+p.name+"补了 "+n+" 文饭钱。")
        }
    }
    fun close(f:Households){
        if(!enabled)return
        branch(f)
        val queue=mutableListOf<Int>()
        for(p in f.people){
            val i=p.id
            if(p.paid){
                xp[i]++
                if(xp[i]==2||xp[i]==6)note(f,p.name+"如今是"+if(xp[i]==2)"熟手了。" else "师傅了。")
            }
            reason[i]=0
            if(!p.ate||p.debt>0){reason[i]=6;continue}
            val target=if(keep[i]>0)10 else 6
            val n=minOf(2,p.cash-p.food,target-funds[i])
            if(n>0){transfer(f,p,-n,"交给"+kin[i]+"存下");funds[i]+=n}
            if(opened[i]>0||xp[i]<3||funds[i]<target)continue
            val hesitant=when(i){0->(f.day+1)%3==2;1->p.got==0;2->f.meals<2;else->p.cash<2*p.food}
            reason[i]=if(hesitant&&pending[i]<2)i+1 else 5
            if(reason[i]==5)queue.add(i)
            pending[i]++
        }
        val match=specialty[route(f)]
        val i=queue.maxByOrNull{pending[it]*10+(if(it==match)5 else 0)+(it+f.day)%4}?:return
        opened[i]=f.day;funds[i]-=6;reason[i]=0
        note(f,f.people[i].name+"拿六文开了"+shops[i]+"，"+juniors[i]+"搬来学艺。")
    }
    fun landed(f:Households,j:Int){
        if(!enabled)return
        val count=traffic(f.day,j)
        visits[j]++;lastDay[j]=f.day;guests+=count
        note(f,districts[j]+"船带来"+wares[j]+"，"+if(count>0)count.toString()+" 位客人上岸。" else "今日无人下船。")
        if(count==0)return
        for(p in f.people){
            val i=p.id
            if(opened[i]==0||opened[i]>=f.day)continue
            var net=count+(if(specialty[j]==i)2 else 0)+(if(lessons[i]>=3)1 else 0)
            if(launch[i] in 1 until f.day){
                val before=profit[i]
                shared[i]=if(partner(f.day,i))1 else 0
                if(shared[i]==1){
                    joint[i]++
                    profit[i]+=if(count>=2)2 else 1
                }else{
                    val share=(count+1)/2+(if(specialty[j]==i)1 else 0)
                    profit[i]+=1+share;lost[i]+=share;net-=share
                }
                soldOn[i]=f.day;ownerNet[i]=net;juniorNet[i]=profit[i]-before
            }else wages[i]++
            transfer(f,p,net,shops[i]+"分红")
            income[i]+=net
            if(practice[i]!=f.day)learn(f,i)
        }
    }
}
