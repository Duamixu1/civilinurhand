// 64-unit ink drawings. The same strokes are used in Android vector resources.
export const colors=['#a33e29','#14695e','#915017','#794663']
const ink='#382d28',rice='#fff4d7',gold='#efb751',blue='#255650'
const P=(d,fill='none',stroke=ink,w=2)=>({d,fill,stroke,w})
const dot=(x,y,r,c)=>P('M'+(x-r)+' '+y+'a'+r+' '+r+' 0 1 0 '+2*r+' 0a'+r+' '+r+' 0 1 0 -'+2*r+' 0',c,'none')
function portrait(i){
 const hair=i===3?'#908678':ink
 return [dot(32,32,31,colors[i]),dot(32,32,29,['#f7c894','#bbdac0','#efd49f','#eac9c0'][i]),
 ...[[],[dot(18,15,9,hair),dot(46,15,9,hair),P('M9 19L24 12M40 11L54 19','none','#c04832',3)],
 [dot(34,10,9,hair),P('M23 9L47 5','none',gold,3)],
 [dot(33,11,10,hair),P('M18 14L49 8','none',ink),dot(48,8,4,'#c54c36')]][i],
 P('M10 52Q17 42 32 42Q47 42 54 52Q34 74 10 52Z',colors[i]),
 P('M20 46L32 55L44 45M32 55L26 60','none',rice,3),
 dot(32,30,20,hair),dot(13,35,4,'#d48a59'),dot(51,35,4,'#d48a59'),
 P('M14 29Q14 15 32 15Q51 16 50 33Q49 48 32 49Q13 48 14 29Z',i===0||i===2?'#edaa71':'#ffcf99'),
 P(['M5 27Q12 19 27 8L37 8L59 26Q39 34 5 27Z','M12 34Q9 10 33 10Q53 10 52 33Q46 23 39 19Q34 26 16 27Z','M12 29Q14 11 32 12Q50 12 52 29L38 23L35 27L29 23L18 28Z','M13 34Q8 11 32 12Q54 12 51 33Q38 27 32 18Q28 28 13 34Z'][i],i===0?gold:hair),
 ...[[P('M14 24Q32 27 51 24M23 20L29 12M40 21L35 12','none','#a1602d')],
 [dot(46,21,5,'#d64534'),dot(46,21,2,gold)],
 [P('M13 23Q35 15 52 24','none','#cb7131',5)],
 [P('M19 24L26 17M38 17L46 25','none',rice)]][i],
 dot(20,39,3,'#e58963'),dot(44,39,3,'#e58963'),
 i===3?P('M19 36Q23 32 26 36M38 36Q41 32 45 36') : dot(24,34,2,ink),
 i===3?P('M18 38L21 39M46 38L43 39'):dot(40,34,2,ink),
 P(['M25 41Q31 37 38 41M30 44L35 44','M29 41Q32 44 36 40','M27 40Q32 49 38 40Z','M28 41Q33 45 37 41'][i],i===2?rice:'none')]
}
export const drawings={
 ...Object.fromEntries(colors.map((_,i)=>['face'+i,portrait(i)])),
 boat:[P('M4 34Q29 42 60 30L50 46Q32 51 14 46Z','#b76c36'),P('M10 34L19 17Q34 9 40 19L48 33Z',blue),P('M18 34Q23 14 32 16L39 34Z',gold),P('M8 53Q18 50 27 54T54 52M39 43L57 9','none',blue,3)],
 shuttle:[P('M5 56Q5 22 58 7Q54 45 5 56Z','#bf7239'),P('M15 45Q23 26 47 18Q39 37 15 45Z',ink),P('M19 41L42 23M28 27L36 37M24 31L31 41','none','#ffcb77',4),P('M33 34Q60 31 50 48T24 51','none','#a93724',3)],
 shoe:[0,1].flatMap(i=>{let x=i?40:14,y=i?19:8;return [P('M'+x+' '+y+'q21 -5 14 19l-6 18q-7 7 -15 -2q-4 -7 0 -30Z',gold),P('M'+x+' '+(y+8)+'l13 2m-15 4l13 2m-14 4l13 2m-14 4l13 2m-14 4l13 2','none','#a96327'),P('M'+(x+5)+' '+(y+7)+'l-1 8l-9 8m9 -8l6 10','none',blue,4)]}),
 stove:[P('M17 55L13 35H51L46 55Z','#a45837'),P('M24 52Q22 43 32 41Q42 43 40 52Z',ink),dot(32,49,4,'#ff953a'),P('M16 23Q-1 16 15 33M48 23Q64 16 49 33','none',ink,4),P('M14 19H50Q55 40 32 39Q11 40 14 19Z',blue),P('M12 20Q32 5 52 20Z',gold),dot(32,12,4,ink),P('M20 25Q20 32 27 33','none',rice,3)],
 coin:[dot(32,32,28,ink),dot(32,32,25,gold),dot(32,32,20,'#be7928'),P('M22 22H42V42H22Z',rice,ink,3),P('M32 13V18M32 46V51M13 32H18M46 32H51','none',rice,3)]
}
export const icons=Object.fromEntries(Object.entries(drawings).map(([key,paths])=>[key,'<svg aria-hidden="true" viewBox="0 0 64 64" stroke-linecap="round" stroke-linejoin="round">'+paths.map(({d,fill,stroke,w})=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>').join('')+'</svg>']))
