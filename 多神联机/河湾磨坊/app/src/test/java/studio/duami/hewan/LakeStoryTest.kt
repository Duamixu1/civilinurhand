package studio.duami.hewan

import org.junit.Assert.*
import org.junit.Test

class LakeStoryTest {
    @Test fun changeOnlyTheShip(){
        assertEquals(0,LakeDay(delivery=13).at(150).family)
        val delayed=LakeDay(delivery=36)
        assertEquals(1,delayed.at(16).last?.shop)
        assertEquals(0,delayed.at(35).stock[0])
        assertEquals(4,delayed.at(36).stock[0])
        assertEquals(listOf(3,4,2),delayed.at(94).sold)
        assertEquals(-1,delayed.at(94).family)
        assertEquals(1,delayed.at(150).family)
        assertEquals(listOf(9,4,6),delayed.at(150).purse)
        assertEquals(-1,LakeDay(delivery=62).at(150).family)
    }
    @Test fun nextMorning(){
        val d=LakeDay().tomorrow()
        assertEquals(listOf(1,0,1),d.opening)
        assertTrue(d.thanks)
        assertEquals(2,LakeDay().at(95).referrals)
        val ordinary=LakeDay(previous=1)
        assertFalse(ordinary.line(8,ordinary.at(8)).contains("谢"))
        assertEquals(2,d.at(8).last?.shop)
        assertEquals(0,d.at(8).stock[2])
        assertEquals(3,d.at(8).purse[2])
        assertEquals(0,d.at(150).family)
        assertEquals(-1,d.tomorrow().at(150).family)
        assertEquals(2,d.tomorrow().tomorrow().at(150).family)
    }
    @Test fun previewsAreReadOnly(){
        val clock=LakeClock()
        clock.tick(19f,"自动")
        val r=clock.event
        clock.seek("灯火",true)
        repeat(20){clock.tick(1f,"灯火")}
        assertEquals(4,clock.event.purse[1])
        clock.seek("晨雾",true)
        assertEquals(2,clock.day.day)
        clock.seek("自动")
        clock.tick(0f,"自动")
        assertEquals(r,clock.event)
        clock.tick(161f,"自动")
        assertEquals(2,clock.day.day)
        assertEquals(1,clock.day.previous)
    }
    @Test fun friendshipAndResume(){
        val c=LakeClock()
        c.tick(179f,"自动");c.tick(140f,"自动")
        assertEquals(1,c.event.tea)
        val live=c.event
        c.seek("灯火");c.seek("晨雾",true);c.seek("灯火");c.tick(15f,"灯火")
        assertEquals(0,c.event.tea)
        val copy=LakeClock()
        assertEquals("灯火" to 4,copy.restore(c.snapshot("灯火",4)))
        assertEquals(c.event,copy.event)
        assertNull(copy.restore("L1|0|bad|0|-1|0|"))
        copy.seek("自动");copy.tick(0f,"自动")
        assertEquals(live,copy.event)
        assertEquals(2,copy.day.day)
        var d=LakeDay()
        repeat(5){d=d.tomorrow()}
        assertTrue(d.at(0).early.sum()>0)
    }
    @Test fun noNegativeStock(){
        var day=LakeDay()
        repeat(16){
            for(s in 0..179){
                val r=day.at(s)
                val delivered=if(s>=day.delivery)8 else r.early.sum()
                assertEquals(day.opening.sum()+delivered,r.stock.sum()+r.sold.sum())
                assertTrue(r.stock.all{it>=0})
                assertTrue(r.purse.all{it>=0})
            }
            day=day.tomorrow()
        }
    }
}
