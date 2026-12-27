import type {Motion} from '../types'
import {survivorGroups} from './groups'
import {shotgun,revolver,hunting} from './firearms'
import salvage from './salvage'
import workshop from './workshop'
import water from './water'
import camp from './camp'
import roaming from './roaming'

export {icons,themeIcon} from './icons'
export {dressSurvivor} from './survivor'
export {armSurvivor,gunSpec} from './guns'

// Public order defines A001–A064. The first three schools use hand-mounted
// firearms. The other five use individually animated world-space props.
export const groups={
  shotgun:{...survivorGroups.shotgun,items:shotgun},
  revolver:{...survivorGroups.revolver,items:revolver},
  hunting:{...survivorGroups.hunting,items:hunting},
  salvage:{...survivorGroups.salvage,items:salvage},
  workshop:{...survivorGroups.workshop,items:workshop},
  water:{...survivorGroups.water,items:water},
  camp:{...survivorGroups.camp,items:camp},
  roaming:{...survivorGroups.roaming,items:roaming},
} as const

const motions:Motion[]=Object.values(groups).flatMap(group=>group.items)
export default motions
