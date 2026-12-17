// Platform boundary. Never feed profiler time back into simulation.
export function profile(canvas: HTMLCanvasElement) {
 const enabled=new URLSearchParams(location.search).has('stats')
 const hud=document.createElement('output')
 if(enabled){
   hud.style.cssText='position:fixed;bottom:1px;left:1px;z-index:999;background:#143c34;color:white;font:14px monospace;pointer-events:none'
   document.body.append(hud)
 }
 let since=performance.now(),frames=0
 return (now:number,calls:number,scene:string)=>{
   if(!frames&&!canvas.dataset.firstFrame)canvas.dataset.firstFrame=String(Math.round(now))
   if(!enabled)return
   frames++
   if(now-since>=1000){
     hud.textContent=scene+' · '+Math.round(frames*1000/(now-since))+' fps · '+calls+' draws'
     since=now;frames=0
   }
 }
}
