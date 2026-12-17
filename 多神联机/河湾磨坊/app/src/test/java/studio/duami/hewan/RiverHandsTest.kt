package studio.duami.hewan

import org.junit.Assert.*
import org.junit.Test

class RiverHandsTest {
    @Test fun liveHandRoute(){
        val f=Households()
        val input=RiverHands()
        var clock=1000L
        fun hand(x:Float,y:Float,z:Float,pinch:Boolean=false){
            val v=P(x,y,z)
            clock+=50
            input.sample(f,listOf(Finger(0,v,v,!pinch,pinch)),clock)
            f.advance(.05)
        }
        repeat(11){hand(0f,0f,10f)}
        assertEquals(1f,f.help[0])
        assertFalse(f.assist(0))
        f.advance(8.1-f.time)
        repeat(12){hand(if(it%2==0)18f else 19f,2f,-1f,true)}
        assertEquals("桂婆",f.guest?.name)
        f.advance(10.2-f.time)
        repeat(10){hand(4f,it*.45f,36f)}
        assertEquals(1f,f.help[2])
        f.advance(28-f.time)
        assertEquals(listOf(26,15,8,8),f.people.map{it.cash})
        assertEquals(127,f.till+f.people.sumOf{it.cash})
        assertEquals(5,f.meals)
        assertEquals(4,f.served)
        f.advance(4.0)
        assertEquals(0,f.prices[2])
        assertTrue(f.notice.contains("歇招"))
        assertTrue(f.help.all{it==0f})
        f.advance(10.0)
        assertFalse(f.assist(2))
    }
    @Test fun noLateOrDuplicatedHelp(){
        val f=Households()
        assertFalse(f.assist(2))
        f.advance(6.5)
        assertFalse(f.assist(0))
        assertFalse(f.assist(1))
        f.advance(7.5)
        assertFalse(f.assist(2))
        assertTrue(f.assist(1))
        assertFalse(f.assist(1))
        f.advance(14.0)
        assertEquals(1,f.people[3].history.count{it.contains("磨坊请饭")})
    }
}
