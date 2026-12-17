package studio.duami.hewan

import org.junit.Assert.*
import org.junit.Test
import org.json.JSONObject

class LineageTest {
    @Test fun seasonsAndShops(){
        val old=JSONObject(River().encode())
        old.remove("life")
        var r=River.read(old.toString())
        assertFalse(r.life.enabled)
        r.life.enabled=true
        repeat(16*18){
            r.tick(10f)
            r=River.read(r.encode())
        }
        assertArrayEquals(intArrayOf(5,4,6,7),r.life.opened)
        assertArrayEquals(intArrayOf(3,3,3,3),r.life.lessons)
        assertArrayEquals(intArrayOf(16,16,11,11),r.life.income)
        assertEquals(15,r.life.guests)
        assertArrayEquals(intArrayOf(13,14,15,16),r.life.launch)
        assertEquals(1,r.life.balance(1))
        val solo=River.read(r.encode())
        assertFalse(r.life.join(r.f,3))
        assertTrue(r.life.join(r.f,1))
        r=River.read(r.encode())
        assertFalse(r.life.join(r.f,1))
        for(s in listOf(solo,r)){
            s.tick(180f)
            assertEquals(6,s.life.wages[1])
            assertEquals(17,s.life.soldOn[1])
            assertEquals(3,s.life.balance(1))
            assertArrayEquals(intArrayOf(1,1,1,1),s.life.returns)
            assertEquals(2,s.life.juniorNet[1])
        }
        assertEquals(2,solo.life.ownerNet[1])
        assertEquals(3,r.life.ownerNet[1])
        assertEquals(1,solo.life.lost[1])
        assertEquals(1,r.life.joint[1])
        assertEquals(0,r.life.lost[1])
        assertEquals(1,solo.life.shared[3])
        val oldTown=JSONObject(r.encode())
        listOf("launch","cartProfit","teamed","returns","lost","joint","soldOn","juniorNet","ownerNet","shared").forEach{oldTown.remove(it)}
        val migrated=River.read(oldTown.toString())
        assertEquals(6,migrated.life.balance(1))
        migrated.tick(180f)
        assertEquals(1,migrated.life.launch.count{it>0})
    }
    @Test fun practiceSurvivesSaveAndDoesNotDoubleCount(){
        var r=River()
        r.life.enabled=true
        r.tick(720f)
        assertEquals(1,r.life.reason[0])
        assertEquals(4,r.life.opened[1])
        val raw=JSONObject(r.encode())
        listOf("openingWait","openingReason","reliefDay","practice").forEach{raw.remove(it)}
        assertEquals(0,River.read(raw.toString()).life.practice.sum())
        for(d in 5..6){
            assertTrue(r.life.teach(r.f,1))
            r=River.read(r.encode())
            assertFalse(r.life.teach(r.f,1))
            r.tick(180f)
            assertEquals(d-4,r.life.lessons[1])
            assertEquals(if(d==5)0 else 4,r.life.income[1])
        }
    }
    @Test fun familyOnlyPaysActualShortfall(){
        val r=River()
        val p=r.f.people[2]
        r.life.enabled=true
        r.life.funds[2]=4
        p.cash=0
        r.life.support(r.f,p,0)
        assertEquals(4,r.life.funds[2])
        r.life.support(r.f,p,3)
        assertEquals(1,r.life.funds[2])
        assertEquals(3,p.cash)
        assertEquals(80,r.f.till)
    }
    @Test fun reserveAndFailedVoyage(){
        val r=River()
        r.life.enabled=true
        r.life.keep[0]=1
        r.tick(720f)
        assertEquals(0,r.life.opened[0])
        r.f.meals=1
        val before=r.life.visits[1]
        routes.first{it.opens==2}.settle(r.f)
        assertEquals(before,r.life.visits[1])
        assertEquals(4,r.life.traffic(4,0))
    }
}
