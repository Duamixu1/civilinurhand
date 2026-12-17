package studio.duami.hewan

import kotlin.math.*

// A pinch must start on a pickup. Tracking loss never counts as a release.
internal class Handcraft {
    data class Piece(val key:String,val pos:P,val size:Float=1f,val text:String="",val radius:Float=1.8f)
    data class Drop(val id:String,val target:Int)
    val pieces=mutableListOf<Piece>()
    private val targets=mutableListOf<Piece>()
    private var frame=""
    private var owner=-1
    private var start=P(0f,0f,0f)
    private var open=0
    var id=""
        private set
    var point=P(0f,0f,0f)
        private set
    var hint=""
        private set
    val active get()=owner>=0
    fun cancel(){
        owner=-1;open=0;id="";hint=""
    }
    fun layout(r:River,scope:String,i:Int,choice:Int){
        val f=r.f;val w=r.works;val d=r.deal
        val tag="$scope/$i/$choice/"+f.day
        if(frame!=tag){cancel();frame=tag}
        pieces.clear();targets.clear()
        when(scope){
            "cook"->if(r.shops.ready(i)){
                pieces+=Piece("Basket$i",P(0f,1.29f,4.15f),1f,"左递桂婆，右交船夫",1.55f)
                targets+=Piece("",P(-4.3f,1.8f,6.2f),text="桂婆 · "+r.shops.destination(f,i),radius=2.1f)
                targets+=Piece("",P(4.3f,1.6f,6.5f),text=if(r.shops.space(i))"船夫 · 送"+r.shops.buyer[i]+"，售出约"+r.shops.price(i)+"文" else "船舱已满",radius=2.1f)
            }
            "street"->{
                val stage=r.story.stage(f)
                if(stage>=3&&d.item<0&&d.seconds(f)<95){
                    pieces+=Piece("Table",P(15f,1.9f,22f))
                    for(j in 0..1){
                        val q=d.quote(f,j)
                        pieces+=Piece("Letter$j",P(11.8f+3.2f*j,1.96f,22f),1.1f,
                            (if(j==0)"桃娘热浆" else "茶馆豆腐")+q.qty+"份 · 货款"+q.qty*q.price+"文，放朱印签单",1.95f)
                    }
                    targets+=Piece("Seal",P(18.2f,1.96f,22f),1f,"松开签单 · 今日仅此一单",1.95f)
                }
                if(stage>=4)pieces+=Piece("Wood",P(12f,1.23f,27f),1.65f,"送到桥、磨坊或仓库，近看工地",2.1f)
            }
            "site"->{
                val x=w.x[i];val z=w.z[i]
                val tx=x+if(i==0)6f else 2f
                val tz=z+if(i==0)6.6f else 5.7f
                pieces+=Piece("Table",P(tx,1.85f,tz),.92f)
                if(w.ready(i))for(b in 1..2){
                    pieces+=Piece("Model$i$b",P(tx+if(b==1)-3f else 3f,1.9f,tz),1f,w.paths[i*2+b-1]+" · 放到原址试摆",1.55f)
                }
                val text=when{
                    !w.ready(i)->"送到红旗"+w.steps[i][w.stages[i]]+if(w.stages[i]==0)" · "+w.costs[i]+"文" else ""
                    choice<=0->"先把小样放到原址"
                    else->w.need(f,i).ifEmpty{"送木料改建 · "+w.upgrade[i]+"文、木3根"}
                }
                pieces+=Piece("Wood",P(tx,1.9f,tz),1.08f,text,1.48f)
                targets+=Piece("",P(x,if(w.ready(i))2f else 1f,z),radius=3f)
            }
        }
        pieces.addAll(targets.filter{it.key!=""})
        if(scope=="street"&&id=="Wood"){
            targets.clear()
            for(j in 0..2)targets+=Piece("",P(w.x[j],1f,w.z[j]),text="查看"+w.names[j],radius=4f)
        }
        if(active&&pieces.none{it.key==id})cancel()
    }
    private fun target(p:P)=if(hypot(p.x-start.x,p.z-start.z)<1.2f)-1 else targets.indexOfFirst{
        hypot(it.pos.x-p.x,it.pos.z-p.z)<it.radius&&abs(p.y-it.pos.y)<it.radius+1.7f
    }
    fun sample(hands:List<Finger>):Drop?{
        val armed=open
        open=hands.filterNot{it.pinch}.fold(0){a,h->a or (1 shl h.id)}
        if(!active){
            for(h in hands){
                if(!h.pinch||armed and (1 shl h.id)==0)continue
                val item=pieces.filter{it.text!=""&&it.key!="Seal"&&!it.key.startsWith("Port")&&
                    h.tip.near(it.pos.x,it.pos.y+.58f,it.pos.z,it.radius)}.minByOrNull{hypot(h.tip.x-it.pos.x,h.tip.z-it.pos.z)}?:continue
                owner=h.id;id=item.key;start=h.tip;point=h.tip;hint=item.text
                break
            }
            return null
        }
        val hand=hands.firstOrNull{it.id==owner}
        if(hand==null){cancel();return null}
        point=hand.tip
        val at=target(point)
        hint=targets.getOrNull(at)?.text?.takeIf{it.isNotEmpty()}?:pieces.first{it.key==id}.text
        if(at>=0&&id.startsWith("Letter"))hint=pieces.first{it.key==id}.text.substringBefore("，")+" · 松开签单，今日仅一单"
        if(hand.pinch)return null
        val drop=Drop(id,at)
        cancel()
        return drop
    }
    val basketAim get()=if(id.startsWith("Basket"))target(point) else -1
    fun draw(place:(String,P,Float)->Unit){
        for(a in pieces)if(a.key!=id)place(a.key,a.pos,a.size)
        if(!active)return
        val slot=targets.getOrNull(target(point))
        if(slot!=null&&id.startsWith("Basket")){place(id,slot.pos.copy(x=slot.pos.x*.79f,y=slot.pos.y+.24f),1f);return}
        if(slot!=null)place("Ring",slot.pos.copy(y=slot.pos.y+.21f),slot.radius*.84f)
        val pos=slot?.pos?.let{it.copy(y=it.y+1.45f)}?:point.copy(y=max(.25f,point.y-.38f))
        place(id,pos,pieces.first{it.key==id}.size)
    }
}
