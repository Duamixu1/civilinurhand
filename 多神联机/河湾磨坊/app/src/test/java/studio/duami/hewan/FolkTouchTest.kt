package studio.duami.hewan

import org.junit.Assert.*
import org.junit.Test

class FolkTouchTest {
    private val poses=List(4){FolkPose(it)}
    private val touch=FolkTouch()
    private fun point(t:Long,id:Int=0,y:Float=3f,pinch:Boolean=false,scale:Float=.0115f,x:Float=poses[id].x):Int?{
        val v=P(x,y,poses[id].z)
        return touch.sample(listOf(Finger(id%2,v,v,false,pinch)),poses,scale,t)
    }
    @Test fun bothHandsAndScales(){
        for(id in 0..3){
            val t=1000L*(id+1)
            val s=if(id<2).0115f else .024f
            assertNull(point(t,id,8f,scale=s))
            assertNull(point(t+40,id,scale=s))
            assertEquals(id,point(t+80,id,scale=s))
            assertNull(point(t+580,id,scale=s))
            assertNull(point(t+650,id,scale=s))
        }
    }
    @Test fun passingNeighborAndPinchDoNotTrigger(){
        val x=5f
        point(100,x=x)
        poses[0].x=x
        assertNull(point(150,x=x))
        assertNull(point(210,x=x))
        point(260,y=9f)
        assertNull(point(300,pinch=true))
        assertNull(point(350))
        assertNull(point(400))
    }
    @Test fun menuSwitchLossAndBriefBrush(){
        point(100,y=9f)
        point(140)
        touch.suspend(150)
        assertNull(point(190))
        assertNull(point(600))
        point(640,y=9f)
        assertNull(point(900))
        assertNull(point(950))
        point(1000,y=8f)
        assertNull(point(1050))
        assertNull(point(1066))
        assertNull(point(1082,y=8f))
    }
}
