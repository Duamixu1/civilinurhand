package studio.duami.hewan

import androidx.compose.foundation.text.BasicText
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.*
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.unit.sp

internal enum class TofuType(resource:Int,val size:Int){
    Brush(R.font.tofu_brush,19),
    Voice(R.font.tofu_voice,17),
    Ledger(R.font.tofu_ledger,16);
    val family=FontFamily(Font(resource))
}
private val figures=FontFamily(Font(R.font.tofu_figures))
@Composable internal fun GameText(label:String,role:TofuType=TofuType.Voice,color:Color,
    fontSize:TextUnit=role.size.sp,modifier:Modifier=Modifier){

    val copy=remember(label,fontSize){
        buildAnnotatedString {
            append(label)
            for(i in label.indices) if(label[i] in "0123456789×·‹")
                addStyle(SpanStyle(fontFamily=figures,fontSize=fontSize.value.coerceAtMost(16f).sp),i,i+1)
        }
    }
    BasicText(copy,modifier=modifier,style=TextStyle(color=color,fontFamily=role.family,
        fontSize=fontSize,lineHeight=(fontSize.value+5).sp))
}
