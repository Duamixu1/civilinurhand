package studio.duami.hewan

import kotlin.math.*
import org.junit.Assert.*
import org.junit.Test

class FolioTest {
    @Test fun touchTracksPoseAndNeedsRelease(){
        for(sim in listOf(false,true)){
            val book=Folio(sim)
            fun hit(x:Float,y:Float):String?{
                val tip=P(book.x+x*book.scale,book.y+y*book.scale*cos(book.pitch),book.z+y*book.scale*sin(book.pitch))
                return book.sample(listOf(book.local(tip)),book.progress==1f)
            }
            book.sample(emptyList(),false)
            assertEquals("开册",hit(.25f,0f))
            book.tick(true,1f)
            assertNull(hit(.25f,0f))
            for(i in 0..7){
                book.sample(emptyList(),true)
                assertEquals("点名"+i,hit(if(i<4)-.17f else .17f,.075f-.05f*(i%4)))
            }
            book.sample(emptyList(),true)
            assertEquals("回河湾",hit(.26f,-.128f))
            book.tick(false,1f)
            assertEquals(0f,book.progress,0f)
        }
    }
    @Test fun visitorsStopBeforeBowing(){
        for(i in 0..13){
            val end=approach(1.65f,i)
            assertTrue(approach(.4f,i).z<end.z)
            assertEquals(0f,end.step,.0001f)
            assertTrue(approach(1.91f,i).bow>.1f)
            assertEquals(end.z,approach(3f,i).z,.0001f)
        }
    }
}
