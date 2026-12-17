package studio.duami.hewan

import kotlin.math.*

import android.media.SoundPool
import android.content.Context

internal class RiverSound(c:Context){
    private val pool=SoundPool.Builder().setMaxStreams(5).build()
    private val clips=listOf("brook","oar","rain","night","bird").map{key->
        c.assets.openFd("$key.wav").use{pool.load(it,1)}
    }
    private val streams=IntArray(5)
    private var wait=0f
    fun stop(){
        for(id in streams)if(id!=0)pool.stop(id)
        streams.fill(0)
    }
    fun close()=pool.release()
    fun mix(f:Households,dt:Float,center:Float){
        if(dt==0f||!f.sound){if(streams.any{it!=0})stop();return}
        wait-=dt
        if(wait>0)return
        wait=.16f
        fun layer(i:Int,gain:Float,x:Float=center){
            val pan=((x-center)/34).coerceIn(-.8f,.8f)
            val l=gain*min(1f,1-pan);val r=gain*min(1f,1+pan)
            if(streams[i]==0&&gain>0)streams[i]=pool.play(clips[i],l,r,1,-1,1f)
            else if(streams[i]!=0)pool.setVolume(streams[i],l,r)
        }
        layer(0,.34f,0f)
        layer(1,if(f.prices[2]>0&&f.time in 5.0..22.0).34f else 0f,5f)
        layer(2,if(f.rain).48f else 0f)
        layer(3,if(f.dark).22f else 0f,26f)
        layer(4,if(!f.rain&&f.time<8).22f else 0f,-15f)
    }
}
