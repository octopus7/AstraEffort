import { TextureLoader, SRGBColorSpace } from 'three'

export function createSignAtlas() {
  const texture = new TextureLoader().load('./models/townSigns.webp')
  texture.colorSpace=SRGBColorSpace
  texture.anisotropy=4
  return texture
}

// One woodblock / letterpress sheet for all of the town's sign faces.
// Lay type out in the physical proportions of the boards, then pack into 4 x 8.
// This offline painter is tree-shaken in the game build. To rebake from the project root,
// run this in Node in module mode with the installed Playwright and Chrome:
// import {paintSignAtlas} from './src/townSigns.js'
// import {chromium} from 'playwright-core'
// import {writeFileSync} from 'node:fs'
// const browser = await chromium.launch({channel:'chrome'})
// try {
//   const page = await browser.newPage()
//   const payload = await page.evaluate(paintSignAtlas)
//   writeFileSync('public/models/townSigns.webp',Buffer.from(payload,'base64'))
// } finally { await browser.close() }
export function paintSignAtlas() {
  let seed = 1894
  const rand = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296
  const pick = arr => arr[Math.floor(rand() * arr.length)]
  function canvas(w,h) {
    const el = document.createElement('canvas')
    el.width = w
    el.height = h
    return el
  }
  const atlas = canvas(2048,2048), out = atlas.getContext('2d', {alpha:false})
  const plate = canvas(1024,512)
  const g = plate.getContext('2d', {willReadFrequently:true})
  const ink = '#32241b', ivory = '#ead5a0', red = '#9e301e', indigo = '#193438'
  function rect(x,y,w,h,c) {
    g.fillStyle=c
    g.fillRect(x,y,w,h)
  }
  function disc(x,y,r,c) {
    g.fillStyle=c
    g.beginPath()
    g.arc(x,y,r,0,2*Math.PI)
    g.fill()
  }
  function path(coords,c,stroke=0) {
    g.beginPath()
    for(let i=0;i<coords.length;i+=2) g.lineTo(coords[i],coords[i+1])
    if(stroke) {
      g.strokeStyle=c
      g.lineWidth=stroke
      g.stroke()
    } else {
      g.fillStyle=c
      g.fill()
    }
  }
  function star(x,y,r,n,c,f=.48) {
    const coords=[]
    for(let i=0;i<2*n;i++) {
      const a = Math.PI*i/n
      const d = i%2 ? r*f : r
      coords.push(x+Math.sin(a)*d, y-Math.cos(a)*d)
    }
    path(coords,c)
  }
  // Fit using the actual visible cap height. Keep shadow, keyline, then ink
  // as separate impressions to get a slightly misregistered shop fascia.
  function type(str,x,y,w,h,c,font='Georgia,serif',tracking=2,shadow=null) {
    g.save()
    g.font='900 100px '+font
    g.textBaseline='alphabetic'
    g.letterSpacing=tracking+'px'
    const m=g.measureText(str)
    g.translate(x,y)
    g.scale(w/m.width,h/(m.actualBoundingBoxAscent || 72))
    g.translate(-m.width/2,0)
    if(shadow) {
      g.lineJoin='round'
      g.lineWidth=5
      g.strokeStyle=shadow
      g.strokeText(str,4,5)
      g.fillStyle=shadow
      g.fillText(str,4,5)
      g.lineWidth=1.6
      g.strokeStyle=c
      g.strokeText(str,0,0)
    }
    g.fillStyle=c
    g.fillText(str,0,0)
    g.restore()
  }
  function frame(w,h,d,c,l) {
    g.lineWidth=l
    g.strokeStyle=c
    g.strokeRect(d,d,w-2*d,h-2*d)
  }
  function print(i) {
    out.drawImage(plate,(i%4)*512,Math.floor(i/4)*256,512,256)
  }
  // A reusable dithered fibre field avoids millions of calls to canvas.fillRect.
  const grit=canvas(512,256), gg=grit.getContext('2d'), noise=gg.createImageData(512,256)
  for(let y=0;y<256;y++) {
    const base=rand()*15
    for(let x=0;x<512;x++) {
      const k=(y*512+x)*4, v=rand()
      noise.data[k]=v>.58 ? 243 : 40
      noise.data[k+1]=v>.58 ? 222 : 22
      noise.data[k+2]=v>.58 ? 174 : 14
      noise.data[k+3]=base+rand()*47
    }
  }
  gg.putImageData(noise,0,0)
  function wear(w,h,wood=false) {
    g.save()
    g.globalAlpha=wood ? .82 : .54
    g.drawImage(grit,0,0,w,h)
    g.globalAlpha=1
    if(wood) {
      for(let i=0;i<260;i++) {
        const x=rand()*w, y=rand()*h, len=rand()**3*170+2
        path([x,y,x+len,y+rand()*1.7,x+len*.34,y+rand()*2],pick(['#ecd2a025','#24150740','#301c1640']))
      }
      for(let y=h/3; y<h-1; y+=h/3) {
        rect(0,y,w,1.4,'#211908aa')
        rect(0,y+1.4,w,.8,'#fdd89b66')
      }
      for (let x of [10,w-10]) for(let y of [12,h/2,h-12]) {
        disc(x+1,y+1,3.4,'#180e07b0')
        disc(x,y,2.8,'#4a3528')
        disc(x-.7,y-1,1.6,'#ae987568')
      }
    }
    for(let n=0;n<220;n++) {
      const x=rand()*w, y=rand()*h
      rect(x,y,wood?rand()*9:rand()*2.7,rand()*2,pick(['#e3bd8870','#24110550','#4b291d44']))
    }
    const shade=g.createLinearGradient(0,0,0,h)
    shade.addColorStop(0,'#24130866')
    shade.addColorStop(.15,'#31180500')
    shade.addColorStop(.75,'#2d160500')
    shade.addColorStop(1,'#25170b55')
    rect(0,0,w,h,shade)
    g.restore()
  }
  const shops=[
    ['SHERIFF',indigo,ivory,'MERCY CREEK   •   COUNTY OFFICE'],
    ['THE MERCY PRESS','#ddd0a3','#742319','BOOKS    •    JOB PRINTING    •    NEWS'],
    ['LIVERY','#813322','#f1d699','HORSES    •    FEED & BOARD    •    TACK'],
    ['DRY GOODS','#324638','#edc477','W. G. FOSTER    &    SONS'],
    ['MERCY HOTEL','#772d1d','#f5db9e','BATHS    •    ROOMS    •    SUPPER'],
    ['APOTHECARY','#bfab82','#1c3b33','PRESCRIPTIONS   •   FINE SOAPS'],
    ['SILVER SPUR','#263032','#eac57f','S A L O O N     &     B I L L I A R D S'],
    ['POST OFFICE','#334854',ivory,'UNITED STATES MAIL'],
    ['WESTERN BANK','#d7ba87',ink,'CHARTERED   •   1871'],
    ['BLACKSMITH','#3c3029','#e7b677','REPAIRS    •    FARRIER'],
    ['UNDERTAKER','#292a29','#dcceaf','M. H. HAYES   &   CO.'],
    ['FARLEY MILL CO.','#895c38','#e9c58e','ROUGH     &     DRESSED   LUMBER'],
    ['THEATRE','#75291e','#e9c16a','THE    GRAND    OPERA    HOUSE'],
    ['MERCY CREEK','#2b3d32','#f7da98','ESTABLISHED    •    1868'],
    ['TELEGRAPH','#bf8748','#32241b','MESSAGES    •    BY    WIRE']
  ]
  plate.width=1040
  plate.height=160
  shops.forEach(([title,bg,fg,sub],i)=>{
    const edge=fg===ink || i===1 || i===5 ? '#f1dba2' : '#20140e'
    rect(0,0,1040,160,bg)
    frame(1040,160,5,edge,5)
    frame(1040,160,9,fg,2)
    for(const x of [18,1022]) for(const y of [18,142]) {
      disc(x,y,9,fg)
      disc(x,y,6,bg)
      disc(x,y,2,fg)
    }
    for(const x of [76,964]) {
      g.save()
      g.translate(x,77)
      if (i===0) {
        star(0,0,48,6,'#d8a55c',.58)
        for(let t=0;t<6;t++) {
          g.rotate(Math.PI/3)
          disc(0,-46,4,'#f5cc79')
        }
        disc(0,0,21,bg)
        star(0,0,17,5,fg)
      } else if (i%3===2) {
        star(0,0,42,8,fg,.25)
        disc(0,0,14,bg)
        path([0,-11,7,0,0,11,-7,0],fg)
      } else {
        path([0,-44,12,-10,43,0,12,10,0,44,-12,10,-43,0,-12,-10],fg)
        disc(0,0,7,bg)
        for(const dx of [-1,1]) for(const dy of [-1,1]) disc(dx*17,dy*18,4,fg)
      }
      g.restore()
    }
    type(title,520,105,Math.min(759,117*title.length),80,fg,
      i%3===1?'Times New Roman,serif':'Georgia,serif',i===2?16:5,edge)
    const sw=Math.min(545,sub.length*15)
    type(sub,520,139,sw,15,fg,'Georgia,serif',11)
    for(const x of [0,1040]) {
      g.save()
      g.translate(x,132)
      if(x) g.scale(-1,1)
      path([82,0,520-sw/2-24,-1,520-sw/2-24,2],fg)
      star(520-sw/2-18,0,6,4,fg)
      g.restore()
    }
    wear(1040,160,true)
    print(i<13 ? i : i+9)
  })

  plate.width=360
  plate.height=512
  function sheet(bg,c) {
    rect(0,0,360,512,bg)
    frame(360,512,10,c,3)
    frame(360,512,16,c,1)
  }
  function columns(y,h,cols=3) {
    for(let i=0;i<cols;i++) {
      const w=314/cols, x=24+i*w
      if(i) rect(x-4,y,1,h,ink)
      for(let row=0;row<h;row+=6) {
        for(let j=0;j<w-9;j+=5+rand()*7) rect(x+j,y+row,4+rand()*3,2.5,'#352416b0')
      }
    }
  }
  sheet('#d2b784',ink)
  type('WANTED',180,94,302,62,ink,'Georgia,serif',3,'#ad825a')
  type('FOR THEFT OF RAILROAD PAY',180,122,298,15,ink)
  rect(34,138,292,221,ink)
  rect(38,142,284,213,'#bda57b')
  // Linocut silhouette, angular collar, crown and hat band.
  path([54,355,88,313,143,294,143,267,132,255,127,202,228,201,222,242,233,261,216,262,214,287,196,289,199,302,279,319,306,355],ink)
  path([84,219,124,211,136,165,179,172,220,161,235,208,282,224,197,233,108,228],ink)
  path([130,203,231,196,234,205,127,211],'#bda57b')
  path([150,296,176,312,192,300,183,350],'#cdb285')
  for(let y=151;y<354;y+=5) rect(38,y,284,1,'#e4c69147')
  type('$ 48 REWARD',180,425,300,49,red)
  type('TOBY   •   THE PRINTER',180,473,278,23,ink)
  wear(360,512)
  print(13)

  sheet('#ecddb6',ink)
  type('The Mercy Press',180,56,300,31,ink)
  rect(25,70,310,3,ink)
  type('EXTRA',180,154,302,68,red,'Georgia,serif',2,'#bd915b')
  rect(25,166,310,2,ink)
  type('WATER STOLEN',180,215,304,37,ink)
  type('THE COMPANY EXPOSED',180,249,302,22,ink)
  columns(266,136)
  type('THE SHERIFF SIGNED IT',180,432,297,17,red)
  columns(451,33,2)
  wear(360,512)
  print(14)

  sheet('#e2c997',red)
  type('OFFICIAL NOTICE',180,64,292,29,ink)
  star(180,139,58,6,red)
  disc(180,139,23,ivory)
  star(180,139,19,5,ink)
  rect(21,205,318,94,red)
  type('CLOSED',180,282,301,61,'#f1ddbb')
  type('BY ORDER OF THE',180,340,275,21,ink)
  type('COUNTY SHERIFF',180,381,293,26,ink)
  columns(409,68,2)
  wear(360,512)
  print(15)

  for(const id of [16,17]) {
    const bg=id===16?red:indigo
    sheet(bg,ivory)
    type(id===16?'RIVER QUEEN':'DR. FIELDS',180,87,302,52,ivory)
    disc(180,249,134,'#d2ac63')
    star(180,249,132,28,'#f2d999',.32)
    if(id===16) {
      path([53,278,300,278,267,309,89,309],ink)
      rect(85,240,186,38,red)
      rect(131,206,107,33,red)
      for(let x=90;x<260;x+=23) rect(x,248,16,17,ivory)
      for(const x of [164,215]) rect(x,154,16,57,ink)
      disc(179,277,43,ivory)
      star(179,277,40,12,red,.55)
      disc(179,277,15,ink)
    } else {
      path([123,352,123,218,154,199,154,148,206,148,206,199,237,218,237,352],indigo)
      rect(148,142,64,17,ink)
      rect(131,228,98,95,ivory)
      star(180,277,42,6,red)
      rect(138,216,7,127,'#ffffff52')
    }
    type(id===16?'TOBACCO':'TONIC',180,448,295,52,ivory)
    type(id===16?'FINE CUT   •   5 CENTS':'THE ORIGINAL FORMULA',180,482,279,15,ivory)
    wear(360,512)
    print(id)
  }
  plate.width=768
  for(let i=0;i<3;i++) {
    const c=[red,indigo,ink][i]
    rect(0,0,768,512,c)
    frame(768,512,23,ivory,7)
    frame(768,512,36,ivory,2)
    type(['SHAVE & CUT','FURNISHED','HOT'][i],384,132,329,49,ivory)
    type(['BARBER','ROOMS','MEALS'][i],384,322,645,141,ivory,'Georgia,serif',3,'#261911')
    type(['15 CENTS','BY THE NIGHT','25 CENTS'][i],384,438,393,57,ivory)
    for(const x of [121,647]) star(x,401,36,5,ivory)
    wear(768,512,true)
    print(i+18)
  }
  // 44-star field. Faded wool stripes and folds, divided into six rows.
  plate.width=870
  const band=512/13
  for(let i=0;i<13;i++) rect(0,i*band,870,band+1,i%2?'#ddcba7':'#94372c')
  rect(0,0,360,band*7,'#283a4b')
  ;[7,8,7,7,8,7].forEach((count,row)=>{
    for(let i=0;i<count;i++) star(180+(i-(count-1)/2)*42,25+45*row,16,5,'#e6d8b8')
  })
  for(let x=0;x<870;x+=4) {
    const a=Math.sin(x/41)+.5*Math.sin(x/17)
    rect(x,0,4,512,a>0?'rgba(24,16,13,'+a*.16+')':'rgba(235,222,188,'+(-a*.1)+')')
  }
  wear(870,512)
  print(21)

  // Bills pasted around the livery and the covered walks.
  plate.width=360
  const gold='#d9ac5a', cream='#fae9bd', vermilion='#be311c'
  const bills=[
    ['ONE DAY ONLY','RODEO','THE TRAVELLING SHOW','SATURDAY • 2 P.M.', '#ddb579',red,ink],
    ['COAST TO COAST','TELEGRAPH','BY LIGHTNING WIRE','DAY & NIGHT',indigo,ivory,gold],
    ['GOLDEN VALLEY','WHISKEY','AGED IN WHITE OAK','SMALL BATCH • 1886','#6d2919',cream,gold],
    ['PROFESSOR IVES','SNAKE OIL','THE ORIGINAL','ONLY 25 CENTS','#e5ca92','#234a44',red]
  ]
  bills.forEach(([tag,title,sub,foot,bg,fg,accent],i)=>{
    sheet(bg,fg)
    type(tag,180,55,246,21,accent,'Georgia,serif',8)
    type(title,180,127,306,58,fg,'Georgia,serif',2,i===0||i===3?cream:ink)
    disc(180,259,114,accent)
    disc(180,259,108,gold)
    star(180,259,106,32,cream,.35)
    if(i===0) {
      // Rearing horse in silhouette, with a cowboy and his wide hat.
      path([103,329,124,292,122,265,100,275,64,266,97,259,126,247,
        159,245,200,227,218,195,238,179,241,193,257,184,254,203,282,231,
        273,245,240,221,231,246,254,257,245,291,237,285,240,267,218,264,
        238,282,231,312,222,307,225,287,196,277,166,286,162,318,180,347,
        167,349,148,322,143,291,132,305,110,340,93,342],ink)
      path([166,250,151,222,153,204,140,206,117,187,147,196,162,193,
        174,189,186,207,215,212,184,219,174,210,183,237,204,248,
        179,280,170,274,185,255],ink)
      disc(163,182,12,ink)
      path([131,179,148,173,150,160,171,160,174,171,195,174,153,182],ink)
      path([150,196,176,197,183,210,170,202],red)
    } else if(i===1) {
      for(const x of [120,240]) {
        rect(x-5,184,10,145,ink)
        for(const y of [201,225]) {
          rect(x-26,y,52,6,ink)
          for(const d of [-18,18]) rect(x+d-4,y-8,8,10,indigo)
        }
      }
      for(let y of [195,220]) path([72,y+10,103,y,139,y,180,y+15,222,y,258,y,286,y+15],ink,3)
      path([188,167,146,266,175,261,149,350,221,230,186,239,215,167],vermilion)
    } else if(i===2) {
      path([117,343,100,276,110,205,120,196,240,196,250,205,260,276,243,343],ink)
      for(let x=125;x<244;x+=15) {
        const dx=(x-180)*.26
        path([x,204,x+dx,267,x,339],gold,7)
      }
      for(let y of [215,229,304,321]) rect(103,y,153,9,ink)
      disc(180,266,41,ink)
      disc(180,266,36,ivory)
      type('GV',180,277,58,24,red)
    } else {
      for(const size of [27,19,3]) {
        g.beginPath()
        g.moveTo(236,192)
        g.bezierCurveTo(119,134,96,250,177,252)
        g.bezierCurveTo(298,255,233,364,127,323)
        g.strokeStyle=size===27?ink:size===19?fg:gold
        g.lineWidth=size
        g.stroke()
      }
      path([222,203,231,175,256,184,269,203,254,211],fg)
      disc(246,193,4,cream)
      path([126,306,85,294,127,336],ink)
      path([267,202,286,209,297,203,287,209,293,217],vermilion,3)
    }
    for(const x of [43,317]) star(x,257,18,5,accent)
    for(let y=152;y<367;y+=5) rect(65,y,230,1,'#e4c69135')
    type(sub,180,415,291,27,fg)
    rect(25,430,310,48,accent)
    type(foot,180,466,267,26,i===3||i===0?cream:ink)
    wear(360,512)
    print(24+i)
  })

  plate.width=1000
  plate.height=200
  rect(0,0,1000,200,cream)
  frame(1000,200,8,vermilion,6)
  rect(19,20,286,160,vermilion)
  type('EXTRA!',161,137,250,81,cream,'Georgia,serif',2,'#772018')
  type('THE  MERCY  PRESS',650,53,310,26,ink,'Georgia,serif',7)
  for(const x of [330,823]) rect(x,38,136,3,ink)
  type('WATER SCANDAL',647,147,630,78,vermilion,'Georgia,serif',1,'#c59c70')
  rect(330,165,626,7,ink)
  wear(1000,200)
  print(28)
  rect(0,0,1000,200,'#492819')
  frame(1000,200,9,gold,4)
  frame(1000,200,17,red,7)
  for(const x of [104,896]) {
    star(x,100,78,6,gold,.57)
    disc(x,100,37,ink)
    disc(x,100,31,red)
    star(x,100,27,5,cream)
  }
  type('CLOSED BY ORDER',500,118,632,78,cream,'Georgia,serif',2,ink)
  rect(182,133,636,34,vermilion)
  type('MERCY CREEK   •   COUNTY SHERIFF',500,159,564,18,cream,'Georgia,serif',9)
  wear(1000,200)
  print(29)
  return atlas.toDataURL('image/webp',.78).split(',')[1]
}
