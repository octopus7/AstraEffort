import type {Mesh} from 'three'
import type {Rig} from '../rig'
import type {SurvivorGun,Weapon} from '../types'
import {Kit, tar,tire,iron,steel,tin,bark,oak,brass,ivory,red,jade,glow} from './kit'

export const gunSpec={
  shotgun:{length:.596,bore:.078,sight:.152,part:'pumpSlide'},
  revolver:{length:.245,bore:.068,sight:.092,part:'revolverDrum'},
  longrifle:{length:.716,bore:.074,sight:.159,part:'huntingBolt'},
} as const
export const survivorGun=(weapon:Weapon):weapon is SurvivorGun=>Object.hasOwn(gunSpec,weapon)

function barrel(b:Kit,weapon:SurvivorGun,from:number,r:number){
  const {length,bore}=gunSpec[weapon]
  b.lathe([0,bore,from],[0,bore,length],[[0,0,iron],[0,r,iron],[.78,r,steel],
    [.8,r*.94,tar],[.91,r*.94,brass],[.92,r*1.09,tire],[.985,r*1.09,steel],
    [1,r,steel],[1,r*.7,tar],[.88,r*.7,tar],[.88,0,tar]],16)
}
function stock(b:Kit,rifle:boolean){
  b.profile([[-.247,-.025],[-.199,-.015],[-.087,.025],[-.045,.01],[-.027,-.061],
    [.007,-.052],[.02,.044],[.05,.072],[-.14,.072],[-.214,.095],[-.242,.095]],0,.051,oak,bark)
  b.profile([[-.253,-.033],[-.238,-.031],[-.234,.098],[-.251,.1]],0,.062,tire)
  b.profile([[-.225,.062],[-.211,.101],[-.126,.09],[-.086,.055]],0,.057,rifle?bark:tire)
  for(let i=0;i<3;i++){
    const z=-.201+i*.022
    b.profile([[z,-.012+i*.007],[z+.016,-.008+i*.007],[z+.006,.1-i*.003],[z-.01,.1-i*.003]],
      0,.059,rifle?ivory:red)
  }
  b.profile([[-.054,.029],[-.041,.086],[.111,.089],[.155,.056],[.14,.015],[.01,.011]],
    0,.06,iron,steel)
  b.pipe(.006,iron,[0,.033,.02],[0,-.027,.038],[0,-.025,.078],[0,.038,.09])
  b.pipe(.004,brass,[0,.035,.049],[0,.002,.049],[0,-.008,.041])
  for(const z of [-.021,.093])b.rod([-.032,.052,z],[.032,.052,z],.008,brass)
}
function shotgun(b:Kit,m:Kit){
  stock(b,false)
  barrel(b,'shotgun',.094,.022)
  b.rod([0,.031,.103],[0,.031,.498],.018,iron,12)
  b.rod([0,.031,.48],[0,.031,.503],.021,brass,12)
  for(const z of [.16,.45]){
    b.box(0,.055,z,.048,.097,.019,tire,.006)
    b.rod([-.025,.054,z],[.025,.054,z],.006,tin)
  }
  b.box(0,.113,.054,.039,.046,.046,tire,.006)
  b.ring([0,.152,.04],[0,.152,.069],.026,.007,steel,16)
  b.ring([0,.152,.069],[0,.152,.072],.024,.004,brass,16)
  b.profile([[.517,.09],[.551,.09],[.544,.14],[.533,.14]],0,.011,iron)
  b.box(0,.146,.539,.009,.012,.013,red)
  for(let i=0;i<4;i++){
    const z=-.018+.025*i
    b.rod([-.038,.022,z],[-.038,.084,z],.011,red)
    b.rod([-.038,.077,z],[-.038,.09,z],.0116,brass)
  }
  m.rod([0,.031,.219],[0,.031,.375],.036,oak,12)
  for(let i=0;i<10;i++){
    const z=.218+i*.017
    m.rod([0,.031,z],[0,.031,z+.008],.038,i===0||i===9?brass:bark,12)
  }
}
function rifle(b:Kit,m:Kit){
  stock(b,true)
  barrel(b,'longrifle',.095,.014)
  b.profile([[.058,.034],[.102,-.004],[.367,.026],[.414,.056],[.312,.069],[.068,.065]],0,.053,oak,bark)
  for(let i=0;i<4;i++)b.box(0,.044,.323+.015*i,.057,.058,.013,i===3?bark:ivory,.004)
  b.box(0,.043,.191,.059,.079,.017,iron,.004)
  b.box(0,.046,.409,.048,.088,.013,tire,.004)
  b.box(0,.002,.122,.054,.056,.079,tire,.008)
  for(const z of [.016,.165]){
    b.box(0,.122,z,.036,.076,.036,iron,.005)
    b.rod([0,.159,z-.011],[0,.159,z+.011],.031,steel,12)
  }
  b.lathe([0,.159,-.067],[0,.159,.281],[[0,0,jade],[0,.024,iron],[0,.034,tire],
    [.07,.034,brass],[.085,.034,iron],[.2,.022,tar],[.755,.022,iron],[.868,.042,tire],
    [.951,.042,brass],[.968,.042,tire],[1,.042,steel],[1,.034,tar],[.946,.034,jade],[.946,0,jade]],14)
  b.rod([0,.17,.084],[0,.201,.084],.017,tire)
  b.rod([0,.199,.084],[0,.204,.084],.018,steel)
  m.rod([0,.087,-.047],[0,.087,.106],.018,steel)
  m.pipe(.009,steel,[0,0.087,-.036],[-.05,.087,-.036],[-.076,.041,-.032])
  m.rod([-.073,.05,-.033],[-.085,.027,-.029],.017,brass)
}
function revolver(b:Kit,m:Kit){
  b.profile([[-.079,-.063],[-.061,-.086],[-.015,-.077],[.016,.023],[.036,.051],
    [-.015,.065],[-.043,.025]],0,.046,bark,oak)
  b.profile([[-.062,-.058],[-.028,-.061],[-.001,.01],[-.021,.023]],0,.049,oak)
  b.profile([[-.019,.012],[-.028,.082],[.116,.086],[.118,.009],[.048,.003]],0,.04,iron,steel)
  b.box(0,.081,.119,.038,.017,.207,iron,.007)
  b.box(0,.045,.162,.029,.026,.133,steel,.005)
  b.box(0,.092,.211,.009,.009,.015,glow)
  b.box(0,.092,.014,.027,.012,.015,tar)
  b.pipe(.007,steel,[0,.065,-.008],[0,.082,-.041],[0,.095,-.047])
  b.pipe(.006,iron,[0,.018,.006],[0,-.029,.019],[0,-.029,.061],[0,.02,.075])
  b.pipe(.004,brass,[0,.015,.043],[0,-.008,.043],[0,-.016,.032])
  b.rod([-.026,-.034,-.031],[.026,-.034,-.031],.009,brass)
  barrel(b,'revolver',.084,.018)
  // Drum origin on the axle. The swing and indexing rotate independently of the palm.
  m.rod([0,0,-.042],[0,0,.042],.04,steel,18)
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3,x=.034*Math.cos(a),y=.034*Math.sin(a)
    m.rod([x,y,-.031],[x,y,.028],.009,tire)
    m.rod([x*.66,y*.66,-.043],[x*.66,y*.66,-.041],.011,brass)
  }
  m.rod([0,0,-.045],[0,0,.046],.01,tar)
}

