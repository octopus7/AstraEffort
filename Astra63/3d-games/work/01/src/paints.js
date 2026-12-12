// Door + rear deck occupy the two halves of one reusable canvas. Keep all
// colours in sRGB so the menu swatches and the body use the same palette.
export const paints=[
  ['07','Ember','#ff4108','#fff2df','#ff4108'],
  ['24','Ion','#135fff','#13ffe6','#e3ff33'],
  ['19','Solar','#ffbb10','#1a1938','#ff4223'],
  ['88','Nova','#9627ed','#ff2c8e','#54faff'],
  ['42','Frost','#fffafa','#0bd3bd','#192349']
]
export function decal(g,[number,,body,roof,trim]){
  const ink='#17162c',white='#fff5e3'
  const rect=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  const shape=(color,...p)=>{
    g.fillStyle=color;g.beginPath()
    for(let j=0;j<p.length;j+=2)g.lineTo(p[j],p[j+1])
    g.closePath();g.fill()
  }
  g.clearRect(0,0,768,512)
  g.save()
  g.beginPath();g.rect(0,0,768,256);g.clip()
  rect(body,0,0,768,256)
  g.transform(1,0,-.38,1,54,0)
  if(number==='07'){
    rect(white,-60,0,900,256)
    rect(ink,20,0,105,256);rect(body,125,0,36,256);rect('#ffb715',161,0,19,256)
    rect(ink,502,0,400,256);rect(body,523,0,358,256);rect(ink,584,0,39,256)
    for(let i=0;i<3;i++)rect(white,30+i*30,45,19,39)
    rect(white,31,95,76,5);rect(white,31,108,62,5)
  }else if(number==='24'){
    rect(ink,168,0,378,256)
    for(const x of [47,604]){
      shape(roof,x-5,0,x+147,0,x+76,96,x+155,96,x-7,256,x+40,141,x-31,141)
      rect(trim,x-27,0,11,91)
    }
  }else if(number==='19'){
    rect(roof,20,0,729,256);rect(body,166,0,411,256)
    for(let i=0;i<5;i++)for(const x of [39,594])rect(white,x+52*(i%2),i*52,52,52)
    rect(trim,166,0,20,256);rect(trim,557,0,20,256)
  }else if(number==='88'){
    rect(ink,-80,0,910,256)
    for(let i=0;i<3;i++)for(const x of [-68,547]){
      const a=x+i*73
      shape([roof,body,trim][i],a,0,a+54,0,a+125,128,a+54,256,a,256,a+70,128)
    }
  }else{
    for(const x of [-32,556]){
      shape(trim,x,256,x+114,0,x+246,256)
      shape(roof,x+66,256,x+154,76,x+230,256)
    }
  }
  g.fillStyle=number==='24'||number==='88'?white:ink
  g.font='1000 232px Arial';g.fillText(number,231,208)
  g.fillRect(236,221,261,8);g.fillRect(351,14,142,11)
  rect(trim,238,14,108,11)
  g.restore()
  g.save();g.translate(0,256);g.beginPath();g.rect(0,3,768,251);g.clip()
  const band=(c,x,w)=>rect(c,x,3,w,251)
  if(number==='07'){
    band(roof,203,94);band(roof,150,29)
  }else if(number==='24'){
    band(ink,240,288)
    for(let i=0;i<3;i++){
      const z=-43+i*83
      shape(i===1?trim:roof,241,z,384,z+72,527,z,527,z+33,384,z+105,241,z+33)
    }
  }else if(number==='19'){
    band(ink,285,198);band(trim,257,15);band(trim,496,15)
    for(let i=0;i<4;i++)rect(white,285+(i%2)*99,3+i*63,99,63)
  }else if(number==='88'){
    for(const x of [108,522]){
      band(roof,x,137);band(ink,x+70,13);band(trim,x+97,13)
    }
  }else{
    band(roof,97,214);band(trim,316,62);band(trim,388,18)
    shape(trim,110,222,204,26,298,222,210,146)
  }
  g.restore()
}
