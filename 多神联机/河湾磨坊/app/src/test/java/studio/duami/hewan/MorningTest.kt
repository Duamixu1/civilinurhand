package studio.duami.hewan

import org.junit.Assert.*
import org.junit.Test

class MorningTest {
    private fun runDay(hz:Int,bridge:Int=-1,wage:Int=5,push:Boolean=false,
                       rush:Boolean=false,palm:Boolean=false,drop:Boolean=false):Morning {
        val d=Morning(wage)
        val m=Mill(d)
        for(n in 0..hz*105){
            if(n==hz*bridge)m.build()
            if(push&&n==hz*33)m.push(4f)
            if(palm&&n in hz*5 until hz*9 || drop&&m.phase=="wait")m.palm=.2f
            if(rush&&d.job==Work.WALK&&(n%hz==0||m.harbor.phase=="dock"))m.harbor.boat()
            m.inside=n%122<60
            m.tick(1f/hz)
            if(d.job==Work.WALK)assertEquals(28,d.wallet)
            assertEquals(45,d.cash.values.sum())
            assertTrue(d.cash.values.all{it>=0})
            val h=m.harbor
            for(i in 0..1)assertEquals(h.trips,h.stock[i]+h.waiting[i]+h.done[i]+if(h.going&&h.target==i)1 else 0)
            if(d.ended)break
        }
        assertTrue(d.ended)
        assertEquals(1,m.delivered)
        val ledger=d.entries.toList()
        repeat(120){m.tick(.05f)}
        assertEquals(ledger,d.entries)
        return d
    }
    @Test fun threeOutcomes(){
        for(hz in listOf(15,30,60,90)){
            with(runDay(hz)){
                assertEquals(Work.PAID_MILL,job);assertEquals(29,wallet);assertTrue(ontime);assertFalse(fixed)
            }
            with(runDay(hz,0)){
                assertEquals(Work.PAID_BOAT,job);assertEquals(32,mealBalance);assertFalse(ontime)
                assertTrue(fixed);assertEquals(2,wallet)
            }
            with(runDay(hz,8,push=true)){
                assertEquals(Work.PAID_BOAT,job);assertTrue(ontime);assertEquals(2,wallet)
            }
        }
    }
    @Test fun wagesChangeSameRoute(){
        for(hz in listOf(15,30,60,90)){
            with(runDay(hz,0,9)){
                assertEquals(Work.PAID_MILL,job);assertEquals(33,mealBalance);assertEquals(3,wallet)
            }
        }
    }
    @Test fun arrivalAndFallback(){
        for(hz in listOf(15,30,60,90)){
            assertEquals(Work.PAID_BOAT,runDay(hz,11).job)
            assertEquals(Work.PAID_BOAT,runDay(hz,palm=true).job)
            with(runDay(hz,11,rush=true)){
                assertEquals(Work.MISSED,job);assertEquals(24,wallet);assertEquals(8,cash["船主"])
            }
            runDay(hz,drop=true)
        }
    }
}
