package studio.duami.hewan

import kotlin.math.*

/** Only settled nights are saved. Leaving midday replays that morning. */
internal class Village(private val save:(String)->Unit={}){
    val ties=IntArray(16)
    val favors=IntArray(16)
    val journal=mutableListOf<String>()
    var nights=0
    private var dawn=emptyList<Int>()
    var yesterday=listOf(-1,-1)
    private fun pair(a:Int,b:Int)=4*min(a,b)+max(a,b)
    fun bond(a:Int,b:Int)=ties[pair(a,b)]
    internal fun change(a:Int,b:Int,d:Int){
        val k=pair(a,b)
        ties[k]=(ties[k]+d).coerceIn(-5,6)
    }
    fun log(line:String){
        journal.add(0,line)
        if(journal.size>12)journal.removeAt(12)
    }
    fun contest(a:Neighbor,b:Neighbor,j:Int){
        change(a.id,b.id,-1)
        if(bond(a.id,b.id)==-2)log(b.name+"又输给"+a.name+"，记住了这趟"+trades[j]+"。")
    }
    fun urgency(p:Neighbor,people:List<Neighbor>,j:Int):Int{
        val rival=people.any{it!=p&&it.last==j&&bond(it.id,p.id)<=-2}
        val giveWay=people.any{it!=p&&it.want==j&&it.miss>0&&bond(p.id,it.id)>=2}
        return if(giveWay)-3 else if(rival)2 else 0
    }
    fun paidTrip(){change(0,1,1)}
    fun favor(a:Int,b:Int){
        val k=4*a+b
        if(favors[k]>0)favors[k]-- else if(favors[4*b+a]==0)favors[4*b+a]=1
        change(a,b,1)
    }
    fun supper(f:Households){
        val cook=f.orders[1]
        val guest=f.guest
        if(cook!=null&&guest!=null){
            change(cook.id,guest.id,3)
            favors[4*guest.id+cook.id]++
            log(guest.name+"记下了"+cook.name+"留的那碗热饭。")
        }
        f.river?.neighbors?.let{
            it.invite(f)
            if(it.guest>=0)return
        }
        for(p in f.people){
            val other=f.people.filter{it!==p&&it!==guest&&f.river?.shrine?.mealsFor?.get(it.id)!=f.day&&it.job<0&&it.cash<it.food+it.cost}
                .maxByOrNull{favors[4*p.id+it.id]*10+bond(p.id,it.id)}?:continue
            val k=4*p.id+other.id
            if(p.job<0||p.cash<=p.food+p.debt+1||f.meals<=0)continue
            if(favors[k]==0&&bond(p.id,other.id)<2&&!(p.id==3&&other.miss>0))continue
            p.cash--;other.cash++
            val note=p.name+(if(favors[k]>0)"还了" else "替")+other.name+(if(favors[k]>0)"一文人情。" else "垫了一文饭钱。")
            if(favors[k]>0)favors[k]-- else favors[4*other.id+p.id]++
            change(p.id,other.id,1)
            p.history.add(0,"接济"+other.name+"-1");other.history.add(0,p.name+"接济+1")
            log(note);f.say(note)
            break
        }
    }
    fun lines(f:Households,id:Int):List<String>{
        val bonds=f.people.flatMap{a->f.people.filter{b->a.id<b.id&&(id<0||id==a.id||id==b.id)&&bond(a.id,b.id)!=0}.map{b->
            a.name+"和"+b.name+when(bond(a.id,b.id)){in -5..-2->"暗中较劲";-1->"争过活";1->"有来往";else->"肯相让"}
        }}
        return bonds.chunked(2).map{it.joinToString("  ")}+journal.filter{id<0||it.contains(f.people[id].name)}
    }
    fun settle(f:Households){
        nights=f.day
        dawn=listOf(f.till,f.beans,f.meals,if(f.rush)1 else 0)+f.people.flatMap{
            listOf(it.cash,it.debt,it.got,it.days,it.last,it.miss,it.bonus,it.idle,it.meals)+it.wins.toList()
        }
        yesterday=listOf(f.guest?.id?:-1,if(f.guest!=null)f.orders[1]?.id?:-1 else -1)
        save(encode())
    }
    fun apply(f:Households){
        if(dawn.isEmpty())return
        f.day=nights+1;f.till=dawn[0];f.beans=dawn[1];f.meals=dawn[2];f.rush=dawn[3]==1
        f.people.forEach{p->
            val i=4+p.id*12
            p.cash=dawn[i];p.debt=dawn[i+1];p.got=dawn[i+2];p.days=dawn[i+3]
            p.last=dawn[i+4];p.miss=dawn[i+5];p.bonus=dawn[i+6];p.idle=dawn[i+7];p.meals=dawn[i+8]
            repeat(3){p.wins[it]=dawn[i+9+it]}
            if(p.got>0)p.goal=p.next
        }
    }
    fun encode()=(listOf(nights)+ties.toList()+favors.toList()+dawn+yesterday).joinToString(",")+"\n"+journal.joinToString("\n")
    fun read(data:String):Village{
        val a=data.substringBefore('\n').split(",").mapNotNull{it.toIntOrNull()}
        if(a.size !in listOf(85,87)||a[0]<1)return this
        nights=a[0];repeat(16){ties[it]=a[1+it];favors[it]=a[17+it]}
        dawn=a.subList(33,85)
        if(a.size==87)yesterday=a.takeLast(2)
        journal.addAll(data.lines().drop(1).filter{it.isNotBlank()}.take(12))
        return this
    }
}
