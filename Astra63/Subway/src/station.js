import { batch, K as k } from './geometry.js'
import { tracks, city } from './surroundings.js'

export const stair={ inner:1.97, outer:4.05, start:.6, end:-7.8, drop:4.2, steps:28 }
export const deck={edge:6.5,min:-51,max:45,post:4.57}
const sides=[-1,1]
const ivory=0xcac1ac, zinc=0x857f71, charcoal=0x403c37, stone=0x99948a, warm=0xfff0ce
export function station(labels) {
  const b=batch()
  const {box,face,slab,quad,group,beam,tube}=b
  const {inner,outer,start,end,steps,drop}=stair
  const mid=(start+end)/2,len=start-end
  const {edge,post}=deck
  function ground(x0,x1,z0,z1) {
    box((x0+x1)/2,-.185,(z1+z0)/2,x1-x0,.37,z1-z0,0x9c9488,k.asphalt)
  }
  ground(-edge,edge,deck.min,end)
  ground(-edge,edge,start,deck.max)
  ground(-inner+.063,inner-.063,end,start)
  function strip(x,z,w,d) {
    slab(x,.013,z,w,d,0xf3c153,k.tactile)
  }
  for(const s of sides) {
    ground(s>0?outer+.063:-edge,s>0?edge:-outer-.063,end,start)
    const cx=(inner+outer)*.5*s
    // Structural fascia and precast platform nosing.
    box(s*6.24,-.8,-3,.38,1.52,96,0x837975,k.concrete)
    box(s*6.22,-.1,-3,.61,.213,96,0xb9b2a1,k.coping)
    box(s*6.497,-.085,-3,.021,.162,96,0x958777,k.concrete)
    strip(5.70*s,-3,.4,96)
    for(let j=-8;j<8;j++){
      const z=j*6+.04
      strip(5.50*s,z,.2,.8)
      slab(6.17*s,.013,z,.31,.26,0xfff8df,k.print,labels.mark)
      box(6.4*s,-.62,z,.1,.15,.38,0xeddfb8,k.paint)
      box(5.03*s,-.002,z,1.5,.008,.012,0x655849)
    }
    for(const z of [2.37,-8.6]){
      strip(cx,z,2.0,.4)
      strip(s*4.75,z,1.5,.32)
    }
    strip(cx,start+.241,1.94,.38)
    strip(cx,1.60,.4,1.139)
    // Downstairs, independent runs with handrails and glazed tile.
    const dz=len/steps,dy=drop/steps
    for(let n=0;n<steps;n++) {
      const y=-(n+1)*dy,z=start-(n+.5)*dz
      box(cx,y-.11,z,outer-inner,.22,dz+.003,0xb6ada1,k.concrete)
      box(cx,y+.003,z-dz/2+.04,outer-inner,.008,.052,0x585246,k.rubber)
      box(cx,y-.009,z-dz/2,outer-inner,.019,.015,0xdbccaa,k.metal)
    }
    box(cx,.49,end,outer-inner+.15,.98,.14,0xdcd9c9,k.wall)
    box(cx,1,end,outer-inner+.19,.045,.17,zinc,k.metal)
    for(const side of sides) {
      const wx=cx+side*((outer-inner)*.5+.065)
      box(wx,-1.58,mid,.13,5.18,len+.02,0xfffff8,k.wall)
      box(wx,1.026,mid,.164,.046,len+.08,0x9b9688,k.metal)
      box(wx,.50,start,.161,1.03,.062,zinc,k.metal)
      box(wx,.075,mid,.147,.15,len,0x726e62,k.concrete)
      const rx=wx-side*.183
      for(const h of [.63,.87]){
        tube([rx,h,start+.08],[rx,h-drop,end+.08],.024,0xb8b2a4,k.metal,10,true)
        tube([rx,h,start+.07],[rx,h,start+.36],.024,0xb8b2a4,k.metal)
        tube([rx,h-drop,end+.08],[rx,h-drop,end-.22],.024,0xb8b2a4,k.metal)
      }
      tube([rx,.63,start+.36],[rx,.87,start+.36],.024,0xbcb7ad,k.metal)
      for(let j=0;j<7;j++) {
        const z=start-j*1.28
        tube([rx,.625-j*.64,z],[wx,.625-j*.64,z],.018,zinc,k.metal)
        tube([rx,.629-j*.64,z],[rx,.872-j*.64,z],.015,zinc,k.metal)
      }
    }
    box(cx,.708,end+.12,1.36,.425,.105,charcoal)
    face(cx,.708,end+.174,1.33,.396,0xffffff,k.led,labels.exit)
    box(cx,-.36,end+.03,outer-inner,.72,.21,0xd9d3c2,k.wall)
    face(cx,-.36,end+.141,1.27,.397,0xffffff,k.led,labels.guide)
    for(const z of [-5.55,-7.34,-9.46]){
      const y=z>-7.8?-.442:-.525
      box(cx,y,z,1.31,.105,.21,0xb4aa97,k.metal)
      box(cx,y-.065,z,1.19,.068,.112,0xfff0d9,k.light)
    }
    // Vending alcoves with edge trim, bottle lighting and coin slot details.
    group(s*1.43,0,-.31,-s*.095,()=>{
      for(const dx of [-.43,.43]) box(dx,.062,0,.105,.12,.68,0x423f39,k.rubber)
      box(0,.99,0,1.12,1.82,.77,0xe6e3d8,k.enamel)
      box(0,.133,.395,1.11,.145,.03,0x585450,k.metal)
      face(0,1.012,.405,1.119,1.77,0xffffff,k.drinks,s<0?[.003,.004,.496,.995]:[.503,.004,.996,.995])
      for(const dx of [-.562,.562]){
        group(dx,1.06,0,Math.sign(dx)*Math.PI/2,()=>{
          face(0,0,0,.72,1.6,0xfefdf8,k.print,labels.soda)
        })
      }
      for(const x of [-.528,.528])box(x,1.382,.418,.022,.947,.025,0xded9cb,k.metal)
      for(const y of [.91,1.85])box(0,y,.418,1.057,.018,.028,0xe4e1d7,k.metal)
      box(0,1.835,.435,.987,.009,.007,0xe2f8ff,k.light)
      box(-.091,.748,.416,.153,.19,.021,0x323631,k.rubber)
      face(-.091,.748,.429,.149,.18,0xffffff,k.drinks,s<0?[.174,.605,.243,.719]:[.674,.605,.743,.719])
      box(.302,.18,-.388,.34,.17,.01,zinc,k.metal)
      for(let i=0;i<7;i++)box(.31,.122+i*.019,-.397,.29,.008,.01,charcoal)
    })
  }
  // Lower mezzanine connects the two flights.
  box(0,-4.35,-10.55,13,.30,5.54,0xa9a394,k.tile)
  box(0,-4.35,-7.65,13,.30,.31,0xa9a394,k.tile)
  box(0,-2.28,-7.39,3.95,3.85,.22,ivory,k.wall)
  for(const s of sides){
    box(s*5.36,-2.3,-7.39,2.61,3.85,.22,ivory,k.wall)
    box(s*6.05,-2.3,-10.5,.28,3.85,5.8,ivory,k.wall)
    box(s*5.53,-2.3,-13,1.6,3.85,.19,ivory,k.wall)
    slab(s*3.02,-4.19,-8.45,1.96,.48,0xeec05b,k.tactile)
    slab(s*3.02,-4.19,-9.4,.35,1.5,0xeec05b,k.tactile)
    group(5.894*s,-2.63,-10.61,-s*Math.PI/2,()=>{
      box(0,0,0,3.18,1.85,.13,charcoal,k.metal)
      face(0,0,.069,3.07,1.75,0xffffff,k.print,labels.route)
    })
    box(5.902*s,-4.12,-10,.08,.15,5.2,charcoal)
  }
  slab(0,-4.19,-10.2,6.4,.35,0xeec05b,k.tactile)
  box(0,-2.28,-13.1,10.67,3.85,.2,0x9e9787,k.metal)
  for(let j=0;j<60;j++)box(0,-4.16+j*.051,-12.988,9.92,.014,.03,0x777164,k.metal)
  box(0,-1.45,-12.87,10,.65,.4,ivory,k.wall)
  face(0,-1.45,-12.66,1.9,.55,0xffffff,k.led,labels.exit)
  box(0,-.49,-10.6,12.4,.21,5.64,0x776e60,k.paint)
  for(let j=-3;j<=3;j++){
    box(j*1.82,-3.77,-11.96,.33,.87,1.24,0x94a098,k.metal)
    box(j*1.82,-3.305,-11.96,.335,.085,1.242,0x343d3b,k.rubber)
    box(j*1.82,-3.258,-11.5,.215,.062,.203,0x367f9f,k.enamel)
    tube([j*1.82,-3.234,-11.5],[j*1.82,-3.218,-11.5],.07,0x84d5ec,k.light,16,true)
    box(j*1.82,-3.52,-11.332,.31,.129,.01,0x272826,k.rubber)
    face(j*1.82,-3.52,-11.324,.303,.106,0xffffff,k.led,labels.stop)
    box(j*1.82,-3.959,-11.333,.256,.364,.014,0x70736a,k.metal)
    box(j*1.82,-3.794,-11.324,.2,.021,.01,charcoal,k.rubber)
    box(j*1.82,-3.73,-11.95,.352,.067,1.153,0x275846,k.enamel)
    for(const s of sides) box(j*1.82+.166*s,-3.36,-11.974,.024,.044,1.194,0xbfc3b8,k.metal)
    if(j<3)box(j*1.82+.91,-3.76,-12,1.58,.494,.08,0x496052,k.enamel)
  }
  for(let i=-2;i<=2;i++) {
    box(i*2.3,-.644,-10.92,1.54,.08,.14,warm,k.light)
    box(i*2.3,-.61,-10.92,1.72,.072,.32,ivory,k.metal)
  }
  for(let j=0;j<12;j++)box(0,-.62,-7.9-.436*j,12,.039,.021,0x6b695e,k.metal)
  for(let j=-6;j<=6;j++)box(j*.884,-.618,-10.56,.02,.031,5.65,0x69695f,k.metal)
  function bench(x,z,angle,count) {
    group(x,0,z,angle,()=>{
      const w=.527*count
      for(const y of [.102,.312]){
        box(0,y,-.03,w-.34,.063,.067,0x595655,k.metal)
      }
      for(const dx of [-w*.32,w*.32]){
        box(dx,.036,0,.107,.06,.541,0x4b4946,k.metal)
        beam([dx,.065,.126],[dx,.39,-.1],.076,.077,0x56514c,k.metal)
        box(dx,.35,0,.078,.056,.442,zinc,k.metal)
      }
      const profile=[[.246,.369],[.237,.405],[.174,.427],[.086,.413],[-.107,.405],[-.157,.412],[-.202,.453],[-.215,.522],[-.222,.607],[-.256,.775],[-.285,.838],[-.31,.844]]
      for(let j=0;j<count;j++){
        const X=(j-(count-1)/2)*.527
        const color=[0xb3ab91,0xa39e8c,0xb9ae93,0xada58f][j%4]
        for(let n=1;n<profile.length;n++){
          const [z1,y1]=profile[n-1],[z2,y2]=profile[n]
          const r=n===1||n===profile.length-1?.217:.246
          quad([X-r,y1,z1],[X+r,y1,z1],[X+r,y2,z2],[X-r,y2,z2],color,k.enamel)
          for(const s of sides)beam([X+r*s,y1-.01,z1-.008],[X+r*s,y2-.01,z2-.008],.027,.022,0x807b6a,k.metal)
        }
        beam([X,.31,0],[X,.77,-.288],.04,.055,zinc,k.metal)
        if(j%2===0){
          for(const s of sides)tube([X-.263,.368,s*.136],[X-.263,.583,s*.136],.016,0x514c43,k.metal)
          tube([X-.263,.584,.14],[X-.263,.584,-.14],.019,0x514c43,k.metal)
        }
      }
    })
  }
  bench(0,-1.15,0,4)
  bench(0,-2.02,Math.PI,4)
  for(const z of [15,-15,-35,30]){
    for(const s of sides)bench(.425*s,z,s*Math.PI/2,5)
  }
  // The information board beyond the centre bench.
  for(const z of [22,-24]){
    for(const x of [-1.51,1.51])box(x,1.128,z,.081,2.256,.1,0x685f51,k.metal)
    for(const y of [.64,2.2])box(0,y,z,3.12,.064,.13,zinc,k.metal)
    box(0,1.42,z,2.996,1.54,.08,0x736d62,k.metal)
    for(const s of sides)group(0,0,z,s>0?0:Math.PI,()=>{
      face(-.422,1.42,.041,2.056,1.414,0xf8efe2,k.print,labels.route)
      face(1.07,1.42,.041,.79,1.415,0xf9f2e8,k.print,labels.times)
    })
  }
  for (const x of [-1.74,-.88,.88,1.74])box(x,1.24,-3.55,.049,2.48,.069,0x605e55,k.metal)
  for (const y of [.19,1.06,2.46])box(0,y,-3.55,3.56,.054,.073,zinc,k.metal)
  box(0,1.824,-3.55,1.976,.63,.084,0x413d39,k.metal)
  for(const s of sides)group(0,1.824,-3.55,s>0?0:Math.PI,()=>{
    face(0,0,.045,1.924,.586,0xfff8ea,k.led,labels.name)
  })
  for (const x of [-.87,.87]){
    box(x,.572,-3.55,1.702,.837,.055,0xcec5b6,k.paint)
  }
  group(0,-2.645,-7.528,Math.PI,()=>{
    box(0,0,0,2.91,1.65,.088,0x413d39,k.metal)
    face(0,0,.05,2.835,1.582,0xffffff,k.print,labels.route)
  })
  roof(b,labels)
  tracks(b,labels)
  const platform=b.finish()
  const town=batch()
  city(town,labels)
  return {platform,city:town.finish()}
}

