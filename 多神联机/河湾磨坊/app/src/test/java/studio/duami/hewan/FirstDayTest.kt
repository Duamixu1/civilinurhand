package studio.duami.hewan

import org.junit.Assert.*
import org.junit.Test
import org.json.JSONObject

class FirstDayTest {
    @Test fun idleAndResume(){
        var r=River()
        r.story.begin()
        for(j in listOf(0,2,1)){
            repeat(1600){r.play(.0625f)}
            assertEquals(j,r.story.gate(r.f))
            val t=r.f.time
            r=River.read(r.encode())
            r.play(12f)
            assertEquals(t,r.f.time,.001)
            val view=Mill()
            r.f.scene(view,0f)
            assertSame(r.g.harbor,view.harbor)
            if(j==2)assertEquals("dock",view.harbor.phase)
            assertTrue(r.f.assist(j))
            assertFalse(r.f.assist(j))
        }
        assertEquals(4,r.story.earned)
        r.tick(110f)
        val lake=LakeClock()
        lake.sync(r.f)
        assertEquals(r.f.day,lake.day.day)
        assertEquals(r.f.time*180/32,lake.now.toDouble(),.001)
    }
    @Test fun threeWaysHome(){
        for(route in 0..2){
            var r=River()
            r.story.begin()
            r.tick(36f)
            assertEquals(0,r.story.stage(r.f))
            if(route!=0)assertTrue(r.f.assist(0))
            r=River.read(r.encode())
            r.tick(30f)
            if(route==2)assertTrue(r.f.assist(2))
            r.tick(99f)
            assertEquals(listOf(26,29,0)[route],r.f.people[0].cash)
            assertEquals(if(route==2)1 else 0,r.f.people[0].got)
            assertEquals(route,r.story.visits[0])
            assertEquals(3,r.story.stage(r.f))
            r=River.read(r.encode())
            r.tick(16f)
            assertEquals(4,r.story.stage(r.f))
            assertEquals(route==2,r.story.line(r.f).contains("一滴水"))
            r.life.enabled=true
            repeat(40){r.tick(180f)}
            assertTrue(r.story.dates.all{it>0})
            assertArrayEquals(r.story.dates,River.read(r.encode()).story.dates)
        }
    }
    @Test fun migrationAndAutomaticBridge(){
        val old=JSONObject(River().encode()).apply{remove("firstDay");remove("known");remove("wishDates")}
        val r=River.read(old.toString())
        assertEquals(5,r.story.stage(r.f))
        repeat(3){r.works.build(r,0)}
        r.tick(180f)
        assertEquals(0,r.story.visits.sum())
    }
}
