import {buyers,items,seconds} from './orders.js'

export function orderView(getTown,save){
 const modal=document.getElementById('contracts')
 const entry=document.getElementById('orderBook')
 let selected=0
 function render(){
   const f=getTown(),d=f.river.deal,now=seconds(f)
   const j=f.river.journey,bonus=(f.river.works.branch[0]===1?4:0)+(j.plan===1&&j.active(f.day)&&j.paidDay!==f.day?5:0)
   const signed=d.item>=0,available=!signed&&now<95
   const i=signed?d.item:selected,deadline=i?132:114
   const q=signed?d:d.quote(f,i),hr=d.fast?(i?11:7):(i?23:15)
   const cost=d.paid||(d.buy&&(available||d.loading)?q.cost:0)
   const offer=(available||d.loading)&&!d.paid
   const preview=available?[0,1].map(n=>f.river.forecast(n)):d.packing?{[i]:f.river.forecast(i)}:{}
   const cards=available?[0,1].map(n=>{
     const p=d.quote(f,n),eta=preview[n].split(' · ')[0]
     return '<button class="choice" data-i="'+n+'" aria-pressed="'+(n===i)+'"><b>'+buyers[n]+'</b>'+items[n]+' '+p.qty+' 份 · 货款 '+p.gross+' 文<small class="'+(eta==='来得及'?'':'late')+'">'+eta+' · 限时 '+Math.ceil((n?132:114)-now)+' 秒</small></button>'
   }).join(''):''
   const toggle=(id,on,t)=>'<button id="'+id+'" aria-pressed="'+on+'">'+t+'</button>'
   const planning=available||d.packing
   const state=d.result||(!signed&&!available?'今日商帖已收，明早再来。':!d.packing?'船已离岸，约 '+Math.ceil(d.arrive-now)+' 秒后到 · '+(d.arrive>d.due?'会迟到':'来得及'):d.loading?'还缺 '+(d.qty-d.held)+' 份':'货已齐，等船来')
   const food=d.reserve?'先留够晚饭，余下装船。':'先装货，再备晚饭。'
   const ship=d.fast?'快船货齐就走。':'搭南埠回船。'
   const details=available||d.open?'<p>货款 '+q.gross+' 文 − 船钱 '+d.fee+' 文'+(cost?' − '+(d.paid?'已付':'若代买')+cost+' 文':'')+(bonus?' + 准时添赏 '+bonus+' 文':'')+'</p><p>准时收 '+(q.gross-d.fee-cost+bonus)+' 文 · 迟到收 '+(Math.max(0,Math.floor(q.gross/2)-d.fee)-cost)+' 文</p><small>船程 '+hr+' 秒。'+(planning?'再过 '+Math.ceil(136-now)+' 秒还没发船，货就留下吃饭。':'')+'</small>':''
   modal.innerHTML='<div class="row"><h2>河湾商帖</h2><button id="closeOrder">合上</button></div>'+
     (available?'<small>每天只接一单 · 选一封看看　还有 '+Math.ceil(95-now)+' 秒收帖</small><div class="row pair">'+cards+'</div>':(signed?'<b>'+d.buyer+'　'+d.goods+' '+d.qty+' 份</b>':'')+'<p>'+state+'</p>')+
     (planning?'<div class="receipt"><b>这单怎么送</b><small>点一下切换 · 发船前可改</small><div class="row pair">'+
     toggle('foodPolicy',d.reserve,d.reserve?'先顾街坊 ⇄':'先赶订单 ⇄')+toggle('freight',d.fast,d.fast?'快船 4文 ⇄':'顺船 1文 ⇄')+
     (offer?toggle('supply',d.buy,(d.buy?'✓ ':'')+'代买 '+q.cost+'文'):'')+'</div><p>'+food+ship+'</p>'+
     (offer?'<small>'+(d.buy?'缺货时船夫代买一份，误船不退款。':'可请船夫在缺货时补买一份。')+'</small>':'')+'</div>'+
     '<p class="forecast '+(!preview[i].startsWith('来得及')||!preview[i].includes('4 人吃饭')?'risk':'')+'"><small>照眼下进度，若你不再搭手</small>'+preview[i]+'</p>':'')+
     '<details><summary>细看账目 · 第 '+f.day+' 日</summary>'+details+
     '<p>晚饭 '+f.meals+' 份 · 豆 '+f.beans+' 担 · 公账 '+f.till+' 文'+(f.river.works.ready(2)?'<br>临河仓 · 热浆 '+f.river.works.stock[0]+' 份 · 豆腐 '+f.river.works.stock[1]+' 份':'')+'</p>'+
     (available?'<small>'+(q.busy?'赶集多订一份，单价多一文。':'')+(q.supply?'在做的货多，客商压了价。':'')+(d.pressure[i]>0?'上回缺货，这回肯多付。':d.pressure[i]<0?'上回货足，这回出价低。':'')+'</small>':'')+
     (d.last&&!d.result?'<p>'+d.last+'</p>':'')+'<small>历次订单实收 '+d.earnings+' 文</small></details>'+
     (available?'<button id="signOrder">接下'+items[i]+'单 · 签定价钱</button>':'')+'<small>看帖时，河湾的时辰暂歇</small>'
   modal.querySelectorAll('[data-i]').forEach(el=>el.onclick=()=>{selected=+el.dataset.i;render()})
   const cmd=(id,action)=>{const b=document.getElementById(id);if(b)b.onclick=()=>{d.act(f,action);save();render();if(id==='signOrder')modal.close()}}
   cmd('signOrder',i?'腐单':'浆单')
   cmd('foodPolicy','留饭')
   cmd('freight','改船')
   cmd('supply','托买')
   document.getElementById('closeOrder').onclick=()=>modal.close()
 }
 entry.onclick=()=>{selected=0;save();render();modal.showModal()}
 return modal
}
