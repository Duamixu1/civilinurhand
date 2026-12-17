package studio.duami.hewan
import org.json.JSONObject
import org.junit.Assert.*
import org.junit.Test

class WorksTest{
    private fun town(vararg sites:Int):River{
        var r=River()
        r.f.till+=100
        for(i in sites){
            repeat(3){
                assertTrue(r.works.build(r,i))
                r=River.read(r.encode())
            }
            assertFalse(r.works.build(r,i))
        }
        return r
    }
    @Test fun firstLoadAndFirstCupOnly(){
        val r=town(0,1)
        r.tick(5f)
        assertTrue(r.works.story(r,0).contains("第一担"))
        r.tick(7f)
        assertTrue(r.works.story(r,0).contains("送到"))
        r.tick(1f)
        assertTrue(r.works.story(r,1).contains("头一碗"))
        r.tick(25f)
        assertEquals("",r.works.story(r,0))
        assertEquals("",r.works.story(r,1))
    }
    @Test fun supperSkipsInvitedDiner(){
        val r=town(2)
        r.tick(140f)
        r.f.guest=r.f.people[1]
        r.f.meals=1;r.works.stock.fill(1)
        r.tick(1f)
        assertArrayEquals(intArrayOf(0,0,1,-1),r.works.supperDays)
        assertTrue(r.works.story(r,2).contains("石头"))
        val saved=River.read(r.encode())
        saved.tick(10f)
        assertTrue(saved.works.story(saved,2).contains("桂婆"))
        saved.tick(30f)
        assertTrue(saved.works.story(saved,2).contains("昨晚"))
        assertEquals(2,saved.works.usage[3])
    }
    @Test fun needsReleaseBeforeBuilding(){
        val press=SitePress()
        assertFalse(press.sample(0,true,true))
        press.sample(10,true,false);press.sample(120,true,false)
        assertTrue(press.sample(140,true,true))
        assertFalse(press.sample(660,true,true))
        press.sample(800,true,false);press.sample(910,true,false)
        press.sample(950,false,false)
        assertFalse(press.sample(970,true,true))
        press.sample(990,true,false);press.sample(1100,true,false)
        assertTrue(press.sample(1120,true,true))
    }
    @Test fun partialWorksAndLegacy(){
        val raw=JSONObject(River().encode())
        raw.remove("building");raw.remove("stored");raw.remove("granary")
        val r=River.read(raw.toString())
        assertTrue(r.works.build(r,1))
        assertFalse(r.works.build(r,0))
        assertEquals(38,r.f.till)
        r.tick(14f)
        assertEquals(0,r.g.cups)
        val m=town(1)
        m.tick(14f)
        assertEquals(1,m.g.cups)
    }
    @Test fun onTimeByOrdinaryBoat(){
        val built=town(0,1)
        assertEquals(112,built.f.till)
        built.g.remove()
        assertTrue(built.g.bridge)
        for(r in listOf(town(),built)){
            r.deal.act(r.f,"腐单")
            r.tick(179f)
            assertEquals(if(r===built)20 else 9,r.deal.net)
            assertEquals(if(r===built)7 else 3,r.g.delivered)
            if(r===built){
                val saved=JSONObject(r.encode())
                assertArrayEquals(intArrayOf(7,r.used,0,0),River.read(saved.toString()).works.usage)
                saved.remove("worksUsage")
                assertArrayEquals(IntArray(4),River.read(saved.toString()).works.usage)
            }
        }
    }
    @Test fun fullWarehouseAndDinner(){
        val a=town(2)
        a.tick(360.125f)
        val r=River.read(a.encode())
        assertEquals(2,r.works.stock.sum())
        assertFalse(r.works.store(0))
        val i=if(r.works.stock[1]>0)1 else 0
        val n=r.works.stock[i]
        r.deal.act(r.f,if(i==0)"浆单" else "腐单")
        r.tick(.125f)
        assertEquals(n,r.works.usage[2])
        assertEquals(n,r.deal.held)
        assertEquals(0,r.works.stock[i])
        val w=town(2)
        w.works.stocking=false
        assertFalse(w.works.store(0))
        w.works.stocking=true
        assertTrue(w.works.store(0))
        w.works.feed(w.f)
        assertEquals(1,w.works.usage[3])
        assertEquals(4,w.f.meals)
        assertEquals(0,w.works.stock.sum())
    }
}
