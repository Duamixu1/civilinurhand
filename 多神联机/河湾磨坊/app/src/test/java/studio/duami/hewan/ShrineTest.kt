package studio.duami.hewan

import org.junit.Assert.*
import org.junit.Test
import org.json.JSONObject

class ShrineTest {
    @Test fun supperAndMemory(){
        val r=River()
        r.tick(104f)
        val before=r.f.meals
        assertTrue(r.shrine.feed(r.f,2))
        assertEquals(before-1,r.f.meals)
        assertFalse(r.shrine.feed(r.f,1))
        val a=River.read(r.encode())
        a.tick(50f)
        assertTrue(a.f.people[2].history.any{it.contains("土地留饭")})
        a.tick(32f)
        assertTrue(a.shrine.chat(a.f,2))
        assertEquals(13,a.shrine.heard[2])
        assertFalse(a.shrine.chat(a.f,2))
    }
    @Test fun eachFriend(){
        for(i in 0..3){
            val r=River()
            repeat(6){
                if(it>0)r.tick(180f)
                assertTrue(r.shrine.chat(r.f,i))
                assertFalse(r.shrine.chat(r.f,i))
            }
            val a=River.read(r.encode())
            val s=a.shrine
            assertEquals(listOf(16,18,5,10)[i],s.pending)
            assertEquals(i+1,s.giver[s.pending])
            assertEquals(2,s.rank(a.f,i))
            assertEquals(r.shrine.memory(s.pending),s.memory(s.pending))
            s.waiting[s.pending]=0
            assertEquals(-1,River.read(a.encode()).shrine.pending)
        }
    }
    @Test fun prayerAndGifts(){
        val r=River()
        val f=r.f
        val s=r.shrine
        r.story.begin()
        for(j in listOf(0,2,1)){
            repeat(1000){r.play(.0625f)}
            assertEquals(j,s.request(f)?.j)
            if(j==0){
                assertTrue(s.cast(f))
                assertEquals(1,s.incense)
            }else{
                if(j==2){
                    assertFalse(s.cast(f))
                    assertFalse(f.assist(1))
                }else assertEquals(-1,f.people.first{it.name==s.request(f)?.name}.job)
                assertTrue(f.assist(j))
            }
            assertFalse(f.assist(j))
        }
        assertEquals(3,s.incense)
        assertFalse(s.place(2,3))
        assertTrue(s.place(2,25))
        s.turns[2]=1
        r.tick(90f)
        assertEquals(1,s.days[19])
        assertFalse(s.place(19,25))
        val a=River.read(r.encode()).shrine
        assertEquals(25,a.cells[2])
        assertEquals(1,a.turns[2])
        val old=JSONObject(r.encode())
        old.remove("landGod")
        assertEquals(0,River.read(old.toString()).shrine.cells[2])
    }
}
