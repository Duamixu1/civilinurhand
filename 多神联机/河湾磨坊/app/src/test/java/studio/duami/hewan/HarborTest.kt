package studio.duami.hewan

import org.junit.Assert.*
import org.junit.Test

class HarborTest {
    private val h=Harbor()
    private fun touch(x:Float,y:Float,z:Float,palm:Boolean=false){
        val p=P(x,y,z)
        h.input(listOf(Finger(0,p,p,palm,false)))
    }

    @Test fun handLiftAndFirstOrder(){
        repeat(281){h.tick(.03f)}
        assertEquals("dock",h.phase)
        touch(3f,0f,34f,true)
        touch(3f,1.2f,34f,true)
        assertTrue(h.lift>0)
        h.input(emptyList())
        repeat(26){h.tick(.03f)}
        assertEquals(0f,h.lift,0f)
        touch(3f,0f,34f,true)
        touch(3f,2.4f,34f,true)
        assertEquals("lift",h.phase)
        repeat(12){touch(16f,3f,36.7f)}
        assertEquals(1,h.next)
        repeat(54){h.tick(.03f)}
        assertEquals(1,h.trips)
        assertTrue(h.going)
        assertEquals(1,h.target)
        h.input(emptyList())
        touch(41f,3.4f,38.9f)
        assertEquals(1,h.target)
        assertEquals(0,h.done.sum())
    }

    @Test fun unattendedBoatRecovers(){
        repeat(281){h.tick(.03f)}
        touch(3f,0f,34f,true)
        touch(3f,.9f,34f,true)
        h.input(emptyList())
        repeat(1600){h.tick(.03f)}
        assertTrue(h.done.all{it>0})
        assertTrue(h.trips>=2)
    }

    @Test fun allBasketsAccountedFor(){
        var active=-1
        repeat(12000){n->
            if(n%23==0)h.boat()
            if(n%41==0)h.next=n%2
            if(n%13==0)h.help(n%2)
            h.tick(.03f)
            if(h.going){
                if(active>=0)assertEquals(active,h.target)
                active=h.target
            }else active=-1
            for(i in 0..1){
                val carried=if(h.going&&h.target==i)1 else 0
                assertEquals(h.trips,h.stock[i]+carried+h.waiting[i]+h.done[i])
            }
        }
        assertTrue(h.done.all{it>10})
    }
}
