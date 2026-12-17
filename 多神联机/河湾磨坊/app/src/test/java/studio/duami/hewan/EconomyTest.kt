package studio.duami.hewan

import org.junit.Assert.*
import org.junit.Test

class EconomyTest {
    @Test fun previewsNeverSpend(){
        for(i in 0..1){
            val r=River()
            val s=r.shops;val f=r.f;val w=r.works
            s.stage[i]=if(i==0)3 else 5
            fun checkLabel(text:String){
                val before=r.encode()
                assertEquals(text,s.action(f,i))
                assertEquals(before,r.encode())
            }
            f.meals=0
            checkLabel("留给街坊吃")
            r.deal.act(f,if(i==0)"浆单" else "腐单")
            checkLabel(if(i==0)"装进桃娘的货篮" else "装进茶馆的货篮")
            r.deal.reserve=true;checkLabel("留给街坊吃")
            f.meals=5;r.deal.held=r.deal.qty;w.stages[2]=3
            checkLabel("存进临河仓")
            w.stocking=false
            checkLabel(if(i==0)"东街现卖 · 2文" else "东街现卖 · 3文")
            w.retail=3;checkLabel("卖尾货 · 1文")
            w.branch[2]=1;checkLabel("卖尾货 · 2文")
            val cash=f.till
            assertTrue(s.act(r,i));assertEquals(cash+2,f.till);assertEquals(4,w.retail)
        }
    }
    @Test fun previousThreeDaysOnly(){
        val r=River()
        for(day in 1..4){r.works.recent[0]=day;r.works.dawn(day+1)}
        r.works.recent[0]=100
        assertTrue(River.read(r.encode()).works.estimate(0).contains("交单可多收36文"))
    }
    @Test fun thirtyTwoDays(){
        for(b in 1..2){
            var s=River()
            val days=mutableListOf<Int>()
            for(day in 1..32){
                for(i in 0..2)repeat(3){s.works.build(s,i)}
                for(i in 0..2)if(s.works.improve(s.f,i,b))days.add(day)
                s.deal.act(s.f,"浆单")
                s.tick(180f)
                s=River.read(s.encode())
            }
            assertEquals(listOf(6,10,14),days)
            assertEquals(if(b==1)listOf(100,46,43) else listOf(54,88,19),s.works.gains.toList())
            assertEquals(if(b==1)739 else 462,s.f.till)
            assertEquals(if(b==1)35 else 69,s.f.people.sumOf{it.cash})
        }
    }
    @Test fun retrofit(){
        val r=River()
        val w=r.works
        repeat(3){w.build(r,0)}
        w.timber=6
        assertFalse(w.improve(r.f,0,1))
        r.sale(200)
        val before=r.f.till
        assertTrue(w.improve(r.f,0,1))
        assertEquals(before-60,r.f.till)
        val s=River.read(r.encode())
        assertFalse(s.works.improve(s.f,0,2))
        assertEquals(3,s.works.timber)
        assertEquals(4,s.works.arrival())
        s.tick(720f)
        assertFalse(s.works.improve(s.f,0,1))
        assertTrue(s.works.improve(s.f,0,2))
        assertEquals(0,s.works.arrival())
        assertEquals(listOf(2,3,2,1),listOf(0,1,0,1).map{w.price(it)})
        w.branch[1]=1;w.branch[2]=1;w.dawn(2)
        assertEquals(listOf(4,3,4,2),listOf(0,1,0,1).map{w.price(it)})
        w.branch[2]=2;r.f.meals=0;w.feed(r.f)
        assertEquals(2,r.f.meals)
    }
    @Test fun onePay(){
        val r=River()
        r.journey.trade=4;r.tick(94f)
        val s=River.read(r.encode())
        val before=s.journey.shifts.sum()
        s.journey.hire(s.f);s.journey.pay(s.f)
        assertEquals(1,before)
        assertEquals(before,s.journey.shifts.sum())
    }
    @Test fun fuelAndShift(){
        var r=River()
        repeat(600){r.shops.act(r,1)}
        assertEquals(78,r.f.till)
        assertEquals(1,r.shops.made[1])
        r=River.read(r.encode())
        assertFalse(r.shops.act(r,1))
        r.tick(12f)
        repeat(6){assertTrue(r.shops.act(r,1))}
        repeat(4){assertTrue(r.shops.act(r,0))}
        r.tick(14f);assertFalse(r.shops.act(r,1))
        r.tick(154f);assertTrue(r.shops.act(r,1))
        r=River();r.journey.trade=4;r.tick(70f)
        val id=r.journey.hands[0]-1
        assertTrue(id>=0)
        assertNotEquals(id,r.shops.helper(r)?.id)
        r.shops.counter[1]=1
        r.shops.trade(r,1,true,false)
        assertFalse(r.f.people[id].history.any{it.contains("南埠")})
    }
}
