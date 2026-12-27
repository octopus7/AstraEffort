import type { V } from '../types'
import { wave } from '../pose'
import { add, on, type Side } from './motion'
import { C, part, type Art } from './art'

type Breed = 'corgi' | 'retriever' | 'collie' | 'ginger' | 'tuxedo' | 'calico'
type Fur = { back:number, trim:number, mask:number, bib:number, collar:number }
const milk=0xfff2d8, nose=0x342539, rose=0xf28385
const coats: Record<Breed,Fur> = {
  corgi:     {back:0xe78b36,trim:0xb95724,mask:0xe78b36,bib:milk,collar:C.teal},
  retriever: {back:0xf2b75f,trim:0xc27738,mask:0xf2b75f,bib:0xffe6af,collar:0xd43f50},
  collie:    {back:0x323042,trim:0x433545,mask:0x383248,bib:milk,collar:C.coral},
  ginger:    {back:0xf6a953,trim:0xb55928,mask:0xf6a953,bib:milk,collar:0x2a97a5},
  tuxedo:    {back:0x35374d,trim:0x272637,mask:0x35374d,bib:0xfff7e9,collar:C.coral},
  calico:    {back:0xfff3db,trim:0xe78a39,mask:0x3f3949,bib:milk,collar:0x259675},
}

type PetBeat = {
  pos:V, turn:V, head:V, tail:V,
  frontL?:V, frontR?:V, rearL?:V, rearR?:V, perk?:number, nuzzle?:V,
}
type Expression = 'smile' | 'sleepy' | 'alert'
const zero:V=[0,0,0]
const signs=[-1,1] as const

function face(b:Art, breed:Breed, cat:boolean, expression:Expression) {
  const {back,trim,mask,bib}=coats[breed]
  const w=cat ? .126 : .147, h=cat ? .114 : .141, d=cat ? .111 : .134
  b.ball([0,.006,0],[w,h,d],back,14)
  // Light blaze, swept cheek patches, brow spots, and contrasting whisker pads.
  b.ball([0,-.036,.025],[w*1.012,h*.693,d*.89],bib,12)
  b.ball([0,.025,d*.79],[.031,h*.75,.032],bib,10)
  for(const s of signs){
    const patch=breed==='calico' && s<0 ? trim : mask
    b.ball([s*w*.46,.026,d*.41],[w*.536,h*.656,d*.552],patch,12)
    const x=s*w*.462, z=d*.958
    if(expression==='sleepy'){
      b.pipe(.0055,nose,[x-.018,.007,z],[x,.017,z+.003],[x+.018,.007,z])
    }else{
      b.ball([x,.017,z],[.020,.026,.013],nose)
      b.ball([x-.005,.026,z+.011],[.0064,.0075,.004],0xffffff,8)
      b.ball([x+.006,.008,z+.012],[.003,.003,.002],C.cream,6)
    }
    if(!cat) b.ball([s*.074,.062,.108],[.024,.011,.013],breed==='collie'?C.maple:bib,8)
    b.ball([s*w*.637,-.019,d*.846],[.018,.008,.009],0xf8ac88,8)
    if(cat){
      for(const i of signs){
        b.rod([s*.056,-.034+i*.006,.110],[s*.148,-.032+i*.022,.115],.0028,nose,5,.001)
      }
      b.pipe(.0036,nose,[0,-.036,.134],[s*.010,-.046,.129],[s*.023,-.042,.126])
    }else{
      b.ball([s*.032,-.041,.127],[.053,.046,.055],bib)
      b.ball([s*.049,-.039,.179],[.0045,.004,.003],trim,6)
    }
  }
  if(cat){
    b.ball([0,-.028,.13],[.014,.01,.009],rose,8)
    if(breed==='ginger') for(const s of [-1,0,1]){
      b.rod([s*.042,.093,.068],[s*.032,.053,.12],.012,trim,7,.003)
    }
  }else{
    b.ball([0,-.024,.177],[.034,.024,.021],nose)
    b.ball([-.009,-.013,.193],[.009,.005,.004],0xd2bfb6,6)
    if(expression==='smile'){
      b.ball([0,-.072,.142],[.043,.024,.03],nose,10)
      b.ball([0,-.091,.154],[.024,.028,.02],rose,10)
    }
  }
}

function ear(b:Art,breed:Breed,cat:boolean,s:number){
  const {back,trim,mask}=coats[breed]
  const outer=breed==='calico' ? (s<0?trim:mask) : back
  if(breed==='retriever'){
    b.ball([s*.032,-.048,.006],[.056,.102,.065],trim)
    b.ball([s*.026,.011,.002],[.05,.048,.062],back)
    return
  }
  const h=cat ? .094 : .126, w=cat ? .053 : .067
  b.face([[-w,-.015],[w,-.015],[s*.043+.015,h*.88],[s*.043,h],[s*.043-.015,h*.88]],
    0,.057,outer,trim)
  b.face([[-w*.55,0],[w*.55,0],[s*.033,h*.693]],.030,.008,0xf08d85)
}

