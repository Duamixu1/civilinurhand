package studio.duami.hewan

import org.junit.Assert.*
import org.junit.Test

class RiverTest{
    private fun River.steps(n:Int){repeat(n){tick(.0625f)}}
    @Test fun theSameGoodsReachTheTable(){
        val r=River()
        r.g.market.next=1
        r.steps(410)
        assertEquals(1,r.g.cups)
        assertTrue(r.g.market.loaded)
        val s=River.read(r.encode())
        s.steps(380)
        assertEquals(1,s.g.market.done[1])
        assertEquals(4,s.f.meals)
        assertSame(s.f.orders[0],s.f.people.first{it.job==0})
        s.steps(1480)
        assertEquals(4,s.f.served)
        assertTrue(s.f.people.all{it.ate})
    }
    @Test fun saveDuringEachPhase(){
        val a=River()
        var b=River()
        for(i in 1..2880*8){
            a.tick(.0625f);b.tick(.0625f)
            if(i%2880==0)assertEquals(listOf(92,108,103,136,160,166,196,207)[i/2880-1],b.f.till)
            if(i%113==0){
                b=River.read(b.encode())
                assertEquals(a.f.people.map{it.cash},b.f.people.map{it.cash})
                assertEquals(a.f.meals,b.f.meals)
                assertEquals(a.g.cups,b.g.cups)
                assertEquals(a.f.till,b.f.till)
                assertEquals(a.f.village!!.ties.toList(),b.f.village!!.ties.toList())
            }
        }
        assertEquals(9,b.f.day)
        assertEquals(4,b.f.people.size)
        assertEquals(33,b.g.cups)
        assertEquals(207,b.f.till)
        assertEquals(listOf(3,8,7,1),b.f.people.map{it.cash})
        val c=River()
        repeat(60*180*8){c.tick(1f/60)}
        assertEquals(b.f.till,c.f.till)
        assertEquals(b.f.day,c.f.day)
    }
    @Test fun guestIsTheSamePerson(){
        val r=River()
        r.steps(940)
        assertTrue(r.f.assist(1))
        val copy=River.read(r.encode())
        assertSame(copy.f.guest,copy.f.people[copy.f.guest!!.id])
        copy.steps(1340)
        assertTrue(copy.f.guest!!.history.any{it.contains("磨坊请饭")})
        assertTrue(runCatching{River.read("{}")}.isFailure)
    }
}
