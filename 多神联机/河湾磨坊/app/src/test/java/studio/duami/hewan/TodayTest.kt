package studio.duami.hewan

import org.junit.Assert.*
import org.junit.Test
import org.json.JSONObject

class TodayTest {
    private fun secondDay(unload:Boolean):River {
        val r=River()
        r.story.begin()
        r.tick(36f);r.f.assist(0);r.tick(30f)
        if(unload)r.f.assist(2)
        r.tick(115f)
        return River.read(r.encode())
    }
    @Test fun diarySurvivesDawn(){
        assertTrue(secondDay(false).journey.yesterday.contains("还差 1 文"))
        val r=secondDay(true)
        assertTrue(r.journey.yesterday.contains("补好了船"))
        val legacy=JSONObject(r.encode())
        legacy.remove("diary")
        assertEquals("",River.read(legacy.toString()).journey.yesterday)
    }
    @Test fun orderToConstructionAndCouncil(){
        val r=secondDay(true)
        assertEquals("订单",r.today().to)
        r.deal.act(r.f,"腐单")
        assertEquals("逛街",r.today().to)
        assertEquals(1,r.today().id)
        r.deal.act(r.f,"改船")
        repeat(r.deal.qty){assertTrue(r.deal.pack(r.f,1))}
        r.tick(14f)
        assertTrue(r.journey.notes.contains("准时送达"))
        assertEquals("营造",r.today().to)
        repeat(3){assertTrue(r.works.build(r,0))}
        r.tick(166f)
        assertEquals("河湾志",r.today().to)
        assertTrue(r.journey.choose(r,2))
        repeat(30){
            val saved=r.encode()
            assertTrue(r.today().label.isNotEmpty())
            assertEquals(saved,r.encode())
            r.tick(180f)
        }
    }
}
