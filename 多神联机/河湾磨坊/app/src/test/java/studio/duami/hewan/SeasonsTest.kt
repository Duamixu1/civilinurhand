package studio.duami.hewan
import org.junit.Test
import org.junit.Assert.*
class SeasonsTest {
    @Test fun districts(){
        val f=Households(Village())
        routes.sortedBy{it.opens}.forEach{r->
            assertEquals(f.day,r.opens)
            f.route=routes.indexOf(r)
            f.advance(28.0)
            assertTrue(f.village!!.journal.first().contains(r.name))
            f.advance(4.0)
        }
        repeat(360){f.advance(32.0);assertTrue(f.beans>=0&&f.meals>=0&&f.till>=0)}
    }
    @Test fun growth(){
        val f=Households(Village())
        repeat(14){f.advance(32.0)}
        assertTrue((0..2).all{f.grown(it)})
        assertEquals(7,f.prices[0])
        assertTrue(f.till>=0)
    }
    @Test fun remember(){
        var raw=""
        val v=Village{raw=it};val f=Households(v)
        f.advance(9.0);f.assist(1)
        val a=f.orders[1]!!;val b=f.guest!!
        val prev=v.bond(a.id,b.id)
        f.advance(19.0)
        val g=Households(Village().read(raw))
        assertTrue(g.village!!.bond(a.id,b.id)>prev)
        assertEquals(f.people.map{it.cash},g.people.map{it.cash})
        assertEquals(2,g.day)
        assertEquals(b.id,g.lastGuest)
        assertEquals(a.id,g.lastCook)
        repeat(3){v.contest(a,b,1)}
        assertTrue(v.bond(a.id,b.id)<=prev)
    }
    @Test fun rideAndLoss(){
        val f=Households();val bs=List(4){FolkPose(it)};val l=FingerLift()
        fun step(t:Long,y:Float){val p=P(9f,y,10f);l.sample(f,bs,listOf(Finger(0,p,p,true,false)),t)}
        for(t in 1000L..1400L step 100)step(t,.5f)
        assertTrue(l.held)
        step(1500,8f);l.draw(bs,.3f);assertTrue(bs[0].y>7)
        l.sample(f,bs,emptyList(),1800);assertFalse(l.held)
        repeat(24){bs[0].update(-1,0f);l.draw(bs,.1f)}
        assertEquals(-1,l.id)
    }
    @Test fun daylight(){
        val f=Households()
        assertTrue(f.mist)
        f.advance(f.seconds(140f,1));assertTrue(f.dark)
        f.advance(f.seconds(5f,8));assertEquals(2,f.day)
        f.advance(f.seconds(30f,1));assertTrue(f.rain)
    }
    @Test fun idleAndGreeting(){
        val f=Households()
        val bs=List(4){FolkPose(it)}
        val street=Street()
        f.time=12.0
        repeat(30){bs.forEach{it.update(-1,12f)};street.walk(f,bs,.02f)}
        assertEquals(4,bs.map{it.x to it.z}.distinct().size)
        val b=bs[2];val a=Acting()
        repeat(20){street.greet(2,b,a,P(b.x,5f,b.z),.02f)}
        assertTrue(a.raise>1)
        f.time=6.0
        repeat(30){bs.forEach{it.x=12f;it.z=10f};street.walk(f,bs,.02f)}
        assertTrue(bs.first().z+2<bs.last().z)
    }
}
