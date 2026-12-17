package studio.duami.hewan

import org.junit.Assert.*
import org.junit.Test

class NeighborsTest {
    @Test fun rivalsLookAtEachOther(){
        val f=Households()
        f.advance(1.0)
        val line=f.exchange()!!
        assertNotEquals(line.speaker,line.listener)
        assertEquals(f.people[line.speaker].want,f.people[line.listener].want)
        val bodies=List(4){FolkPose(it).apply{update(-1,1f)}}
        for(i in listOf(line.speaker,line.listener)){
            val reaction=Acting()
            reaction.pose(f,i,bodies,line,P(0f,25f,40f))
            assertEquals(i==line.speaker,reaction.speaking)
            assertTrue(kotlin.math.abs(reaction.headYaw)>.1f)
        }
        f.advance(2.0)
        assertEquals(line.listener,f.exchange()!!.speaker)
        f.advance(1.0)
        assertNull(f.exchange())
    }
    @Test fun bridgeWorkerLooksUpOnlyAfterAward(){
        val f=Households()
        f.assist(0)
        assertTrue(f.people.all{f.gratitude(it)==null})
        f.advance(4.6)
        val worker=f.orders[0]!!
        assertEquals(listOf(worker.id),f.people.mapNotNull{f.gratitude(it)?.speaker})
        val reaction=Acting()
        val poses=List(4){FolkPose(it).apply{update(f.people[it].job,4.6f)}}
        reaction.pose(f,worker.id,poses,null,P(10f,25f,35f))
        assertTrue(reaction.pitch<0f&&reaction.raise>0f)
        f.advance(2.0)
        assertNull(f.gratitude(worker))
    }
    @Test fun sharedMealIsRememberedOneMorning(){
        val f=Households()
        f.advance(9.0);f.assist(1)
        val cook=f.orders[1]!!.id
        val guest=f.guest!!.id
        f.advance(16.0)
        assertEquals(cook,f.exchange()!!.speaker)
        assertEquals(guest,f.exchange()!!.listener)
        f.advance(2.0)
        assertEquals(guest,f.exchange()!!.speaker)
        f.advance(6.0)
        assertEquals(guest,f.exchange()!!.speaker)
        assertEquals(cook,f.exchange()!!.listener)
        assertTrue(f.exchange()!!.words.contains("昨晚"))
        f.advance(32.0)
        assertEquals(-1,f.lastGuest)
    }
    @Test fun unassistedDinnerReflectsActualHiring(){
        val f=Households()
        f.advance(25.0)
        val line=f.exchange()!!
        val idle=f.people[line.speaker]
        assertEquals(-1,idle.job)
        assertEquals(f.orders[idle.want]!!.id,line.listener)
        assertTrue(f.people.all{f.gratitude(it)==null})
    }
}
