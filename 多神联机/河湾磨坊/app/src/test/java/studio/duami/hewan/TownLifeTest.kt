package studio.duami.hewan

import org.junit.Assert.*
import org.junit.Test
import org.json.JSONObject

class TownLifeTest {
    private fun panel()=TownPanel(org.json.JSONArray(java.io.File("src/main/assets/townLives.json").readText()))

    @Test fun directoryAndDeferredReply(){
        val r=River()
        val ui=panel()
        for(k in listOf("街坊","花名册","拜访陆七","说说话"))ui.act(r,k)
        assertEquals(7,ui.who)
        val prompt=ui.words
        ui.act(r,"回小传")
        assertEquals(0,r.townLife.talked[7])
        ui.act(r,"说说话")
        assertEquals(prompt,ui.words)
        ui.act(r,"答1")
        ui.act(r,"答0")
        assertEquals(1,r.townLife.topic[7])
        ui.act(r,"回河湾")
        assertEquals("",ui.page)
    }

    @Test fun leaveOfferingUnread(){
        val r=River()
        val ui=panel()
        r.townLife.pending=2
        for(k in listOf("街坊","回河湾","街坊"))ui.act(r,k)
        assertEquals("上供",ui.page)
        ui.act(r,"收下心意")
        assertEquals(-1,r.townLife.pending)
        assertEquals("居民",ui.page)
    }

    @Test fun returnGiftAndResume(){
        val r=River()
        val a=r.townLife
        a.add(r,2)
        assertTrue(r.shrine.place(2,25))
        assertFalse(a.give(r,2,2,6))
        a.add(r,2)
        assertTrue(a.give(r,2,2,6))
        assertFalse(a.give(r,2,2,6))
        assertTrue(a.reply(1,2,3))
        assertFalse(a.reply(1,2,3))
        val saved=River.read(r.encode())
        assertEquals(9,saved.townLife.bond[2])
        assertEquals(25,saved.shrine.cells[2])
        assertEquals(0,saved.shrine.count(2))
        saved.tick(181f)
        assertTrue(saved.townLife.reply(2,2,3))
        saved.townLife.help(saved,3)
        val b=River.read(saved.encode())
        assertEquals(3,b.townLife.pending)
        assertEquals(1,b.shrine.count(6))
        val old=JSONObject(r.encode())
        old.remove("townLife")
        assertEquals(0,River.read(old.toString()).townLife.bond[2])
    }
    @Test fun fairAndFarewell(){
        val r=River()
        r.townLife.week=500
        r.tick(1261f)
        val t=River.read(r.encode()).townLife
        assertEquals(1,t.lastRank)
        assertTrue(t.invite!=t.second)
        assertTrue(t.welcome(t.invite))
        assertFalse(t.welcome(t.second))
        val b=River()
        b.townLife.rivals.fill(1000)
        b.tick(1261f)
        val d=b.townLife
        assertEquals(8,d.lastRank)
        assertTrue(d.leaving>=0)
        d.remaining=3
        d.raise(d.leaving,10)
        assertEquals(-1,d.leaving)
    }
}
