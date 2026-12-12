import * as T from 'three'
import {Parts,iron,gun,brass,lead,copper,steel,soot,X,Y,Z} from './train.js'
import {board} from './craft.js'

const tau=Math.PI*2,oak=0x935835,walnut=0x5f3927,base=0x98856b,wood=0xad7045
const sides=[-1,1]
export function waterTower(parent,x,z,r){
  const group=new T.Group(),b=new Parts()
  group.position.set(x,0,z);parent.add(group)
  // Masonry piers, sills, tie rods and cross braces keep the walkway clear.
  for(const s of sides){
    for(const t of sides){
      const u=s*1.54,v=t*1.54
      b.bevel(base,u,.23,v,.81,.46,.81,.042)
      b.bevel(iron,u,.53,v,.571,.21,.571,.018)
      b.bevel(walnut,u,3.03,v,.37,5.09,.37,.021)
      b.beam(oak,u,.67,v+t*.11,-u,5.52,v+t*.11,.197,.14)
      b.beam(oak,u,.67,v+t*.11,u,5.52,-v+t*.11,.195,.213)
      for(const h of [.76,5.4]){
        b.box(iron,u,h,v,.415,.184,.415)
        b.drum(steel,u,h,v+t*.217,.047,.066,Z,6)
        b.drum(steel,u+s*.217,h,v,.047,.066,X,6)
      }
      b.rod(gun,u,1.1,v,-u,5.39,-v,.031,8)
    }
    b.box(walnut,0,.85,1.54*s,3.42,.24,.25)
    b.box(walnut,0,5.6,1.54*s,5.44,.31,.35)
    b.box(oak,1.54*s,5.856,0,.33,.22,5.51)
    for(const h of [1.38,4.86])b.box(iron,0,h,0,.7,.094,.65)
  }
  b.drum(gun,0,2.994,0,.262,6,Y,24)
  for(const h of [.64,1.46,4.88,5.61])b.band(iron,0,h,0,Y,.334,.162,.09,24)
  b.drum(copper,0,1.82,.343,.118,.438,Z,12)
  b.put(new T.TorusGeometry(.32,.035,7,28),0xaa3726,0,1.82,.59)
  for(const a of [-.78,.78])b.box(iron,0,1.82,.59,.64,.04,.045,a)
  b.drum(brass,0,1.82,.62,.056,.089,Z,6)
  for(let i=0;i<18;i++)b.box(i%3?oak:wood,(i-8.5)*.307,6,0,.294,.185,5.51)
  for(const s of sides)b.bevel(walnut,0,5.963,2.74*s,5.65,.246,.159,.016)
  // The rounded staves meet against a darker stave core.
  b.drum(0x62351c,0,8.138,0,2.222,4.108,Y,60)
  let tint=1
  for(let i=0;i<54;i++){
    if(i%3===0)tint=.88+r()*.24
    const angle=i*tau/54,col=new T.Color(wood).multiplyScalar(tint*(.94+.1*Math.sin(i*8))).getHex()
    b.bevel(col,Math.sin(angle)*2.243,8.115,Math.cos(angle)*2.243,.26,4.024,.137,.013,angle,Y)
  }
  for(const h of [6.28,6.79,7.55,8.56,9.44,9.98]){
    b.band(iron,0,h,0,Y,2.353,.092,.068,64)
    for(const s of sides){
      const angle=s*.68
      b.bevel(gun,Math.sin(angle)*2.35,h,Math.cos(angle)*2.35,.247,.149,.091,.021,angle,Y)
      b.rod(steel,Math.sin(angle)*2.37,h,Math.cos(angle)*2.37,Math.sin(angle)*2.428,h,Math.cos(angle)*2.428,.031,6)
    }
  }
  // Folded seams on a shallow, rolled metal roof and a vent cap.
  b.lathe(gun,0,0,0,Y,64,[[10.038,2.31],[10.094,2.878],[10.182,2.903],[10.242,2.791],[11.59,.289],[11.66,.186],[11.66,0]])
  b.band(iron,0,10.147,0,Y,2.917,.128,.098,64)
  for(let i=0;i<22;i++){
    const a=i*tau/22,s=Math.sin(a),c=Math.cos(a)
    b.rod(lead,s*2.844,10.222,c*2.844,s*.324,11.588,c*.324,.024,7)
  }
  b.drum(iron,0,11.765,0,.321,.406,Y,26)
  for(const h of [11.72,11.845])b.band(copper,0,h,0,Y,.344,.039,.045,24)
  b.lathe(lead,0,0,0,Y,28,[[11.94,.44],[11.996,.443],[12.12,.23],[12.167,.105],[12.181,0]])
  // Split ladder with a timber landing. Crossbars and a small perimeter rail.
  b.bevel(base,2.014,.116,2.923,1.36,.206,.875,.039)
  for(const k of sides){
    b.rod(iron,2.014+.317*k,.16,2.923,2.014+.317*k,6.93,2.923,.053)
    b.rod(gun,2.014+.317*k,6.19,2.16,2.014+.317*k,9.99,2.16,.046)
    for(const h of [.57,3.43,5.73])b.box(walnut,2.014+.317*k,h,2.27,.121,.108,1.36)
  }
  for(let i=0;i<15;i++)b.rod(lead,1.65,.43+i*.392,2.923,2.38,.43+i*.392,2.923,.033)
  for(let i=0;i<9;i++)b.rod(lead,1.658,6.49+i*.395,2.16,2.38,6.49+i*.395,2.16,.033)
  for(const v of [-2.61,-1.28,0,1.28,2.61])b.rod(iron,2.63,6.08,v,2.63,6.84,v,.034)
  for(const h of [6.46,6.84])b.rod(iron,2.63,h,-2.65,2.63,h,2.65,.037)
  // Pivot and counterweight for the spout, kept above the tallest car.
  const arm=-1.87
  b.drum(iron,arm,5.83,2.475,.313,.763,X,26)
  b.drum(copper,arm,5.83,2.475,.2,.834,X,24)
  b.pipe(gun,[[arm,5.83,2.37],[arm,5.86,2.924],[arm,5.923,4.796],[arm,5.9,5.017],[arm,5.83,5.174],[arm,5.68,5.261],[arm,5.347,5.28]],.22)
  b.band(iron,arm,5.394,5.28,Y,.257,.126,.054,28)
  b.drum(soot,arm,5.34,5.28,.2,.018,Y,24)
  for(const v of [2.991,4.681])b.band(iron,arm,5.866+.034*(v-3),v,Z,.272,.112,.077,28)
  b.bevel(walnut,arm,9.934,2.083,.191,.213,1.483,.019)
  b.drum(iron,arm,9.98,2.746,.21,.221,X,22)
  b.drum(brass,arm,9.98,2.746,.105,.241,X,16)
  b.rod(soot,arm,10.038,2.94,arm,6.151,4.68,.024,8)
  b.rod(soot,arm,9.988,2.573,arm,8.356,2.573,.023,8)
  b.bevel(iron,arm,8.115,2.573,.244,.669,.261,.051)
  b.bevel(walnut,0,8.083,2.417,3.503,1.071,.12,.056)
  if(typeof document!=='undefined')board(group,0,8.083,2.488,3.395,.976,'P. F. RY.','#ffe1a8','#50301d')
  b.mesh(group)
  return group
}
