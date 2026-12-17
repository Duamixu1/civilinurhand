package studio.duami.hewan

import org.junit.Assert.*
import org.junit.Test
import org.json.JSONObject

class ShopsTest {
    private fun make(r:River,i:Int){repeat(if(i==0)3 else 5){assertTrue(r.shops.act(r,i))}}
    @Test fun oldSaveHotPotBoatAndSale(){
        val old=JSONObject(River().encode())
        old.remove("shops")
        var r=River.read(old.toString())
        assertFalse(r.shops.act(r,1,true))
        make(r,1)
        assertEquals(78,r.f.till)
        r=River.read(r.encode())
        assertTrue(r.shops.act(r,1,true))
        make(r,0);assertTrue(r.shops.act(r,0,true))
        r.tick(10f);assertArrayEquals(intArrayOf(1,1),r.shops.dock)
        r.tick(10f);assertArrayEquals(intArrayOf(1,1),r.shops.counter)
        assertEquals(0,r.shops.sold.sum())
        r=River.read(r.encode())
        r.tick(25f);assertEquals(1,r.shops.level)
        r.tick(60f);assertArrayEquals(intArrayOf(1,1),r.shops.sold)
    }
    @Test fun localOrdersMealsAndBudget(){
        val r=River()
        assertTrue(r.deal.act(r.f,"腐单"))
        make(r,1);r.shops.act(r,1)
        assertEquals(1,r.deal.held)
        assertEquals(3,r.f.meals)
        val b=River()
        b.f.beans=2
        make(b,0);b.shops.act(b,0)
        assertEquals(1,b.f.beans);assertEquals(80,b.f.till);assertEquals(4,b.f.meals)
        b.f.till=1;assertFalse(b.shops.act(b,1))
        assertEquals(0,b.shops.stage[1])
    }
    @Test fun fullDockAndAutomaticTrading(){
        val a=River()
        a.shops.dock[1]=2
        make(a,1);assertFalse(a.shops.act(a,1,true))
        assertTrue(a.shops.ready(1))
        var r=River()
        r.shops.auto=true
        repeat(6){r.tick(180f);r=River.read(r.encode())}
        assertEquals(2,r.shops.level);assertEquals(6,r.shops.price(0))
    }
}