function torso(b:Art,breed:Breed,cat:boolean,sit:boolean) {
  const {back,bib,trim,mask,collar}=coats[breed]
  const r=cat ? .106 : .137, d=cat ? .183 : .235
  b.ball([0,sit?-.026:0,0],[r,sit?r*1.19:r,d],back,14)
  b.ball([0,-.032,d*.503],[r*.94,r*.918,d*.567],bib,12)
  b.ball([0,.010,d*.52],[r*.945,r*.991,r*.839],back,12)
  b.ball([0,-.012,d*.782],[r*.753,r*.852,r*.56],bib,12)
  if(breed==='calico'){
    b.ball([-.044,.033,-.072],[.066,.074,.090],mask)
    b.ball([.056,.039,.011],[.056,.066,.072],trim)
  }
  if(breed==='ginger'){
    for(const z of [-.084,-.032,.021]){
      b.ball([0,.041,z],[z<-.06 ? .087 : .104,.071,.012],trim)
    }
  }
  if(sit){
    b.ball([0,-.116,-.059],[r*.994,cat ? .099 : .145,r*1.08],back)
    b.ball([0,-.112,.049],[r*.831,cat ? .094 : .132,r*.875],bib)
  }
  const a:V=[0,.013,d*.609], e:V=[0,.048,d*.642]
  b.rod(a,e,r*1.019,collar,14)
  b.rod([0,.004,d*.62+r],[0,.004,d*.62+r+.012],cat ? .016 : .023,C.gold,9)
}

function tail(b:Art,breed:Breed,cat:boolean){
  const {back,trim,mask,bib}=coats[breed]
  if(cat){
    const points:V[]=[[0,0,0],[0,.038,-.067],[.015,.119,-.103],
      [.033,.213,-.101],[.024,.28,-.135],[-.022,.304,-.178],[-.067,.279,-.195]]
    for(let i=1;i<points.length;i++){
      const color=i===points.length-1?bib:i%2===0?trim:mask
      b.rod(points[i-1],points[i],.023,color,8)
      b.ball(points[i],[.023,.024,.023],color,8)
    }
  }else{
    b.rod(zero,[0,.065,-.119],.028,back,9,.049)
    b.ball([0,.065,-.119],[.05,.051,.052],back)
    b.rod([0,.065,-.119],[0,.163,-.151],.049,back,9,.041)
    b.ball([0,.164,-.15],[.042,.046,.046],bib)
    b.rod([0,.163,-.151],[0,.242,-.098],.041,bib,9,.017)
    b.ball([0,.241,-.098],[.017,.017,.017],bib,8)
  }
}

function leg(b:Art,breed:Breed,cat:boolean,hind:boolean,sit:boolean,end:V){
  const {back,bib,trim}=coats[breed]
  const radius=cat ? .033 : .043
  const sock:V=[0,end[1]*.728,end[2]*.521]
  if(hind){
    b.ball([0,sit ? -.032 : -.04,sit ? .019 : 0],[radius*1.58,radius*2,radius*1.72],back,10)
  }
  b.rod(zero,sock,radius*1.18,back,9,radius*.784)
  b.rod(sock,end,radius*.81,bib,9,radius*.795)
  b.ball(end,[radius*1.084,radius*.951,radius*1.325],bib,10)
  for(const s of signs) b.ball([s*radius*.36,end[1]+.003,end[2]+radius*1.10],
    [radius*.319,radius*.442,radius*.308],bib,8)
  b.ball([0,end[1]-(cat ? .027 : .036),end[2]],[radius*.474,.005,radius*.612],cat?rose:trim,8)
}

/** Rig origins are centres of the ribcage, head and shoulders. The same
 * transforms feed hand IK, the catches, and exported parent-space tracks. */
export function animal(breed:Breed,sit:boolean,expression:Expression,sample:(t:number)=>PetBeat) {
  const cat=breed==='ginger'||breed==='tuxedo'||breed==='calico'
  const head:V=cat?[0,.099,.133]:[0,.119,.178]
  const neck=(t:number)=>add(head,sample(t).nuzzle??zero)
  const foot:V=cat?[0,-.179,.023]:[0,-.215,.029]
  const body='PetBody', skull='PetHead'
  const pieces=[
    part(body,b=>torso(b,breed,cat,sit),t=>sample(t).pos,t=>sample(t).turn),
    part(skull,b=>face(b,breed,cat,expression),neck,t=>sample(t).head,body),
    part('PetTail',b=>tail(b,breed,cat),[0,sit?-.096:.013,cat?-.141:-.184],t=>sample(t).tail,body),
  ]
  const shoulder=(s:number):V=>[s*(cat ? .061 : .082),-.009,cat ? .095 : .13]
  for(const s of signs){
    const side=s<0?'R':'L'
    pieces.push(
      part('Ear'+side,b=>ear(b,breed,cat,s),[s*(cat ? .075 : .09),cat ? .073 : .081,.006],t=>{
        const twitch=sample(t).perk??0
        return [-6+4*wave(3*t,s*.1)+twitch,10*s,-s*(5+.57*twitch+3*wave(4*t))]
      },skull),
      part('PetFront'+side,b=>leg(b,breed,cat,false,sit,foot),shoulder(s),
        t=>sample(t)[s<0?'frontR':'frontL']??zero,body),
      part('PetRear'+side,b=>leg(b,breed,cat,true,sit,sit?[0,foot[1]+.114,.086]:foot),
        [s*(cat ? .069 : .088),sit ? -.123 : -.009,cat ? -.094 : -.129],
        t=>sample(t)[s<0?'rearR':'rearL']??zero,body),
    )
  }
  function toWorld(t:number,local:V){
    const {pos,turn}=sample(t)
    return on(pos,turn,local)
  }
  return {
    pieces, toWorld,
    atHead:(t:number,local:V)=>toWorld(t,on(neck(t),sample(t).head,local)),
    atPaw:(t:number,side:Side,local:V)=>toWorld(t,on(shoulder(side==='L'?1:-1),
      sample(t)[side==='L'?'frontL':'frontR']??zero,local)),
  }
}
