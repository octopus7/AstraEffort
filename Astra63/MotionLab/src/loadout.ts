import type { Rig } from './rig'
import type { GunPart, RiflePart, Weapon } from './types'
import { dress as dressWarden } from './character'
import { dressMannequin } from './mannequin'
import { dressLife } from './life/uniform'
import { isLife } from './life/groups'
import { dressRomance, isRomance } from './romance/cast'
import { equip as equipFantasy,reach as fantasyReach } from './weapons'
import { dressModern } from './modern/uniform'
import { equipModern,modernReach } from './modern/guns'
import { muzzleHeight as modernBore } from './modern/guns'
import { isSurvivor } from './apocalypse/groups'
import { dressSurvivor } from './apocalypse/survivor'
import { survivorGun, armSurvivor, gunSpec } from './apocalypse/guns'
export { isSurvivor }
export const muzzleHeight=(weapon:Weapon)=>survivorGun(weapon)?gunSpec[weapon].bore:modernBore(weapon)
import { equipBook } from './motions/grimoire'
import { equipPotion } from './motions/alchemy'
import { equipSignals } from './modern/signals'
import { equipScout } from './modern/scout'
import { equipEngineer } from './modern/engineer'

// Loadouts are independent of the catalog to avoid importing motion definitions
// when a sampler or exporter only needs the character.
export function isModern(group?:string) {
  return group==='rifle'||group==='sidearm'||group==='tactical'||group==='field'
    ||group==='handling'||group==='mobile'||group==='obstacle'||group==='combatives'
    ||group==='teamwork'||group==='rescue'||group==='prone'||group==='drill'
    ||group==='signals'||group==='scout'||group==='engineer'||group==='casualty'
    ||group==='cargo'||group==='stretcher'||group==='vehicle'||group==='hatch'
}

export function dress(rig:Rig,group?:string,mannequin=false,gripping=false) {
  if(mannequin) dressMannequin(rig,false,gripping)
  else if(group && isLife(group))return dressLife(rig,group)
  else if(isRomance(group))return dressRomance(rig)
  else if(isSurvivor(group))return dressSurvivor(rig)
  else if(isModern(group)) dressModern(rig,group==='rescue'||group==='cargo'||group==='stretcher'||group==='vehicle'||group==='hatch')
  else dressWarden(rig,group)
  if(group==='grimoire') equipBook(rig)
  if(group==='alchemy') equipPotion(rig)
  if(group==='signals') equipSignals(rig)
  if(group==='scout') equipScout(rig)
  if(group==='engineer') equipEngineer(rig)
}

export function equip(rig:Rig,weapon:Weapon,parts:GunPart[]=[]) {
  if(survivorGun(weapon))return armSurvivor(rig,weapon)
  if(weapon==='pistol'||weapon==='rifle') equipModern(rig,weapon,parts.filter((p):p is RiflePart=>p.startsWith('rifle')))
  else equipFantasy(rig,weapon)
}

export function reach(weapon:Weapon,side:'L'|'R',group?:string) {
  if(survivorGun(weapon))return side==='R'?gunSpec[weapon].length:0
  if(group==='signals') return .45
  if(group==='engineer' && side==='R') return .85
  return weapon==='pistol'||weapon==='rifle'?modernReach(weapon,side):fantasyReach(weapon,side)
}
