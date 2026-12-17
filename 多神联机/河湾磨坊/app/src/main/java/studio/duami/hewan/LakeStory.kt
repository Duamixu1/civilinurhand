package studio.duami.hewan

import kotlin.math.*

internal class LakeDay(
    val day:Int=1,
    val opening:List<Int> = listOf(0,2,1),
    val delivery:Int=listOf(36,13,62,25)[(day-1)%4],
    val previous:Int=-1,
    val thanks:Boolean=false,
    val links:List<Int> = List(3){0},val short:List<Int> = List(3){0},
    val teaCount:List<Int> = List(3){0},val notes:List<Int> = emptyList()
){
    data class Sale(val time:Int,val want:Int,val shop:Int)
    data class Record(val stock:List<Int>,val sold:List<Int>,val winner:Int,val family:Int,
                      val purse:List<Int>,val misses:Int,val last:Sale?,val referrals:Int,
                      val links:List<Int>,val short:List<Int>,val teaCount:List<Int>,
                      val notes:List<Int>,val tea:Int,val early:List<Int>)
    private val names=listOf("桃娘","青嫂","麦叔")
    private val goods=listOf("桃","青梅","米糕")
    private val orders=(if(previous in 0..1)listOf(8 to 2) else emptyList())+
        if(day%4==0)listOf(16 to 2,23 to 0,30 to 2,39 to 2,47 to 1,55 to 2,63 to 1,72 to 0,82 to 2) else
        listOf(16 to 0,23 to 0,30 to 1,39 to 0,47 to 1,55 to 0,63 to 2,72 to 1,82 to 0)
    // Reconstruct the day's orders up to this second. A later delivery
    // cannot satisfy a customer who already went to another stall.
    fun at(second:Int):Record{
        val stock=opening.toMutableList()
        val sold=MutableList(3){0}
        var misses=0
        var referrals=0
        var last:Sale?=null
        val shipment=if(day%4==0)mutableListOf(2,2,4) else mutableListOf(4,2,2)
        val met=IntArray(3)
        val shortages=short.toMutableList()
        val visits=teaCount.toMutableList()
        val log=notes.toMutableList()
        fun remember(n:Int){log.add(day*100+n)}
        val early=List(3){i->
            if(stock[i]==0&&short[i]>=2){stock[i]++;shipment[i]--;1}else 0
        }
        var delivered=false
        fun unload(){
            if(delivered)return
            for(i in 0..2)stock[i]+=shipment[i]
            delivered=true
        }
        for((time,want) in orders){
            if(time>second)break
            if(time>=delivery)unload()
            val next=(want+1)%3
            val prev=(want+2)%3
            val alt=if(links[prev]>=2&&links[prev]>links[want])prev else next
            val shop=if(stock[want]>0)want else if(stock[alt]>0)alt else -1
            if(stock[want]==0&&time<delivery&&shortages[want]==short[want]){
                shortages[want]++
                if(shortages[want]==2)remember(9+want)
            }
            if(shop>=0&&shop!=want){
                val edge=if(shop==next)want else shop
                if(met[edge]==0&&shop==next)remember(15+want)
                met[edge]=1
            }
            if(time==8&&shop==2){
                met[if(previous==0)2 else 1]=1
                if(thanks){met[0]=1;remember(12)}
            }
            if(shop<0)misses++ else {stock[shop]--;sold[shop]++}
            if(want==0&&shop==1)referrals++
            last=Sale(time,want,shop)
        }
        if(second>=delivery)unload()
        val winner=sold.indexOfFirst{it>=4}
        val family=if(second>=123)winner else -1
        val purse=sold.mapIndexed{i,n->3*n-(if(family==i)8 else 0)}
        val scores=MutableList(3){links[it]+met[it]}
        for(i in 0..2)if(met[i]>0&&scores[i]<=2)remember((scores[i]-1)*3+i)
        var tea=-1
        if(second>=132)for(j in 0..2){
            val i=(day+j)%3
            val b=(i+1)%3
            if(i==family||b==family||scores[i]<2)continue
            tea=i
            visits[i]++;visits[b]++
            if(met[i]==0)scores[i]++
            remember(6+i)
            break
        }
        return Record(stock,sold,winner,family,purse,misses,last,referrals,scores,shortages,visits,log.takeLast(6),if(second>=171)-1 else tea,early)
    }
    fun tomorrow():LakeDay{
        val r=at(179)
        return LakeDay(day+1,r.stock.map{min(1,it)},previous=r.family,thanks=r.family==1&&r.referrals>0,links=r.links,short=r.short,teaCount=r.teaCount,notes=r.notes)
    }
    private fun pair(i:Int)=names[i]+"和"+names[(i+1)%3]
    fun teaLine(r:Record):String{
        val i=r.tea
        if(i<0)return "茶台上正弹着一支新曲。"
        return pair(i)+if(min(r.teaCount[i],r.teaCount[(i+1)%3])>1)"照旧在右桌碰头，一壶茶听到打烊。" else "约在右桌听曲，给彼此留了座。"
    }
    fun notebook(r:Record,history:Boolean,second:Int):List<String>{
        if(history)return r.notes.takeLast(3).reversed().map{code->
            val n=code%100
            val i=n%3
            "第"+code/100+"日　"+when{
                n<3->pair(i)+"头一回互相照应。"
                n<6->pair(i)+"成了朋友。"
                n<9->pair(i)+"在孤山同桌听曲。"
                n<12->names[i]+"开始提前备货。"
                n==12->"青嫂托孩子给桃娘送了米糕。"
                else->names[i]+"把客人介绍给了"+names[(i+1)%3]+"。"
            }
        }.ifEmpty{listOf("街坊还没打过照面。")}
        return names.mapIndexed{i,name->
            val edge=if(r.links[i]>=r.links[(i+2)%3])i else (i+2)%3
            val friend=if(r.links[edge]==0)"还在认街坊" else
                (if(r.links[edge]>=2)"好友 · " else "熟人 · ")+names[if(edge==i)(i+1)%3 else (i+2)%3]
            val habit=when{
                second<95&&short[i]>=2->"开市前先留"+goods[i]
                r.teaCount[i]>=2->"常坐茶台右桌"
                short[i]>=2->"开市前先留"+goods[i]
                r.short[i]>0->"在想怎么备货"
                else->"照常出摊"
            }
            name+"　"+friend+"　"+habit
        }
    }
    fun pack()=(listOf(day)+opening+listOf(delivery,previous,if(thanks)1 else 0)+links+short+teaCount+notes).joinToString(",")
    companion object{
        fun unpack(s:String):LakeDay{
            val a=s.split(",").map{it.toInt()}
            require(a.size in 16..22&&a[0] in 1..1000000&&a.slice(1..3).all{it in 0..2})
            require(a[4] in 1..179&&a[5] in -1..2&&a[6] in 0..1&&a.slice(7..15).all{it in 0..a[0]})
            require(a.drop(16).all{it in 100 until a[0]*100&&it%100<=17})
            return LakeDay(a[0],a.slice(1..3),a[4],a[5],a[6]==1,a.slice(7..9),a.slice(10..12),a.slice(13..15),a.drop(16))
        }
    }
    fun line(s:Int,r:Record):String{
        val name=names.getOrNull(r.winner).orEmpty()
        val a=r.last
        return when{
            thanks&&s in 8..15&&a?.shop==2->"青嫂让孩子给桃娘送块米糕，谢她昨天让客。"
            previous>=0&&s in 8..11&&a?.shop==2->names[previous]+"家的孩子又来找麦叔买米糕了。"
            day%4==0&&s<18->"茶馆来订米糕，麦叔托船家多捎了两筐。"
            s>=171->"打烊了，余货留一份，明早垫垫摊。"
            s>=123->if(r.family<0)"今儿生意淡，三家都回家吃了。" else name+"带孩子来了。孩子说：“坐窗边！”"
            s>=95->if(r.winner<0)"没赶上早市，今晚回家煮面。" else name+"卖了"+r.sold[r.winner]+"份：“走，今晚下馆子！”"
            s in delivery-7 until delivery->"船靠岸了，脚夫正挑货去清波门。"
            s in delivery until delivery+3->"担子到了！桃、青梅和米糕都摆上了。"
            a!=null&&s-a.time<6&&a.want==0&&a.shop==1->"桃娘：“没桃了，去青嫂那儿尝尝青梅吧。”"
            a!=null&&s-a.time<6&&a.want!=a.shop->if(a.shop<0)"转了两家都没货，明早再来吧。" else goods[a.want]+"没了，去"+names[a.shop]+"那儿买"+goods[a.shop]+"。"
            s<delivery&&1 in r.early->r.early.indexOf(1).let{names[it]+"：“吃过等船的亏，今天先备了一份"+goods[it]+"。”"}
            s<delivery&&opening[0]>0->"船还在路上，昨天留的货先摆出来。"
            s<delivery->if(delivery>16)"船来迟了，桃娘的竹筐还空着。" else "船到了湖口，今早赶得上开市。"
            r.winner>=0->name+"：“再忙一会，就去接孩子。”"
            else->"客人又来了，摊前的筐渐渐空了。"
        }
    }
}

