package studio.duami.hewan

import org.junit.Assert.*
import org.junit.Test
import org.json.JSONObject

class JourneyTest {
    @Test fun twoYardsShareWorkersAndPreserveTraining(){
        var r=River()
        val j=r.journey
        j.trade=4;j.care=4
        r.tick(71f)
        assertEquals(1,j.hands.count{it>0})
        val worker=j.hands.first{it>0}-1
        val index=j.hands.indexOf(worker+1)
        j.shifts[index*4+worker]=2
        r=River.read(r.encode())
        r.tick(20f)
        assertEquals(3,r.journey.shifts[index*4+worker])
        assertTrue(r.journey.title(index,worker).endsWith("师傅"))
        r=River.read(r.encode())
        r.tick(89f)
        assertEquals(3,r.journey.shifts[index*4+worker])
        assertEquals(0,r.journey.hands.sum())
    }
    @Test fun oldTownAndPassiveBridge(){
        val r=River()
        val old=JSONObject(r.encode()).apply{remove("journey")}
        assertEquals("",River.read(old.toString()).journey.help)
        repeat(3){r.works.build(r,0)}
        r.tick(180f)
        assertEquals("",r.journey.help)
        assertFalse(r.journey.choose(r,1))
    }
    @Test fun sameStartDifferentRecipients(){
        val r=River()
        assertTrue(r.f.assist(0))
        r.deal.act(r.f,"浆单")
        repeat(3){r.works.build(r,0)}
        r.tick(160f)
        assertTrue(r.journey.marks(r).all{it.isNotEmpty()})
        for(id in 1..2){
            var s=River.read(r.encode())
            assertTrue(s.journey.choose(s,id))
            assertEquals(r.f.till-12,s.f.till)
            assertFalse(s.journey.choose(s,3-id))
            s.tick(20f)
            for(day in 2..5){
                assertTrue(s.deal.act(s.f,"浆单"))
                s.tick(150f)
                s=River.read(s.encode())
                assertFalse(s.journey.choose(s,3-id))
                assertEquals(day-1,s.journey.count)
                assertEquals(listOf(14,5,5,11)[day-2]+(if(id==1)5 else 0),s.deal.net)
                if(id==2)assertTrue(s.journey.last.contains(if(day<=3)"石头" else "桂婆"))
                s.tick(30f)
            }
            assertEquals(4,if(id==2)s.journey.care else s.journey.trade)
            val continued=River.read(s.encode())
            assertTrue(s.journey.choose(s,3-id))
            assertEquals(3,s.journey.level(id-1))
            s=continued
            for(day in 6..14){
                s.tick(71f)
                s=River.read(s.encode())
                if(day==6)assertEquals(3,s.journey.hands[id-1])
                s.tick(109f)
            }
            assertEquals(if(id==1)listOf(1,2,4,4) else listOf(1,3,2,5),s.journey.shifts.slice((id-1)*4 until id*4))
            assertEquals(409,s.f.till)
        }
    }
}
