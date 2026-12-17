package studio.duami.hewan

import org.junit.Assert.*
import org.junit.Test

class RateSignTest {
    private val f=Households()
    private val sign=RateSign()
    private var now=1000L
    private fun sample(dx:Float,pinch:Boolean,id:Int=0){
        val point=P(RateSign.X+dx,RateSign.Y,RateSign.Z)
        now+=20
        sign.sample(listOf(Finger(id,point,point,false,pinch)),now){f.toggle()}
    }
    @Test fun oneGripOneTurn(){
        sample(0f,false);sample(0f,true);sample(1f,true)
        assertFalse(f.rush)
        sample(2f,true);sample(0f,true);sample(-2f,true)
        assertEquals(9,f.prices[1])
        assertEquals(1,f.notes.size)
        sample(0f,false);sample(0f,true);sample(-2f,true)
        assertEquals(5,f.prices[1])
    }
    @Test fun cannotEnterPinchedOrJumpHands(){
        sample(0f,true);sample(2f,true)
        sample(0f,false);sample(0f,true);sample(2f,true,1)
        sample(0f,false);sample(0f,true);now+=200;sample(2f,true)
        assertFalse(f.rush)
    }
    @Test fun contractAndPayday(){
        f.advance(5.0)
        sample(0f,false);sample(0f,true);sample(2f,true)
        assertEquals(5,f.prices[1])
        assertTrue(f.notice.contains("明早"))
        f.advance(9.0)
        assertEquals("长根",f.payee()?.name)
        f.advance(2.0)
        assertEquals("阿绫",f.payee()?.name)
        f.advance(2.0)
        assertEquals("石头",f.payee()?.name)
        f.advance(2.0)
        assertNull(f.payee())
        f.advance(12.0)
        assertEquals(9,f.prices[1])
    }
}