// A dog's-leg stock clears the filter canister on the right of the mask.
// Cast only the butt outwards, keeping the trigger socket and optics straight.
function castStock(mesh:Mesh){
  const geo=mesh.geometry,pos=geo.getAttribute('position')
  for(let i=0;i<pos.count;i++){
    const z=pos.getZ(i),u=Math.max(0,Math.min(1,(-z-.052)/.101))
    if(u>0)pos.setXYZ(i,pos.getX(i)-.092*u,pos.getY(i)-.051*u,z-.036*u)
  }
  geo.computeVertexNormals()
  geo.computeBoundingBox()
  geo.computeBoundingSphere()
}
const templates=new Map<SurvivorGun,Mesh>()
export function armSurvivor(rig:Rig,weapon:SurvivorGun){
  let gun=templates.get(weapon)
  if(!gun){
    const b=new Kit(),m=new Kit()
    const build={shotgun,revolver,longrifle:rifle}[weapon]
    build(b,m)
    gun=b.mesh(weapon)
    if(weapon!=='revolver')castStock(gun)
    const moving=m.mesh(gunSpec[weapon].part)
    if(weapon==='revolver')moving.position.set(0,.045,.058)
    gun.add(moving)
    templates.set(weapon,gun)
  }
  rig.bones.gripR.add(gun.clone())
}
