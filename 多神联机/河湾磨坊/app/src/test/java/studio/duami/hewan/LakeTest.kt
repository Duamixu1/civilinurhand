package studio.duami.hewan

import org.junit.Test
import org.junit.Assert.*

class LakeTest{
    private val lake=Lake()
    private fun sample(x:Float,pinch:Boolean,t:Long)=lake.drag(listOf(
        Finger(0,P(x,5f,34f),P(x,5f,34f),false,pinch)),t)

    @Test fun names(){
        stops.forEachIndexed{i,p->assertEquals(i,hearStop("去"+p.name))}
        assertEquals(3,hearStop("带我去豆腐摊"))
        assertEquals(1,hearStop("一起推磨"))
        assertEquals(-1,hearStop("西湖"))
    }
    @Test fun pinch(){
        assertEquals(-1,sample(23f,true,100))
        assertEquals(3,sample(24f,false,300))
        assertEquals(0f,lake.x,.001f)
        sample(23f,true,400)
        lake.drag(emptyList(),411)
        assertEquals(-1,sample(23f,false,455))
    }
    @Test fun pan(){
        sample(23f,true,100)
        sample(30f,true,130)
        sample(23f,true,150)
        assertEquals(7f,lake.x,.001f)
        assertEquals(-1,sample(23f,false,180))
        lake.center()
        assertEquals(0f,lake.x,.001f)
    }

    @Test fun trackingLossRequiresRelease(){
        sample(19f,true,10)
        sample(23f,true,60)
        lake.drag(emptyList(),90)
        sample(23f,true,100)
        assertEquals(-1,sample(23f,false,170))
        sample(23f,true,200)
        assertEquals(3,sample(23f,false,300))
    }

    @Test fun heldPinchDoesNotEnterAfterRecenterOrTimeout(){
        sample(23f,true,0)
        lake.center()
        sample(23f,true,120)
        assertEquals(-1,sample(23f,false,260))
        sample(23f,true,400)
        assertEquals(-1,sample(23f,false,1100))
    }

    @Test fun bothHandsAndMenuPinchesAreIgnored(){
        val first=Finger(0,P(23f,5f,34f),P(0f,0f,0f),false,true)
        lake.suspendInput(listOf(first))
        sample(23f,true,10)
        assertEquals(-1,sample(23f,false,50))
        sample(23f,true,60)
        lake.drag(listOf(first,first.copy(id=1)),80)
        assertEquals(-1,sample(23f,false,100))
    }
}