function roof(b,L){
  const {box,face,group,quad,beam,tube}=b
  const shell=0x877e6c,steel=0xb3a995,dark=0x554f47
  const height=x=>4.8-.153*Math.abs(x)
  for(const s of sides){
    const x=6.63*s
    quad([0,4.8,41],[x,height(x),41],[x,height(x),-45],[0,4.8,-45],shell,k.roof)
    for(let j=1;j<=8;j++){
      const px=.82*j*s
      box(px,height(px)-.07,-2,.079,.129,86,steel,k.paint)
      box(px,height(px)-.141,-2,.125,.021,86,shell,k.paint)
    }
    box(x,height(x)-.085,-2,.078,.182,86,ivory,k.paint)
    tube([x-s*.086,height(x)-.16,-45],[x-s*.086,height(x)-.16,41],.065,0x6c695d,k.metal)
    for(let j=0;j<3;j++){
      const px=(2.31+.06*j)*s
      tube([px,height(px)-.168,-45],[px,height(px)-.168,41],.019,j===0?zinc:charcoal,k.rubber,6)
    }
  }
  box(0,4.62,-2,.19,.38,86,0x4c4841,k.paint)
  box(0,4.41,-2,.309,.044,86,dark,k.paint)
  for(let i=-7;i<=6;i++){
    const z=1.66+i*6.4
    for(const s of sides){
      const x=deck.post*s
      box(x,.091,z,.432,.182,.468,stone,k.concrete)
      box(x,.202,z,.345,.048,.369,dark,k.metal)
      box(x,2.135,z,.198,3.842,.199,0xddd7c7,k.paint)
      for(const d of sides){
        box(x,2.18,z+d*.1,.226,3.97,.016,0xbdb3a1,k.paint)
        box(x,3.79,z+d*.119,.267,.552,.042,steel,k.paint)
        if(Math.abs(i)<4) for(const dy of [.22,.325,.48,3.65,3.78,3.91])
          for(const dx of [-.079,.079])tube([x+dx,dy,z+d*.109],[x+dx,dy,z+d*.151],.017,dark,k.metal,6,true)
      }
      if(i%3===0) {
        box(x,2.54,z,.231,.569,.231,ivory,k.paint)
        for(const d of sides)group(x,0,z,d>0?0:Math.PI,()=>{
          face(0,2.54,.118,.23,.56,0xf8f2e5,k.print,L.stripes)
          box(0,1.51,.126,.178,.302,.091,0xe5aa24,k.enamel)
          face(0,1.51,.174,.177,.298,0xffffff,k.print,L.button)
          tube([0,1.51,.174],[0,1.51,.199],.034,0xa92b16,k.enamel,12,true)
          box(0,1.167,.122,.128,.182,.055,0x8b8474,k.metal)
          face(0,1.187,.153,.104,.097,0x45423e)
        })
        group(x,0,z,-s*Math.PI/2,()=>{
          box(.18,2.54,.006,.291,.497,.109,zinc,k.metal)
          face(.18,2.54,.064,.288,.489,0xfaf9ea,k.print,L.warning)
          face(0,2.54,.118,.231,.549,0xffffff,k.print,L.stripes)
        })
        tube([x-s*.107,.14,z-.114],[x-s*.107,3.91,z-.114],.023,dark,k.metal)
      }
      // Shallow pitched rafters, rolled lower flanges, web stiffeners, curved haunches.
      for(const [y,w,d] of [[-.24,.215,.064],[-.36,.032,.184],[-.146,.032,.18]]){
        beam([0,height(0)+y,z],[s*6.62,height(6.62)+y,z],w,d,steel,k.paint)
      }
      for(const side of sides){
        let last=[x,2.994,z]
        for(let j=1;j<=8;j++){
          const t=j/8,dx=(side===s?1.72:2.14)*(1-Math.cos(t*Math.PI*.5)),X=x+side*dx
          const pt=[X,2.994+(height(X)-3.31)*Math.sin(t*Math.PI*.5),z]
          beam(last,pt,.102,.076,ivory,k.paint)
          if(j===5) beam(pt,[X,height(X)-.29,z],.048,.055,steel,k.paint)
          last=pt
        }
      }
      if(i<6){
        box(x,3.882,z+3.2,.126,.209,6.4,steel,k.paint)
        box(x,3.774,z+3.2,.201,.029,6.4,ivory,k.paint)
        if(i%2===0){
          tube([x,3.71,z],[0,4.4,z+6.4],.012,zinc,k.metal,5)
          tube([x,3.71,z+6.4],[0,4.4,z],.012,zinc,k.metal,5)
        }
      }
      for(const dz of [-1.5,1.48]){
        const xx=5.3*s
        box(xx,3.758,z+dz,.236,.091,1.95,0xb0ada0,k.paint)
        for(const dx of [-.051,.051])tube([xx+dx,3.695,z+dz-.92],[xx+dx,3.695,z+dz+.92],.025,i%3===0?0xfff5da:0xf0e5ca,k.light)
        for(const k2 of [-.8,.8])box(xx,3.884,z+dz+k2,.063,.31,.052,zinc,k.paint)
      }
    }
    if(i%4===0){
      for(const s of sides)group(2.85*s,0,z-.7,-s*.238,()=>{
        for(const dx of [-1.03,1.03]){
          box(dx,3.876,0,.053,1.53,.047,charcoal,k.metal)
          box(dx,3.266,0,.099,.09,.18,dark,k.paint)
        }
        box(0,2.921,0,2.855,.799,.225,0x33312a,k.metal)
        for(const d of sides) group(0,0,0,d<0?Math.PI:0,()=>{
          face(0,2.931,.117,2.765,.739,0xffffff,k.led,L['led'+(s<0?0:1)])
          box(0,2.535,.126,2.846,.026,.119,0x4b4944,k.metal)
          if(s>0&&d===1) {
            box(-1.76,2.96,.01,.651,.669,.185,0x37342d,k.metal)
            face(-1.76,2.96,.108,.608,.619,0xfff6dc,k.led,L.clock)
            group(-1.76,2.96,-.088,Math.PI,()=>face(0,0,.005,.608,.619,0xfff6dc,k.led,L.clock))
            box(-1.76,3.961,.01,.046,1.59,.046,charcoal,k.metal)
          }
        })
      })
    } else if(i%2===0){
      for(const s of sides)group(3.49*s,0,z,0,()=>{
        box(0,2.942,0,1.79,.461,.137,0x584f44,k.metal)
        for(const d of sides){
          box(d*.69,3.53,0,.03,.81,.034,zinc,k.metal)
          group(0,0,0,d<0?Math.PI:0,()=>face(0,2.942,.073,1.743,.424,0xfffbef,k.led,L['line'+(s<0?0:1)]))
        }
      })
      if(i===-2)continue
      box(0,2.85,z,2.28,.751,.11,0x534938,k.metal)
      for(const s of sides){
        box(.87*s,3.844,z,.03,1.34,.03,zinc,k.metal)
        group(0,0,z,s===1?0:Math.PI,()=>face(0,2.854,.061,2.23,.696,0xfaf7e7,k.led,L.name))
      }
    }
  }
}
