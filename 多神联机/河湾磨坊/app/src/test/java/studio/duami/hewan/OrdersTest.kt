package studio.duami.hewan

import org.junit.Assert.*
import org.junit.Test
import org.json.JSONObject

class OrdersTest {
    @Test fun choices(){
        val expected=listOf(9,4,6,6,9,0,17,0,6,6,3,3,16,5,13,13)
        for(j in expected.indices){
            var r=River()
            if(j and 8!=0)r.deal.act(r.f,"托买")
            if(j and 2!=0)r.deal.act(r.f,"改船")
            if(j and 1!=0)r.deal.act(r.f,"留饭")
            val i=if(j and 4!=0)1 else 0
            val estimate=River.forecast(r.encode(),i)
            val cmd=if(i==1)"腐单" else "浆单"
            assertTrue(r.deal.act(r.f,cmd))
            assertFalse(r.deal.act(r.f,cmd))
            var sailing=false
            repeat(173){s->
                r.tick(1f)
                val d=r.deal
                if(d.open&&!d.packing){
                    sailing=true
                    assertEquals(-d.paid,d.earnings)
                    assertFalse(d.act(r.f,"改船"))
                }
                if(s%7==0||d.depart>=s)r=River.read(r.encode())
            }
            assertEquals(expected[j]>0,sailing)
            assertEquals(expected[j],r.deal.net)
            assertEquals(expected[j],r.deal.earnings)
            assertTrue(estimate.contains("收 "+expected[j]+" 文 · "+r.f.served+" 人吃饭"))
            r.tick(7f)
            assertEquals(-1,r.deal.item)
            assertEquals(if(sailing)-1 else 1,r.deal.pressure[i])
        }
    }
    @Test fun oldSaveAndDeadline(){
        val r=River()
        r.tick(95f)
        assertFalse(r.deal.act(r.f,"浆单"))
        val old=JSONObject(r.encode())
        old.remove("order");old.remove("supplier");old.remove("pressure")
        val copy=River.read(old.toString())
        assertEquals(-1,copy.deal.item)
        assertEquals(r.f.till,copy.f.till)
    }
}
