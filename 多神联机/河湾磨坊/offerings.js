export const RANKS=['','常见','少见','珍品']
export const ITEMS=[
 {id:'beans',name:'一升黄豆',rank:1,tag:'food',text:'颗颗饱满，磨浆正好。'},
 {id:'sandals',name:'草鞋',rank:1,tag:'wear',text:'新打的稻草鞋，走远路不磨脚。'},
 {id:'bowl',name:'粗瓷碗',rank:1,tag:'ware',text:'碗沿有个小豁口，盛浆刚好。'},
 {id:'cattail',name:'蒲扇',rank:1,tag:'fan',text:'扇火、扇凉都使得。'},
 {id:'cake',name:'桂花糖糕',rank:1,tag:'food',text:'还温着，桂花落了一层。'},
 {id:'cage',name:'竹编虫笼',rank:1,tag:'toy',text:'里头没有虫，只有一片草叶。'},
 {id:'shoots',name:'鲜笋',rank:1,tag:'food',text:'清早从后山挖来，带着露水。'},
 {id:'silkfan',name:'团扇',rank:2,tag:'fan',text:'绢面上画着两枝桃花。'},
 {id:'rabbit',name:'兔子灯',rank:2,tag:'lamp',text:'竹骨纸糊，底下有四个小轮子。'},
 {id:'doll',name:'磨喝乐',rank:2,tag:'toy',text:'七夕供的泥娃娃，穿着小荷叶衣。'},
 {id:'sachet',name:'香囊',rank:2,tag:'wear',text:'装着艾叶和白芷，挂在腰上。'},
 {id:'teacake',name:'龙团茶饼',rank:2,tag:'food',text:'压得紧实的团茶，要碾开了点。'},
 {id:'paper',name:'诗笺',rank:2,tag:'letter',text:'浅黄笺纸，上面有人抄了半首词。'},
 {id:'cricket',name:'蟋蟀罐',rank:2,tag:'toy',text:'澄泥小罐，盖上刻着一只虫。'},
 {id:'jian',name:'兔毫盏',rank:3,tag:'ware',text:'黑釉里拉出细细的银毫，点茶最显白沫。'},
 {id:'vase',name:'青白瓷瓶',rank:3,tag:'ware',text:'釉色像湖水，薄得能透光。'},
 {id:'lantern',name:'走马灯',rank:3,tag:'lamp',text:'点上蜡烛，纸马就绕着跑。'},
 {id:'ink',name:'端砚',rank:3,tag:'letter',text:'石上天生一只眼，磨墨无声。'},
 {id:'pin',name:'玉簪',rank:3,tag:'wear',text:'白玉雕的簪头是一朵小梅。'},
 {id:'punt',name:'长根的小木船',rank:3,text:'船底刻着一道水纹。'}
]
export const item=id=>ITEMS.find(i=>i.id===id)
// 神界小院：7×7 的格子，最后一排中间三格是小亭。供品从供桌搬进院里摆着，摆齐一套有好处；收起来又回到供桌。
export const COURT={size:7,block:[[2,0],[3,0],[4,0]]}
export const SETS=[
 {id:'farm',name:'农家',items:['beans','shoots','cake','sandals','cattail'],text:'亲手应愿多得一炷香',scene:'菜畦'},
 {id:'tea',name:'茶席',items:['bowl','teacake','jian','vase'],text:'亲手应愿多得一炷香',scene:'石桌'},
 {id:'lamp',name:'灯市',items:['rabbit','lantern','silkfan'],text:'亲手应愿多得一炷香',scene:'灯串'},
 {id:'kids',name:'童趣',items:['doll','cricket','cage'],text:'亲手应愿多得一炷香',scene:'秋千'},
 {id:'elegant',name:'雅集',items:['paper','ink','pin','sachet'],text:'亲手应愿多得一炷香',scene:'小池'}
]
