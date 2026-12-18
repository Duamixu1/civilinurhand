package studio.duami.hewan

import org.json.JSONArray
import org.json.JSONObject

internal class TownLife {
    val bond=IntArray(14)
    val talked=IntArray(14)
    val topic=IntArray(14)
    val gifted=IntArray(14)
    val helped=IntArray(14)
    val live=IntArray(14){if(it<8)1 else 0}
    var week=0
    var lastRank=0
    var fairs=0
    var invite=-1
    var second=-1
    var leaving=-1
    var need=0
    var remaining=0
    var pending=-1
    var thanks=0
    var prize=-1
    val towns=listOf("涌金市廛","南屏塔影","龙山江口","龙井烟霞","苏堤六桥","灵隐天竺","孤山断桥","河湾")
    val rivals=IntArray(7)
    val results=IntArray(8)
    fun points(r:River)=week+8*r.works.stages.sum()+5*(bond.indices.sumOf{if(live[it]==1)bond[it]/25 else 0}+ (0..3).sumOf{r.shrine.rank(r.f,it)})
    fun raise(i:Int,n:Int){
        bond[i]=(bond[i]+n).coerceIn(0,125)
        if(i==leaving&&n>0){need-=n;if(need<=0){leaving=-1;remaining=0}}
    }
    fun help(r:River,i:Int){
        if(live[i]!=1||helped[i]==r.f.day)return
        helped[i]=r.f.day;raise(i,6)
        if(r.f.day>1&&i in listOf(2,3,6,7)&&pending<0&&thanks!=r.f.day){
            thanks=r.f.day;pending=i
            add(r,offering(i))
        }
    }
    fun offering(i:Int)=listOf(0,2,7,6,16,9,15,14)[i]
    fun add(r:River,i:Int){
        val s=r.shrine
        if(s.days[i]>0)s.extra[i]++ else s.days[i]=r.f.day
        s.lastGift=i
    }
    fun reply(day:Int,i:Int,n:Int):Boolean{
        if(live[i]!=1||talked[i]==day)return false
        talked[i]=day;topic[i]++;raise(i,n);return true
    }
    fun give(r:River,i:Int,g:Int,n:Int):Boolean{
        if(live[i]!=1||gifted[i]==r.f.day||g !in 0..18||r.shrine.count(g)<=0)return false
        gifted[i]=r.f.day;r.shrine.extra[g]--;raise(i,n);return true
    }
    fun welcome(i:Int):Boolean{
        if(i !in 8..13||i!=invite&&i!=second||live[i]!=0)return false
        invite=-1;second=-1;live[i]=1;raise(i,10);return true
    }
    fun dawn(r:River){
        val day=r.f.day-1
        for(i in 8..13)if(live[i]==1)when(i){
            13->r.sale(2)
            12->r.shrine.incense=minOf(9,r.shrine.incense+1)
            else->add(r,listOf(10,5,2,6)[i-8])
        }
        if(leaving>=0&&remaining>0&&--remaining==0){live[leaving]=0;leaving=-1}
        val trade=listOf(1.28,.92,1.18,1.0,1.06,.82,.88)
        rivals.indices.forEach{rivals[it]+=Math.round((14+minOf(10,fairs)*2)*trade[it]).toInt()}
        if(day%7!=0)return
        rivals.copyInto(results);results[7]=points(r)
        lastRank=1+rivals.count{it>=results[7]};fairs++;week=0;rivals.fill(0)
        prize=when(lastRank){1->15;2,3->7;else->0}
        add(r,prize);r.shrine.incense=minOf(9,r.shrine.incense+when(lastRank){1->15;2,3->8;else->3})
        if(lastRank==1&&invite<0){
            val pool=(8..13).filter{live[it]==0}.shuffled()
            invite=pool.firstOrNull()?:-1;second=pool.getOrNull(1)?:-1
        }
        if(lastRank==8&&leaving<0){
            leaving=(listOf(3,6,7)+(8..13)).filter{live[it]==1&&bond[it]<100}.minByOrNull{bond[it]}?:-1
            need=10;remaining=0
        }else if(lastRank!=8)for(i in listOf(3,6,7))live[i]=1
        r.journey.note("八镇赛会第 "+lastRank+" 名，得"+r.shrine.names[prize])
    }
}