internal class LakeClock{
    private var liveDay=LakeDay()
    private var preview:LakeDay?=null
    private var sample=0f
    var live=0f
        private set
    val day get()=preview?:liveDay
    val now get()=if(preview==null)live else sample
    private var second=-1
    var event=liveDay.at(0)
        private set
    var line=""
        private set
    private val modes=listOf("自动","晨雾","夕照","灯火","白昼")
    fun snapshot(mode:String,stop:Int)=listOf("L1",(live*1000).toInt(),liveDay.pack(),modes.indexOf(mode),stop,(sample*1000).toInt(),preview?.pack().orEmpty()).joinToString("|")
    fun restore(raw:String):Pair<String,Int>?=runCatching{
        val a=raw.split("|")
        require(a.size==7&&a[0]=="L1")
        val time=a[1].toInt()
        val mode=modes[a[3].toInt()]
        val stop=a[4].toInt()
        val moment=a[5].toInt()
        require(time in 0..179999&&moment in 0..179999&&stop in -1..4&&(mode=="自动")==a[6].isEmpty())
        val base=LakeDay.unpack(a[2])
        val tour=a[6].takeIf{it.isNotEmpty()}?.let{LakeDay.unpack(it)}
        liveDay=base;live=time/1000f;preview=tour;sample=moment/1000f;second=-1
        tick(0f,mode)
        mode to stop
    }.getOrNull()
    fun seek(mode:String,tour:Boolean=false){
        second=-1
        if(mode=="自动"){preview=null;return}
        val next=preview!=null&&tour&&mode=="晨雾"&&sample>=123
        preview=if(next)day.tomorrow() else day
        sample=when(mode){
            "晨雾"->if(day.previous in 0..1)8f else 13f
            "夕照"->95f
            "灯火"->123f
            else->max(0f,day.delivery-13f)
        }
    }
    fun sync(f:Households){
        if(f.day<liveDay.day||f.day-liveDay.day>365){liveDay=LakeDay(f.day);second=-1}
        while(liveDay.day<f.day){liveDay=liveDay.tomorrow();second=-1}
        live=min(179.999f,(f.time*180/32).toFloat())
        tick(0f,"自动")
    }
    fun tick(dt:Float,mode:String){
        if(mode=="自动"){
            live+=dt
            if(live>=180){live-=180;liveDay=liveDay.tomorrow();second=-1}
        }else sample=min(sample+dt,when(mode){"晨雾"->26f;"夕照"->115f;"灯火"->151f;else->91f})
        if(second!=now.toInt()){
            second=now.toInt()
            event=day.at(second)
            line="第"+day.day+"日 · "+day.line(second,event)
        }
    }
}
