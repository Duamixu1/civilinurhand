package studio.duami.hewan

import java.security.MessageDigest
import org.junit.Assert.*
import org.junit.Test

class HouseholdsTest {
    @Test fun reserveSupperOnceAndRememberThePurchase(){
        val f=Households()
        f.advance(50.0)
        val before=f.people.map{f.wish(it)}
        assertEquals(listOf("修船还差 2 文","买织梭的钱齐了","买草鞋还差 7 文","置药炉还差 4 文"),before)
        assertTrue(f.tale(f.people[2]).contains("再穿一天"))
        f.advance(7.0)
        assertEquals(before,f.people.map{f.wish(it)})
        f.advance(3.0)
        assertEquals("买织梭 · 如愿了",f.wish(f.people[1]))
    }

    @Test fun earningsOnlyOnDeliveryAndContractLocks(){
        val t=Households()
        t.advance(4.0)
        assertEquals(listOf(2,1,0,-1),t.people.map{it.job})
        t.toggle()
        t.advance(9.99)
        assertEquals(listOf(22,14,3,8),t.people.map{it.cash})
        t.advance(.01);assertEquals(30,t.people[0].cash)
        t.advance(2.0);assertEquals(19,t.people[1].cash)
        t.advance(16.0);assertEquals(9,t.prices[1])
        t.advance(4.0);assertNotEquals(1,t.orders[1]?.id)
    }
    @Test fun speedAndFrameRate(){
        for(fps in listOf(15,30,60,90))for(rate in listOf(1,2,4,8)){
            val t=Households()
            val poses=List(4){FolkPose(it)}
            repeat(fps*32/rate){
                t.advance(rate.toDouble()/fps)
                for(p in t.people){
                    val b=poses[p.id]
                    b.update(p.job,t.time.toFloat())
                    assertTrue((b.x+b.y+b.z+b.yaw).isFinite())
                }
            }
            assertEquals(2,t.day)
            assertEquals(listOf(26,15,6,5),t.people.map{it.cash})
        }
    }
    @Test fun dailyLedgersMatchWeb(){
        // SHA-256 of every day's jobs, wallets, credit, goals, stock and till in folk-check.mjs
        val expected=listOf(
            "a176a2fa76e04f0e1074a1ad2cc2c33564358ac8667b1fff9a5ddf80e3eab555",
            "7f179d1cd349550954278efd1d9b8c7cf57c6fbc8eb5282057ff51e71204ec51",
            "f4acc8e6518477fea016fbb3288990d09dcb2a60970525b3d62b665cba97d5aa")
        for(mode in 0..2){
            val t=Households()
            val digest=MessageDigest.getInstance("SHA-256")
            if(mode==1)t.toggle()
            repeat(10000){n->
                if(mode==2&&n%7==0)t.toggle()
                t.advance(28.0)
                assertEquals(127,t.till+t.people.sumOf{it.cash})
                assertEquals(4,t.served)
                val summary=mutableListOf(t.day,t.till,t.beans,t.meals)
                for(p in t.people){
                    assertTrue(p.miss<=2&&p.cash>=0&&p.debt>=0)
                    if(p.paid)assertSame(p,t.orders[p.job])
                    summary.addAll(listOf(p.job,p.cash,p.debt,p.got))
                }
                digest.update((summary.joinToString(",")+"\n").toByteArray())
                t.advance(4.0)
            }
            assertEquals(expected[mode],digest.digest().joinToString(""){"%02x".format(it)})
        }
    }
}
