// Original emissive storefront atlas. Rasterized once so the game needs no font downloads.
import { createCanvas } from '@napi-rs/canvas'
import { writeFileSync } from 'node:fs'
const a=createCanvas(2048,2048), c=a.getContext('2d')
const ink='#0c1022',cyan='#14f6ff',pink='#ff197a',red='#ff382b',ice='#ddffff',butter='#ffe49a',violet='#8550ff',peach='#ffac64'
const brush='Yu Gothic',latin='Impact'
c.lineJoin=c.lineCap='round'
function tile(i,b=ink){
  if(i)c.restore()
  c.save()
  c.translate(i%8*256,Math.floor(i/8)*256)
  c.beginPath();c.rect(0,0,256,256);c.clip()
  box(0,0,256,256,b)
}
function box(x,y,w,h,col,r=0){
  c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
function txt(s,x,y,w,h,col,font=brush,stroke=0){
  c.save();c.translate(x,y);c.fillStyle=c.strokeStyle=col;c.textAlign='center';c.textBaseline='middle'
  c.font=(font==latin?'':'bold ')+'100px "'+font+'"'
  const m=c.measureText(s)
  c.scale(w/m.width,h/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent))
  let dy=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2
  if(stroke){c.lineWidth=stroke;c.strokeText(s,0,dy)}else c.fillText(s,0,dy)
  c.restore()
}
function light(col,draw){
  c.save();c.shadowColor=col;c.shadowBlur=24;draw(col,11)
  c.shadowBlur=10;draw(col,6)
  c.shadowBlur=3;draw('#fff4ef',2.7);c.restore()
}
function line(p,col,width=3){
  c.strokeStyle=col;c.lineWidth=width;c.stroke(new Path2D(p))
}
import { Path2D } from '@napi-rs/canvas'
const tube=(p,col)=>light(col,(clr,w)=>line(p,clr,w))
function circle(x,y,r,col,width=0){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2)
  if(width){c.strokeStyle=col;c.lineWidth=width;c.stroke()}else{c.fillStyle=col;c.fill()}
}
function frame(col,d=10,w=4,r=10){
  c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.roundRect(d,d,256-2*d,256-2*d,r);c.stroke()
}
function vertical(s,col,border=false){
  let dy=216/s.length
  ;[...s].forEach((ch,i)=>{
    if(border)light(col,(co,v)=>txt(ch,128,20+(i+.5)*dy,151,dy*.78,co,brush,v*.45))
    else txt(ch,128,20+(i+.5)*dy,169,dy*.78,col)
  })
}
tile(0,'#271026')
tube('M46 128 Q39 109 51 93 L53 42 Q54 30 65 37 L100 64 Q129 57 155 65 L192 36 Q203 32 204 45 L206 94 Q224 145 179 159 Q127 180 77 159 Q59 155 54 146',cyan)
tube('M65 72 L65 57 L79 69 M177 69 L191 56 L191 73 M37 122 L17 116 M38 136 L18 142 M219 122 L239 116 M219 136 L239 142',pink)
tube('M80 113 Q89 96 99 113 M156 113 Q166 96 176 113 M112 131 Q123 141 128 126 Q135 141 145 131',pink)
txt('NEKO',128,208,169,41,ice,latin)
tile(1,'#220b23')
tube('M40 119 L216 119 Q204 177 128 177 Q54 177 40 119 M98 180 L156 180 M55 136 L201 136',pink)
tube('M80 97 C56 71 102 64 83 36 M121 96 C97 71 142 62 123 32 M160 96 C143 76 176 64 161 45',peach)
tube('M148 94 L222 52 M156 103 L231 74',peach)
txt('ラーメン',128,218,161,27,butter)
tile(2,'#24061a');vertical('夜食堂',pink,true);frame(pink,10,3)
tile(3,'#0b172e');vertical('喫茶店',cyan,true);frame(cyan,10,3)
tile(4,'#ff2640');vertical('居酒屋','#fff4bf');frame('#ffb466',9,3)
tile(5,'#0ec4d2');vertical('カラオケ','#f6ffff');frame('#edffff',8,4)
tile(6,'#ffdc9b');vertical('おでん','#62162c');frame(red,11,5)
tile(7,'#130c34');vertical('レコード','#d9a6ff',true);frame(violet,10,5)
tile(8,'#ffa55f');txt('酒',127,128,181,160,'#481322')
tile(9,'#db3242');txt('福',127,128,181,160,'#fff6dd')
tile(10,'#152447');txt('ゆ',127,129,191,177,ice)
tile(11,'#fed8a1');txt('麺',127,127,192,177,'#501124')
tile(12,'#270e22')
light(pink,(co,w)=>txt('夜 ノ 街',128,119,206,136,co,brush,w*.6))
box(15,213,226,4,pink)
tile(13,'#122439')
txt('MIDNIGHT',128,105,224,110,ice,latin);txt('コーヒー',128,199,151,35,cyan)
tile(14,'#ffa76f');txt('焼 鳥',128,129,177,152,'#400f1a');frame('#a63427',9,5)
tile(15,'#ff4357');txt('ラーメン',128,128,224,116,'#fff0b9');frame('#ffc081',9,4)
tile(16,'#12172e')
light(cyan,(co,w)=>txt('GAME',128,123,203,125,co,latin,w*.55))
box(10,210,236,9,pink)
tile(17,'#202353');txt('S T E R E O',128,127,224,116,'#ffc8f3',latin);box(11,206,234,6,pink)
tile(18,'#293b40');txt('花 屋',128,116,136,120,'#dcffcc');txt('F L O W E R S',128,214,120,25,butter,'Arial')
tile(19,'#f4e0bd');txt('餃 子',128,131,146,154,'#ee281f');frame('#e13c35',7,6)
tile(20,'#250c34');tube('M67 188 L94 94 L161 94 L190 188 M84 154 L174 154 M98 61 L156 61 M128 36 L128 83',pink)
tile(21,'#231131')
light(pink,(co,w)=>circle(128,128,92,co,w))
for(let r=29;r<=73;r+=10)circle(128,128,r,'#b552bc',2)
circle(128,128,18,cyan);circle(128,128,5,ink)
tube('M201 59 L187 112 L169 138',ice)
tile(22,ink)
tube('M24 194 L101 61 L177 194 L24 194 M131 110 L159 66 L232 194 L196 194',cyan)
light(pink,(co,w)=>circle(161,62,34,co,w))
tile(23,'#182040')
light(cyan,(co,w)=>circle(128,128,103,co,w))
tube('M108 54 Q131 45 148 54 Q90 93 120 151 Q144 184 187 162 Q151 223 89 175 Q36 113 108 54',pink)
for(let i=0;i<6;i++){
  tile(24+i,['#261520','#0c1827','#f7dc9a','#e13c45','#142b45','#261032'][i])
  const co=[pink,cyan,'#91271c',ice,ice,'#f6b5ff'][i]
  frame(co,9,4)
  const word=['OPEN','COFFEE','営業中','24 H','入口 →','J A Z Z'][i]
  txt(word,128,128,201,102,co,i==2||i==4?brush:latin)
}
tile(30,'#ffdb96');txt('お 品 書 き',128,34,155,26,'#89242b')
for(let i=0;i<7;i++){
  const col='#411a2c'
  txt(['餃子','味噌ラーメン','枝豆','焼きそば','天ぷら','生ビール','冷酒'][i],92,67+i*26,114,13,col)
  txt(['400','780','250','630','550','480','580'][i],202,67+i*26,39,12,col,'Arial')
  box(29,79+i*26,199,1,'#c56b3e')
}
tile(31,ink);txt('N I G H T',128,36,205,31,ice,latin)
for(let y=0;y<11;y++){let w=Math.sqrt(1-((y-5)/5.5)**2)*66;box(128-w,67+y*11,2*w,10-y*.68,y<6?peach:pink)}
txt('TOKYO',128,211,177,30,cyan,latin)
for(let i=0;i<4;i++){
  tile(32+i,['#fd5737','#007db0','#1a1a3a','#f3e294'][i])
  let col=[butter,ice,pink,ink][i]
  txt(['祭','波','音','茶'][i],128,107,138,139,col)
  txt(['M A T S U R I','S E A','L I V E','T E A'][i],126,207,155,21,col,latin)
  frame(col,7,2)
}
tile(36,'#0a1a30');txt('東 京',128,93,162,102,'#f5fbff');txt('T O K Y O',128,194,167,44,cyan,latin);frame(ice,9,4)
tile(37,'#133152');txt('月見横丁',128,82,211,82,ice);txt('TSUKIMI  ALLEY',128,181,171,33,ice,'Arial');frame('#9ddbea',8,4)
tile(38,'#102844');txt('地下鉄',128,81,176,76,ice);txt('METRO',128,183,170,56,cyan,latin);frame(cyan,10,5)
tile(39,'#211433');vertical('ホテル','#e086ff',true)
for(let i=0;i<4;i++){
  tile(40+i,['#8a1933','#1a334b','#eacea3','#6c3030'][i])
  txt(['客','麺','旬','串'][i],128,128,144,136,i==2?'#482026':'#fff5d5')
  circle(128,128,107,i==2?'#482026':'#fff5d5',4)
}
tile(44,'#1e2c3c')
for(let r=100;r>6;r-=9)circle(128,128,r,'#090f16',6)
for(let i=0;i<8;i++){let t=i*Math.PI*.25;line('M128 128 L'+(128+99*Math.cos(t))+' '+(128+99*Math.sin(t)),'#4c5d64',5)}
circle(128,128,25,'#293944')
tile(45,'#0b1b2a');frame('#7095a7',10,3)
for(let j=0;j<15;j++)box(23,23+j*14,210,5,'#54738a')
tile(46,'#102040')
txt('S O D A',128,102,216,104,ice,latin);box(15,194,226,16,cyan)
tile(47,'#130c27');vertical('スナック',pink,true)
// Chalkboards, off-licence and record-shop sleeves.
tile(48,'#172128')
frame('#e9cb98',10,3)
txt('MIDNIGHT',128,43,180,26,cream(),latin)
line('M77 91H151V111 Q151 138 114 138 Q77 138 77 111 Z M150 94 Q190 94 174 112 L152 117 M70 145 H178 M112 82 C99 69 132 74 114 59','#f4d39c',5)
for(let [i,s] of ['ESPRESSO    300','LATTE          420','MATCHA      450'].entries())txt(s,128,166+i*26,160,14,'#fff7d8','Arial')
function cream(){return '#ffe9c4'}
tile(49,'#181334')
for(let j=0;j<6;j++)for(let i=0;i<7;i++)if((i+j)%4==0)box(8+i*37,8+j*43,8,8,pink)
frame(cyan,9,3)
txt('PLAY',128,58,150,54,pink,latin)
let alien=['00100000100','00010001000','00111111100','01101110110','11111111111','10111111101','10100000101','00011011000']
alien.forEach((row,j)=>[...row].forEach((p,i)=>{if(p=='1')box(45+15*i,100+12*j,15,12,cyan)}))
txt('100 YEN',128,217,131,20,ice,latin)
tile(50,'#163140')
frame('#d5e4a4',8,3)
txt('FLOWERS',128,202,202,34,cream(),latin)
for(let j=0;j<6;j++){
  const ang=j*Math.PI/3
  circle(128+Math.cos(ang)*44,99+Math.sin(ang)*44,29,'#f76f95')
}
circle(128,99,33,butter)
tile(51,'#251a39')
frame(pink,9,3)
txt('VINYL',128,48,169,42,ice,latin);txt('45 RPM',130,220,129,23,pink,latin)
circle(128,137,58,'#0c0c20')
for(let r=20;r<=56;r+=7)circle(128,137,r,'#94448d',2)
circle(128,137,16,pink);circle(128,137,5,ink)
for(let i=0;i<4;i++){
  tile(52+i,['#cb3444','#3474bd','#278866','#ec8e2c'][i])
  circle(128,119,93,'#ebecfa')
  circle(128,119,79,['#cd162b','#346ffe','#168665','#fca721'][i])
  txt(['POP','ICE','TEA','SUN'][i],128,119,132,79,ice,latin)
  box(24,235,208,6,butter)
}
tile(56,'#1a3054')
txt('冷',128,112,139,127,ice);txt('COLD',128,212,93,25,ice,latin)
tile(57,'#942137')
txt('温',128,112,139,127,butter);txt('HOT',128,212,93,25,ice,latin)
tile(58,'#080919')
light(cyan,(co,w)=>txt('ARCADE',128,118,199,104,co,latin,w*.57))
box(11,211,234,5,pink)
tile(59,'#271b4c')
txt('J A Z Z',128,125,181,128,butter,latin)
frame('#d8a9ff',9,5)
tile(60,'#1d1529')
vertical('珈琲',peach,true);frame(peach,10,4)
tile(61,'#22123f')
vertical('ゲーム',cyan,true);frame(violet,9,4)
tile(62,'#141f27')
vertical('花屋','#c1ffad',true);frame('#4ebd9b',10,3)
tile(63,'#821e25')
txt('夜',128,128,163,151,'#fff9cb');circle(128,128,112,'#fff9cb',4)
writeFileSync('lights.webp',a.toBuffer('image/webp',88))
if(process.argv.includes('--compare'))for(const q of [92,91,90,88,86])writeFileSync('atlas013/quality'+q+'.webp',a.toBuffer('image/webp',q))

