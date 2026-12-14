package studio.duami.hewan

import org.junit.Assert.*
import org.junit.Test

class MillTest {
    private val g=Mill()
    private fun tick(n:Int=1){repeat(n){g.tick(.03f)}}
    private fun until(phase:String){
        repeat(1400){if(g.phase==phase)return;tick()}
        fail("Expected $phase, got "+g.phase)
    }
    private fun hand(x:Float,y:Float=.4f,z:Float=10f,up:Boolean=false,pinch:Boolean=false){
        val p=P(x,y,z)
        g.input(listOf(Finger(1,p,p,up,pinch)))
        tick()
    }
    @Test fun borrowAndRelease(){
        until("wait")
        repeat(44){hand(0f,up=true)}
        assertEquals("cross",g.phase)
        tick(7)
        assertEquals("cross",g.phase)
        until("sit")
        until("wait")
        repeat(132){hand(0f,up=true)}
        until("rest")
        assertEquals(1,g.delivered)
    }
    @Test fun fingerInBothDirections(){
        for(d in listOf(1,-1)){
            for(i in -5..5)hand(i*d.toFloat())
            assertTrue(g.bridge)
            until("cross")
            hand(0f,pinch=true)
            assertTrue(g.bridge&&g.pending)
            until("end")
            assertFalse(g.bridge)
        }
    }
    @Test fun shortStrokeExpires(){
        hand(-5f);hand(-3f)
        tick(20)
        g.input(emptyList())
        hand(5f)
        assertFalse(g.bridge)
        until("arch")
        until("rest")
        assertEquals(1,g.delivered)
    }
    @Test fun oneBowlThenWaitForDelivery(){
        repeat(120){g.push(4f);tick()}
        assertEquals(0,g.stock)
        assertEquals(1,g.cups)
        val stopped=g.angle
        repeat(50){g.push(4f);tick()}
        assertEquals(stopped,g.angle,0f)
        assertEquals(0f,g.fill,0f)
        g.build()
        until("rest")
        assertEquals(2,g.stock)
        repeat(200){g.push(4f);tick()}
        assertEquals(3,g.cups)
        assertEquals(0,g.stock)
    }
    @Test fun earlyMarketConservesGoods(){
        val q=g.market
        g.build()
        var route=-1
        repeat(6000){i->
            if(i%31==0)q.next=i%2
            g.push(.9f);tick()
            if(q.loaded){
                if(route>=0)assertEquals(route,q.target)
                route=q.target
            }else route=-1
            if(i%14==0)q.help(if(i%3==0)1 else 0)
            assertEquals(q.sent,q.waiting.sum()+q.done.sum()+if(q.loaded)1 else 0)
            assertTrue(q.sent<=g.cups)
        }
        assertTrue(q.done.all{it>0})
    }
    @Test fun noRepeatedTouch(){
        val p=P(34f,2f,3.7f)
        val f=Finger(1,p,p,false,false)
        repeat(30){g.marketInput(listOf(f))}
        assertEquals(1,g.market.next)
        g.marketInput(emptyList())
        g.marketInput(listOf(f))
        assertEquals(0,g.market.next)
    }
    @Test fun insideAndBack(){
        g.build()
        hand(14f,4.6f,2f)
        assertTrue(g.inside)
        tick(10)
        val before=g.fill
        repeat(24){hand(18.5f+it*.05f,2.8f,.1f,pinch=true)}
        assertTrue(g.fill>before+.03f)
        val value=g.fill
        hand(16.7f,3.75f,.7f)
        assertFalse(g.inside)
        assertTrue(g.bridge&&g.fill>=value)
    }
}
