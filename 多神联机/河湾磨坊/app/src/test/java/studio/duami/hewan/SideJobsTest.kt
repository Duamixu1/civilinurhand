package studio.duami.hewan
import org.json.JSONObject
import org.junit.Assert.*
import org.junit.Test

class SideJobsTest{
    @Test fun parcelAndSewingSurviveReload(){
        val r=River()
        r.tick(113f)
        assertEquals(1,r.neighbors.cook)
        assertEquals(0,r.neighbors.carried)
        val s=River.read(r.encode())
        s.tick(12f)
        assertEquals(1,s.neighbors.carried)
        assertEquals(2,s.neighbors.cloth)
        assertEquals(1,s.f.village!!.favors[6])
        s.tick(55f)
        assertEquals(20,s.f.people[1].cost)
        val old=JSONObject(s.encode())
        old.remove("neighbors")
        old.getJSONObject("p1").put("goal","添丝线")
        assertEquals("置织机",River.read(old.toString()).f.people[1].goal)
        s.tick(141f)
        assertEquals(2,s.neighbors.guest)
        assertTrue(s.f.people[2].history.first().contains("桂婆请饭"))
        assertTrue(s.f.people[3].history.any{it.contains("请石头吃饭-3")})
        s.tick(39f+180f*5)
        assertEquals(7,s.neighbors.loomDay)
        assertEquals("添丝线",s.f.people[1].goal)
        s.tick(180f)
        assertEquals(1,s.neighbors.voyages)
        assertTrue(s.f.people[0].history.any{it.contains("捎布过河")})
    }
    @Test fun sixtyDaysWithNightlyReloads(){
        val expected=listOf(
            listOf(7,296,39,15,22,1004,13,13,5,2),
            listOf(5,199,25,25,29,885,14,22,1,4),
            listOf(7,333,44,11,16,1042,23,4,1,2))
        for(mode in 0..2){
            var r=River()
            if(mode==1)r.f.toggle()
            repeat(60){day->
                if(mode==2)r.deal.act(r.f,if(day%2==1)"浆单" else "腐单")
                r.tick(180f)
                r=River.read(r.encode())
                assertTrue(r.f.people.all{it.cash>=0&&it.debt>=0})
            }
            val n=r.neighbors
            assertEquals(expected[mode],listOf(n.loomDay,n.cloth,n.voyages,n.carried,n.treats,r.f.till)+r.f.people.map{it.cash})
        }
    }
    @Test fun noDoubleInvitation(){
        val r=River()
        val f=r.f
        f.people[3].cash=5
        r.neighbors.invite(f)
        assertEquals(-1,r.neighbors.guest)
        f.people[3].cash=20
        f.meals=0
        r.neighbors.invite(f)
        assertEquals(-1,r.neighbors.guest)
        f.meals=3;f.guest=f.people[2]
        r.neighbors.invite(f)
        assertEquals(-1,r.neighbors.guest)
    }
}
