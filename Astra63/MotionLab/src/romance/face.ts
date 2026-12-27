import { Color, type BufferGeometry } from 'three'
import type { Forge } from '../character/forge'
import type { V } from '../types'
import { softenBody } from './body'
import { hair } from './faceHair'

export const faceShapes = ['blink','smile','sad','surprise','shy','lookL','lookR','frown'] as const
export type FaceShape = typeof faceShapes[number]

const shade = (hex:number) => ({ id:0, color:new Color(hex), u:.5 })
type Tint = ReturnType<typeof shade>
type Profile = [y:number, width:number, depth:number, x:number, z:number]
const eyeliner=shade(0x361d26), pupil=shade(0x201824), pearl=shade(0xfffaec)
const whites=shade(0xfff5e8), tooth=shade(0xffedde), mouth=shade(0x6b2936)
const gold=shade(0xf6b667), rose=shade(0xf69586)

/** Soften the lofted cheek and swept hair while keeping the lash line crisp. */
export function softenPortrait(geometry:BufferGeometry) {
  softenBody(geometry,.73)
}

/** Local millimetres from the head joint. All the expressions use the same
 * topology, finishes and bind weights. Even the highlights and irises are
 * projected onto the cheek plane so the eyes survive a three-quarter turn. */
export function face(f:Forge,partner:boolean,expression?:FaceShape) {
  const is=(key:FaceShape)=>Number(expression===key)
  const blink=is('blink'), smile=is('smile'), sad=is('sad'), shock=is('surprise')
  const shy=is('shy'), gaze=is('lookL')-is('lookR'), frown=is('frown')
  const skin=shade(partner?0xd99c7a:0xffcbab)
  const ear=shade(partner?0xb36d57:0xe58a7d)
  const nose=shade(partner?0xd69378:0xf8bfa2)
  const brow=shade(partner?0x34212a:0x723631)
  const iris=shade(partner?0x246a69:0x914831)
  const fleck=shade(partner?0x70cec0:0xffaf5f)
  const upper=shade(partner?0xa96153:0xe56e70), lower=shade(partner?0xce836b:0xff9489)
  const jaw=partner?1:0
  const profile:Profile[]=[
    [196,30,35,0,-6], [184,61,76,0,-5], [165,78,95,0,-2],
    [142,88,104,0,-3], [118,90,107,0,-4], [94,90,107,0,-5],
    [79,88,106,0,-3], [63,86,104,0,0], [49,80+jaw*3,102,0,1],
    [32,73+jaw*5,96,0,5], [13,63+jaw*7,87,0,9],
    [0,53+jaw*8,77,0,16], [-12,41+jaw*9,62,0,29],
    [-24,27+jaw*6,38,0,47], [-31,11+jaw*5,13,0,61],
    [-32,1,1,0,62],
  ]
  const power=.86
  f.joint('head')
  f.shell(profile,[skin],28,power)

  // Interpolate the same superellipse as the loft. Features are small strips
  // with a shallow relief, rather than flat polygons floating before the nose.
  function front(x:number,y:number) {
    const i=profile.findIndex(p=>p[0]<=y)
    const [y0,w0,d0,,z0]=profile[i-1], [y1,w1,d1,,z1]=profile[i]
    const t=(y-y0)/(y1-y0)
    const w=w0+(w1-w0)*t, d=d0+(d1-d0)*t
    return z0+(z1-z0)*t+d*Math.max(0,1-(Math.abs(x)/w)**(2/power))**(power/2)
  }
  const at=(x:number,y:number,rise=0):V=>[x,y,front(x,y)+rise]
  function oval(x:number,y:number,w:number,h:number,z:number,dye:Tint,n=10,tilt=0) {
    const ring=Array.from({length:n},(_,i)=>{
      const a=2*Math.PI*i/n
      return at(x+w*Math.cos(a),y+h*Math.sin(a)+tilt*Math.cos(a),z)
    })
    f.fan(ring,at(x,y,z+Math.min(.28,h*.21)),dye)
  }
  // End at the jacket's 14-point neck ring, fully weighted to the neck at
  // the join. This leaves no ledge when the head tips up or turns sideways.
  f.joint('head',1,'neck',p=>(22-p[1])/39)
  const radius=partner?48:42
  const collar=(y:number,w:number,d:number,z:number)=>Array.from({length:14},(_,i):V=>{
    const a=2*Math.PI*i/14
    return [w*Math.sin(a),y,z+d*Math.cos(a)]
  })
  f.surface([collar(22,55,59,0),collar(4,radius+3,radius+4,0),
    collar(-8,radius+.6,radius+1,1),collar(-17,radius,radius,2)],[skin],true,1)
  f.joint('head')

  // Soft planes across bridge, tip and alar base. The underplane carries
  // a warm shadow even with the gallery's almost frontal fill light.
  const bridge=(y:number,w:number,lift:number):V[]=>[
    at(-w,y,-.9),at(-w*.36,y,lift*.80),at(0,y,lift),
    at(w*.36,y,lift*.80),at(w,y,-.9),
  ]
  f.surface([bridge(109,7,.2),bridge(82,8,4),bridge(65,10,9+jaw*3),
    bridge(60,11,11+jaw*3),bridge(56,12,7+jaw),bridge(52,7,.1)],
    [skin,skin,skin,skin,nose],false,.95)

  // The smile widens before exposing a narrow arc of enamel. Lip, opening
  // and tooth contours share columns, so the mouth also closes on a seek.
  const mouthWidth=21+2*jaw+7*smile-9*shock-4*frown-2*sad
  const lip=(row:number)=>[-1,-.82,-.57,-.26,0,.26,.57,.82,1].map(u=>{
    const a=Math.abs(u), fullness=1-a*a
    const y=26+u*(1+.7*frown)+a*a*(3.8+4.9*smile-9.2*sad-8.2*frown-5.2*shock)
    const split=1.3+8.5*smile+17*shock+2.4*sad
    const top=y+fullness*(1.2+4.8*shock+1.6*smile)
    const bottom=top-fullness*split-.48
    const contour=[
      top+.27+fullness*(2.9+(a<.2?0:1.5)-jaw),
      top,top-.045-fullness*(4.4*smile+.02),
      bottom,bottom-.2-fullness*(4.1+1.4*frown-jaw),
    ]
    const relief=(row===0||row===4) ? .7 : 2.4
    return at(u*mouthWidth,contour[row],1.15+fullness*relief)
  })
  f.surface([lip(0),lip(1),lip(2),lip(3),lip(4)],[upper,tooth,mouth,lower],false,1)

  for(const sign of [1,-1]) {
    f.joint('head',sign)
    f.ball([87,71,-2],[15,27,15],skin,8)
    f.ball([95,74,5],[8,16,7],ear,7)
    if(!partner) {
      f.ball([94,52,9],[5.6,6.4,5.3],gold,7)
      f.sweep([[94,51,9,2],[96,39,9,1.7]],[gold],5,1)
      f.ball([96,35,9],[7,8.5,7],pearl,8)
    }
    const inner=1.3+sad*9.7-7.3*frown+6*shock
    const arch=5*shock-2*shy+2*smile-2*frown
    const eyebrow=(k:number)=>[[15,117+inner,.8],[18,118+inner,2.2],[24,119+.8*inner,3.1],
      [37,122+.4*inner+arch,3.1],[48,123+arch,2.4],[58,121+arch,1.7],[66,116+arch,.32]]
      .map(([x,y,h])=>at(x,y+k*h*(1+.36*jaw),1.45))
    f.surface([eyebrow(1),eyebrow(-1)],[brow],false,1)

    const center=37.5, half=22.5, base=91
    const along=[-1,-.82,-.57,-.28,0,.32,.6,.84,1]
    function lid(edge:'edge'|'lash'|'under'|'liner') {
      return along.map(u=>{
        const arch=1-u*u
        const baseline=base+2.8*u
        const shut=baseline-2*arch
        const width=partner?8.2:10.9
        const height=edge==='edge'||edge==='lash'?width:-width*.8
        const offset=edge==='lash'?(partner?2.7:3.8)*(.35+.65*arch+.35*u)
          :edge==='liner'?-(.1+1.1*arch):0
        const shift=(shock*1.2-smile*.7)*arch
        // Leave a hairline clearance at both eye corners on a closed lid,
        // keeping both triangles of the end cells nondegenerate in glTF.
        const corner=.04*Math.sign(height)
        return at(center+half*u,baseline+(shut-baseline)*blink+
          (height*arch)*(1-.995*blink)+shift+offset+corner,edge==='lash'?2.85:1.45)
      })
    }
    f.surface([lid('edge'),lid('under')],[whites],false,1)
    f.surface([lid('under'),lid('liner')],[brow],false,1)
    const x=center+sign*gaze*6.2-.55
    const h=partner?7.6:9.55
    const open=1-.986*blink
    const y=base+1.05-blink*2.35+1.1*shock-.6*smile
    // Retreat only to the lash plane while compressing the iris, so a
    // partially closed eyelid never reveals an empty white eye.
    const irisDepth=(rise:number)=>1.33+open*rise
    oval(x,y,h*.95,h*open,irisDepth(.94),eyeliner,14,1.15*blink)
    oval(x,y-.5*open,h*.84,h*.87*open,irisDepth(1.57),iris,14,.92*blink)
    oval(x,y+.9*open,h*.57,h*.68*open,irisDepth(2.2),pupil,12,.65*blink)
    oval(x-3.2*sign,y+3.3*open,2.5,2.5*open,irisDepth(3.05),pearl,8,.3*blink)
    oval(x+3.1*sign,y-5.1*open,1.4,1.3*open,irisDepth(2.4),fleck,6,.17*blink)
    f.surface([lid('lash'),lid('edge')],[eyeliner],false,1)
    if(!partner) f.fan([at(54,96-3*blink,2.25),at(66,99,2.1),at(59,92.6,2.2)],
      at(59.67,95.87-blink,2.4),eyeliner)

    // Compress the blush highlights and tear to a pinprick at rest.
    oval(48,66,.64+shy*16.36,.12+shy*6.18,1.45,partner?ear:rose,12,.12+1.83*shy)
    for(const x of [41,48,55]) oval(x,66,.1+.68*shy,.12+2.6*shy,2.1,upper,6,-1.25*shy)
    oval(52,83,.12+3*sad,.13+2.7*sad,1.85,shade(0xabdfed),8)
    oval(51,84,.1+.9*sad,.1+.9*sad,2.51,pearl,6)
  }
  hair(f,partner)
}
