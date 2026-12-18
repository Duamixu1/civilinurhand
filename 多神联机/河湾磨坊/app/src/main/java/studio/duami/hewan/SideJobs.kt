package studio.duami.hewan

internal class SideJobs{
    var loomDay=0
    var cloth=0
    var voyages=0
    var shipped=0
    var carried=0
    var treats=0
    var cook=-1
    var guest=-1
    var sewing=0
    fun reset(){cook=-1;guest=-1;sewing=0}
    fun goal(p:Neighbor){
        if(p.id!=1||p.got==0)return
        p.goal=if(loomDay==0)"置织机" else "添丝线"
        p.cost=if(loomDay==0)20 else 16
    }
    fun start(f:Households){
        val v=requireNotNull(f.village)
        val ling=f.people[1]
        val stone=f.people[2]
        val canRest=loomDay>0&&ling.cash>=ling.food+ling.debt+ling.cost
        if(ling.job!=2&&!canRest)sewing=(if(ling.job<0)5 else 2)+(if(loomDay>0)3 else if(ling.got>0)1 else 0)
        val worker=f.orders[1]?:return
        if(worker!==stone&&worker.paid&&stone.job!=2&&f.meals>0&&
            (v.favors[4*worker.id+2]==0&&v.bond(2,worker.id)>-2||v.favors[8+worker.id]>0)){
            cook=worker.id
            if(f.tips==0)f.say("石头「"+worker.name+"，这笼饭我替你送！」")
        }
    }
    fun finish(f:Households){
        if(cook>=0){
            carried++
            f.village!!.favor(2,cook)
            f.say("石头替"+f.people[cook].name+"把晚饭送到了桌边。")
        }
        if(sewing>0){
            val job=if(loomDay>0)"织布" else "做针线"
            f.till+=sewing
            f.post(f.people[1],sewing,job)
            cloth+=sewing
            if(loomDay>0&&f.people[0].got>0){
                f.till++;f.post(f.people[0],1,"捎布过河")
                shipped=f.day;voyages++
                f.village!!.paidTrip()
            }
            f.say("阿绫替客人"+job+"，挣了 "+sewing+" 文。")
        }
    }
    fun invite(f:Households){
        val v=requireNotNull(f.village)
        val granny=f.people[3]
        val left=granny.cash-granny.debt-(if(f.guest===granny||f.river?.shrine?.mealsFor?.get(3)==f.day)0 else granny.food)
        val p=f.people.filter{it!==f.guest&&f.river?.shrine?.mealsFor?.get(it.id)!=f.day}.take(f.meals).filter{
            it!==granny&&it.job<0&&left>=it.food&&(it.miss>0||it.cash-it.debt<it.food*2||v.favors[12+it.id]>0)
        }.minByOrNull{it.cash-it.debt}?:return
        guest=p.id;treats++
        f.post(granny,-p.food,"请"+p.name+"吃饭")
        v.favor(3,p.id)
        f.say("桂婆「"+p.name+"，饭给你留好了，趁热吃。」")
    }
    fun summary()="石头送饭 $carried 趟 · 桂婆请客 $treats 回 · 阿绫手艺钱 $cloth 文"
    fun talk(f:Households):Exchange?{
        val t=f.time
        return when{
            t>=18&&t<18.9&&f.tips>0->null
            t>=18&&t<19.6&&cook>=0->Exchange(2,cook,f.people[cook].name+"，这笼饭我替你送！",18.0,19.6)
            t>=19.6&&t<21.1&&sewing>0->Exchange(1,-1,if(loomDay>0)"这梭子走得真顺！" else "趁天亮，再缝两针。",19.6,21.1)
            t>=22&&t<23.6&&cook>=0->Exchange(cook,2,"石头，辛苦了！快坐下。",22.0,23.6)
            shipped==f.day&&t>=23.6&&t<25->Exchange(0,1,"阿绫，布搁船上了，明早就走！",23.6,25.0)
            t>=25&&t<26.4&&guest>=0->Exchange(3,guest,f.people[guest].name+"，这碗我请。",25.0,26.4)
            t>=26.4&&t<28&&guest>=0->Exchange(guest,3,listOf("明儿给您捎条鱼。","回头给您补补袖口。","明天我帮您搬东西！")[guest],26.4,28.0)
            loomDay==f.day&&t>=28->Exchange(1,-1,"总算有自己的织机了！",28.0,30.0).takeIf{t<30}
            else->null
        }
    }
}
