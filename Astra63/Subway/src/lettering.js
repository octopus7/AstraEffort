import { CanvasTexture, LinearMipmapLinearFilter } from 'three'

// One in-memory print sheet. LED matrices are drawn once, not updated per frame.
export function lettering(){
  const c=document.createElement('canvas')
  c.width=c.height=2048
  const g=c.getContext('2d'), rects={}
  const font='"Yu Gothic","Hiragino Sans","Noto Sans CJK JP","Malgun Gothic",sans-serif'
  function fill(x,y,w,h,col) {g.fillStyle=col;g.fillRect(x,y,w,h)}
  function txt(s,x,y,size,col='#292826',align='left',weight=700) {
    g.fillStyle=col;g.font=weight+' '+size+'px '+font
    g.textBaseline='middle';g.textAlign=align;g.fillText(s,x,y)
  }
  function sheet(id,x,y,w,h,bg,draw){
    rects[id]=[(x+1)/2048,(y+1)/2048,(x+w-1)/2048,(y+h-1)/2048]
    g.save()
    g.translate(x,y)
    g.beginPath();g.rect(0,0,w,h);g.clip()
    fill(0,0,w,h,bg)
    draw(w,h)
    g.restore()
  }
  function circle(x,y,r,col) {
    g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fillStyle=col;g.fill()
  }
  for(let i=0;i<2;i++) {
    sheet('led'+i,1024*i,0,1024,282,'#201f1e',()=>{
      txt(i+1,24,44,64,'#fffde8')
      txt(i?'渋谷・池袋  方面':'横浜・元町・中華街  方面',101,43,34,'#f4eada')
      txt(i?'for Shibuya & Ikebukuro':'for Yokohama',996,45,24,'#e6decb','right',500)
      fill(12,84,1000,186,'#100f0d')
      const rows=i?[['17:40','急行','和光市','10両'],['17:42','各停','渋 谷','8両']]:
        [['17:36','各停','元町・中華街','8両'],['17:39','急行','横 浜','10両']]
      let y=132
      for(const [time,kind,dest,cars] of rows) {
        txt(time,42,y,62,'#ffb345')
        txt(kind,262,y,56,kind==='急行'?'#ff5222':'#71ef76')
        txt(dest,469,y,55,'#ff9a34')
        txt(cars,967,y,47,'#95f678','right')
        y+=91
      }
      for(let x=14;x<1010;x+=5) fill(x,84,1,186,'#0e0d0eaa')
      for(let v=84;v<270;v+=5) fill(12,v,1000,1,'#0e0d0eba')
    })
    sheet('line'+i,1024*i,286,1024,250,'#f6f3e5',()=>{
      fill(0,0,200,250,'#183c35')
      txt(i+1,100,130,162,'#fff','center')
      txt(i?'渋谷・池袋方面':'横浜・元町・中華街方面',237,90,i?72:61)
      fill(200,156,824,12,'#27614b')
      txt(i?'for Shibuya, Ikebukuro':'for Yokohama, Motomachi-Chukagai',240,206,35)
    })
  }
  sheet('exit',0,540,570,166,'#ffce28',()=>{
    txt('↓',85,80,118,'#23231e','center')
    txt('出 口',172,85,87);txt('Exit',415,88,58)
  })
  sheet('clock',580,540,264,264,'#20211d',()=>{
    circle(132,132,121,'#d5db7c')
    for(let i=0;i<60;i++){
      g.save();g.translate(132,132);g.rotate(i*Math.PI/30)
      fill(-2,-113,i%5?2:5,i%5?8:18,'#272623');g.restore()
    }
    for(let i=1;i<=12;i++)txt(i,132+78*Math.sin(i*Math.PI/6),132-78*Math.cos(i*Math.PI/6),24,'#282723','center')
    for(const [angle,len,width] of [[5.6/6,54,9],[.65*2,87,5]]){
      g.save();g.translate(132,132);g.rotate(angle*Math.PI)
      fill(-width/2,-len,width,len+12,'#231f19');g.restore()
    }
    circle(132,132,7,'#a21f15')
  })
  sheet('warning',850,540,190,320,'#f8f0df',()=>{
    fill(0,0,190,100,'#bb3224');txt('非常',95,50,66,'white','center')
    txt('SOS',95,149,62,'#bd2415','center');txt('停止ボタン',95,208,31,'#242322','center')
    txt('↓',95,265,65,'#b21c19','center')
  })
  sheet('stripes',1046,540,220,280,'#f3eadd',()=>{
    g.rotate(.64)
    for(let i=-9;i<10;i++)fill(i*78,-300,38,850,'#b43326')
  })
  sheet('button',1270,540,170,288,'#fcbe24',()=>{
    txt('非常停止',85,42,32,'#141410','center')
    circle(85,141,68,'#29251e');circle(85,141,51,'#8f2a20');circle(85,141,42,'#ec4d21')
    txt('押す',85,239,37,'#1b1615','center')
  })
  sheet('guide',1446,540,600,200,'#292926',()=>{
    txt('↑',55,99,94,'#ffcf2b','center')
    txt('改札口',135,73,70,'#f7d453')
    txt('Ticket Gates',141,151,40,'#fff')
  })
  sheet('mark',0,714,360,96,'#f7edda',()=>{
    fill(0,0,112,96,'#234c47');txt('8',56,50,67,'#fff','center')
    txt('乗車位置',223,50,42,'#373836','center')
  })
  sheet('stop',370,717,201,84,'#201c1d',()=>{
    circle(44,42,34,'#ff452b');fill(19,35,50,14,'white')
    txt('閉鎖',131,46,37,'#ff7451','center')
  })
  sheet('name',0,868,1024,320,'#f3f2e9',()=>{
    txt('夕 凪 町',512,85,88,'#242623','center')
    txt('ゆうなぎちょう',512,161,33,'#252626','center')
    fill(0,196,1024,40,'#21624d');fill(315,196,390,40,'#d76635')
    txt('←  西 町',35,277,38);txt('Yunagicho',512,277,46,'#292a2a','center')
    txt('東 桜  →',977,277,38,'#292a2a','right')
  })
  sheet('route',1026,864,1022,606,'#fffdf7',()=>{
    fill(0,0,1024,78,'#253a3e');txt('路線案内    Route Map',22,40,34,'white')
    for(let j=0;j<6;j++){
      const col=['#279670','#da6950','#3785a4','#e2ae3d','#976aa7','#76a041'][j]
      const y=124+j*72
      g.lineWidth=9;g.strokeStyle=col;g.beginPath();g.moveTo(42,y);g.lineTo(160+j*88,y);g.lineTo(247+j*88,y+61);g.lineTo(980,y+61);g.stroke()
      for(let i=0;i<18;i++){
        const x=60+i*53
        if(x>152+j*88&&x<247+j*88) continue
        const Y=y+(x>160+j*88?61:0)
        circle(x,Y,9,'#222');circle(x,Y,6,'#fff')
        txt(['三田','青山','中川','島田','新宿','新川','川崎','桜木','五反田'][(i+3*j)%9],x,Y+24,15,'#181a19','center')
      }
    }
  })
  sheet('soda',0,1196,512,852,'#fcf9ec',()=>{
    fill(0,0,512,205,'#183f61');txt('FINE',256,104,106,'#fff','center')
    for(const [x,y,a,col] of [[428,362,2.42,'#117453'],[352,534,-.69,'#f5ae26'],[133,717,-.89,'#4096a7']]){
      g.beginPath();g.ellipse(x,y,180,60,a,0,Math.PI*2)
      g.fillStyle=col;g.fill()
    }
  })
  sheet('times',520,1196,495,852,'#fffef3',()=>{
    fill(0,0,495,75,'#215455');txt('時刻表   Timetable',31,40,39,'white')
    for(let i=0;i<20;i++){
      const y=82+i*38;fill(8,y,475,35,i%2?'#f5f0e8':'#e5eaeb')
      txt(i+5,27,y+19,19)
      for(let j=0;j<11;j++)txt(String((j*5+i%4)%60).padStart(2,'0'),78+j*37,y+20,19,j%3?'#202221':'#bd371c')
    }
  })
  const names=['カラオケ','駅前歯科','居酒屋','松本薬局','書店','営業中','珈琲店','ホテル']
  names.forEach((n,i)=>sheet('ad'+i,1026+128*i,1480,122,560,i%2?'#faf7e8':'#af3524',()=>{
    for(let j=0;j<n.length;j++)txt(n[j],61,280+(j-(n.length-1)*.5)*119,90,i%2?'#293749':'#fff','center')
  }))
  const texture=new CanvasTexture(c)
  texture.flipY=false
  texture.minFilter=LinearMipmapLinearFilter
  texture.anisotropy=6
  return {texture,rects}
}
