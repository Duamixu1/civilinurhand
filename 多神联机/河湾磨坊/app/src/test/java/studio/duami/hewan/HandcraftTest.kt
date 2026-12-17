package studio.duami.hewan

import org.junit.Assert.*
import org.junit.Test

class HandcraftTest {
    private val r=River()
    private val grip=Handcraft()
    private fun sample(p:P,pinch:Boolean,id:Int=0)=grip.sample(listOf(Finger(id,p,p,false,pinch)))
    private fun take(key:String){
        val p=grip.pieces.first{it.key==key}.pos
        sample(p,false);sample(p,true)
        assertEquals(key,grip.id)
    }
    @Test fun pinchMustBeginOnPaper(){
        grip.layout(r,"street",0,0)
        val seal=P(18.2f,2f,22f)
        sample(P(15f,2f,22f),true)
        assertFalse(grip.active)
        take("Letter1")
        assertNull(sample(seal,true))
        assertEquals(Handcraft.Drop("Letter1",0),sample(seal,false))
        assertNull(sample(seal,false))
        assertFalse(grip.active)
        assertEquals(-1,r.deal.item)
    }
    @Test fun releaseOutsideOrLossNeverDelivers(){
        grip.layout(r,"street",0,0)
        take("Letter0")
        assertEquals(-1,sample(P(10f,1f,18f),false)?.target)
        take("Letter0")
        assertNull(sample(P(18f,2f,22f),false,1))
        assertFalse(grip.active)
        take("Letter0")
        assertNull(grip.sample(emptyList()))
        assertFalse(grip.active)
        take("Letter0")
        grip.layout(r,"site",0,0)
        assertFalse(grip.active)
    }
    @Test fun allSitesAndSamples(){
        r.tick(1800f)
        for(i in 0..2){
            val pos=P(r.works.x[i],2f,r.works.z[i])
            grip.layout(r,"street",0,0)
            take("Wood")
            grip.layout(r,"street",0,0)
            assertEquals(i,sample(pos,false)?.target)
            repeat(3){assertTrue(r.works.build(r,i))}
            for(b in 1..2){
                grip.layout(r,"site",i,0)
                take("Model$i$b")
                assertEquals(0,sample(pos,false)?.target)
                grip.layout(r,"site",i,b)
                take("Wood")
                assertEquals(0,sample(pos,false)?.target)
            }
        }
    }
    @Test fun twoPorts(){
        for(i in 0..1){
            r.shops.stage[i]=if(i==0)3 else 5
            grip.layout(r,"cook",i,0)
            for(target in 0..1){
                take("Basket$i")
                val p=if(target==0)P(-4.3f,1.8f,6.2f) else P(4.3f,1.6f,6.5f)
                sample(p,true)
                assertEquals(target,grip.basketAim)
                assertEquals(target,sample(p,false)?.target)
            }
        }
    }
}
