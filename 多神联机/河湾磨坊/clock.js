// 现在几点。玩家版就是现实时间，改不了。
// 管理员版（admin.js）把它换成可以快进的钟，存档也另放一处，免得和玩家存档混在一起。
export const clock={now:()=>Date.now(),key:null,jumped:false,news:false,onTown:null}
